import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapProductResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import mysql from 'mysql2/promise';

export async function GET(request: NextRequest) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const [products]: any = await connection.execute(
      'SELECT * FROM products ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedProducts = products.map(mapProductResponse);

    return NextResponse.json({
      success: true,
      data: mappedProducts,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch products error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch products',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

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
}

