import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapSalesOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

async function getCustomerOrderQuantity(db: any, customerOrderId: string | null | undefined) {
  if (!customerOrderId) {
    return null;
  }

  const customerOrders: any = await db.query(
    'SELECT quantity FROM customer_orders WHERE customer_order_id = ?',
    [customerOrderId]
  );

  if (!customerOrders || customerOrders.length === 0) {
    return null;
  }

  return customerOrders[0].quantity;
}

async function getBlockingProductionOrderForSalesOrder(db: any, salesOrderId: string) {
  const productionOrders: any = await db.query(
    `SELECT production_order_id
     FROM production_orders
     WHERE sales_order_id = ?
       AND status <> 'cancelled'
     ORDER BY created_at DESC`,
    [salesOrderId]
  );

  return productionOrders && productionOrders.length > 0
    ? productionOrders[0]
    : null;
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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete sales orders');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    const orders: any = await db.query(
      'SELECT * FROM sales_orders WHERE sales_order_id = ?',
      [params.id]
    );

    if (!orders || orders.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapSalesOrderResponse(orders[0]),
    });
  } catch (error: any) {
    console.error('Fetch sales order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch sales order' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Get current order to check status change
    const current: any = await db.query(
      `SELECT sales_order_id, customer_order_id, status, product_code, quantity, due_date
       FROM sales_orders
       WHERE sales_order_id = ?`,
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    const currentStatus = current[0]?.status;
    const newStatus = body.status;

    const customerOrderQuantity = await getCustomerOrderQuantity(db, current[0]?.customer_order_id);
    if (customerOrderQuantity === null) {
      return NextResponse.json(
        { success: false, message: 'Linked customer order not found' },
        { status: 404 }
      );
    }

    if (body.dueDate !== undefined) {
      const dueDateValidationError = validateSalesOrderDueDate(body.dueDate || null);
      if (dueDateValidationError) {
        return NextResponse.json({
          success: false,
          message: dueDateValidationError,
        }, { status: 400 });
      }
    }
    
    // Sales Order Approval Validation: Require approved_by and approval_date when status changes to "approved"
    let approvedBy = body.approvedBy;
    let approvalDate = body.approvalDate;
    if (newStatus === 'approved' && currentStatus !== 'approved') {
      // Validate approval fields are provided
      if (!approvedBy) {
        return NextResponse.json(
          {
            success: false,
            message: 'Approved By is required before approving order',
          },
          { status: 400 }
        );
      }
      if (!approvalDate) {
        return NextResponse.json(
          {
            success: false,
            message: 'Approval Date is required before approving order',
          },
          { status: 400 }
        );
      }
    }

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(body.status);
    }
    if (body.dueDate !== undefined) {
      updateFields.push('due_date = ?');
      updateValues.push(body.dueDate || null);
    }
    if (body.priority !== undefined) {
      updateFields.push('priority = ?');
      updateValues.push(body.priority);
    }
    if (body.productionNotes !== undefined) {
      updateFields.push('production_notes = ?');
      updateValues.push(body.productionNotes || null);
    }
    if (body.quantity !== undefined && body.quantity !== current[0]?.quantity && body.quantity !== customerOrderQuantity) {
      return NextResponse.json(
        {
          success: false,
          message: 'Sales order quantity cannot be modified manually. It must match the linked customer order.',
        },
        { status: 400 }
      );
    }
    if (approvedBy !== undefined) {
      updateFields.push('approved_by = ?');
      updateValues.push(approvedBy || null);
    }
    if (approvalDate !== undefined) {
      updateFields.push('approval_date = ?');
      updateValues.push(approvalDate || null);
    }

    // Always update last_updated (database-specific)
    const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
    updateFields.push(`last_updated = ${timestampFunction}`);

    if (updateFields.length === 1) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the sales_order_id for the WHERE clause
    updateValues.push(params.id);

    await db.query(
      `UPDATE sales_orders SET ${updateFields.join(', ')} WHERE sales_order_id = ?`,
      updateValues
    );

    const updated: any = await db.query(
      'SELECT * FROM sales_orders WHERE sales_order_id = ?',
      [params.id]
    );

    if (!updated || updated.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'UPDATE',
      entityType: 'SalesOrder',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      newValue: serializeForAudit(updated[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapSalesOrderResponse(updated[0]),
      message: 'Sales order updated successfully',
    });
  } catch (error: any) {
    console.error('Update sales order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update sales order' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete sales orders');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    // Get current order for audit log
    const current: any = await db.query(
      'SELECT * FROM sales_orders WHERE sales_order_id = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    const isInProduction = current[0]?.status === 'in_production';
    if (!isInProduction) {
      const blockingProductionOrder = await getBlockingProductionOrderForSalesOrder(db, params.id);
      if (blockingProductionOrder) {
        return NextResponse.json(
          {
            success: false,
            message: `Cannot delete sales order ${params.id} because production order ${blockingProductionOrder.production_order_id} exists below this hierarchy. Delete or cancel the production order first.`,
            error: 'HIERARCHY_DELETE_BLOCKED',
            hierarchy: {
              salesOrderId: params.id,
              productionOrderId: blockingProductionOrder.production_order_id,
            },
          },
          { status: 409 }
        );
      }
    }

    await db.query(
      'DELETE FROM sales_orders WHERE sales_order_id = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'SalesOrder',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      message: 'Sales order deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete sales order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete sales order' },
      { status: 500 }
    );
  }
}
