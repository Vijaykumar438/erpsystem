import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapInventoryResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { RAW_MATERIAL_CODES } from '@/lib/utils/raw-materials';
import mysql from 'mysql2/promise';

export async function GET(request: NextRequest) {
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

    const [inventory]: any = await connection.execute(
      'SELECT * FROM inventory ORDER BY last_updated DESC'
    );

    // Filter to only return the 5 allowed raw materials
    const allowedInventory = inventory.filter((item: any) =>
      RAW_MATERIAL_CODES.includes(item.material_code as typeof RAW_MATERIAL_CODES[number])
    );

    // Map snake_case to camelCase
    const mappedInventory = allowedInventory.map(mapInventoryResponse);

    return NextResponse.json({
      success: true,
      data: mappedInventory,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch inventory error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch inventory',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
  // Block creation of new materials - only 5 predefined materials allowed
  return NextResponse.json(
    {
      success: false,
      message: 'Creating new materials is not allowed. Only the following 5 raw materials are available: BTL-EMPTY (Bottle), BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD (Bottle Cap).',
    },
    { status: 403 }
  );
  
  /* Original POST implementation removed - materials cannot be created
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

    // Check for duplicate
    const [existing]: any = await connection.execute(
      'SELECT * FROM inventory WHERE material_code = ?',
      [body.materialCode]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Material code already exists' },
        { status: 409 }
      );
    }

    // Calculate low_stock_flag and shortage_qty
    const availableQty = body.availableQty || 0;
    const reorderLevel = body.reorderLevel || 0;
    const lowStockFlag = availableQty <= reorderLevel;
    const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
    const suggestedOrderQty = body.suggestedOrderQty || (body.maxStockLevel ? (body.maxStockLevel - availableQty) : null);

    // Convert undefined to null for SQL parameters
    const materialCode = body.materialCode !== undefined ? body.materialCode : null;
    const materialDescription = body.materialDescription !== undefined ? body.materialDescription : null;
    const category = body.category !== undefined ? body.category : null;
    const maxStockLevel = body.maxStockLevel !== undefined ? (body.maxStockLevel || null) : null;
    const unitOfMeasure = body.unitOfMeasure !== undefined ? body.unitOfMeasure : null;
    const consumptionRate = body.consumptionRate !== undefined ? (body.consumptionRate || null) : null;
    const supplierName = body.supplierName !== undefined ? (body.supplierName || null) : null;
    const leadTimeDays = body.leadTimeDays !== undefined ? (body.leadTimeDays || null) : null;
    const costPerUnit = body.costPerUnit !== undefined ? (body.costPerUnit || null) : null;
    const updatedBy = body.updatedBy !== undefined ? (body.updatedBy || user.email) : user.email;

    await connection.execute(
      `INSERT INTO inventory (
        material_code, material_description, category, available_qty,
        reorder_level, max_stock_level, unit_of_measure, consumption_rate,
        low_stock_flag, shortage_qty, suggested_order_qty,
        supplier_name, lead_time_days, cost_per_unit, updated_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        materialCode,
        materialDescription,
        category,
        availableQty,
        reorderLevel,
        maxStockLevel,
        unitOfMeasure,
        consumptionRate,
        lowStockFlag,
        shortageQty,
        suggestedOrderQty,
        supplierName,
        leadTimeDays,
        costPerUnit,
        updatedBy,
      ]
    );

    const [newItem]: any = await connection.execute(
      'SELECT * FROM inventory WHERE material_code = ?',
      [body.materialCode]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: updatedBy || user.email,
      action: 'CREATE',
      entityType: 'Inventory',
      entityId: body.materialCode,
      newValue: serializeForAudit(newItem[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapInventoryResponse(newItem[0]),
      message: 'Material added successfully',
    });
  } catch (error: any) {
    console.error('Create inventory error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to add material' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
  */
}

