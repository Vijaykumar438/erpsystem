import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapCustomerOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import mysql from 'mysql2/promise';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';

export async function GET(request: NextRequest) {
  let connection;
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const tenantId = request.nextUrl.searchParams.get('tenantId');
    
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

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Get tenant's MySQL config from Neon
    const config = await getTenantDbConfig(tenantId);
    
    // Create fresh connection (better for free MySQL hosts)
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const [orders]: any = await connection.execute(
      'SELECT * FROM customer_orders ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapCustomerOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch orders',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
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

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Get tenant's MySQL config
    const config = await getTenantDbConfig(tenantId);
    
    // Create fresh connection
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get existing count for ID generation
    const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders');
    const count = existing[0]?.count || 0;
    const orderId = `CO-${String(count + 1).padStart(3, '0')}`;

    // Convert undefined to null for SQL parameters
    const customerName = body.customerName !== undefined ? body.customerName : null;
    const orderDate = body.orderDate !== undefined ? body.orderDate : null;
    const deliveryDate = body.deliveryDate !== undefined ? body.deliveryDate : null;
    const deliveryLocation = body.deliveryLocation !== undefined ? body.deliveryLocation : null;
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const quantity = body.quantity !== undefined ? body.quantity : null;
    const price = body.price !== undefined ? body.price : null;
    const tax = body.tax !== undefined ? body.tax : null;
    const total = body.total !== undefined ? body.total : null;
    const paymentTerms = body.paymentTerms !== undefined ? body.paymentTerms : null;
    const internalNotes = body.internalNotes !== undefined ? (body.internalNotes || null) : null;
    const createdBy = body.createdBy !== undefined ? body.createdBy : null;

    // Insert into tenant's MySQL
    await connection.execute(
      `INSERT INTO customer_orders (
        customer_order_id, customer_name, order_date, delivery_date,
        delivery_location, product_code, quantity, price, tax, total,
        payment_terms, internal_notes, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        orderId,
        customerName,
        orderDate,
        deliveryDate,
        deliveryLocation,
        productCode,
        quantity,
        price,
        tax,
        total,
        paymentTerms,
        internalNotes,
        'draft',
        createdBy,
      ]
    );

    // Fetch the created order
    const [newOrder]: any = await connection.execute(
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [orderId]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'CustomerOrder',
      entityId: orderId,
      newValue: serializeForAudit(newOrder[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapCustomerOrderResponse(newOrder[0]),
      message: 'Order created successfully',
    });
  } catch (error: any) {
    console.error('Create order error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to create order',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

