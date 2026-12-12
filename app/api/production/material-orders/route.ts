import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapMaterialOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

export async function GET(request: NextRequest) {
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
    const dbType = detectDatabaseType(config.dbPort);

    const orders: any = await db.query(
      'SELECT * FROM material_orders ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapMaterialOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch material orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch material requisitions',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    // Check inventory availability for shortage detection
    let shortageFlag = false;
    if (body.materialCode && body.quantityRequired) {
      const inventory: any = await db.query(
        'SELECT available_qty FROM inventory WHERE material_code = ?',
        [body.materialCode]
      );
      const availableQty = inventory[0]?.available_qty || 0;
      shortageFlag = availableQty < body.quantityRequired;
    }

    // Convert undefined to null for SQL parameters
    const materialOrderId = body.materialOrderId !== undefined ? body.materialOrderId : `MO-${Date.now()}-${body.materialCode}`;
    const productionOrderId = body.productionOrderId !== undefined ? body.productionOrderId : null;
    const materialCode = body.materialCode !== undefined ? body.materialCode : null;
    const materialName = body.materialName !== undefined ? (body.materialName || null) : null;
    const materialDescription = body.materialDescription !== undefined ? (body.materialDescription || null) : null;
    const unitOfMeasure = body.unitOfMeasure !== undefined ? (body.unitOfMeasure || null) : null;
    const quantityRequired = body.quantityRequired !== undefined ? body.quantityRequired : null;
    const quantityIssued = body.quantityIssued !== undefined ? (body.quantityIssued || 0) : 0;
    const status = shortageFlag ? 'shortage' : (body.status !== undefined ? (body.status || 'draft') : 'draft');
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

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
        materialCode,
        materialName,
        materialDescription,
        unitOfMeasure,
        quantityRequired,
        quantityIssued,
        shortageValue,
        status,
        createdBy,
      ]
    );

    // Translate LIMIT for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    const selectQuery = translateQuery(
      'SELECT * FROM material_orders ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const newOrder: any = await db.query(selectQuery);

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'MaterialOrder',
      entityId: materialOrderId,
      newValue: serializeForAudit(newOrder[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapMaterialOrderResponse(newOrder[0]),
      message: 'Material requisition created successfully',
    });
  } catch (error: any) {
    console.error('Create material order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create material requisition' },
      { status: 500 }
    );
  }
}

