import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapMaterialOrderResponse } from '@/lib/utils/data-mapper';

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

    // Get current material order to check if we need to deduct inventory
    const current: any = await db.query(
      'SELECT material_code, quantity_issued, status FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material requisition not found' },
        { status: 404 }
      );
    }

    const currentOrder = current[0];
    const previousIssuedQty = currentOrder.quantity_issued || 0;
    const newIssuedQty = body.quantityIssued || 0;
    const qtyDifference = newIssuedQty - previousIssuedQty;

    // Auto-deduct inventory when material is issued
    if (qtyDifference > 0 && (body.status === 'issued' || currentOrder.status !== 'issued')) {
      // Get current inventory to recalculate low_stock_flag
      const inventoryData: any = await db.query(
        'SELECT available_qty, reorder_level, max_stock_level FROM inventory WHERE material_code = ?',
        [currentOrder.material_code]
      );

      if (!inventoryData || inventoryData.length === 0) {
        return NextResponse.json(
          { success: false, message: `Inventory record not found for material ${currentOrder.material_code}. Cannot verify stock before issuing.` },
          { status: 400 }
        );
      }

      const inv = inventoryData[0];
      const currentAvailableQty = inv.available_qty || 0;

      // Hard stop: never allow issuing more than what's actually in stock
      if (qtyDifference > currentAvailableQty) {
        return NextResponse.json(
          {
            success: false,
            message: `Insufficient stock for ${currentOrder.material_code}. Available: ${currentAvailableQty}, Requested: ${qtyDifference}.`,
            error: 'INSUFFICIENT_STOCK',
            availableQty: currentAvailableQty,
            requestedQty: qtyDifference,
          },
          { status: 400 }
        );
      }

      const newAvailableQty = currentAvailableQty - qtyDifference;
      const reorderLevel = inv.reorder_level || 0;
      const maxStockLevel = inv.max_stock_level || null;
      const lowStockFlag = newAvailableQty <= reorderLevel;
      const shortageQty = newAvailableQty < reorderLevel ? (reorderLevel - newAvailableQty) : 0;
      const suggestedOrderQty = maxStockLevel ? (maxStockLevel - newAvailableQty) : null;

      // Handle boolean and timestamp for database type
      const lowStockValue = dbType === 'mssql' ? (lowStockFlag ? 1 : 0) : lowStockFlag;
      const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

      await db.query(
        `UPDATE inventory 
         SET available_qty = ?, 
             low_stock_flag = ?,
             shortage_qty = ?,
             suggested_order_qty = ?,
             last_updated = ${timestampFunction},
             updated_by = ?
         WHERE material_code = ?`,
        [newAvailableQty, lowStockValue, shortageQty, suggestedOrderQty, user.email, currentOrder.material_code]
      );
    }

    // Check for shortage after update
    let shortageFlag = currentOrder.shortage_flag || false;
    if (body.quantityRequired) {
      const inventory: any = await db.query(
        'SELECT available_qty FROM inventory WHERE material_code = ?',
        [currentOrder.material_code]
      );
      const availableQty = inventory[0]?.available_qty || 0;
      shortageFlag = availableQty < (body.quantityRequired - newIssuedQty);
    }

    // Convert undefined to null for SQL parameters
    const issueDate = body.issueDate !== undefined 
      ? (body.issueDate || (body.status === 'issued' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null))
      : (body.status === 'issued' ? new Date().toISOString().slice(0, 19).replace('T', ' ') : null);
    const issuedBy = body.issuedBy !== undefined 
      ? (body.issuedBy || (body.status === 'issued' ? user.email : null))
      : (body.status === 'issued' ? user.email : null);
    const status = body.status !== undefined ? (body.status || currentOrder.status) : currentOrder.status;

    // Handle boolean and timestamp for database type
    const shortageValue = dbType === 'mssql' ? (shortageFlag ? 1 : 0) : shortageFlag;
    const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

    await db.query(
      `UPDATE material_orders SET 
        quantity_issued = ?, issue_date = ?, issued_by = ?,
        shortage_flag = ?, status = ?, last_updated = ${timestampFunction}
       WHERE material_order_id = ?`,
      [
        newIssuedQty,
        issueDate,
        issuedBy,
        shortageValue,
        status,
        params.id,
      ]
    );

    const updated: any = await db.query(
      'SELECT * FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    if (!updated || updated.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material requisition not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapMaterialOrderResponse(updated[0]),
      message: 'Material requisition updated successfully',
    });
  } catch (error: any) {
    console.error('Update material order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update material requisition' },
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
      return forbiddenResponse('Only tenant admins or super admins can delete material requisitions');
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

    const current: any = await db.query(
      'SELECT material_order_id, material_code, quantity_issued, status FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material requisition not found' },
        { status: 404 }
      );
    }

    const currentOrder = current[0];
    const issuedQty = Number(currentOrder.quantity_issued || 0);

    if (issuedQty > 0) {
      const inventoryData: any = await db.query(
        'SELECT available_qty, reorder_level, max_stock_level FROM inventory WHERE material_code = ?',
        [currentOrder.material_code]
      );

      if (!inventoryData || inventoryData.length === 0) {
        return NextResponse.json(
          {
            success: false,
            message: `Inventory record not found for material ${currentOrder.material_code}. Cannot restore stock before deleting this material requisition.`,
          },
          { status: 400 }
        );
      }

      const inventory = inventoryData[0];
      const currentAvailableQty = Number(inventory.available_qty || 0);
      const reorderLevel = Number(inventory.reorder_level || 0);
      const maxStockLevel = inventory.max_stock_level != null ? Number(inventory.max_stock_level) : null;
      const restoredAvailableQty = currentAvailableQty + issuedQty;
      const lowStockFlag = restoredAvailableQty <= reorderLevel;
      const shortageQty = restoredAvailableQty < reorderLevel ? (reorderLevel - restoredAvailableQty) : 0;
      const suggestedOrderQty = maxStockLevel != null ? Math.max(maxStockLevel - restoredAvailableQty, 0) : null;
      const lowStockValue = dbType === 'mssql' ? (lowStockFlag ? 1 : 0) : lowStockFlag;
      const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

      await db.query(
        `UPDATE inventory
         SET available_qty = ?,
             low_stock_flag = ?,
             shortage_qty = ?,
             suggested_order_qty = ?,
             last_updated = ${timestampFunction},
             updated_by = ?
         WHERE material_code = ?`,
        [restoredAvailableQty, lowStockValue, shortageQty, suggestedOrderQty, user.email, currentOrder.material_code]
      );
    }

    await db.query(
      'DELETE FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    return NextResponse.json({
      success: true,
      message: 'Material requisition deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete material order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete material requisition' },
      { status: 500 }
    );
  }
}
