import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapBottleTraceabilityResponse } from '@/lib/utils/data-mapper';
import mysql from 'mysql2/promise';

// Generate BottleIDs for a Production Order
// Format: BOT-YYYYMMDD-SEQ (e.g., BOT-20250117-0001)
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

    if (!body.productionOrderId || !body.quantity) {
      return NextResponse.json({
        success: false,
        message: 'Production Order ID and quantity are required',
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

    // Get Production Order details
    const [productionOrder]: any = await connection.execute(
      'SELECT product_code, shift_id, operator_name FROM production_orders WHERE production_order_id = ?',
      [body.productionOrderId]
    );

    if (!productionOrder || productionOrder.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'Production Order not found',
      }, { status: 404 });
    }

    const prodOrder = productionOrder[0];

    // Get Material Orders for this Production Order to populate materials_used
    const [materialOrders]: any = await connection.execute(
      'SELECT material_order_id FROM material_orders WHERE production_order_id = ?',
      [body.productionOrderId]
    );

    const materialsUsed = JSON.stringify(materialOrders.map((mo: any) => mo.material_order_id));

    // Generate BottleIDs
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const quantity = parseInt(body.quantity);
    const generatedBottles = [];

    // Get existing count for sequence
    const [existing]: any = await connection.execute(
      `SELECT COUNT(*) as count FROM bottle_traceability 
       WHERE bottle_id LIKE ?`,
      [`BOT-${dateStr}-%`]
    );
    const startSeq = (existing[0]?.count || 0) + 1;

    for (let i = 0; i < quantity; i++) {
      const seq = String(startSeq + i).padStart(4, '0');
      const bottleId = `BOT-${dateStr}-${seq}`;

      await connection.execute(
        `INSERT INTO bottle_traceability (
          bottle_id, production_order_id, product_code,
          materials_used, production_date, shift_id, operator_name,
          quality_status, shipping_status, traceability_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          bottleId,
          body.productionOrderId,
          prodOrder.product_code,
          materialsUsed,
          today.toISOString().slice(0, 10),
          prodOrder.shift_id || null,
          prodOrder.operator_name || null,
          'pending',
          'pending',
          'in_production',
        ]
      );

      generatedBottles.push(bottleId);
    }

    // Fetch created bottles
    const [bottles]: any = await connection.execute(
      `SELECT * FROM bottle_traceability 
       WHERE bottle_id IN (${generatedBottles.map(() => '?').join(',')})`,
      generatedBottles
    );

    return NextResponse.json({
      success: true,
      message: `Generated ${quantity} BottleIDs successfully`,
      data: bottles.map(mapBottleTraceabilityResponse),
      bottleIds: generatedBottles,
    });
  } catch (error: any) {
    console.error('Generate BottleIDs error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to generate BottleIDs' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

