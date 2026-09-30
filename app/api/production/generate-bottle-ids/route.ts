import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { mapBottleTraceabilityResponse } from '@/lib/utils/data-mapper';

const TRACEABILITY_ID_PATTERN = /^Q([1-9]\d*)$/i;

// Generate traceability IDs for a Production Order.
// Format: Q1, Q2, Q3 ...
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
    const db = await getTenantDb(config);

    // Get Production Order details
    const productionOrder: any = await db.query(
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
    const materialOrders: any = await db.query(
      'SELECT material_order_id FROM material_orders WHERE production_order_id = ?',
      [body.productionOrderId]
    );

    const materialsUsed = JSON.stringify(materialOrders.map((mo: any) => mo.material_order_id));

    // Generate traceability IDs.
    const today = new Date();
    const quantity = parseInt(body.quantity);
    const generatedBottles = [];

    // Determine the next Q-sequence globally for the tenant.
    const existing: any = await db.query(
      `SELECT bottle_id FROM bottle_traceability WHERE bottle_id LIKE ?`,
      ['Q%']
    );
    const maxSequence = (existing || []).reduce((max: number, row: any) => {
      const match = TRACEABILITY_ID_PATTERN.exec(String(row.bottle_id || '').trim());
      if (!match) {
        return max;
      }
      const sequence = Number(match[1]);
      return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
    }, 0);
    const startSeq = maxSequence + 1;

    for (let i = 0; i < quantity; i++) {
      const bottleId = `Q${startSeq + i}`;

      await db.query(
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
    const bottles: any = await db.query(
      `SELECT * FROM bottle_traceability 
       WHERE bottle_id IN (${generatedBottles.map(() => '?').join(',')})`,
      generatedBottles
    );

    return NextResponse.json({
      success: true,
      message: `Generated ${quantity} traceability ID(s) successfully`,
      data: bottles.map(mapBottleTraceabilityResponse),
      bottleIds: generatedBottles,
    });
  } catch (error: any) {
    console.error('Generate BottleIDs error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to generate BottleIDs' },
      { status: 500 }
    );
  }
}

