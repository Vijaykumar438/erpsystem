import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';

// Migration statements to add missing columns and create missing tables
const MIGRATION_STATEMENTS = {
  // Add missing columns to existing tables
  alterTables: [
    // Sales Orders
    {
      table: 'sales_orders',
      columns: [
        { name: 'approved_by', type: 'VARCHAR(100)', nullable: true },
        { name: 'approval_date', type: 'DATETIME', nullable: true },
      ],
    },
    // Production Orders
    {
      table: 'production_orders',
      columns: [
        { name: 'shift_id', type: 'VARCHAR(50)', nullable: true },
        { name: 'operator_name', type: 'VARCHAR(100)', nullable: true },
      ],
    },
    // Material Orders
    {
      table: 'material_orders',
      columns: [
        { name: 'material_name', type: 'VARCHAR(255)', nullable: true },
        { name: 'unit_of_measure', type: 'VARCHAR(20)', nullable: true },
        { name: 'shortage_flag', type: 'BOOLEAN DEFAULT FALSE', nullable: false },
        { name: 'issued_by', type: 'VARCHAR(100)', nullable: true },
      ],
    },
    // Inventory
    {
      table: 'inventory',
      columns: [
        { name: 'max_stock_level', type: 'INT', nullable: true },
        { name: 'consumption_rate', type: 'DECIMAL(10,2)', nullable: true },
        { name: 'low_stock_flag', type: 'BOOLEAN DEFAULT FALSE', nullable: false },
        { name: 'shortage_qty', type: 'INT DEFAULT 0', nullable: false },
        { name: 'suggested_order_qty', type: 'INT', nullable: true },
      ],
    },
    // BOM
    {
      table: 'bom',
      columns: [
        { name: 'recipe_id', type: 'VARCHAR(50)', nullable: true },
        { name: 'product_description', type: 'VARCHAR(255)', nullable: true },
        { name: 'component_description', type: 'VARCHAR(255)', nullable: true },
        { name: 'effective_date', type: 'DATE', nullable: true },
        { name: 'expiry_date', type: 'DATE', nullable: true },
        { name: 'is_active', type: 'BOOLEAN DEFAULT TRUE', nullable: false },
        { name: 'created_by', type: 'VARCHAR(100)', nullable: true },
        { name: 'total_components', type: 'INT', nullable: true },
      ],
    },
    // Quality Inspections
    {
      table: 'quality_inspections',
      columns: [
        { name: 'bottle_id', type: 'VARCHAR(50)', nullable: true },
        { name: 'cap_tightness', type: 'VARCHAR(50)', nullable: true },
        { name: 'ball_count', type: 'INT', nullable: true },
        { name: 'ball_color_match', type: 'BOOLEAN', nullable: true },
        { name: 'leak_test', type: 'VARCHAR(50)', nullable: true },
        { name: 'visual_defects_text', type: 'VARCHAR(255)', nullable: true },
        { name: 'inspection_result', type: 'VARCHAR(50)', nullable: true },
        { name: 'rejection_reason', type: 'VARCHAR(255)', nullable: true },
        { name: 'approved_for_shipping', type: 'BOOLEAN DEFAULT FALSE', nullable: false },
      ],
    },
    // SPC
    {
      table: 'spc',
      columns: [
        { name: 'out_of_control', type: 'BOOLEAN DEFAULT FALSE', nullable: false },
        { name: 'control_chart_type', type: 'VARCHAR(50)', nullable: true },
      ],
    },
    // OEE
    {
      table: 'oee',
      columns: [
        { name: 'shift_id', type: 'VARCHAR(50)', nullable: true },
      ],
    },
    // Bottle Traceability
    {
      table: 'bottle_traceability',
      columns: [
        { name: 'materials_used', type: 'TEXT', nullable: true },
        { name: 'production_date', type: 'DATE', nullable: true },
        { name: 'shift_id', type: 'VARCHAR(50)', nullable: true },
        { name: 'operator_name', type: 'VARCHAR(100)', nullable: true },
        { name: 'shipment_date', type: 'DATE', nullable: true },
        { name: 'traceability_status', type: 'VARCHAR(50)', nullable: true },
      ],
    },
    // Shipping Schedules
    {
      table: 'shipping_schedules',
      columns: [
        { name: 'customer_order_id', type: 'VARCHAR(50)', nullable: true },
        { name: 'product_code', type: 'VARCHAR(50)', nullable: true },
        { name: 'expected_delivery_date', type: 'DATETIME', nullable: true },
        { name: 'bottle_ids_shipped', type: 'TEXT', nullable: true },
      ],
    },
    // Maintenance
    {
      table: 'maintenance',
      columns: [
        { name: 'equipment_id', type: 'VARCHAR(50)', nullable: true },
        { name: 'planned_start_date', type: 'DATETIME', nullable: true },
        { name: 'planned_end_date', type: 'DATETIME', nullable: true },
        { name: 'actual_start_date', type: 'DATETIME', nullable: true },
        { name: 'actual_end_date', type: 'DATETIME', nullable: true },
      ],
    },
  ],
};

