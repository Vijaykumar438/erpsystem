import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';

// Test Production Blocking Logic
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
      return forbiddenResponse('Cannot access another tenant\'s database');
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

    const { productionOrderId } = body;

    if (!productionOrderId) {
      return NextResponse.json({
        success: false,
        message: 'productionOrderId is required',
      }, { status: 400 });
    }

    // Get Production Order
    const productionOrders: any = await db.query(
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

    // Get all Material Orders for this Production Order
    const materialOrders: any = await db.query(
      'SELECT * FROM material_orders WHERE production_order_id = ?',
      [productionOrderId]
    );

    const testResults = {
      productionOrderId,
      currentStatus: productionOrder.status,
      materialOrdersCount: materialOrders.length,
      shortages: [] as any[],
      canStartProduction: true,
      blockingReason: null as string | null,
      status: 'pass' as 'pass' | 'fail',
    };

    // Check for shortages
    for (const mo of materialOrders) {
      const shortageValue = dbType === 'mssql' ? 1 : true;
      if (mo.shortage_flag === shortageValue || mo.shortage_flag === true) {
        // Get inventory details
        const inventory: any = await db.query(
          'SELECT * FROM inventory WHERE material_code = ?',
          [mo.material_code]
        );

        testResults.shortages.push({
          materialOrderId: mo.material_order_id,
          materialCode: mo.material_code,
          materialName: mo.material_name || mo.material_description || mo.material_code,
          quantityRequired: mo.quantity_required,
          quantityIssued: mo.quantity_issued || 0,
          availableQty: inventory.length > 0 ? inventory[0].available_qty : 0,
          shortageQty: mo.quantity_required - (inventory.length > 0 ? inventory[0].available_qty : 0),
        });

        testResults.canStartProduction = false;
        testResults.blockingReason = 'Material shortage detected';
        testResults.status = 'fail';
      }
    }

    // Test if production can start
    if (testResults.canStartProduction) {
      testResults.blockingReason = null;
    } else {
      testResults.blockingReason = `Cannot start production: ${testResults.shortages.length} material order(s) have shortages`;
    }

    return NextResponse.json({
      success: true,
      message: testResults.canStartProduction
        ? 'Production blocking test passed - production can start'
        : 'Production blocking test passed - production blocked due to shortages',
      testResults,
    });
  } catch (error: any) {
    console.error('Production blocking test error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to test production blocking',
      error: error.code,
    }, { status: 500 });
  }
}

