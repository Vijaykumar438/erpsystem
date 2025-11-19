import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapInventoryResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import mysql from 'mysql2/promise';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const [items]: any = await connection.execute(
      'SELECT * FROM inventory WHERE material_code = ?',
      [params.id]
    );

    if (!items || items.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapInventoryResponse(items[0]),
    });
  } catch (error: any) {
    console.error('Fetch material error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch material' },
      { status: 500 }
    );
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

    // Get current inventory for audit log
    const [current]: any = await connection.execute(
      'SELECT * FROM inventory WHERE material_code = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material not found' },
        { status: 404 }
      );
    }

    // Calculate low_stock_flag and shortage_qty
    const availableQty = body.availableQty !== undefined ? body.availableQty : 0;
    const reorderLevel = body.reorderLevel !== undefined ? body.reorderLevel : 0;
    const lowStockFlag = availableQty <= reorderLevel;
    const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
    const suggestedOrderQty = body.suggestedOrderQty !== undefined 
      ? body.suggestedOrderQty 
      : (body.maxStockLevel ? (body.maxStockLevel - availableQty) : null);

    // Calculate consumption_rate from Material Order history (last 30 days)
    let consumptionRate = body.consumptionRate;
    if (consumptionRate === undefined) {
      const [consumptionData]: any = await connection.execute(
        `SELECT SUM(quantity_issued) as total_issued
         FROM material_orders
         WHERE material_code = ? 
         AND issue_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         AND status = 'issued'`,
        [params.id]
      );
      const totalIssued = consumptionData[0]?.total_issued || 0;
      consumptionRate = totalIssued > 0 ? parseFloat((totalIssued / 30).toFixed(2)) : null;
    }

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.materialDescription !== undefined) {
      updateFields.push('material_description = ?');
      updateValues.push(body.materialDescription);
    }
    if (body.category !== undefined) {
      updateFields.push('category = ?');
      updateValues.push(body.category);
    }
    if (body.availableQty !== undefined) {
      updateFields.push('available_qty = ?');
      updateValues.push(availableQty);
    }
    if (body.reorderLevel !== undefined) {
      updateFields.push('reorder_level = ?');
      updateValues.push(reorderLevel);
    }
    if (body.maxStockLevel !== undefined) {
      updateFields.push('max_stock_level = ?');
      updateValues.push(body.maxStockLevel || null);
    }
    if (body.unitOfMeasure !== undefined) {
      updateFields.push('unit_of_measure = ?');
      updateValues.push(body.unitOfMeasure);
    }
    if (body.consumptionRate !== undefined || consumptionRate !== undefined) {
      updateFields.push('consumption_rate = ?');
      updateValues.push(consumptionRate);
    }
    if (body.availableQty !== undefined || body.reorderLevel !== undefined) {
      updateFields.push('low_stock_flag = ?');
      updateValues.push(lowStockFlag);
    }
    if (body.availableQty !== undefined || body.reorderLevel !== undefined) {
      updateFields.push('shortage_qty = ?');
      updateValues.push(shortageQty);
    }
    if (body.availableQty !== undefined || body.maxStockLevel !== undefined || body.suggestedOrderQty !== undefined) {
      updateFields.push('suggested_order_qty = ?');
      updateValues.push(suggestedOrderQty);
    }
    if (body.supplierName !== undefined) {
      updateFields.push('supplier_name = ?');
      updateValues.push(body.supplierName || null);
    }
    if (body.leadTimeDays !== undefined) {
      updateFields.push('lead_time_days = ?');
      updateValues.push(body.leadTimeDays || null);
    }
    if (body.costPerUnit !== undefined) {
      updateFields.push('cost_per_unit = ?');
      updateValues.push(body.costPerUnit || null);
    }
    if (body.updatedBy !== undefined) {
      updateFields.push('updated_by = ?');
      updateValues.push(body.updatedBy || user.email);
    }

    // Always update last_updated
    updateFields.push('last_updated = CURRENT_TIMESTAMP');

    if (updateFields.length === 1) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the material_code for the WHERE clause
    updateValues.push(params.id);

    const [result]: any = await connection.execute(
      `UPDATE inventory SET ${updateFields.join(', ')} WHERE material_code = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Material not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM inventory WHERE material_code = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: body.updatedBy || user.email,
      action: 'UPDATE',
      entityType: 'Inventory',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      newValue: serializeForAudit(updated[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapInventoryResponse(updated[0]),
      message: 'Inventory updated successfully',
    });
  } catch (error: any) {
    console.error('Update inventory error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update inventory' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

