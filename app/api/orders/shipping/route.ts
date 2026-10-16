import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType, type DatabaseType } from '@/lib/db/db-types';
import { mapShippingScheduleResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { translateQuery } from '@/lib/db/query-translator';

const TRACEABILITY_ID_PATTERN = /^Q([1-9]\d*)$/;
const SHIPPING_ID_PATTERN = /^SHIP-(\d+)$/;
const DUPLICATE_KEY_ERROR_PATTERN = /duplicate key|primary key constraint/i;

function normalizeTraceabilityIds(value: unknown): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value
      .flatMap((item) => (Array.isArray(item) ? item : [item]))
      .map((item) => String(item).trim().toUpperCase())
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim().toUpperCase())
      .filter(Boolean);
  }

  return [String(value).trim().toUpperCase()].filter(Boolean);
}

async function getNextShippingId(db: any) {
  const existingShipments: any = await db.query(
    "SELECT shipping_id FROM shipping_schedules WHERE shipping_id LIKE 'SHIP-%'"
  );

  const maxSequence = Array.isArray(existingShipments)
    ? existingShipments.reduce((max: number, row: any) => {
        const match = SHIPPING_ID_PATTERN.exec(String(row?.shipping_id || '').trim());
        if (!match) {
          return max;
        }

        const sequence = Number(match[1]);
        return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
      }, 0)
    : 0;

  return `SHIP-${maxSequence + 1}`;
}

function isDuplicateKeyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || '');
  return DUPLICATE_KEY_ERROR_PATTERN.test(message);
}

