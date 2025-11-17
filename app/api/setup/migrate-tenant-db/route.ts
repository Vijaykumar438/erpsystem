import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import mysql from 'mysql2/promise';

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
        { name: 'recipe_id', type: 'VARCHAR(50) UNIQUE', nullable: true },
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
      station_id VARCHAR(50),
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
  dashboard: `
    CREATE TABLE IF NOT EXISTS dashboard (
      dashboard_id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50),
      total_orders INT,
      orders_in_progress INT,
      orders_completed INT,
      production_target INT,
      production_actual INT,
      rejection_rate DECIMAL(5,2),
      inventory_alerts INT,
      oee_live DECIMAL(5,2),
      shift_status VARCHAR(50),
      last_refresh DATETIME
    )
  `,
};

// Migrate tenant database - safely add missing columns and create missing tables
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

    // Start transaction
    await connection.beginTransaction();

    const migrationReport = {
      alterTables: [] as any[],
      createTables: [] as any[],
      errors: [] as any[],
    };

    // Check which tables exist
    const [tables]: any = await connection.execute(
      `SELECT TABLE_NAME FROM information_schema.TABLES 
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'`,
      [config.dbName]
    );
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

      // Check which columns already exist
      const [columns]: any = await connection.execute(
        `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
        [config.dbName, alterTable.table]
      );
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
          await connection.execute(
            `ALTER TABLE ${alterTable.table} ADD COLUMN ${column.name} ${column.type}${column.nullable ? '' : ' NOT NULL'}`
          );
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
        await connection.execute(createStatement);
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

    // Commit transaction if no errors
    if (migrationReport.errors.length === 0) {
      await connection.commit();
    } else {
      await connection.rollback();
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
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Rollback error:', rollbackError);
      }
    }
    console.error('Migrate tenant DB error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to migrate tenant database',
      error: error.code,
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

