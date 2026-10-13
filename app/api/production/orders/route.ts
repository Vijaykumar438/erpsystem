import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapProductionOrderResponse } from '@/lib/utils/data-mapper';
import { syncProductionOrderProducedQtyFromScada } from '@/lib/utils/production-progress';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

async function getSalesOrderDetails(db: any, salesOrderId: string) {
  const salesOrders: any = await db.query(
    'SELECT sales_order_id, product_code, quantity FROM sales_orders WHERE sales_order_id = ?',
    [salesOrderId]
  );

  return salesOrders && salesOrders.length > 0 ? salesOrders[0] : null;
}

const MAX_BOTTLES_PER_PRODUCTION_ORDER = 6;

async function getAllocatedProductionQty(db: any, salesOrderId: string) {
  const productionOrders: any = await db.query(
    "SELECT COALESCE(SUM(planned_qty), 0) AS allocated_qty FROM production_orders WHERE sales_order_id = ? AND status <> 'cancelled'",
    [salesOrderId]
  );

  return productionOrders && productionOrders.length > 0
    ? Number(productionOrders[0].allocated_qty || 0)
    : 0;
}

async function getFailedProductionQty(db: any, salesOrderId: string) {
  const productionOrders: any = await db.query(
    "SELECT COALESCE(SUM(reject_count), 0) AS failed_qty FROM production_orders WHERE sales_order_id = ? AND status <> 'cancelled'",
    [salesOrderId]
  );

  return productionOrders && productionOrders.length > 0
    ? Number(productionOrders[0].failed_qty || 0)
    : 0;
}

const PRODUCTION_ORDER_ID_PATTERN = /^PO-(\d+)$/;
const DUPLICATE_KEY_ERROR_PATTERN = /duplicate key|primary key constraint/i;

async function getNextProductionOrderId(db: any) {
  const existingOrders: any = await db.query(
    "SELECT production_order_id FROM production_orders WHERE production_order_id LIKE 'PO-%'"
  );

  const maxSequence = Array.isArray(existingOrders)
    ? existingOrders.reduce((max: number, row: any) => {
        const match = PRODUCTION_ORDER_ID_PATTERN.exec(String(row?.production_order_id || '').trim());
        if (!match) {
          return max;
        }

        const sequence = Number(match[1]);
        return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
      }, 0)
    : 0;

  return `PO-${String(maxSequence + 1).padStart(3, '0')}`;
}

function isDuplicateKeyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || '');
  return DUPLICATE_KEY_ERROR_PATTERN.test(message);
}

