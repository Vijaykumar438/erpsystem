import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapMaterialOrderResponse } from '@/lib/utils/data-mapper';
import mysql from 'mysql2/promise';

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

    // Get current material order to check if we need to deduct inventory
    const [current]: any = await connection.execute(
      'SELECT material_code, quantity_issued, status FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material order not found' },
        { status: 404 }
      );
    }

    const currentOrder = current[0];
    const previousIssuedQty = currentOrder.quantity_issued || 0;
    const newIssuedQty = body.quantityIssued || 0;
    const qtyDifference = newIssuedQty - previousIssuedQty;

    // Auto-deduct inventory when material is issued
    if (qtyDifference > 0 && (body.status === 'issued' || currentOrder.status !== 'issued')) {
      try {
        // Get current inventory to recalculate low_stock_flag
        const [inventoryData]: any = await connection.execute(
          'SELECT available_qty, reorder_level, max_stock_level FROM inventory WHERE material_code = ?',
          [currentOrder.material_code]
        );
        
        if (inventoryData && inventoryData.length > 0) {
          const inv = inventoryData[0];
          const newAvailableQty = inv.available_qty - qtyDifference;
          const reorderLevel = inv.reorder_level || 0;
          const maxStockLevel = inv.max_stock_level || null;
          const lowStockFlag = newAvailableQty <= reorderLevel;
          const shortageQty = newAvailableQty < reorderLevel ? (reorderLevel - newAvailableQty) : 0;
          const suggestedOrderQty = maxStockLevel ? (maxStockLevel - newAvailableQty) : null;

          await connection.execute(
            `UPDATE inventory 
             SET available_qty = ?, 
                 low_stock_flag = ?,
                 shortage_qty = ?,
                 suggested_order_qty = ?,
                 last_updated = CURRENT_TIMESTAMP,
                 updated_by = ?
             WHERE material_code = ?`,
            [newAvailableQty, lowStockFlag, shortageQty, suggestedOrderQty, user.email, currentOrder.material_code]
          );
        } else {
          // Fallback: just deduct if inventory record doesn't exist
          await connection.execute(
            `UPDATE inventory 
             SET available_qty = available_qty - ?, 
                 last_updated = CURRENT_TIMESTAMP,
                 updated_by = ?
             WHERE material_code = ?`,
            [qtyDifference, user.email, currentOrder.material_code]
          );
        }
      } catch (invError: any) {
        console.error('Error deducting inventory:', invError);
        // Continue even if inventory update fails
      }
    }

    // Check for shortage after update
    let shortageFlag = currentOrder.shortage_flag || false;
    if (body.quantityRequired) {
      const [inventory]: any = await connection.execute(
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

    const [result]: any = await connection.execute(
      `UPDATE material_orders SET 
        quantity_issued = ?, issue_date = ?, issued_by = ?,
        shortage_flag = ?, status = ?, last_updated = CURRENT_TIMESTAMP
       WHERE material_order_id = ?`,
      [
        newIssuedQty,
        issueDate,
        issuedBy,
        shortageFlag,
        status,
        params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Material order not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    return NextResponse.json({
      success: true,
      data: mapMaterialOrderResponse(updated[0]),
      message: 'Material order updated successfully',
    });
  } catch (error: any) {
    console.error('Update material order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update material order' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}
