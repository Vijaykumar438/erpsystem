import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapCustomerOrderResponse } from '@/lib/utils/data-mapper';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import mysql from 'mysql2/promise';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
  try {
    // Verify authentication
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

    // Verify user can access this tenant's data
    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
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
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );
    
    if (orders.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapCustomerOrderResponse(orders[0]),
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch order',
    }, { status: 500 });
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
    // Verify authentication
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

    // Verify user can access this tenant's data
    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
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
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    // Build UPDATE query
    const updates: string[] = [];
    const values: any[] = [];

    if (body.customerName) { updates.push('customer_name = ?'); values.push(body.customerName); }
    if (body.deliveryLocation) { updates.push('delivery_location = ?'); values.push(body.deliveryLocation); }
    if (body.productCode) { updates.push('product_code = ?'); values.push(body.productCode); }
    if (body.quantity) { updates.push('quantity = ?'); values.push(body.quantity); }
    if (body.price) { updates.push('price = ?'); values.push(body.price); }
    if (body.tax !== undefined) { updates.push('tax = ?'); values.push(body.tax); }
    if (body.total) { updates.push('total = ?'); values.push(body.total); }
    if (body.paymentTerms) { updates.push('payment_terms = ?'); values.push(body.paymentTerms); }
    if (body.internalNotes !== undefined) { updates.push('internal_notes = ?'); values.push(body.internalNotes); }
    if (body.status) { updates.push('status = ?'); values.push(body.status); }
    
    updates.push('last_updated = NOW()');
    values.push(params.id);

    await connection.execute(
      `UPDATE customer_orders SET ${updates.join(', ')} WHERE customer_order_id = ?`,
      values
    );

    // Fetch updated order
    const [updated]: any = await connection.execute(
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'UPDATE',
      entityType: 'CustomerOrder',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      newValue: serializeForAudit(updated[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapCustomerOrderResponse(updated[0]),
      message: 'Order updated successfully',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to update order',
    }, { status: 500 });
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
    // Verify authentication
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

    // Verify user can access this tenant's data
    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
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
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    await connection.execute(
      'DELETE FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'CustomerOrder',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      message: 'Order deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to delete order',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

