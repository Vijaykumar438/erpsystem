import { NextRequest, NextResponse } from 'next/server';
import { initTenantDatabase } from '@/lib/db/tenant-db';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';

// Initialize a tenant's database with all required tables
// Supports two methods:
// 1. Pass tenantId - looks up credentials from Neon DB
// 2. Pass credentials directly - for manual setup
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    let config;

    // Method 1: Use tenantId to get credentials from Neon DB
    if (body.tenantId) {
      if (!process.env.POSTGRES_URL) {
        return NextResponse.json({
          success: false,
          message: 'Database not configured',
        }, { status: 500 });
      }

      try {
        config = await getTenantDbConfig(body.tenantId);
      } catch (error: any) {
        return NextResponse.json({
          success: false,
          message: `Failed to get tenant configuration: ${error.message}`,
        }, { status: 404 });
      }
    }
    // Method 2: Use credentials directly
    else if (body.dbHost && body.dbName && body.dbUsername && body.dbPassword) {
      config = {
        dbHost: body.dbHost,
        dbName: body.dbName,
        dbUsername: body.dbUsername,
        dbPassword: body.dbPassword,
        dbPort: body.dbPort || 1433,
      };
    }
    else {
      return NextResponse.json({
        success: false,
        message: 'Either tenantId or database credentials (dbHost, dbName, dbUsername, dbPassword) are required',
      }, { status: 400 });
    }

    await initTenantDatabase(config);

    // Verify all tables were created successfully
    const { getTenantDb } = await import('@/lib/db/tenant-db');
    const { detectDatabaseType } = await import('@/lib/db/db-types');
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const requiredTables = [
      'customer_orders',
      'sales_orders', 
      'production_orders',
      'material_orders',
      'inventory',
      // 'products' - REMOVED: Products table removed, products are managed through BOM table
      'bom',
      'quality_inspections',
      'shipping_schedules',
      'oee',
      'spc',
      'bottle_traceability',
      'maintenance',
      'sop_library',
      // Note: 'users' table removed - all users are stored in SAAS database (PostgreSQL)
      'audit_log',
      'delivery_locations',
      'operations',
      'scada_data',
      'stations',
      'shifts',
      'operation_planning_settings',
      // 'dashboard' - Removed: KPIs calculated on-the-fly, no caching table needed
    ];

    // Use database-specific query to get tables
    let tables: any[];
    if (dbType === 'mssql') {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_CATALOG = ? AND TABLE_TYPE = 'BASE TABLE'`,
        [config.dbName]
      );
    } else {
      tables = await db.query(
        `SELECT TABLE_NAME FROM information_schema.TABLES 
         WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'`,
        [config.dbName]
      );
    }

    const existingTableNames = tables.map((t: any) => t.TABLE_NAME || t.table_name);
    const missingTables = requiredTables.filter((t: string) => !existingTableNames.includes(t));
    const createdTables = requiredTables.filter((t: string) => existingTableNames.includes(t));

    if (missingTables.length > 0) {
      return NextResponse.json({
        success: false,
        message: `Some tables were not created successfully`,
        createdTables,
        missingTables,
        tableCount: createdTables.length,
        requiredCount: requiredTables.length,
      }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: `Tenant database ${config.dbName} initialized successfully. Schema created, 3 raw materials, 6 stations, 3 shifts, and the OP_Complete SCADA control row initialized.`,
      tenantId: body.tenantId || 'manual',
      tables: requiredTables,
      tableCount: requiredTables.length,
      verification: {
        status: 'complete',
        allTablesCreated: true,
        createdCount: createdTables.length,
        requiredCount: requiredTables.length,
      },
      seeded: {
        rawMaterials: 3,
        stations: 6,
        shifts: 3,
        scadaControlRows: 1,
        message: '3 predefined raw materials, 6 production stations, 3 static shifts, and the OP_Complete SCADA control row automatically initialized',
      },
    });
  } catch (error: any) {
    console.error('Tenant DB initialization error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to initialize tenant database',
      error: error.code,
    }, { status: 500 });
  }
}