// Create missing tables
const CREATE_TABLE_STATEMENTS = {
  operations: `
    CREATE TABLE IF NOT EXISTS operations (
      operation_id VARCHAR(50) PRIMARY KEY,
      production_order_id VARCHAR(50),
      -- station_id VARCHAR(50), -- REMOVED: Production flows through all 6 stations sequentially
      operator_name VARCHAR(100),
      start_time DATETIME,
      end_time DATETIME,
      planned_cycle_time DECIMAL(6,2),
      actual_cycle_time DECIMAL(6,2),
      status VARCHAR(50),
      downtime_minutes INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `,
  scada_data: `
    CREATE TABLE IF NOT EXISTS scada_data (
      tag_name VARCHAR(100) PRIMARY KEY,
      production_order_id VARCHAR(50),
      station_id VARCHAR(50),
      tag_value DECIMAL(10,3),
      timestamp DATETIME,
      data_type VARCHAR(50)
    )
  `,
  operation_planning_settings: `
    CREATE TABLE IF NOT EXISTS operation_planning_settings (
      id INT PRIMARY KEY IDENTITY(1,1),
      base_bottle_minutes DECIMAL(10,2) NOT NULL DEFAULT 4,
      per_ball_seconds DECIMAL(10,2) NOT NULL DEFAULT 1,
      created_by VARCHAR(150),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME
    )
  `,
  // Note: Dashboard table removed - KPIs are calculated on-the-fly from source tables
  // This ensures real-time accuracy and eliminates cache invalidation complexity
};

// Migrate tenant database - safely add missing columns and create missing tables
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
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    // Note: Transactions are not supported in the abstraction layer yet
    // Each operation is executed independently

    const migrationReport = {
      alterTables: [] as any[],
      createTables: [] as any[],
      errors: [] as any[],
    };

    // Check which tables exist (database-specific query)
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
    const existingTableNames = tables.map((t: any) => t.TABLE_NAME);

    // Add missing columns to existing tables
    for (const alterTable of MIGRATION_STATEMENTS.alterTables) {
      if (!existingTableNames.includes(alterTable.table)) {
        migrationReport.alterTables.push({
          table: alterTable.table,
          status: 'skipped',
          reason: 'Table does not exist',
        });
        continue;
      }

      // Check which columns already exist (database-specific query)
      let columns: any[];
      if (dbType === 'mssql') {
        columns = await db.query(
          `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_CATALOG = ? AND TABLE_NAME = ?`,
          [config.dbName, alterTable.table]
        );
      } else {
        columns = await db.query(
          `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
          [config.dbName, alterTable.table]
        );
      }
      const existingColumnNames = columns.map((c: any) => c.COLUMN_NAME);

      for (const column of alterTable.columns) {
        if (existingColumnNames.includes(column.name)) {
          migrationReport.alterTables.push({
            table: alterTable.table,
            column: column.name,
            status: 'skipped',
            reason: 'Column already exists',
          });
          continue;
        }

        try {
          // Database-specific ALTER TABLE syntax
          const alterSql = dbType === 'mssql'
            ? `ALTER TABLE ${alterTable.table} ADD ${column.name} ${column.type}${column.nullable ? '' : ' NOT NULL'}`
            : `ALTER TABLE ${alterTable.table} ADD COLUMN ${column.name} ${column.type}${column.nullable ? '' : ' NOT NULL'}`;
          
          await db.query(alterSql);
          migrationReport.alterTables.push({
            table: alterTable.table,
            column: column.name,
            status: 'added',
          });
        } catch (error: any) {
          migrationReport.alterTables.push({
            table: alterTable.table,
            column: column.name,
            status: 'error',
            error: error.message,
          });
          migrationReport.errors.push({
            type: 'alter',
            table: alterTable.table,
            column: column.name,
            error: error.message,
          });
        }
      }
    }

    // Create missing tables
    for (const [tableName, createStatement] of Object.entries(CREATE_TABLE_STATEMENTS)) {
      if (existingTableNames.includes(tableName)) {
        migrationReport.createTables.push({
          table: tableName,
          status: 'skipped',
          reason: 'Table already exists',
        });
        continue;
      }

      try {
        // Note: CREATE TABLE IF NOT EXISTS syntax differs between databases
        // For SQL Server, we need to check existence first or use different syntax
        const createSql = dbType === 'mssql'
          ? createStatement.replace('CREATE TABLE IF NOT EXISTS', 'CREATE TABLE')
          : createStatement;
        
        await db.query(createSql);
        migrationReport.createTables.push({
          table: tableName,
          status: 'created',
        });
      } catch (error: any) {
        migrationReport.createTables.push({
          table: tableName,
          status: 'error',
          error: error.message,
        });
        migrationReport.errors.push({
          type: 'create',
          table: tableName,
          error: error.message,
        });
      }
    }

    try {
      const { ensureScadaControlRows } = await import('@/lib/db/tenant-db');
      await ensureScadaControlRows(db, dbType);
    } catch (error: any) {
      migrationReport.errors.push({
        type: 'seed',
        table: 'scada_data',
        error: error.message,
      });
    }

    return NextResponse.json({
      success: migrationReport.errors.length === 0,
      message: migrationReport.errors.length === 0
        ? 'Database migration completed successfully'
        : 'Database migration completed with errors',
      tenantId,
      database: config.dbName,
      report: migrationReport,
      summary: {
        alterTablesProcessed: migrationReport.alterTables.length,
        createTablesProcessed: migrationReport.createTables.length,
        errors: migrationReport.errors.length,
      },
    });
  } catch (error: any) {
    console.error('Migrate tenant DB error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to migrate tenant database',
      error: error.code,
    }, { status: 500 });
  }
}

