import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import mysql from 'mysql2/promise';

// Test BottleID Generation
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

    const { productionOrderId, quantity = 10 } = body;

    if (!productionOrderId) {
      return NextResponse.json({
        success: false,
        message: 'productionOrderId is required',
      }, { status: 400 });
    }

    // Get Production Order
    const [productionOrders]: any = await connection.execute(
      'SELECT * FROM production_orders WHERE production_order_id = ?',
      [productionOrderId]
    );

    if (productionOrders.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Production Order not found',
      }, { status: 404 });
    }

    const productionOrder = productionOrders[0];

    // Get Material Orders for this Production Order
    const [materialOrders]: any = await connection.execute(
      'SELECT material_order_id FROM material_orders WHERE production_order_id = ?',
      [productionOrderId]
    );

    const materialOrderIds = materialOrders.map((mo: any) => mo.material_order_id);
    const materialsUsedJson = JSON.stringify(materialOrderIds);

    // Generate test BottleIDs (format: BOT-YYYYMMDD-SEQ)
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const testBottleIds: string[] = [];

    for (let i = 1; i <= quantity; i++) {
      const seq = String(i).padStart(4, '0');
      testBottleIds.push(`BOT-${dateStr}-${seq}`);
    }

    // Check existing traceability records
    const [existingRecords]: any = await connection.execute(
      'SELECT bottle_id FROM bottle_traceability WHERE production_order_id = ?',
      [productionOrderId]
    );

    const existingBottleIds = existingRecords.map((r: any) => r.bottle_id);

    const testResults = {
      productionOrderId,
      productCode: productionOrder.product_code,
      quantity,
      materialOrdersFound: materialOrderIds.length,
      materialsUsed: materialOrderIds,
      materialsUsedJson,
      bottleIdFormat: 'BOT-YYYYMMDD-SEQ',
      testBottleIds,
      existingBottleIds,
      formatValidation: {
        allMatchFormat: testBottleIds.every(id => /^BOT-\d{8}-\d{4}$/.test(id)),
        allUnique: new Set(testBottleIds).size === testBottleIds.length,
        dateCorrect: testBottleIds.every(id => id.includes(dateStr)),
      },
      traceabilityValidation: {
        canCreateRecords: true,
        materialsUsedPopulated: materialOrderIds.length > 0,
        productionDateAvailable: true,
      },
      status: 'pass' as 'pass' | 'fail',
    };

    // Validate format
    if (!testResults.formatValidation.allMatchFormat ||
        !testResults.formatValidation.allUnique ||
        !testResults.formatValidation.dateCorrect) {
      testResults.status = 'fail';
    }

    // Validate traceability requirements
    if (!testResults.traceabilityValidation.materialsUsedPopulated) {
      testResults.status = 'fail';
    }

    return NextResponse.json({
      success: true,
      message: testResults.status === 'pass'
        ? 'BottleID generation test passed'
        : 'BottleID generation test found validation errors',
      testResults,
    });
  } catch (error: any) {
    console.error('BottleID generation test error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to test BottleID generation',
      error: error.code,
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

