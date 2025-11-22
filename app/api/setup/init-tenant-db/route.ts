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
        dbPort: body.dbPort || 3306,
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
    const mysql = require('mysql2/promise');
    const connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort || 3306,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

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
      // 'dashboard' - Removed: KPIs calculated on-the-fly, no caching table needed
    ];

    const [tables]: any = await connection.execute(
      `SELECT TABLE_NAME FROM information_schema.TABLES 
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'`,
      [config.dbName]
    );

    const existingTableNames = tables.map((t: any) => t.TABLE_NAME);
    const missingTables = requiredTables.filter((t: string) => !existingTableNames.includes(t));
    const createdTables = requiredTables.filter((t: string) => existingTableNames.includes(t));

    await connection.end();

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
      message: `Tenant database ${config.dbName} initialized successfully`,
      tenantId: body.tenantId || 'manual',
      tables: requiredTables,
      tableCount: requiredTables.length,
      verification: {
        status: 'complete',
        allTablesCreated: true,
        createdCount: createdTables.length,
        requiredCount: requiredTables.length,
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

