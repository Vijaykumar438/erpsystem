import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapProductionOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import mysql from 'mysql2/promise';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const [orders]: any = await connection.execute(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (!orders || orders.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapProductionOrderResponse(orders[0]),
    });
  } catch (error: any) {
    console.error('Fetch production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch production order' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get current production order for audit log
    const [current]: any = await connection.execute(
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

    // Production Blocking Logic: Check for material shortages before starting production
    if (newStatus === 'in_progress' && currentStatus !== 'in_progress') {
      const [materialOrders]: any = await connection.execute(
        `SELECT material_order_id, material_code, shortage_flag, quantity_required, quantity_issued
         FROM material_orders 
         WHERE production_order_id = ? AND shortage_flag = TRUE`,
        [params.id]
      );

      if (materialOrders && materialOrders.length > 0) {
        const shortMaterials = materialOrders.map((mo: any) => ({
          materialCode: mo.material_code,
          materialOrderId: mo.material_order_id,
          shortageQty: mo.quantity_required - (mo.quantity_issued || 0),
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
    if (body.actualCycleTime !== undefined) {
      updateFields.push('actual_cycle_time = ?');
      updateValues.push(body.actualCycleTime || null);
    }

    // Always update last_updated
    updateFields.push('last_updated = CURRENT_TIMESTAMP');

    if (updateFields.length === 1) {
      // Only last_updated, no other fields to update
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the production_order_id for the WHERE clause
    updateValues.push(params.id);

    const [result]: any = await connection.execute(
      `UPDATE production_orders SET ${updateFields.join(', ')} WHERE production_order_id = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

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
  } finally {
    if (connection) await connection.end();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get current order for audit log
    const [current]: any = await connection.execute(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    const [result]: any = await connection.execute(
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
  } finally {
    if (connection) await connection.end();
  }
}
