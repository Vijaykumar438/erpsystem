import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapProductionOrderResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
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

    // Get optional date range parameters
    const startDate = request.nextUrl.searchParams.get('startDate');
    const endDate = request.nextUrl.searchParams.get('endDate');

    let query = 'SELECT * FROM production_orders';
    const params: any[] = [];

    // Add date filtering if provided
    if (startDate || endDate) {
      const conditions: string[] = [];
      
      if (startDate) {
        conditions.push('start_date >= ?');
        // Convert ISO string to MySQL datetime format
        const mysqlStartDate = new Date(startDate).toISOString().slice(0, 19).replace('T', ' ');
        params.push(mysqlStartDate);
      }
      
      if (endDate) {
        conditions.push('start_date <= ?');
        // Convert ISO string to MySQL datetime format
        const mysqlEndDate = new Date(endDate).toISOString().slice(0, 19).replace('T', ' ');
        params.push(mysqlEndDate);
      }
      
      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
    }

    query += ' ORDER BY created_at DESC';

    const [orders]: any = await connection.execute(query, params);

    // Map snake_case to camelCase
    const mappedOrders = orders.map(mapProductionOrderResponse);

    return NextResponse.json({
      success: true,
      data: mappedOrders,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch production orders error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch production orders',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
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

    // Generate production order ID if not provided
    const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM production_orders');
    const count = existing[0]?.count || 0;
    const productionOrderId = body.productionOrderId || `PO-${String(count + 1).padStart(3, '0')}`;

    // Convert undefined to null for SQL parameters
    const salesOrderId = body.salesOrderId !== undefined ? body.salesOrderId : null;
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const plannedQty = body.plannedQty !== undefined ? body.plannedQty : null;
    const producedQty = body.producedQty !== undefined ? (body.producedQty || 0) : 0;
    const goodCount = body.goodCount !== undefined ? (body.goodCount || 0) : 0;
    const rejectCount = body.rejectCount !== undefined ? (body.rejectCount || 0) : 0;
    const startDate = body.startDate !== undefined ? body.startDate : null;
    const endDate = body.endDate !== undefined ? body.endDate : null;
    const tactTime = body.tactTime !== undefined ? (body.tactTime || null) : null;
    const productionLine = body.productionLine !== undefined ? (body.productionLine || null) : null;
    const priority = body.priority !== undefined ? (body.priority || 'normal') : 'normal';
    const notes = body.notes !== undefined ? (body.notes || null) : null;
    const status = body.status !== undefined ? (body.status || 'draft') : 'draft';
    const shiftId = body.shiftId !== undefined ? (body.shiftId || null) : null;
    const operatorName = body.operatorName !== undefined ? (body.operatorName || null) : null;
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

    await connection.execute(
      `INSERT INTO production_orders (
        production_order_id, sales_order_id, product_code, planned_qty, produced_qty,
        good_count, reject_count, start_date, end_date, tact_time,
        production_line, priority, notes, status, shift_id, operator_name, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        productionOrderId,
        salesOrderId,
        productCode,
        plannedQty,
        producedQty,
        goodCount,
        rejectCount,
        startDate,
        endDate,
        tactTime,
        productionLine,
        priority,
        notes,
        status,
        shiftId,
        operatorName,
        createdBy,
      ]
    );

    const [newOrder]: any = await connection.execute(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [productionOrderId]
    );

    const productionOrder = newOrder[0];

    // Auto-generate Material Orders based on BOM
    const materialOrdersCreated = [];
    try {
      // Get BOM for this product (active recipes only)
      const [bomItems]: any = await connection.execute(
        `SELECT bom.material_code, bom.quantity_per_unit, bom.component_description,
                inv.material_description, inv.unit_of_measure, inv.available_qty
         FROM bom
         LEFT JOIN inventory inv ON bom.material_code = inv.material_code
         WHERE bom.product_code = ? AND bom.is_active = TRUE
         AND (bom.effective_date IS NULL OR bom.effective_date <= CURDATE())
         AND (bom.expiry_date IS NULL OR bom.expiry_date >= CURDATE())`,
        [body.productCode]
      );

      for (const bomItem of bomItems) {
        const quantityRequired = Math.ceil(bomItem.quantity_per_unit * body.plannedQty);
        const availableQty = bomItem.available_qty || 0;
        const shortageFlag = availableQty < quantityRequired;

        // Generate material order ID
        const materialOrderId = `MO-${productionOrderId}-${bomItem.material_code}`;

        await connection.execute(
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
            shortageFlag,
            shortageFlag ? 'shortage' : 'draft',
            body.createdBy || user.email,
          ]
        );

        materialOrdersCreated.push({
          materialOrderId,
          materialCode: bomItem.material_code,
          quantityRequired,
          shortageFlag,
        });
      }
    } catch (bomError: any) {
      console.error('Error auto-generating material orders:', bomError);
      // Continue even if material order generation fails
    }

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'ProductionOrder',
      entityId: productionOrderId,
      newValue: serializeForAudit(productionOrder),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapProductionOrderResponse(productionOrder),
      materialOrders: materialOrdersCreated,
      message: `Production order created successfully${materialOrdersCreated.length > 0 ? ` with ${materialOrdersCreated.length} material order(s)` : ''}`,
    });
  } catch (error: any) {
    console.error('Create production order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create production order' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}
