import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapShippingScheduleResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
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

    // Convert undefined to null for SQL parameters
    const shippingId = body.shippingId !== undefined ? body.shippingId : `SHIP-${Date.now()}`;
    const salesOrderId = body.salesOrderId !== undefined ? body.salesOrderId : null;
    const customerOrderId = body.customerOrderId !== undefined ? (body.customerOrderId || null) : null;
    const productCode = body.productCode !== undefined ? (body.productCode || null) : null;
    const dispatchDate = body.dispatchDate !== undefined ? body.dispatchDate : null;
    const expectedDeliveryDate = body.expectedDeliveryDate !== undefined ? (body.expectedDeliveryDate || null) : null;
    const vehicleNumber = body.vehicleNumber !== undefined ? (body.vehicleNumber || null) : null;
    const driverName = body.driverName !== undefined ? (body.driverName || null) : null;
    const driverContact = body.driverContact !== undefined ? (body.driverContact || null) : null;
    const quantity = body.quantity !== undefined ? body.quantity : null;
    const destination = body.destination !== undefined ? body.destination : null;
    const bottleIdsShipped = body.bottleIdsShipped !== undefined ? (body.bottleIdsShipped || null) : null;
    const shippingNotes = body.shippingNotes !== undefined ? (body.shippingNotes || null) : null;
    const status = body.dispatchNow ? 'in_transit' : (body.status !== undefined ? (body.status || 'planned') : 'planned');
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;
    const dispatchedAt = body.dispatchNow ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null;

    await connection.execute(
      `INSERT INTO shipping_schedules (
        shipping_id, sales_order_id, customer_order_id, product_code,
        dispatch_date, expected_delivery_date, vehicle_number, driver_name,
        driver_contact, quantity, destination, bottle_ids_shipped,
        shipping_notes, status, created_by, dispatched_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        shippingId,
        salesOrderId,
        customerOrderId,
        productCode,
        dispatchDate,
        expectedDeliveryDate,
        vehicleNumber,
        driverName,
        driverContact,
        quantity,
        destination,
        bottleIdsShipped,
        shippingNotes,
        status,
        createdBy,
        dispatchedAt,
      ]
    );

    const [newShipment]: any = await connection.execute(
      'SELECT * FROM shipping_schedules ORDER BY created_at DESC LIMIT 1'
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'ShippingSchedule',
      entityId: shippingId,
      newValue: serializeForAudit(newShipment[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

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

