import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapSalesOrderResponse } from '@/lib/utils/data-mapper';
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

    const [orders]: any = await connection.execute(
      'SELECT * FROM sales_orders ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapSalesOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch sales orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch sales orders',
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

    // Generate sales order ID if not provided
    const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM sales_orders');
    const count = existing[0]?.count || 0;
    const salesOrderId = body.salesOrderId || `SO-${String(count + 1).padStart(3, '0')}`;

    // Convert undefined to null for SQL parameters
    const customerOrderId = body.customerOrderId !== undefined ? body.customerOrderId : null;
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const productDescription = body.productDescription !== undefined ? (body.productDescription || null) : null;
    const quantity = body.quantity !== undefined ? body.quantity : null;
    const manufacturingPlant = body.manufacturingPlant !== undefined ? (body.manufacturingPlant || null) : null;
    const dueDate = body.dueDate !== undefined ? body.dueDate : null;
    const transportMode = body.transportMode !== undefined ? (body.transportMode || null) : null;
    const priority = body.priority !== undefined ? (body.priority || 'normal') : 'normal';
    const productionNotes = body.productionNotes !== undefined ? (body.productionNotes || null) : null;
    const status = body.status !== undefined ? (body.status || 'pending') : 'pending';
    const approvedBy = body.approvedBy !== undefined ? (body.approvedBy || null) : null;
    const approvalDate = body.approvalDate !== undefined ? (body.approvalDate || null) : null;
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

    await connection.execute(
      `INSERT INTO sales_orders (
        sales_order_id, customer_order_id, product_code, product_description, quantity,
        manufacturing_plant, due_date, transport_mode, priority,
        production_notes, status, approved_by, approval_date, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        salesOrderId,
        customerOrderId,
        productCode,
        productDescription,
        quantity,
        manufacturingPlant,
        dueDate,
        transportMode,
        priority,
        productionNotes,
        status,
        approvedBy,
        approvalDate,
        createdBy,
      ]
    );

    const [newOrder]: any = await connection.execute(
      'SELECT * FROM sales_orders ORDER BY created_at DESC LIMIT 1'
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'SalesOrder',
      entityId: salesOrderId,
      newValue: serializeForAudit(newOrder[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapSalesOrderResponse(newOrder[0]),
      message: 'Sales order created successfully',
    });
  } catch (error: any) {
    console.error('Create sales order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create sales order' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

