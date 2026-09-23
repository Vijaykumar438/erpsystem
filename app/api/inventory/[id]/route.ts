import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapInventoryResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { RAW_MATERIAL_CODES, isValidRawMaterialCode } from '@/lib/utils/raw-materials';

const RAW_MATERIAL_MAX_CAPACITY = 30;
const RAW_MATERIAL_REORDER_LEVEL = 10;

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

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    const items: any = await db.query(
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
          message: 'Invalid material code. Only the following raw materials are allowed: BALL-GREEN, BALL-BLUE, BALL-ORANGE',
        },
        { status: 400 }
      );
    }

    // Get current inventory for audit log
    const current: any = await db.query(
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
    const requestedAvailableQty = body.availableQty !== undefined ? Number(body.availableQty) : 0;
    const availableQty = Math.max(0, Math.min(RAW_MATERIAL_MAX_CAPACITY, requestedAvailableQty));
    const reorderLevel = RAW_MATERIAL_REORDER_LEVEL;
    const lowStockFlag = availableQty <= reorderLevel;
    const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
    const suggestedOrderQty = RAW_MATERIAL_MAX_CAPACITY - availableQty;

    // Calculate consumption_rate from Material Order history (last 30 days)
    let consumptionRate = body.consumptionRate;
    if (consumptionRate === undefined) {
      // Use database-specific date function
      const dateFunction = dbType === 'mssql' 
        ? 'DATEADD(DAY, -30, GETDATE())'
        : 'DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
      const consumptionData: any = await db.query(
        `SELECT SUM(quantity_issued) as total_issued
         FROM material_orders
         WHERE material_code = ? 
         AND issue_date >= ${dateFunction}
         AND status = 'issued'`,
        [params.id]
      );
      const totalIssued = consumptionData[0]?.total_issued || 0;
      consumptionRate = totalIssued > 0 ? parseFloat((totalIssued / 30).toFixed(2)) : null;
    }

    // Only allow updates to availableQty and reorderLevel
    // Ignore any other fields in the request body (like tenantId, updatedBy) instead of rejecting
    // tenantId is already validated from query params, updatedBy is set from authenticated user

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
    if (body.availableQty !== undefined || body.reorderLevel !== undefined) {
      updateFields.push('max_stock_level = ?');
      updateValues.push(RAW_MATERIAL_MAX_CAPACITY);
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
      updateFields.push('suggested_order_qty = ?');
      updateValues.push(suggestedOrderQty > 0 ? suggestedOrderQty : null);
    }
    
    // Always update last_updated and updated_by
    updateFields.push('updated_by = ?');
    updateValues.push(user.email);

    // Always update last_updated (database-specific)
    const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
    updateFields.push(`last_updated = ${timestampFunction}`);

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

    await db.query(
      `UPDATE inventory SET ${updateFields.join(', ')} WHERE material_code = ?`,
      updateValues
    );

    const updated: any = await db.query(
      'SELECT * FROM inventory WHERE material_code = ?',
      [params.id]
    );

    if (!updated || updated.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Material not found' },
        { status: 404 }
      );
    }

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
  }
}

