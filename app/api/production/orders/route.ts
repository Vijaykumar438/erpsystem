import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapProductionOrderResponse } from '@/lib/utils/data-mapper';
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

    const [orders]: any = await connection.execute(
      'SELECT * FROM production_orders ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapProductionOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch production orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch production orders',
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

    await connection.execute(
      `INSERT INTO production_orders (
        sales_order_id, product_code, planned_qty, produced_qty,
        good_count, reject_count, start_date, end_date, tact_time,
        production_line, priority, notes, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.salesOrderId,
        body.productCode,
        body.plannedQty,
        body.producedQty || 0,
        body.goodCount || 0,
        body.rejectCount || 0,
        body.startDate,
        body.endDate,
        body.tactTime || null,
        body.productionLine || null,
        body.priority || 'normal',
        body.notes || null,
        body.status || 'draft',
        body.createdBy || user.email,
      ]
    );

    const [newOrder]: any = await connection.execute(
      'SELECT * FROM production_orders ORDER BY created_at DESC LIMIT 1'
    );

    return NextResponse.json({
      success: true,
      data: mapProductionOrderResponse(newOrder[0]),
      message: 'Production order created successfully',
    });
  } catch (error: any) {
    console.error('Create production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create production order' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}
