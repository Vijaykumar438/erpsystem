import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType, type DatabaseType } from '@/lib/db/db-types';
import { mapShippingScheduleResponse } from '@/lib/utils/data-mapper';
import { translateQuery } from '@/lib/db/query-translator';

const TRACEABILITY_ID_PATTERN = /^Q([1-9]\d*)$/;

function normalizeTraceabilityIds(value: unknown): string[] {
  if (!value) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim().toUpperCase()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value.split(',').map((item) => item.trim().toUpperCase()).filter(Boolean);
  }

  return [];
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

async function syncDeliveredOrderStatuses(db: any, dbType: DatabaseType, shippingId: string) {
  const shippingRows: any = await db.query(
    'SELECT sales_order_id, customer_order_id FROM shipping_schedules WHERE shipping_id = ?',
    [shippingId]
  );

  if (!shippingRows || shippingRows.length === 0) {
    return;
  }

  const salesOrderId = shippingRows[0].sales_order_id;
  const customerOrderId = shippingRows[0].customer_order_id;
  const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

  if (salesOrderId) {
    await db.query(
      `UPDATE sales_orders
       SET status = ?, last_updated = ${timestampFunction}
       WHERE sales_order_id = ?`,
      ['completed', salesOrderId]
    );
  }

  if (!customerOrderId) {
    return;
  }

  const relatedSalesOrders: any = await db.query(
    'SELECT status FROM sales_orders WHERE customer_order_id = ?',
    [customerOrderId]
  );

  const allCompleted = Array.isArray(relatedSalesOrders)
    && relatedSalesOrders.length > 0
    && relatedSalesOrders.every((row: any) => row.status === 'completed');

  if (allCompleted) {
    await db.query(
      `UPDATE customer_orders
       SET status = ?, last_updated = ${timestampFunction}
       WHERE customer_order_id = ?`,
      ['completed', customerOrderId]
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete shipments');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    const rows: any = await db.query(
      'SELECT * FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapShippingScheduleResponse(rows[0]),
    });
  } catch (error: any) {
    console.error('Get shipment error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to get shipment' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get current shipment to check status change
    const current: any = await db.query(
      'SELECT status FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    const currentStatus = current[0]?.status;
    const newStatus = body.status;

    if (newStatus === 'cancelled' && !['draft', 'planned'].includes(currentStatus)) {
      return NextResponse.json({
        success: false,
        message: 'Only draft or planned shipments can be cancelled before dispatch.',
      }, { status: 400 });
    }

    if (newStatus === 'in_transit' && currentStatus === 'cancelled') {
      return NextResponse.json({
        success: false,
        message: 'Cancelled shipments cannot be moved back to in transit.',
      }, { status: 400 });
    }
    
    // Set dispatched_at when status changes to "in_transit"
    let dispatchedAt = body.dispatchedAt;
    if (newStatus === 'in_transit' && currentStatus !== 'in_transit' && !dispatchedAt) {
      dispatchedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    }

    // Set delivered_at when status changes to "delivered"
    let deliveredAt = body.deliveredAt;
    if (newStatus === 'delivered' && currentStatus !== 'delivered' && !deliveredAt) {
      deliveredAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    }

    const rawEffectiveBottleIds = body.bottleIdsShipped !== undefined
      ? body.bottleIdsShipped
      : body.bottle_ids_shipped !== undefined
        ? body.bottle_ids_shipped
        : current[0]?.bottle_ids_shipped ?? current[0]?.bottleIdsShipped;

    const effectiveBottleIds = normalizeTraceabilityIds(rawEffectiveBottleIds);

    if (body.status === undefined && effectiveBottleIds.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Traceability ID is required.',
      }, { status: 400 });
    }

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(body.status);
    }
    if (body.vehicleNumber !== undefined) {
      updateFields.push('vehicle_number = ?');
      updateValues.push(body.vehicleNumber || null);
    }
    if (body.driverName !== undefined) {
      updateFields.push('driver_name = ?');
      updateValues.push(body.driverName || null);
    }
    if (body.driverContact !== undefined) {
      updateFields.push('driver_contact = ?');
      updateValues.push(body.driverContact || null);
    }
    if (body.expectedDeliveryDate !== undefined) {
      updateFields.push('expected_delivery_date = ?');
      updateValues.push(body.expectedDeliveryDate || null);
    }
    if (body.bottleIdsShipped !== undefined || body.bottle_ids_shipped !== undefined) {
      const rawBottleIds = body.bottleIdsShipped !== undefined ? body.bottleIdsShipped : body.bottle_ids_shipped;
      const normalizedBottleIds = normalizeTraceabilityIds(rawBottleIds);
      if (normalizedBottleIds.length === 0) {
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
      updateFields.push('bottle_ids_shipped = ?');
      updateValues.push(normalizedBottleIds.join(',') || null);
    }
    if (dispatchedAt !== undefined) {
      updateFields.push('dispatched_at = ?');
      updateValues.push(dispatchedAt || null);
    }
    if (deliveredAt !== undefined) {
      updateFields.push('delivered_at = ?');
      updateValues.push(deliveredAt || null);
    }

    if (updateFields.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the shipping_id for the WHERE clause
    updateValues.push(params.id);

    await db.query(
      `UPDATE shipping_schedules SET ${updateFields.join(', ')} WHERE shipping_id = ?`,
      updateValues
    );

    const updated: any = await db.query(
      'SELECT * FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    if (!updated || updated.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
        { status: 404 }
      );
    }

    if (newStatus === 'delivered' && currentStatus !== 'delivered') {
      await syncDeliveredOrderStatuses(db, dbType, params.id);
    }

    await syncShippingBottleTraceability(db, dbType, {
      ...updated[0],
      status: newStatus ?? updated[0].status,
      bottle_ids_shipped: updated[0].bottle_ids_shipped,
    });

    return NextResponse.json({
      success: true,
      data: mapShippingScheduleResponse(updated[0]),
      message: 'Shipment updated successfully',
    });
  } catch (error: any) {
    console.error('Update shipment error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update shipment' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const current: any = await db.query(
      'SELECT status FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
        { status: 404 }
      );
    }

    if (current[0].status === 'in_transit') {
      return NextResponse.json({
        success: false,
        message: 'Cannot delete a shipment while it is in transit.',
      }, { status: 400 });
    }

    await db.query(
      'DELETE FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    // Verify deletion
    const check: any = await db.query(
      'SELECT shipping_id FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    if (check && check.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found or could not be deleted' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Shipment deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete shipment error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete shipment' },
      { status: 500 }
    );
  }
}
