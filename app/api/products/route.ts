import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapProductResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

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

    // Products table removed - get products from BOM table instead
    // Use database-specific date function
    const dateFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURDATE()';
    const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
    
    const bomItems: any = await db.query(
      `SELECT DISTINCT product_code, product_description 
       FROM bom 
       WHERE is_active = ${booleanValue}
       AND (effective_date IS NULL OR effective_date <= ${dateFunction})
       AND (expiry_date IS NULL OR expiry_date >= ${dateFunction})
       ORDER BY product_code`
    );

    // Map BOM data to Product format
    const mappedProducts = bomItems.map((item: any) => ({
      productCode: item.product_code,
      productName: item.product_description || item.product_code,
      description: item.product_description,
      standardPrice: undefined, // Price not stored in BOM
      status: 'active' as const,
      createdAt: new Date().toISOString(),
      lastUpdated: undefined,
    }));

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
  // Products table removed - products are managed through BOM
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

