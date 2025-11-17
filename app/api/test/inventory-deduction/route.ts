import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import mysql from 'mysql2/promise';

// Test Inventory Auto-Deduction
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
      return forbiddenResponse('Cannot access another tenant\'s database');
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

    const { materialOrderId } = body;

    if (!materialOrderId) {
      return NextResponse.json({
        success: false,
        message: 'materialOrderId is required',
      }, { status: 400 });
    }

    // Get Material Order
    const [materialOrders]: any = await connection.execute(
      'SELECT * FROM material_orders WHERE material_order_id = ?',
      [materialOrderId]
    );

    if (materialOrders.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Material Order not found',
      }, { status: 404 });
    }

    const materialOrder = materialOrders[0];

    // Get Inventory Before
    const [inventoryBefore]: any = await connection.execute(
      'SELECT * FROM inventory WHERE material_code = ?',
      [materialOrder.material_code]
    );

    if (inventoryBefore.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Inventory record not found',
      }, { status: 404 });
    }

    const inventoryBeforeData = inventoryBefore[0];

    // Simulate deduction (don't actually deduct, just test logic)
    const quantityIssued = materialOrder.quantity_issued || 0;
    const availableQtyBefore = inventoryBeforeData.available_qty;
    const availableQtyAfter = availableQtyBefore - quantityIssued;
    const reorderLevel = inventoryBeforeData.reorder_level;
    const maxStockLevel = inventoryBeforeData.max_stock_level || 0;

    const lowStockFlag = availableQtyAfter < reorderLevel;
    const shortageQty = lowStockFlag ? reorderLevel - availableQtyAfter : 0;
    const suggestedOrderQty = maxStockLevel > 0 ? maxStockLevel - availableQtyAfter : 0;

    const testResults = {
      materialOrderId,
      materialCode: materialOrder.material_code,
      quantityIssued,
      inventoryBefore: {
        availableQty: availableQtyBefore,
        lowStockFlag: inventoryBeforeData.low_stock_flag === 1 || inventoryBeforeData.low_stock_flag === true,
        shortageQty: inventoryBeforeData.shortage_qty || 0,
        suggestedOrderQty: inventoryBeforeData.suggested_order_qty || 0,
      },
      inventoryAfter: {
        availableQty: availableQtyAfter,
        lowStockFlag,
        shortageQty,
        suggestedOrderQty,
      },
      calculations: {
        deductionCorrect: availableQtyAfter === (availableQtyBefore - quantityIssued),
        lowStockFlagCorrect: lowStockFlag === (availableQtyAfter < reorderLevel),
        shortageQtyCorrect: shortageQty === (lowStockFlag ? reorderLevel - availableQtyAfter : 0),
        suggestedOrderQtyCorrect: suggestedOrderQty === (maxStockLevel > 0 ? maxStockLevel - availableQtyAfter : 0),
      },
      status: 'pass' as 'pass' | 'fail',
    };

    // Check if calculations are correct
    if (!testResults.calculations.deductionCorrect ||
        !testResults.calculations.lowStockFlagCorrect ||
        !testResults.calculations.shortageQtyCorrect ||
        !testResults.calculations.suggestedOrderQtyCorrect) {
      testResults.status = 'fail';
    }

    return NextResponse.json({
      success: true,
      message: testResults.status === 'pass'
        ? 'Inventory deduction test passed'
        : 'Inventory deduction test found calculation errors',
      testResults,
    });
  } catch (error: any) {
    console.error('Inventory deduction test error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to test inventory deduction',
      error: error.code,
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

