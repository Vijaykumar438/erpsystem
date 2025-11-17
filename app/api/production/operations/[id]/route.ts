import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapOperationResponse } from '@/lib/utils/data-mapper';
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

    const [operations]: any = await connection.execute(
      'SELECT * FROM operations WHERE operation_id = ?',
      [params.id]
    );

    if (!operations || operations.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapOperationResponse(operations[0]),
    });
  } catch (error: any) {
    console.error('Fetch operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch operation' },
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

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.productionOrderId !== undefined) {
      updateFields.push('production_order_id = ?');
      updateValues.push(body.productionOrderId || null);
    }
    if (body.stationId !== undefined) {
      updateFields.push('station_id = ?');
      updateValues.push(body.stationId || null);
    }
    if (body.operatorName !== undefined) {
      updateFields.push('operator_name = ?');
      updateValues.push(body.operatorName || null);
    }
    if (body.startTime !== undefined) {
      updateFields.push('start_time = ?');
      updateValues.push(body.startTime || null);
    }
    if (body.endTime !== undefined) {
      updateFields.push('end_time = ?');
      updateValues.push(body.endTime || null);
    }
    if (body.plannedCycleTime !== undefined) {
      updateFields.push('planned_cycle_time = ?');
      updateValues.push(body.plannedCycleTime || null);
    }
    if (body.actualCycleTime !== undefined) {
      updateFields.push('actual_cycle_time = ?');
      updateValues.push(body.actualCycleTime || null);
    }
    if (body.status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(body.status || null);
    }
    if (body.downtimeMinutes !== undefined) {
      updateFields.push('downtime_minutes = ?');
      updateValues.push(body.downtimeMinutes || null);
    }

    // Always update last_updated
    updateFields.push('last_updated = CURRENT_TIMESTAMP');
    updateValues.push(params.id);

    if (updateFields.length === 1) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    const [result]: any = await connection.execute(
      `UPDATE operations SET ${updateFields.join(', ')} WHERE operation_id = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM operations WHERE operation_id = ?',
      [params.id]
    );

    return NextResponse.json({
      success: true,
      data: mapOperationResponse(updated[0]),
      message: 'Operation updated successfully',
    });
  } catch (error: any) {
    console.error('Update operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update operation' },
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
      'DELETE FROM operations WHERE operation_id = ?',
      [params.id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Operation deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete operation' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

