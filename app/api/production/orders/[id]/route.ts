import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapProductionOrderResponse } from '@/lib/utils/data-mapper';
import { syncProductionOrderProducedQtyFromScada } from '@/lib/utils/production-progress';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

async function getBlockingOperationForProductionOrder(db: any, productionOrderId: string) {
  const operations: any = await db.query(
    `SELECT operation_id
     FROM operations
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?
       AND status <> 'cancelled'
     ORDER BY created_at DESC`,
    [productionOrderId]
  );

  return operations && operations.length > 0
    ? operations[0]
    : null;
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

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    const orders: any = await db.query(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (!orders || orders.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    const order = orders[0];
    const orderStatus = String(order?.status || '').trim().toLowerCase();
    if (['in_progress', 'quality_check', 'completed'].includes(orderStatus)) {
      const dbType = detectDatabaseType(config.dbPort);
      const refreshedProducedQty = await syncProductionOrderProducedQtyFromScada(
        db,
        dbType,
        String(order.production_order_id)
      );

      if (refreshedProducedQty !== null) {
        order.produced_qty = refreshedProducedQty;
      }
    }

    return NextResponse.json({
      success: true,
      data: mapProductionOrderResponse(order),
    });
  } catch (error: any) {
    console.error('Fetch production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch production order' },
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
    const dbType = detectDatabaseType(config.dbPort);

    // Get current production order for audit log
    const current: any = await db.query(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    const currentStatus = current[0]?.status;
    const newStatus = body.status;

    // Production Blocking Logic: materials must be issued before starting production
    if (newStatus === 'in_progress' && currentStatus !== 'in_progress') {
      const materialOrders: any = await db.query(
        `SELECT material_order_id, material_code, quantity_required, quantity_issued, status, shortage_flag
         FROM material_orders
         WHERE production_order_id = ?`,
        [params.id]
      );

      const missingMaterialIssues = (materialOrders || []).filter((mo: any) => {
        const quantityRequired = Number(mo.quantity_required || 0);
        const quantityIssued = Number(mo.quantity_issued || 0);
        return mo.status !== 'issued' || quantityIssued < quantityRequired;
      });

      if (missingMaterialIssues.length > 0) {
        const shortMaterials = missingMaterialIssues.map((mo: any) => ({
          materialCode: mo.material_code,
          materialOrderId: mo.material_order_id,
          quantityRequired: Number(mo.quantity_required || 0),
          quantityIssued: Number(mo.quantity_issued || 0),
          shortageQty: Math.max(Number(mo.quantity_required || 0) - Number(mo.quantity_issued || 0), 0),
        }));

        return NextResponse.json({
          success: false,
          message: 'Materials must be issued before production can start.',
          error: 'PRODUCTION_BLOCKED',
          shortMaterials,
        }, { status: 400 });
      }

      const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
      const shortageMaterialOrders: any = await db.query(
        `SELECT material_order_id, material_code, shortage_flag, quantity_required, quantity_issued
         FROM material_orders 
         WHERE production_order_id = ? AND shortage_flag = ${booleanValue}`,
        [params.id]
      );

      if (shortageMaterialOrders && shortageMaterialOrders.length > 0) {
        const shortMaterials = shortageMaterialOrders.map((mo: any) => ({
          materialCode: mo.material_code,
          materialOrderId: mo.material_order_id,
          shortageQty: Math.max(Number(mo.quantity_required || 0) - Number(mo.quantity_issued || 0), 0),
        }));

        return NextResponse.json({
          success: false,
          message: 'Cannot start production: Material shortage detected',
          error: 'PRODUCTION_BLOCKED',
          shortMaterials,
        }, { status: 400 });
      }
    }

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.producedQty !== undefined) {
      updateFields.push('produced_qty = ?');
      updateValues.push(body.producedQty);
    }
    if (body.goodCount !== undefined) {
      updateFields.push('good_count = ?');
      updateValues.push(body.goodCount);
    }
    if (body.rejectCount !== undefined) {
      updateFields.push('reject_count = ?');
      updateValues.push(body.rejectCount);
    }
    if (body.status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(body.status);
    }
    if (body.notes !== undefined) {
      updateFields.push('notes = ?');
      updateValues.push(body.notes || null);
    }
    if (body.shiftId !== undefined) {
      updateFields.push('shift_id = ?');
      updateValues.push(body.shiftId || null);
    }
    if (body.operatorName !== undefined) {
      updateFields.push('operator_name = ?');
      updateValues.push(body.operatorName || null);
    }
    if (body.startDate !== undefined) {
      updateFields.push('start_date = ?');
      updateValues.push(body.startDate || null);
    }
    if (body.endDate !== undefined) {
      updateFields.push('end_date = ?');
      updateValues.push(body.endDate || null);
    }
    if (body.actualCycleTime !== undefined) {
      updateFields.push('actual_cycle_time = ?');
      updateValues.push(body.actualCycleTime || null);
    }

    if (body.startDate !== undefined || body.endDate !== undefined) {
      const nextStartDate = body.startDate !== undefined ? (body.startDate || null) : current[0]?.start_date ?? null;
      const nextEndDate = body.endDate !== undefined ? (body.endDate || null) : current[0]?.end_date ?? null;
      const dateRangeValidationError = validateProductionDateRange(nextStartDate, nextEndDate);
      if (dateRangeValidationError) {
        return NextResponse.json({
          success: false,
          message: dateRangeValidationError,
        }, { status: 400 });
      }
    }

    // Always update last_updated (database-specific)
    const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
    updateFields.push(`last_updated = ${timestampFunction}`);

    if (updateFields.length === 1) {
      // Only last_updated, no other fields to update
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the production_order_id for the WHERE clause
    updateValues.push(params.id);

    await db.query(
      `UPDATE production_orders SET ${updateFields.join(', ')} WHERE production_order_id = ?`,
      updateValues
    );

    const updated: any = await db.query(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (!updated || updated.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'UPDATE',
      entityType: 'ProductionOrder',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      newValue: serializeForAudit(updated[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapProductionOrderResponse(updated[0]),
      message: 'Production order updated successfully',
    });
  } catch (error: any) {
    console.error('Update production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update production order' },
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete production orders');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    // Get current order for audit log
    const current: any = await db.query(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    const blockingOperation = await getBlockingOperationForProductionOrder(db, params.id);
    if (blockingOperation) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete production order ${params.id} because operation ${blockingOperation.operation_id} exists below this hierarchy. Delete or cancel the operation first.`,
          error: 'HIERARCHY_DELETE_BLOCKED',
          hierarchy: {
            productionOrderId: params.id,
            operationId: blockingOperation.operation_id,
          },
        },
        { status: 409 }
      );
    }

    await db.query(
      'DELETE FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'ProductionOrder',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      message: 'Production order deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete production order' },
      { status: 500 }
    );
  }
}
