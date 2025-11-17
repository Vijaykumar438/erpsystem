import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapOperationResponse } from '@/lib/utils/data-mapper';
import mysql from 'mysql2/promise';

export async function GET(request: NextRequest) {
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

    const productionOrderId = request.nextUrl.searchParams.get('productionOrderId');
    let query = 'SELECT * FROM operations ORDER BY created_at DESC';
    let params: any[] = [];

    if (productionOrderId) {
      query = 'SELECT * FROM operations WHERE production_order_id = ? ORDER BY created_at DESC';
      params = [productionOrderId];
    }

    const [operations]: any = await connection.execute(query, params);

    // Map snake_case to camelCase
    const mappedOperations = operations.map(mapOperationResponse);

    return NextResponse.json({
      success: true,
      data: mappedOperations,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch operations error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch operations',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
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

    // Generate operation ID if not provided
    const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM operations');
    const count = existing[0]?.count || 0;
    const operationId = body.operationId || `OP-${String(count + 1).padStart(3, '0')}`;

    // Convert undefined to null for SQL parameters
    const productionOrderId = body.productionOrderId !== undefined ? (body.productionOrderId || null) : null;
    const stationId = body.stationId !== undefined ? (body.stationId || null) : null;
    const operatorName = body.operatorName !== undefined ? (body.operatorName || null) : null;
    const startTime = body.startTime !== undefined ? (body.startTime || null) : null;
    const endTime = body.endTime !== undefined ? (body.endTime || null) : null;
    const plannedCycleTime = body.plannedCycleTime !== undefined ? (body.plannedCycleTime || null) : null;
    const actualCycleTime = body.actualCycleTime !== undefined ? (body.actualCycleTime || null) : null;
    const status = body.status !== undefined ? (body.status || null) : null;
    const downtimeMinutes = body.downtimeMinutes !== undefined ? (body.downtimeMinutes || null) : null;

    await connection.execute(
      `INSERT INTO operations (
        operation_id, production_order_id, station_id, operator_name,
        start_time, end_time, planned_cycle_time, actual_cycle_time,
        status, downtime_minutes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        operationId,
        productionOrderId,
        stationId,
        operatorName,
        startTime,
        endTime,
        plannedCycleTime,
        actualCycleTime,
        status,
        downtimeMinutes,
      ]
    );

    const [newOperation]: any = await connection.execute(
      'SELECT * FROM operations WHERE operation_id = ?',
      [operationId]
    );

    return NextResponse.json({
      success: true,
      data: mapOperationResponse(newOperation[0]),
      message: 'Operation created successfully',
    });
  } catch (error: any) {
    console.error('Create operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create operation' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

