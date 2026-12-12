import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapSalesOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

async function getCustomerOrderQuantity(db: any, customerOrderId: string) {
  const customerOrders: any = await db.query(
    'SELECT quantity FROM customer_orders WHERE customer_order_id = ?',
    [customerOrderId]
  );

  if (!customerOrders || customerOrders.length === 0) {
    return null;
  }

  return customerOrders[0].quantity;
}

async function getCustomerOrderDeliveryDate(db: any, customerOrderId: string) {
  const customerOrders: any = await db.query(
    'SELECT delivery_date FROM customer_orders WHERE customer_order_id = ?',
    [customerOrderId]
  );

  if (!customerOrders || customerOrders.length === 0) {
    return null;
  }

  return customerOrders[0].delivery_date || null;
}

const SALES_ORDER_ID_PATTERN = /^SO-(\d+)$/;
const DUPLICATE_KEY_ERROR_PATTERN = /duplicate key|primary key constraint/i;

async function getNextSalesOrderId(db: any) {
  const existingOrders: any = await db.query(
    "SELECT sales_order_id FROM sales_orders WHERE sales_order_id LIKE 'SO-%'"
  );

  const maxSequence = Array.isArray(existingOrders)
    ? existingOrders.reduce((max: number, row: any) => {
        const match = SALES_ORDER_ID_PATTERN.exec(String(row?.sales_order_id || '').trim());
        if (!match) {
          return max;
        }

        const sequence = Number(match[1]);
        return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
      }, 0)
    : 0;

  return `SO-${String(maxSequence + 1).padStart(3, '0')}`;
}

function isDuplicateKeyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || '');
  return DUPLICATE_KEY_ERROR_PATTERN.test(message);
}

function validateSalesOrderDueDate(dueDate: string | null | undefined) {
  if (!dueDate) {
    return null;
  }

  const due = new Date(dueDate);
  if (Number.isNaN(due.getTime())) {
    return 'Due date is invalid.';
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  if (due.getTime() < todayStart.getTime()) {
    return 'Due date cannot be before today.';
  }

  return null;
}

export async function GET(request: NextRequest) {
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
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const orders: any = await db.query(
      'SELECT * FROM sales_orders ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapSalesOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch sales orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch sales orders',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

      if (!body.customerOrderId) {
        return NextResponse.json({
          success: false,
          message: 'Customer Order is required',
        }, { status: 400 });
      }

      const customerOrderQuantity = await getCustomerOrderQuantity(db, body.customerOrderId);
      if (customerOrderQuantity === null) {
        return NextResponse.json({
          success: false,
          message: 'Selected customer order was not found',
        }, { status: 404 });
      }

      const customerOrderDeliveryDate = await getCustomerOrderDeliveryDate(db, body.customerOrderId);

    const requestedSalesOrderId = typeof body.salesOrderId === 'string' && body.salesOrderId.trim().length > 0
      ? body.salesOrderId.trim()
      : null;
    let salesOrderId = requestedSalesOrderId || await getNextSalesOrderId(db);

    // Convert undefined to null for SQL parameters
    const customerOrderId = body.customerOrderId !== undefined ? body.customerOrderId : null;
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const productDescription = body.productDescription !== undefined ? (body.productDescription || null) : null;
    const quantity = customerOrderQuantity;
    // Keep the legacy NOT NULL database column populated without exposing plant selection in Sales Orders.
    const manufacturingPlant = body.manufacturingPlant || 'Not specified';
    const dueDate = body.dueDate !== undefined ? (body.dueDate || customerOrderDeliveryDate || null) : (customerOrderDeliveryDate || null);
    const dueDateValidationError = validateSalesOrderDueDate(dueDate);
    if (dueDateValidationError) {
      return NextResponse.json({
        success: false,
        message: dueDateValidationError,
      }, { status: 400 });
    }
    const transportMode = body.transportMode !== undefined ? (body.transportMode || null) : null;
    const priority = body.priority !== undefined ? (body.priority || 'normal') : 'normal';
    const productionNotes = body.productionNotes !== undefined ? (body.productionNotes || null) : null;
    const status = body.status !== undefined ? (body.status || 'pending') : 'pending';
    const approvedBy = body.approvedBy !== undefined ? (body.approvedBy || null) : null;
    const approvalDate = body.approvalDate !== undefined ? (body.approvalDate || null) : null;
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

    const insertValues = [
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
    ];

    let inserted = false;
    const maxInsertAttempts = requestedSalesOrderId ? 1 : 5;

    for (let attempt = 0; attempt < maxInsertAttempts; attempt += 1) {
      try {
        await db.query(
          `INSERT INTO sales_orders (
            sales_order_id, customer_order_id, product_code, product_description, quantity,
            manufacturing_plant, due_date, transport_mode, priority,
            production_notes, status, approved_by, approval_date, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [salesOrderId, ...insertValues]
        );
        inserted = true;
        break;
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }

        if (requestedSalesOrderId) {
          return NextResponse.json({
            success: false,
            message: `Sales Order ID ${requestedSalesOrderId} already exists.`,
          }, { status: 409 });
        }

        if (attempt === maxInsertAttempts - 1) {
          return NextResponse.json({
            success: false,
            message: 'Failed to generate a unique Sales Order ID. Please try again.',
          }, { status: 409 });
        }

        salesOrderId = await getNextSalesOrderId(db);
      }
    }

    if (!inserted) {
      return NextResponse.json({
        success: false,
        message: 'Failed to create sales order.',
      }, { status: 500 });
    }

    // Translate LIMIT for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    const selectQuery = translateQuery(
      'SELECT * FROM sales_orders ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const newOrder: any = await db.query(selectQuery);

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
  }
}

