import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapShippingScheduleResponse } from '@/lib/utils/data-mapper';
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

    const [shipments]: any = await connection.execute(
      'SELECT * FROM shipping_schedules ORDER BY dispatch_date DESC'
    );

    // Map snake_case to camelCase
    const mappedShipments = shipments.map(mapShippingScheduleResponse);

    return NextResponse.json({
      success: true,
      data: mappedShipments,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch shipments error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch shipments',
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

    await connection.execute(
      `INSERT INTO shipping_schedules (
        shipping_id, sales_order_id, customer_order_id, product_code,
        dispatch_date, expected_delivery_date, vehicle_number, driver_name,
        driver_contact, quantity, destination, bottle_ids_shipped,
        shipping_notes, status, created_by, dispatched_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.shippingId || `SHIP-${Date.now()}`,
        body.salesOrderId,
        body.customerOrderId || null,
        body.productCode || null,
        body.dispatchDate,
        body.expectedDeliveryDate || null,
        body.vehicleNumber || null,
        body.driverName || null,
        body.driverContact || null,
        body.quantity,
        body.destination,
        body.bottleIdsShipped || null,
        body.shippingNotes || null,
        body.dispatchNow ? 'in_transit' : (body.status || 'planned'),
        body.createdBy || user.email,
        body.dispatchNow ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null,
      ]
    );

    const [newShipment]: any = await connection.execute(
      'SELECT * FROM shipping_schedules ORDER BY created_at DESC LIMIT 1'
    );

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
  } finally {
    if (connection) await connection.end();
  }
}

