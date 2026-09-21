import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb, initTenantDatabase } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapProductResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

async function fetchBomRows(db: any, config: any) {
  try {
    return await db.query(
      `SELECT product_code, product_description, material_code, quantity_per_unit,
              effective_date, expiry_date, is_active, created_at
       FROM bom
       ORDER BY created_at DESC`
    );
  } catch (error: any) {
    const message = (error?.message || '').toLowerCase();
    if (message.includes('invalid object name') || message.includes('does not exist')) {
      await initTenantDatabase(config);
      return await db.query(
        `SELECT product_code, product_description, material_code, quantity_per_unit,
                effective_date, expiry_date, is_active, created_at
         FROM bom
         ORDER BY created_at DESC`
      );
    }
    throw error;
  }
}

async function fetchInventoryCosts(db: any, config: any) {
  try {
    return await db.query(
      `SELECT material_code, cost_per_unit
       FROM inventory`
    );
  } catch (error: any) {
    const message = (error?.message || '').toLowerCase();
    if (message.includes('invalid object name') || message.includes('does not exist')) {
      await initTenantDatabase(config);
      return await db.query(
        `SELECT material_code, cost_per_unit
         FROM inventory`
      );
    }
    throw error;
  }
}

export async function GET(request: NextRequest) {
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
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const bomRows: any = await fetchBomRows(db, config);
    const inventoryRows: any = await fetchInventoryCosts(db, config);
    const inventoryCostMap = new Map<string, number>();

    for (const row of inventoryRows) {
      const materialCode = row.material_code;
      if (!materialCode) continue;
      inventoryCostMap.set(materialCode, row.cost_per_unit ? parseFloat(row.cost_per_unit) : 0);
    }

    const productMap = new Map<string, any>();
    const today = new Date().toISOString().slice(0, 10);

    const normalizeDate = (value: any): string | null => {
      if (!value) return null;
      if (value instanceof Date) {
        return value.toISOString().slice(0, 10);
      }
      if (typeof value === 'string') {
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
        if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return value.slice(0, 10);
      }
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10);
    };

    for (const row of bomRows) {
      const productCode = row.product_code;
      if (!productCode) continue;

      const existing = productMap.get(productCode);
      const productDescription = row.product_description || productCode;
      const isActive = row.is_active === 1 || row.is_active === true;
      const effectiveDate = normalizeDate(row.effective_date);
      const expiryDate = normalizeDate(row.expiry_date);
      const isCurrentlyEffective = (!effectiveDate || effectiveDate <= today)
        && (!expiryDate || expiryDate >= today);
      const shouldCountForPrice = isActive && isCurrentlyEffective;
      const componentCost = (inventoryCostMap.get(row.material_code) || 0) * (row.quantity_per_unit ? parseFloat(row.quantity_per_unit) : 0);

      if (!existing) {
        productMap.set(productCode, {
          product_code: productCode,
          product_name: productDescription,
          description: productDescription,
          standard_price: shouldCountForPrice ? componentCost : 0,
          status: isActive ? 'active' : 'inactive',
          created_at: row.created_at,
          last_updated: row.created_at,
        });
        continue;
      }

      if (shouldCountForPrice) {
        existing.standard_price += componentCost;
      }
      existing.status = existing.status === 'active' || isActive ? 'active' : 'inactive';
      if (!existing.product_name && productDescription) {
        existing.product_name = productDescription;
        existing.description = productDescription;
      }
      if (!existing.created_at || new Date(row.created_at).getTime() < new Date(existing.created_at).getTime()) {
        existing.created_at = row.created_at;
      }
      if (!existing.last_updated || new Date(row.created_at).getTime() > new Date(existing.last_updated).getTime()) {
        existing.last_updated = row.created_at;
      }
    }

    Array.from(productMap.values()).forEach((product: any) => {
      if (typeof product.standard_price === 'number') {
        product.standard_price = Number(product.standard_price.toFixed(2));
      }
    });

    const mappedProducts = Array.from(productMap.values()).map((item: any) => mapProductResponse(item));

    return NextResponse.json({
      success: true,
      data: mappedProducts,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch products error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch products',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // Products are managed through the product master table
  return NextResponse.json(
    {
      success: false,
      message: 'Products table has been removed. Products are now managed through BOM (Bill of Materials). Please use the BOM API to manage products.',
    },
    { status: 410 } // 410 Gone - resource no longer available
  );
  
  /* Original POST implementation removed - products table no longer exists
  // Legacy code - would have used MS SQL Server via getTenantDb abstraction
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
    const db = await getTenantDb(config); // MS SQL Server connection
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Check for duplicate
    const [existing]: any = await connection.execute(
      'SELECT * FROM products WHERE product_code = ?',
      [body.productCode]
    );

    if (Array.isArray(existing) && existing.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Product code already exists' },
        { status: 409 }
      );
    }

    // Convert undefined to null for SQL parameters
    const productCode = body.productCode !== undefined ? body.productCode : null;
    const productName = body.productName !== undefined ? body.productName : null;
    const description = body.description !== undefined ? (body.description || null) : null;
    const standardPrice = body.standardPrice !== undefined ? body.standardPrice : null;
    const status = body.status !== undefined ? (body.status || 'active') : 'active';

    await connection.execute(
      `INSERT INTO products (product_code, product_name, description, standard_price, status)
       VALUES (?, ?, ?, ?, ?)`,
      [
        productCode,
        productName,
        description,
        standardPrice,
        status,
      ]
    );

    const [newProduct]: any = await connection.execute(
      'SELECT * FROM products WHERE product_code = ?',
      [body.productCode]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'CREATE',
      entityType: 'Product',
      entityId: body.productCode,
      newValue: serializeForAudit(newProduct[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapProductResponse(newProduct[0]),
      message: 'Product created successfully',
    });
  } catch (error: any) {
    console.error('Create product error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create product' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
  */
}

