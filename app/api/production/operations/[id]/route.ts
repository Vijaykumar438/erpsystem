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

    const [result]: any = await connection.execute(
      `UPDATE operations SET 
        production_order_id = ?, station_id = ?, operator_name = ?,
        start_time = ?, end_time = ?, planned_cycle_time = ?,
        actual_cycle_time = ?, status = ?, downtime_minutes = ?
       WHERE operation_id = ?`,
      [
        body.productionOrderId || null,
        body.stationId || null,
        body.operatorName || null,
        body.startTime || null,
        body.endTime || null,
        body.plannedCycleTime || null,
        body.actualCycleTime || null,
        body.status || null,
        body.downtimeMinutes || null,
        params.id,
      ]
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