function validateProductionDateRange(startDate: string | null | undefined, endDate: string | null | undefined) {
  if (!startDate || !endDate) {
    return null;
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return 'Production schedule dates are invalid.';
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  if (start.getTime() < todayStart.getTime()) {
    return 'Production start date cannot be before today.';
  }

  if (end.getTime() < start.getTime()) {
    return 'Production end date must be on or after the start date.';
  }

  return null;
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

    // Get optional date range parameters
    const startDate = request.nextUrl.searchParams.get('startDate');
    const endDate = request.nextUrl.searchParams.get('endDate');

    let query = 'SELECT * FROM production_orders';
    const params: any[] = [];

    // Add date filtering if provided
    if (startDate || endDate) {
      const conditions: string[] = [];
      
      if (startDate) {
        conditions.push('start_date >= ?');
        // Convert ISO string to datetime format (SQL Server DATETIME2)
        const dbStartDate = new Date(startDate).toISOString().slice(0, 19).replace('T', ' ');
        params.push(dbStartDate);
      }
      
      if (endDate) {
        conditions.push('start_date <= ?');
        // Convert ISO string to datetime format (SQL Server DATETIME2)
        const dbEndDate = new Date(endDate).toISOString().slice(0, 19).replace('T', ' ');
        params.push(dbEndDate);
      }
      
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
    }

    query += ' ORDER BY created_at DESC';

    const orders: any = await db.query(query, params);

    // Refresh produced_qty for active/quality/completed orders from their linked operations
    // before returning, so the dashboard/progress bar always reflects the latest order-specific
    // processed count through the full lifecycle up to completion.
    const PRODUCED_QTY_REFRESH_STATUSES = new Set(['in_progress', 'quality_check', 'completed']);
    for (const order of orders) {
      const orderId = order?.production_order_id;
      const orderStatus = String(order?.status || '').trim().toLowerCase();
      if (!orderId || !PRODUCED_QTY_REFRESH_STATUSES.has(orderStatus)) {
        continue;
      }

      const refreshedProducedQty = await syncProductionOrderProducedQtyFromScada(
        db,
        dbType,
        String(orderId)
      );

      if (refreshedProducedQty !== null) {
        order.produced_qty = refreshedProducedQty;
      }
    }

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapProductionOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch production orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch production orders',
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
    const dbType = detectDatabaseType(config.dbPort);

    if (!body.salesOrderId) {
      return NextResponse.json({
        success: false,
        message: 'Sales Order is required',
      }, { status: 400 });
    }

    const salesOrder = await getSalesOrderDetails(db, body.salesOrderId);
    if (!salesOrder) {
      return NextResponse.json({
        success: false,
        message: 'Selected sales order was not found',
      }, { status: 404 });
    }

    const allocatedQty = await getAllocatedProductionQty(db, body.salesOrderId);
    const failedQty = await getFailedProductionQty(db, body.salesOrderId);
    const remainingQty = Math.max(Number(salesOrder.quantity || 0) - allocatedQty + failedQty, 0);

    const requestedPlannedQty = body.plannedQty !== undefined ? Number(body.plannedQty) : remainingQty;
    if (!Number.isFinite(requestedPlannedQty) || requestedPlannedQty <= 0) {
      return NextResponse.json({
        success: false,
        message: 'Planned Quantity must be at least 1',
      }, { status: 400 });
    }

    if (requestedPlannedQty > remainingQty) {
      return NextResponse.json({
        success: false,
        message: `Planned Quantity cannot exceed the remaining quantity for this sales order (${remainingQty}).`,
      }, { status: 400 });
    }

    if (requestedPlannedQty > MAX_BOTTLES_PER_PRODUCTION_ORDER) {
      return NextResponse.json({
        success: false,
        message: `A single production order cannot exceed ${MAX_BOTTLES_PER_PRODUCTION_ORDER} bottles.`,
      }, { status: 400 });
    }

    const requestedProductionOrderId = typeof body.productionOrderId === 'string' && body.productionOrderId.trim().length > 0
      ? body.productionOrderId.trim()
      : null;
    let productionOrderId = requestedProductionOrderId || await getNextProductionOrderId(db);

    // Convert undefined to null for SQL parameters
    const salesOrderId = body.salesOrderId !== undefined ? body.salesOrderId : null;
    const productCode = salesOrder.product_code;
    const plannedQty = requestedPlannedQty;
    const producedQty = body.producedQty !== undefined ? (body.producedQty || 0) : 0;
    const goodCount = body.goodCount !== undefined ? (body.goodCount || 0) : 0;
    const rejectCount = body.rejectCount !== undefined ? (body.rejectCount || 0) : 0;
    const startDate = body.startDate !== undefined ? (body.startDate || null) : null;
    const endDate = body.endDate !== undefined ? (body.endDate || null) : null;
    const dateRangeValidationError = validateProductionDateRange(startDate, endDate);
    if (dateRangeValidationError) {
      return NextResponse.json({
        success: false,
        message: dateRangeValidationError,
      }, { status: 400 });
    }
    const rawTactTime = body.tactTime !== undefined && body.tactTime !== null && body.tactTime !== ''
      ? Number(body.tactTime)
      : 0;
    const tactTime = Number.isFinite(rawTactTime) ? rawTactTime : 0;
    const priority = body.priority !== undefined ? (body.priority || 'normal') : 'normal';
    const notes = body.notes !== undefined ? (body.notes || null) : null;
    const status = body.status !== undefined ? (body.status || 'draft') : 'draft';
    const shiftId = body.shiftId !== undefined ? (body.shiftId || null) : null;
    const operatorName = body.operatorName !== undefined ? (body.operatorName || null) : null;
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

    const insertValues = [
      salesOrderId,
      productCode,
      plannedQty,
      producedQty,
      goodCount,
      rejectCount,
      startDate,
      endDate,
      tactTime,
      priority,
      notes,
      status,
      shiftId,
      operatorName,
      createdBy,
    ];

    const maxInsertAttempts = requestedProductionOrderId ? 1 : 5;
    let inserted = false;

    for (let attempt = 0; attempt < maxInsertAttempts; attempt += 1) {
      try {
        await db.query(
          `INSERT INTO production_orders (
            production_order_id, sales_order_id, product_code, planned_qty, produced_qty,
            good_count, reject_count, start_date, end_date, tact_time,
            priority, notes, status, shift_id, operator_name, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [productionOrderId, ...insertValues]
        );
        inserted = true;
        break;
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }

        if (requestedProductionOrderId) {
          return NextResponse.json({
            success: false,
            message: `Production Order ID ${requestedProductionOrderId} already exists.`,
          }, { status: 409 });
        }

        if (attempt === maxInsertAttempts - 1) {
          return NextResponse.json({
            success: false,
            message: 'Failed to generate a unique Production Order ID. Please try again.',
          }, { status: 409 });
        }

        productionOrderId = await getNextProductionOrderId(db);
      }
    }

    if (!inserted) {
      return NextResponse.json({
        success: false,
        message: 'Failed to create production order.',
      }, { status: 500 });
    }

    const newOrder: any = await db.query(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [productionOrderId]
    );

    const productionOrder = newOrder[0];

    // Auto-generate Material Orders based on BOM
    const materialOrdersCreated = [];
    try {
      // Get BOM for this product (active recipes only) - database-specific date and boolean
      const dateFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURDATE()';
      const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
      
      const bomItems: any = await db.query(
        `SELECT bom.material_code, bom.quantity_per_unit, bom.component_description,
                inv.material_description, inv.unit_of_measure, inv.available_qty
         FROM bom
         LEFT JOIN inventory inv ON bom.material_code = inv.material_code
         WHERE bom.product_code = ? AND bom.is_active = ${booleanValue}
         AND (bom.effective_date IS NULL OR bom.effective_date <= ${dateFunction})
         AND (bom.expiry_date IS NULL OR bom.expiry_date >= ${dateFunction})`,
        [body.productCode]
      );

      for (const bomItem of bomItems) {
        const quantityRequired = Math.ceil(bomItem.quantity_per_unit * plannedQty);
        const availableQty = bomItem.available_qty || 0;
        const shortageFlag = availableQty < quantityRequired;

        // Generate material order ID
        const materialOrderId = `MO-${productionOrderId}-${bomItem.material_code}`;

        // Handle boolean for database type
        const shortageValue = dbType === 'mssql' ? (shortageFlag ? 1 : 0) : shortageFlag;

        await db.query(
          `INSERT INTO material_orders (
            material_order_id, production_order_id, material_code,
            material_name, material_description, unit_of_measure,
            quantity_required, quantity_issued, shortage_flag, status, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            materialOrderId,
            productionOrderId,
            bomItem.material_code,
            bomItem.material_description || bomItem.component_description,
            bomItem.component_description || bomItem.material_description,
            bomItem.unit_of_measure || 'pcs',
            quantityRequired,
            0,
            shortageValue,
            shortageFlag ? 'shortage' : 'draft',
            body.createdBy || user.email,
          ]
        );

        materialOrdersCreated.push({
          materialOrderId,
          materialCode: bomItem.material_code,
          quantityRequired,
          shortageFlag,
        });
      }
    } catch (bomError: any) {
      console.error('Error auto-generating material orders:', bomError);
      // Continue even if material order generation fails
    }

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'ProductionOrder',
      entityId: productionOrderId,
      newValue: serializeForAudit(productionOrder),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapProductionOrderResponse(productionOrder),
      materialOrders: materialOrdersCreated,
      message: `Production order created successfully${materialOrdersCreated.length > 0 ? ` with ${materialOrdersCreated.length} material order(s)` : ''}`,
    });
  } catch (error: any) {
    console.error('Create production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create production order' },
      { status: 500 }
    );
  }
}
