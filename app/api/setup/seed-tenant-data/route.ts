import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';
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
      products: 0,
      inventory: 0,
      errors: [] as string[],
    };

    // Seed Products
    const products = [
      {
        productCode: 'BOTTLE-ORANGE-500ML',
        productName: 'Orange Bottle 500ml',
        description: 'Premium orange colored plastic bottle, 500ml capacity',
        standardPrice: 150.00,
        status: 'active',
      },
      {
        productCode: 'BOTTLE-BLUE-500ML',
        productName: 'Blue Bottle 500ml',
        description: 'Premium blue colored plastic bottle, 500ml capacity',
        standardPrice: 150.00,
        status: 'active',
      },
      {
        productCode: 'BOTTLE-GREEN-500ML',
        productName: 'Green Bottle 500ml',
        description: 'Premium green colored plastic bottle, 500ml capacity',
        standardPrice: 150.00,
        status: 'active',
      },
      {
        productCode: 'BOTTLE-CLEAR-500ML',
        productName: 'Clear Bottle 500ml',
        description: 'Premium clear plastic bottle, 500ml capacity',
        standardPrice: 145.00,
        status: 'active',
      },
      {
        productCode: 'BOTTLE-ORANGE-1000ML',
        productName: 'Orange Bottle 1000ml',
        description: 'Premium orange colored plastic bottle, 1000ml capacity',
        standardPrice: 280.00,
        status: 'active',
      },
    ];

    for (const product of products) {
      try {
        // Check if product exists
        const [existing]: any = await connection.execute(
          'SELECT * FROM products WHERE product_code = ?',
          [product.productCode]
        );

        if (Array.isArray(existing) && existing.length === 0) {
          await connection.execute(
            `INSERT INTO products (product_code, product_name, description, standard_price, status)
             VALUES (?, ?, ?, ?, ?)`,
            [
              product.productCode,
              product.productName,
              product.description,
              product.standardPrice,
              product.status,
            ]
          );
          results.products++;
        }
      } catch (error: any) {
        results.errors.push(`Product ${product.productCode}: ${error.message}`);
      }
    }

    // Seed Inventory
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
        materialCode: 'MAT-PET-001',
        materialDescription: 'PET Resin Grade A',
        category: 'Raw Material',
        availableQty: 5000,
        reorderLevel: 1000,
        unitOfMeasure: 'kg',
        supplierName: 'Plastic Suppliers Inc',
        leadTimeDays: 7,
        costPerUnit: 85.50,
        maxStockLevel: 10000,
      },
      {
        materialCode: 'MAT-CAP-001',
        materialDescription: 'Screw Cap 28mm',
        category: 'Component',
        availableQty: 10000,
        reorderLevel: 2000,
        unitOfMeasure: 'pcs',
        supplierName: 'Cap Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
        maxStockLevel: 20000,
      },
      {
        materialCode: 'MAT-LABEL-001',
        materialDescription: 'Product Label 500ml',
        category: 'Component',
        availableQty: 8000,
        reorderLevel: 1500,
        unitOfMeasure: 'pcs',
        supplierName: 'Label Printers Co',
        leadTimeDays: 3,
        costPerUnit: 1.20,
        maxStockLevel: 16000,
      },
      {
        materialCode: 'MAT-INK-ORANGE',
        materialDescription: 'Orange Color Ink',
        category: 'Raw Material',
        availableQty: 500,
        reorderLevel: 100,
        unitOfMeasure: 'liters',
        supplierName: 'Color Solutions Inc',
        leadTimeDays: 10,
        costPerUnit: 450.00,
        maxStockLevel: 1000,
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
      message: 'Tenant data seeded successfully',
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

