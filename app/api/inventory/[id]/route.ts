import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapInventoryResponse } from '@/lib/utils/data-mapper';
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

    const body = await request.json();
    const config = await getTenantDbConfig(tenantId);
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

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

    const [result]: any = await connection.execute(
      `UPDATE inventory SET 
        material_description = ?, category = ?, available_qty = ?,
        reorder_level = ?, max_stock_level = ?, unit_of_measure = ?,
        consumption_rate = ?, low_stock_flag = ?, shortage_qty = ?,
        suggested_order_qty = ?, supplier_name = ?, lead_time_days = ?,
        cost_per_unit = ?, updated_by = ?, last_updated = CURRENT_TIMESTAMP
       WHERE material_code = ?`,
      [
        body.materialDescription,
        body.category,
        availableQty,
        reorderLevel,
        body.maxStockLevel || null,
        body.unitOfMeasure,
        consumptionRate,
        lowStockFlag,
        shortageQty,
        suggestedOrderQty,
        body.supplierName || null,
        body.leadTimeDays || null,
        body.costPerUnit || null,
        body.updatedBy || user.email,
        params.id,
      ]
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

