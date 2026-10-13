import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapCustomerOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';

const CUSTOMER_ORDER_ID_PATTERN = /^CO-(\d+)$/;
const DUPLICATE_KEY_ERROR_PATTERN = /duplicate key|primary key constraint/i;

async function getNextCustomerOrderId(db: any) {
  const existingOrders: any = await db.query(
    "SELECT customer_order_id FROM customer_orders WHERE customer_order_id LIKE 'CO-%'"
  );

  const maxSequence = Array.isArray(existingOrders)
    ? existingOrders.reduce((max: number, row: any) => {
        const match = CUSTOMER_ORDER_ID_PATTERN.exec(String(row?.customer_order_id || '').trim());
        if (!match) {
          return max;
        }

        const sequence = Number(match[1]);
        return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
      }, 0)
    : 0;

  return `CO-${String(maxSequence + 1).padStart(3, '0')}`;
}

function isDuplicateKeyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || '');
  return DUPLICATE_KEY_ERROR_PATTERN.test(message);
}

function validateCustomerOrderDates(orderDate: string | null | undefined, deliveryDate: string | null | undefined) {
  if (!orderDate || !deliveryDate) {
    return null;
  }

  const order = new Date(orderDate);
  const delivery = new Date(deliveryDate);

  if (Number.isNaN(order.getTime()) || Number.isNaN(delivery.getTime())) {
    return 'Customer order dates are invalid.';
  }

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  if (order.getTime() < todayStart.getTime()) {
    return 'Order date cannot be in the past.';
  }

  if (delivery.getTime() < todayStart.getTime()) {
    return 'Delivery date cannot be in the past.';
  }

  if (delivery.getTime() < order.getTime()) {
    return 'Delivery date must be on or after the order date.';
  }

  return null;
}

export async function GET(request: NextRequest) {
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

    // Get tenant's database config from Neon
    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const orders: any = await db.query(
      'SELECT * FROM customer_orders ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapCustomerOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch orders',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    // Get tenant's database config
    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    let orderId = await getNextCustomerOrderId(db);

    // Convert undefined to null for SQL parameters
    const customerName = body.customerName !== undefined ? body.customerName : null;
    const orderDate = body.orderDate !== undefined ? body.orderDate : null;
    const deliveryDate = body.deliveryDate !== undefined ? body.deliveryDate : null;
    const dateValidationError = validateCustomerOrderDates(orderDate, deliveryDate);
    if (dateValidationError) {
      return NextResponse.json({
        success: false,
        message: dateValidationError,
      }, { status: 400 });
    }
    const deliveryLocation = body.deliveryLocation !== undefined ? body.deliveryLocation : null;
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const quantity = body.quantity !== undefined ? body.quantity : null;
    const price = body.price !== undefined ? body.price : null;
    const tax = body.tax !== undefined ? body.tax : 0;
    const total = body.total !== undefined ? body.total : null;
    const internalNotes = body.internalNotes !== undefined ? (body.internalNotes || null) : null;
    const createdBy = body.createdBy !== undefined ? body.createdBy : null;

    const insertValues = [
      customerName,
      orderDate,
      deliveryDate,
      deliveryLocation,
      productCode,
      quantity,
      price,
      tax,
      total,
      '',
      internalNotes,
      'draft',
      createdBy,
    ];

    let inserted = false;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        await db.query(
          `INSERT INTO customer_orders (
            customer_order_id, customer_name, order_date, delivery_date,
            delivery_location, product_code, quantity, price, tax, total,
            payment_terms, internal_notes, status, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [orderId, ...insertValues]
        );
        inserted = true;
        break;
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }

        if (attempt === 4) {
          return NextResponse.json({
            success: false,
            message: 'Failed to generate a unique Customer Order ID. Please try again.',
          }, { status: 409 });
        }

        orderId = await getNextCustomerOrderId(db);
      }
    }

    if (!inserted) {
      return NextResponse.json({
        success: false,
        message: 'Failed to create customer order.',
      }, { status: 500 });
    }

    // Fetch the created order
    const newOrder: any = await db.query(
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
  }
}

