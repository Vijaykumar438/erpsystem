import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapInventoryResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { RAW_MATERIAL_CODES, isValidRawMaterialCode } from '@/lib/utils/raw-materials';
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

    // Only admin users can update inventory
    if (user.role !== 'tenant_admin' && user.role !== 'super_admin') {
      return NextResponse.json(
        {
          success: false,
          message: 'Only admin users can update inventory quantities',
        },
        { status: 403 }
      );
    }

    // Validate material code is one of the 5 allowed raw materials
    if (!isValidRawMaterialCode(params.id)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid material code. Only the following 5 raw materials are allowed: BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD',
        },
        { status: 400 }
      );
    }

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

    // Only allow updates to availableQty and reorderLevel
    const allowedFields = ['availableQty', 'reorderLevel'];
    const providedFields = Object.keys(body).filter(key => body[key] !== undefined);
    const disallowedFields = providedFields.filter(field => !allowedFields.includes(field));
    
    if (disallowedFields.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Only availableQty and reorderLevel can be updated. Cannot update: ${disallowedFields.join(', ')}`,
        },
        { status: 400 }
      );
    }

    // Build dynamic UPDATE query - only update fields that are provided and allowed
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.availableQty !== undefined) {
      updateFields.push('available_qty = ?');
      updateValues.push(availableQty);
    }
    if (body.reorderLevel !== undefined) {
      updateFields.push('reorder_level = ?');
      updateValues.push(reorderLevel);
    }
    
    // Auto-calculate derived fields
    if (body.availableQty !== undefined || body.reorderLevel !== undefined) {
      updateFields.push('low_stock_flag = ?');
      updateValues.push(lowStockFlag);
    }
    if (body.availableQty !== undefined || body.reorderLevel !== undefined) {
      updateFields.push('shortage_qty = ?');
      updateValues.push(shortageQty);
    }
    if (body.availableQty !== undefined) {
      // Recalculate suggested_order_qty if max_stock_level exists
      const maxStockLevel = current[0].max_stock_level;
      if (maxStockLevel) {
        updateFields.push('suggested_order_qty = ?');
        updateValues.push(maxStockLevel - availableQty);
      }
    }
    
    // Always update last_updated and updated_by
    updateFields.push('updated_by = ?');
    updateValues.push(user.email);

    // Always update last_updated
    updateFields.push('last_updated = CURRENT_TIMESTAMP');

    // Check if only the auto-appended fields (updated_by, last_updated) are present
    // If length is 2, it means no actual fields (availableQty or reorderLevel) were provided
    if (updateFields.length === 2) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update. Please provide availableQty or reorderLevel.',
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

