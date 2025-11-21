import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import mysql from 'mysql2/promise';

// Required tables for tenant database
const REQUIRED_TABLES = [
  'customer_orders',
  'sales_orders', 
  'production_orders',
  'material_orders',
  'inventory',
  'products',
  'bom',
  'quality_inspections',
  'shipping_schedules',
  'oee',
  'spc',
  'bottle_traceability',
  'maintenance',
  'sop_library',
  // 'users' - Removed: All users are stored in SAAS database (PostgreSQL), not tenant database
  'audit_log',
  'delivery_locations',
  'operations',
  'scada_data',
  // 'dashboard' - Removed: KPIs calculated on-the-fly, no caching table needed
];

// Check tenant database status - lists all tables and identifies missing ones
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

    // Get all tables in the database
    const [tables]: any = await connection.execute(
      `SELECT TABLE_NAME, TABLE_ROWS, CREATE_TIME, UPDATE_TIME 
       FROM information_schema.TABLES 
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
       ORDER BY TABLE_NAME`,
      [config.dbName]
    );

    const existingTableNames = tables.map((t: any) => t.TABLE_NAME);
    const missingTables = REQUIRED_TABLES.filter((t: string) => !existingTableNames.includes(t));
    const createdTables = REQUIRED_TABLES.filter((t: string) => existingTableNames.includes(t));
    const extraTables = existingTableNames.filter((t: string) => !REQUIRED_TABLES.includes(t));

    // Get table details
    const tableDetails = tables.map((t: any) => ({
      name: t.TABLE_NAME,
      rowCount: t.TABLE_ROWS,
      createdAt: t.CREATE_TIME,
      updatedAt: t.UPDATE_TIME,
      isRequired: REQUIRED_TABLES.includes(t.TABLE_NAME),
    }));

    const status = missingTables.length === 0 ? 'complete' : 'incomplete';
    const health = missingTables.length === 0 ? 'healthy' : 'missing_tables';

    return NextResponse.json({
      success: true,
      tenantId,
      database: config.dbName,
      status,
      health,
      summary: {
        totalTables: existingTableNames.length,
        requiredTables: REQUIRED_TABLES.length,
        createdTables: createdTables.length,
        missingTables: missingTables.length,
        extraTables: extraTables.length,
      },
      tables: {
        required: REQUIRED_TABLES.map(name => ({
          name,
          exists: existingTableNames.includes(name),
        })),
        missing: missingTables,
        created: createdTables,
        extra: extraTables,
      },
      details: tableDetails,
    });
  } catch (error: any) {
    console.error('Check tenant DB status error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to check tenant database status',
      error: error.code,
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

