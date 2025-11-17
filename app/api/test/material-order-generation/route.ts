import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import mysql from 'mysql2/promise';

// Test Material Order Auto-Generation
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

    const { productionOrderId, productCode, plannedQty } = body;

    if (!productionOrderId || !productCode || !plannedQty) {
      return NextResponse.json({
        success: false,
        message: 'productionOrderId, productCode, and plannedQty are required',
      }, { status: 400 });
    }

    // Get BOM/Recipe for the product
    const [bomItems]: any = await connection.execute(
      `SELECT * FROM bom 
       WHERE product_code = ? 
       AND is_active = TRUE 
       AND (effective_date IS NULL OR effective_date <= CURDATE())
       AND (expiry_date IS NULL OR expiry_date >= CURDATE())`,
      [productCode]
    );

    if (bomItems.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No active BOM/Recipe found for this product',
      }, { status: 404 });
    }

    const testResults = {
      productionOrderId,
      productCode,
      plannedQty,
      bomItemsFound: bomItems.length,
      materialOrders: [] as any[],
      shortages: [] as any[],
      status: 'pass' as 'pass' | 'fail',
    };

    // Check each BOM item
    for (const bomItem of bomItems) {
      const quantityRequired = plannedQty * bomItem.quantity_per_unit;

      // Check inventory
      const [inventory]: any = await connection.execute(
        'SELECT * FROM inventory WHERE material_code = ?',
        [bomItem.material_code]
      );

      const availableQty = inventory.length > 0 ? inventory[0].available_qty : 0;
      const shortageFlag = quantityRequired > availableQty;
      const shortageQty = shortageFlag ? quantityRequired - availableQty : 0;

      // Check if Material Order exists
      const [existingMO]: any = await connection.execute(
        `SELECT * FROM material_orders 
         WHERE production_order_id = ? AND material_code = ?`,
        [productionOrderId, bomItem.material_code]
      );

      testResults.materialOrders.push({
        materialCode: bomItem.material_code,
        materialName: bomItem.component_description || bomItem.material_code,
        quantityPerUnit: bomItem.quantity_per_unit,
        quantityRequired,
        availableQty,
        shortageFlag,
        shortageQty,
        materialOrderExists: existingMO.length > 0,
        materialOrderId: existingMO.length > 0 ? existingMO[0].material_order_id : null,
      });

      if (shortageFlag) {
        testResults.shortages.push({
          materialCode: bomItem.material_code,
          materialName: bomItem.component_description || bomItem.material_code,
          requiredQty: quantityRequired,
          availableQty,
          shortageQty,
        });
        testResults.status = 'fail';
      }
    }

    return NextResponse.json({
      success: true,
      message: testResults.status === 'pass'
        ? 'Material Order generation test passed'
        : 'Material Order generation test found shortages',
      testResults,
    });
  } catch (error: any) {
    console.error('Material order generation test error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to test material order generation',
      error: error.code,
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

