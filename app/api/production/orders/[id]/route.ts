import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapProductionOrderResponse } from '@/lib/utils/data-mapper';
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

    const body = await request.json();
    const config = await getTenantDbConfig(tenantId);
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get current production order status
    const [current]: any = await connection.execute(
      'SELECT status FROM production_orders WHERE production_order_id = ?',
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

    // Convert undefined to null for SQL parameters
    const producedQty = body.producedQty !== undefined ? body.producedQty : null;
    const goodCount = body.goodCount !== undefined ? body.goodCount : null;
    const rejectCount = body.rejectCount !== undefined ? body.rejectCount : null;
    const status = body.status !== undefined ? body.status : null;
    const notes = body.notes !== undefined ? (body.notes || null) : null;
    const shiftId = body.shiftId !== undefined ? (body.shiftId || null) : null;
    const operatorName = body.operatorName !== undefined ? (body.operatorName || null) : null;
    const actualCycleTime = body.actualCycleTime !== undefined ? (body.actualCycleTime || null) : null;

    const [result]: any = await connection.execute(
      `UPDATE production_orders SET 
        produced_qty = COALESCE(?, produced_qty), 
        good_count = COALESCE(?, good_count), 
        reject_count = COALESCE(?, reject_count),
        status = COALESCE(?, status), 
        notes = COALESCE(?, notes), 
        shift_id = COALESCE(?, shift_id), 
        operator_name = COALESCE(?, operator_name),
        actual_cycle_time = COALESCE(?, actual_cycle_time), 
        last_updated = CURRENT_TIMESTAMP
       WHERE production_order_id = ?`,
      [
        producedQty,
        goodCount,
        rejectCount,
        status,
        notes,
        shiftId,
        operatorName,
        actualCycleTime,
        params.id,
      ]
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

    const [result]: any = await connection.execute(
      'DELETE FROM production_orders WHERE production_order_id = ?',
      [params.id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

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
