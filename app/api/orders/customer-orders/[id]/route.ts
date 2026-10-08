import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapCustomerOrderResponse } from '@/lib/utils/data-mapper';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

async function getBlockingHierarchyForCustomerOrder(db: any, customerOrderId: string) {
  const hierarchyRows: any = await db.query(
    `SELECT so.sales_order_id, po.production_order_id
     FROM sales_orders so
     LEFT JOIN production_orders po
       ON po.sales_order_id = so.sales_order_id
      AND po.status <> 'cancelled'
     WHERE so.customer_order_id = ?
     ORDER BY so.created_at DESC, po.created_at DESC`,
    [customerOrderId]
  );

  return hierarchyRows && hierarchyRows.length > 0
    ? hierarchyRows[0]
    : null;
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete customer orders');
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    const orders: any = await db.query(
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
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    // Get current order for audit log
    const current: any = await db.query(
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    const currentStatus = String(current[0]?.status || '').toLowerCase();
    const isOrderLocked = ['approved', 'in_production', 'completed'].includes(currentStatus);
    const protectedFieldChanges: string[] = [];

    if (isOrderLocked) {
      if (body.productCode !== undefined && String(body.productCode) !== String(current[0]?.product_code)) {
        protectedFieldChanges.push('product');
      }
      if (body.quantity !== undefined && Number(body.quantity) !== Number(current[0]?.quantity)) {
        protectedFieldChanges.push('quantity');
      }
      if (body.price !== undefined && Number(body.price) !== Number(current[0]?.price)) {
        protectedFieldChanges.push('price');
      }
      if (protectedFieldChanges.length > 0) {
        return NextResponse.json({
          success: false,
          message: `Approved customer orders cannot change ${protectedFieldChanges.join(', ')}. Please create a new order if the quantity or product needs to change.`,
        }, { status: 400 });
      }
    }

    // Build UPDATE query
    const updates: string[] = [];
    const values: any[] = [];

    if (body.customerName !== undefined) { updates.push('customer_name = ?'); values.push(body.customerName); }
    if (body.deliveryLocation !== undefined) { updates.push('delivery_location = ?'); values.push(body.deliveryLocation); }
    if (body.productCode !== undefined) { updates.push('product_code = ?'); values.push(body.productCode); }
    if (body.quantity !== undefined) { updates.push('quantity = ?'); values.push(body.quantity); }
    if (body.price !== undefined) { updates.push('price = ?'); values.push(body.price); }
    if (body.tax !== undefined) { updates.push('tax = ?'); values.push(body.tax); }
    if (body.total !== undefined) { updates.push('total = ?'); values.push(body.total); }
    if (body.internalNotes !== undefined) { updates.push('internal_notes = ?'); values.push(body.internalNotes); }
    if (body.status !== undefined) { updates.push('status = ?'); values.push(body.status); }
    
    // Use database-specific timestamp function
    const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'NOW()';
    updates.push(`last_updated = ${timestampFunction}`);
    values.push(params.id);

    await db.query(
      `UPDATE customer_orders SET ${updates.join(', ')} WHERE customer_order_id = ?`,
      values
    );

    // Fetch updated order
    const updated: any = await db.query(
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
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete customer orders');
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    // Get current order for audit log
    const current: any = await db.query(
      'SELECT * FROM customer_orders WHERE customer_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Order not found' },
        { status: 404 }
      );
    }

    const isInProduction = current[0]?.status === 'in_production';
    if (!isInProduction) {
      const blockingHierarchy = await getBlockingHierarchyForCustomerOrder(db, params.id);
      if (blockingHierarchy) {
        const blockingMessage = blockingHierarchy.production_order_id
          ? `Cannot delete customer order ${params.id} because sales order ${blockingHierarchy.sales_order_id} has production order ${blockingHierarchy.production_order_id} below this hierarchy. Delete or cancel the production order first.`
          : `Cannot delete customer order ${params.id} because sales order ${blockingHierarchy.sales_order_id} exists below this hierarchy. Delete the sales order first.`;

        return NextResponse.json(
          {
            success: false,
            message: blockingMessage,
            error: 'HIERARCHY_DELETE_BLOCKED',
            hierarchy: {
              customerOrderId: params.id,
              salesOrderId: blockingHierarchy.sales_order_id,
              productionOrderId: blockingHierarchy.production_order_id || null,
            },
          },
          { status: 409 }
        );
      }
    }

    await db.query(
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
  }
}

