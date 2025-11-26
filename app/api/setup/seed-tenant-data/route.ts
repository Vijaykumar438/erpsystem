import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';
import { RAW_MATERIALS } from '@/lib/utils/raw-materials';
import mysql from 'mysql2/promise';

// Seed initial data for a tenant (products, inventory, etc.)
export async function POST(request: NextRequest) {
  let connection;
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { tenantId } = await request.json();

    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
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

    const results = {
      inventory: 0,
      errors: [] as string[],
    };

    // Seed Inventory - Only 5 predefined raw materials allowed
    const inventory: Array<{
      materialCode: string;
      materialDescription: string;
      category: string;
      availableQty: number;
      reorderLevel: number;
      unitOfMeasure: string;
      supplierName: string;
      leadTimeDays: number;
      costPerUnit: number;
      maxStockLevel?: number;
      consumptionRate?: number;
    }> = [
      {
        materialCode: RAW_MATERIALS.BOTTLE.code,
        materialDescription: RAW_MATERIALS.BOTTLE.description,
        category: 'Raw Material',
        availableQty: 10000,
        reorderLevel: 2000,
        unitOfMeasure: 'pieces',
        supplierName: 'Bottle Suppliers Inc',
        leadTimeDays: 7,
        costPerUnit: 5.00,
        maxStockLevel: 20000,
      },
      {
        materialCode: RAW_MATERIALS.BALL_GREEN.code,
        materialDescription: RAW_MATERIALS.BALL_GREEN.description,
        category: 'Raw Material',
        availableQty: 5000,
        reorderLevel: 1000,
        unitOfMeasure: 'pieces',
        supplierName: 'Ball Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
        maxStockLevel: 10000,
      },
      {
        materialCode: RAW_MATERIALS.BALL_BLUE.code,
        materialDescription: RAW_MATERIALS.BALL_BLUE.description,
        category: 'Raw Material',
        availableQty: 5000,
        reorderLevel: 1000,
        unitOfMeasure: 'pieces',
        supplierName: 'Ball Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
        maxStockLevel: 10000,
      },
      {
        materialCode: RAW_MATERIALS.BALL_ORANGE.code,
        materialDescription: RAW_MATERIALS.BALL_ORANGE.description,
        category: 'Raw Material',
        availableQty: 5000,
        reorderLevel: 1000,
        unitOfMeasure: 'pieces',
        supplierName: 'Ball Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
        maxStockLevel: 10000,
      },
      {
        materialCode: RAW_MATERIALS.CAP.code,
        materialDescription: RAW_MATERIALS.CAP.description,
        category: 'Raw Material',
        availableQty: 10000,
        reorderLevel: 2000,
        unitOfMeasure: 'pieces',
        supplierName: 'Cap Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 1.50,
        maxStockLevel: 20000,
      },
    ];

    for (const item of inventory) {
      try {
        // Check if material exists
        const [existing]: any = await connection.execute(
          'SELECT * FROM inventory WHERE material_code = ?',
          [item.materialCode]
        );

        if (Array.isArray(existing) && existing.length === 0) {
          // Calculate low_stock_flag and shortage_qty
          const availableQty = item.availableQty || 0;
          const reorderLevel = item.reorderLevel || 0;
          const lowStockFlag = availableQty <= reorderLevel;
          const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
          const maxStockLevel = item.maxStockLevel || (item.availableQty * 2); // Default to 2x available
          const suggestedOrderQty = maxStockLevel - availableQty;

          await connection.execute(
            `INSERT INTO inventory (
              material_code, material_description, category, available_qty,
              reorder_level, max_stock_level, unit_of_measure, consumption_rate,
              low_stock_flag, shortage_qty, suggested_order_qty,
              supplier_name, lead_time_days, cost_per_unit, updated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              item.materialCode,
              item.materialDescription,
              item.category,
              availableQty,
              reorderLevel,
              maxStockLevel,
              item.unitOfMeasure,
              item.consumptionRate || null,
              lowStockFlag,
              shortageQty,
              suggestedOrderQty > 0 ? suggestedOrderQty : null,
              item.supplierName,
              item.leadTimeDays,
              item.costPerUnit,
              'system',
            ]
          );
          results.inventory++;
        }
      } catch (error: any) {
        results.errors.push(`Inventory ${item.materialCode}: ${error.message}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Tenant data seeded successfully (5 predefined raw materials only)',
      seeded: results,
    });
  } catch (error: any) {
    console.error('Seed tenant data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to seed tenant data',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

// Allow GET for browser access (with authentication)
export async function GET(request: NextRequest) {
  // Verify authentication
  const user = authenticate(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const tenantId = request.nextUrl.searchParams.get('tenantId');
  if (!tenantId) {
    return NextResponse.json({
      success: false,
      message: 'Tenant ID is required as query parameter (e.g., ?tenantId=TNT-001)',
    }, { status: 400 });
  }

  // Create a POST request body and call POST handler
  const postRequest = new NextRequest(request.url, {
    method: 'POST',
    headers: request.headers,
    body: JSON.stringify({ tenantId }),
  });

  return POST(postRequest);
}

