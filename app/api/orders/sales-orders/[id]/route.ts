import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapSalesOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { RAW_MATERIAL_CODES } from '@/lib/utils/raw-materials';

async function getAllocatedProductionQty(db: any, salesOrderId: string) {
  const productionOrders: any = await db.query(
    "SELECT COALESCE(SUM(planned_qty), 0) AS allocated_qty FROM production_orders WHERE sales_order_id = ? AND status <> 'cancelled'",
    [salesOrderId]
  );

  return productionOrders && productionOrders.length > 0
    ? Number(productionOrders[0].allocated_qty || 0)
    : 0;
}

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

    // Auto-create production order from sales order when status changes to "approved"
    if (newStatus === 'approved' && currentStatus !== 'approved') {
      try {
        const salesOrder = current[0];
        const allocatedQty = await getAllocatedProductionQty(db, salesOrder.sales_order_id);
        const orderQuantity = Math.max(Number(salesOrder.quantity || customerOrderQuantity || 0) - allocatedQty, 0);

        if (orderQuantity <= 0) {
          const updatedNoPo: any = await db.query(
            'SELECT * FROM sales_orders WHERE sales_order_id = ?',
            [params.id]
          );

          return NextResponse.json({
            success: true,
            data: mapSalesOrderResponse(updatedNoPo[0]),
            productionOrder: null,
            message: 'Sales order approved successfully. No remaining quantity available for a new production order.',
          });
        }
        
        // Stock Validation: Check inventory availability for all allowed raw materials
        // Use database-specific date function and boolean
        const dateFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURDATE()';
        const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
        
        const bomItems: any = await db.query(
          `SELECT bom.material_code, bom.quantity_per_unit, bom.component_description,
                  inv.material_description, inv.unit_of_measure, inv.available_qty
           FROM bom
           LEFT JOIN inventory inv ON bom.material_code = inv.material_code
           WHERE bom.product_code = ? AND bom.is_active = ${booleanValue}
           AND (bom.effective_date IS NULL OR bom.effective_date <= ${dateFunction})
           AND (bom.expiry_date IS NULL OR bom.expiry_date >= ${dateFunction})`,
          [salesOrder.product_code]
        );

        // Check if all allowed raw materials are present in BOM
        const bomMaterialCodes = bomItems.map((item: any) => item.material_code);
        const missingMaterials = RAW_MATERIAL_CODES.filter(code => !bomMaterialCodes.includes(code));
        
        if (missingMaterials.length > 0) {
          return NextResponse.json(
            {
              success: false,
              message: `BOM is incomplete. Missing materials: ${missingMaterials.join(', ')}. All allowed raw materials must be present in BOM.`,
            },
            { status: 400 }
          );
        }

        // Validate stock availability for each material
        const stockIssues: Array<{ materialCode: string; materialDescription: string; required: number; available: number; shortage: number }> = [];

        for (const bomItem of bomItems) {
          const requiredQty = bomItem.quantity_per_unit * orderQuantity;
          const availableQty = bomItem.available_qty || 0;
          
          if (availableQty < requiredQty) {
            stockIssues.push({
              materialCode: bomItem.material_code,
              materialDescription: bomItem.material_description || bomItem.component_description || bomItem.material_code,
              required: requiredQty,
              available: availableQty,
              shortage: requiredQty - availableQty,
            });
          }
        }

        if (stockIssues.length > 0) {
          return NextResponse.json(
            {
              success: false,
              message: 'Insufficient stock for one or more raw materials. Cannot approve order.',
              error: 'INSUFFICIENT_STOCK',
              stockIssues,
            },
            { status: 400 }
          );
        }
        
        // Generate production order ID
        const existing: any = await db.query('SELECT COUNT(*) as count FROM production_orders');
        const count = existing[0]?.count || 0;
        const productionOrderId = `PO-${String(count + 1).padStart(3, '0')}`;

        // Calculate dates
        const dueDate = new Date(salesOrder.due_date);
        const startDate = new Date();
        const endDate = new Date(dueDate);

        await db.query(
          `INSERT INTO production_orders (
            production_order_id, sales_order_id, product_code, planned_qty,
            start_date, end_date, tact_time, status, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            productionOrderId,
            params.id,
            salesOrder.product_code,
            salesOrder.quantity,
            startDate.toISOString().slice(0, 19).replace('T', ' '),
            endDate.toISOString().slice(0, 19).replace('T', ' '),
            0, // Default tact_time, can be updated later
            'draft',
            user.email,
          ]
        );

        const materialOrdersCreated = [];
        for (const bomItem of bomItems) {
          const quantityRequired = Math.ceil(bomItem.quantity_per_unit * salesOrder.quantity);
          const availableQty = bomItem.available_qty || 0;
          const shortageFlag = availableQty < quantityRequired;
          const materialOrderId = `MO-${productionOrderId}-${bomItem.material_code}`;

          // Handle boolean for database type
          const shortageValue = dbType === 'mssql' ? (shortageFlag ? 1 : 0) : shortageFlag;

          await db.query(
            `INSERT INTO material_orders (
              material_order_id, production_order_id, material_code,
              material_name, material_description, unit_of_measure,
              quantity_required, quantity_issued, shortage_flag, status, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              materialOrderId,
              productionOrderId,
              bomItem.material_code,
              bomItem.material_description || bomItem.component_description,
              bomItem.component_description || bomItem.material_description,
              bomItem.unit_of_measure || 'pcs',
              quantityRequired,
              0,
              shortageValue,
              shortageFlag ? 'shortage' : 'draft',
              user.email,
            ]
          );

          materialOrdersCreated.push({
            materialOrderId,
            materialCode: bomItem.material_code,
            quantityRequired,
            shortageFlag,
          });
        }

        // Include production order info in response
        const updated: any = await db.query(
          'SELECT * FROM sales_orders WHERE sales_order_id = ?',
          [params.id]
        );

        return NextResponse.json({
          success: true,
          data: mapSalesOrderResponse(updated[0]),
          productionOrder: {
            productionOrderId,
            materialOrdersCreated: materialOrdersCreated.length,
            materialOrders: materialOrdersCreated, // Include full array with shortage details
          },
          message: `Sales order released and production order created with ${materialOrdersCreated.length} material order(s)`,
        });
      } catch (poError: any) {
        console.error('Error auto-creating production order:', poError);
        // Continue even if production order creation fails
      }
    }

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