async function syncShippingBottleTraceability(db: any, dbType: DatabaseType, shippingRecord: any) {
  const bottleIds = normalizeTraceabilityIds(shippingRecord?.bottle_ids_shipped ?? shippingRecord?.bottleIdsShipped);
  if (!bottleIds.length) {
    return;
  }

  const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
  const shippingStatus = shippingRecord?.status || 'planned';
  const shipmentDate = shippingRecord?.dispatch_date ?? shippingRecord?.dispatchDate ?? shippingRecord?.delivered_at ?? shippingRecord?.dispatched_at ?? new Date();
  const productCode = String(shippingRecord?.product_code ?? shippingRecord?.productCode ?? 'UNKNOWN').trim() || 'UNKNOWN';
  const destination = shippingRecord?.destination || 'Pending';
  const shippingId = shippingRecord?.shipping_id ?? shippingRecord?.shippingId;
  const salesOrderId = shippingRecord?.sales_order_id ?? shippingRecord?.salesOrderId;

  let productionOrderId: string | null = null;
  if (salesOrderId) {
    const latestProductionOrderQuery = translateQuery(
      'SELECT production_order_id, product_code FROM production_orders WHERE sales_order_id = ? ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const matchingProductionOrders: any = await db.query(latestProductionOrderQuery, [salesOrderId]);
    if (matchingProductionOrders && matchingProductionOrders.length > 0) {
      productionOrderId = matchingProductionOrders[0].production_order_id;
    }
  }

  for (const bottleId of bottleIds) {
    if (!TRACEABILITY_ID_PATTERN.test(String(bottleId))) {
      continue;
    }

    const existing: any = await db.query(
      'SELECT bottle_id FROM bottle_traceability WHERE bottle_id = ?',
      [bottleId]
    );

    if (existing && existing.length > 0) {
      await db.query(
        `UPDATE bottle_traceability
         SET product_code = ?,
             production_order_id = ?,
             shipping_status = ?,
             shipping_schedule_id = ?,
             shipment_date = ?,
             traceability_status = ?,
             current_location = ?,
             last_updated = ${timestampFunction}
         WHERE bottle_id = ?`,
        [productCode, productionOrderId || null, shippingStatus, shippingId, shipmentDate, shippingStatus === 'delivered' ? 'delivered' : shippingStatus === 'in_transit' ? 'in_transit' : shippingStatus === 'cancelled' ? 'cancelled' : 'scheduled', destination, bottleId]
      );
      continue;
    }

    await db.query(
      `INSERT INTO bottle_traceability (
        bottle_id, production_order_id, product_code, materials_used, production_date,
        quality_status, shipping_status, shipping_schedule_id,
        shipment_date, traceability_status, current_location,
        created_at, last_updated
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ${timestampFunction}, ${timestampFunction})`,
      [
        bottleId,
        productionOrderId || null,
        productCode,
        null,
        shipmentDate,
        'pending',
        shippingStatus,
        shippingId,
        shipmentDate,
        shippingStatus === 'delivered' ? 'delivered' : shippingStatus === 'in_transit' ? 'in_transit' : shippingStatus === 'cancelled' ? 'cancelled' : 'scheduled',
        destination,
      ]
    );
  }
}

async function getLatestProductionEndDate(db: any, salesOrderId: string, approvedValue: any) {
  const rows: any = await db.query(
    `SELECT po.end_date
     FROM production_orders po
     INNER JOIN quality_inspections qi ON qi.production_order_id = po.production_order_id
     WHERE po.sales_order_id = ?
       AND po.status <> ?
       AND qi.approved_for_shipping = ?
     ORDER BY po.end_date DESC`,
    [salesOrderId, 'cancelled', approvedValue]
  );

  return rows && rows.length > 0 ? rows[0].end_date : null;
}

async function hasAllProductionOrdersCompletedForSalesOrder(db: any, salesOrderId: string) {
  const rows: any = await db.query(
    `SELECT po.production_order_id, po.status
     FROM production_orders po
     WHERE po.sales_order_id = ?
       AND po.status NOT IN ('cancelled', 'rejected', 'failed')`,
    [salesOrderId]
  );

  return Array.isArray(rows) && rows.length > 0
    && rows.every((row: any) => ['completed', 'quality_check'].includes(String(row.status || '').trim().toLowerCase()));
}

async function hasApprovedInspectionForSalesOrder(db: any, salesOrderId: string, approvedValue: any) {
  const rows: any = await db.query(
    `SELECT so.sales_order_id,
            so.quantity AS sales_order_qty,
            COALESCE(SUM(po.good_count), 0) AS total_good_count,
            MIN(CASE WHEN qi.approved_for_shipping = true OR qi.approved_for_shipping = 1 OR qi.approved_for_shipping = '1' OR qi.approved_for_shipping = 'true' THEN 1 ELSE 0 END) AS all_inspections_approved
     FROM sales_orders so
     LEFT JOIN production_orders po ON po.sales_order_id = so.sales_order_id
       AND po.status NOT IN ('cancelled', 'rejected', 'failed')
     LEFT JOIN quality_inspections qi ON qi.production_order_id = po.production_order_id
     WHERE so.sales_order_id = ?
     GROUP BY so.sales_order_id, so.quantity`,
    [salesOrderId]
  );

  if (!Array.isArray(rows) || rows.length === 0) {
    return false;
  }

  const salesOrderQty = Number(rows[0].sales_order_qty || 0);
  const totalGoodCount = Number(rows[0].total_good_count || 0);
  const allInspectionsApproved = Number(rows[0].all_inspections_approved || 0) === 1;

  return salesOrderQty > 0 && totalGoodCount === salesOrderQty && allInspectionsApproved;
}

async function hasExistingShippingForSalesOrder(db: any, salesOrderId: string) {
  const rows: any = await db.query(
    `SELECT shipping_id, status
     FROM shipping_schedules
     WHERE sales_order_id = ?
       AND status <> 'cancelled'`,
    [salesOrderId]
  );

  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

async function getCustomerOrderDeliveryDate(db: any, customerOrderId: string | null) {
  if (!customerOrderId) {
    return null;
  }

  const rows: any = await db.query(
    'SELECT delivery_date FROM customer_orders WHERE customer_order_id = ?',
    [customerOrderId]
  );

  return rows && rows.length > 0 ? rows[0].delivery_date : null;
}

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const shipments: any = await db.query(
      'SELECT * FROM shipping_schedules ORDER BY dispatch_date DESC'
    );

    // Map snake_case to camelCase
    const mappedShipments = shipments.map(mapShippingScheduleResponse);

    return NextResponse.json({
      success: true,
      data: mappedShipments,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch shipments error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch shipments',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
    
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }
    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType: DatabaseType = detectDatabaseType(config.dbPort);
    const approvedValue = dbType === 'mssql' ? 1 : true;

    // Convert undefined to null for SQL parameters
    const requestedShippingId = typeof body.shippingId === 'string' && body.shippingId.trim().length > 0
      ? body.shippingId.trim()
      : null;
    let shippingId = requestedShippingId || await getNextShippingId(db);
    const salesOrderId = body.salesOrderId !== undefined ? body.salesOrderId : null;
    const customerOrderId = body.customerOrderId !== undefined ? (body.customerOrderId || null) : null;
    const productCode = body.productCode !== undefined ? (body.productCode || null) : null;

    if (salesOrderId) {
      const existingShipping = await hasExistingShippingForSalesOrder(db, salesOrderId);
      if (existingShipping) {
        return NextResponse.json({
          success: false,
          message: `A shipping record already exists for sales order ${salesOrderId}. Only one shipping ID / traceability ID is allowed per sales order.`,
        }, { status: 400 });
      }

      if (!(await hasAllProductionOrdersCompletedForSalesOrder(db, salesOrderId))) {
        return NextResponse.json(
          {
            success: false,
            message: 'Shipping can only be scheduled after all production orders for this sales order are completed.',
          },
          { status: 400 }
        );
      }

      if (!(await hasApprovedInspectionForSalesOrder(db, salesOrderId, approvedValue))) {
        return NextResponse.json(
          {
            success: false,
            message: 'Shipping can only be scheduled after all linked inspections are approved for shipping.',
          },
          { status: 400 }
        );
      }
    }
    const productionDispatchDate = salesOrderId ? await getLatestProductionEndDate(db, salesOrderId, approvedValue) : null;
    if (salesOrderId && !productionDispatchDate) {
      return NextResponse.json(
        {
          success: false,
          message: 'No approved production end date found for the selected sales order',
        },
        { status: 400 }
      );
    }
    const dispatchDate = salesOrderId ? productionDispatchDate : (body.dispatchDate !== undefined ? body.dispatchDate : null);
    const linkedCustomerDeliveryDate = await getCustomerOrderDeliveryDate(db, customerOrderId);
    const expectedDeliveryDate = body.expectedDeliveryDate !== undefined
      ? (body.expectedDeliveryDate || null)
      : linkedCustomerDeliveryDate || null;
    const vehicleNumber = body.vehicleNumber !== undefined ? (body.vehicleNumber || null) : null;
    const driverName = body.driverName !== undefined ? (body.driverName || null) : null;
    const driverContact = body.driverContact !== undefined ? (body.driverContact || null) : null;
    const quantity = body.quantity !== undefined ? body.quantity : null;
    const destination = body.destination !== undefined ? body.destination : null;
    const bottleIdsShipped = body.bottleIdsShipped !== undefined ? (body.bottleIdsShipped || null) : null;
    const normalizedBottleIds = normalizeTraceabilityIds(bottleIdsShipped);

    if (!bottleIdsShipped || normalizedBottleIds.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Traceability ID is required.',
      }, { status: 400 });
    }

    if (normalizedBottleIds.some((id) => !TRACEABILITY_ID_PATTERN.test(id))) {
      return NextResponse.json({
        success: false,
        message: 'Shipped IDs must use Q1 to Qn format.',
      }, { status: 400 });
    }
    const shippingNotes = body.shippingNotes !== undefined ? (body.shippingNotes || null) : null;
    const status = body.dispatchNow ? 'in_transit' : (body.status !== undefined ? (body.status || 'planned') : 'planned');
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;
    const dispatchedAt = body.dispatchNow ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null;

    const insertValues = [
      salesOrderId,
      customerOrderId,
      productCode,
      dispatchDate,
      expectedDeliveryDate,
      vehicleNumber,
      driverName,
      driverContact,
      quantity,
      destination,
      bottleIdsShipped,
      shippingNotes,
      status,
      createdBy,
      dispatchedAt,
    ];

    let inserted = false;
    const maxInsertAttempts = requestedShippingId ? 1 : 5;

    for (let attempt = 0; attempt < maxInsertAttempts; attempt += 1) {
      try {
        await db.query(
          `INSERT INTO shipping_schedules (
            shipping_id, sales_order_id, customer_order_id, product_code,
            dispatch_date, expected_delivery_date, vehicle_number, driver_name,
            driver_contact, quantity, destination, bottle_ids_shipped,
            shipping_notes, status, created_by, dispatched_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [shippingId, ...insertValues]
        );
        inserted = true;
        break;
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }

        if (requestedShippingId) {
          return NextResponse.json({
            success: false,
            message: `Shipping ID ${requestedShippingId} already exists.`,
          }, { status: 409 });
        }

        if (attempt === maxInsertAttempts - 1) {
          return NextResponse.json({
            success: false,
            message: 'Failed to generate a unique Shipping ID. Please try again.',
          }, { status: 409 });
        }

        shippingId = await getNextShippingId(db);
      }
    }

    if (!inserted) {
      return NextResponse.json({
        success: false,
        message: 'Failed to create shipping schedule.',
      }, { status: 500 });
    }

    // Translate LIMIT for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    const selectQuery = translateQuery(
      'SELECT * FROM shipping_schedules ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const newShipment: any = await db.query(selectQuery);

    await syncShippingBottleTraceability(db, dbType, {
      ...newShipment[0],
      bottle_ids_shipped: bottleIdsShipped,
      status,
    });

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'ShippingSchedule',
      entityId: shippingId,
      newValue: serializeForAudit(newShipment[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapShippingScheduleResponse(newShipment[0]),
      message: 'Shipping schedule created successfully',
    });
  } catch (error: any) {
    console.error('Create shipment error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create shipment' },
      { status: 500 }
    );
  }
}

