import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapShippingScheduleResponse } from '@/lib/utils/data-mapper';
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

    const [rows]: any = await connection.execute(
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

    // Get current shipment to check status change
    const [current]: any = await connection.execute(
      'SELECT status FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    const currentStatus = current[0]?.status;
    const newStatus = body.status;
    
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
    if (body.bottleIdsShipped !== undefined) {
      updateFields.push('bottle_ids_shipped = ?');
      updateValues.push(body.bottleIdsShipped || null);
    }
    if (dispatchedAt !== undefined) {
      updateFields.push('dispatched_at = ?');
      updateValues.push(dispatchedAt || null);
    }
    if (deliveredAt !== undefined) {
      updateFields.push('delivered_at = ?');
      updateValues.push(deliveredAt || null);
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
      `UPDATE shipping_schedules SET ${updateFields.join(', ')} WHERE shipping_id = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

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
      'DELETE FROM shipping_schedules WHERE shipping_id = ?',
      [params.id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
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
  } finally {
    if (connection) await connection.end();
  }
}
