import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';

// Required tables and their expected columns
const REQUIRED_TABLES_SCHEMA = {
  customer_orders: [
    'customer_order_id', 'customer_name', 'order_date', 'delivery_date',
    'delivery_location', 'product_code', 'quantity', 'price', 'tax', 'total',
    'payment_terms', 'internal_notes', 'status', 'created_by', 'created_at', 'last_updated'
  ],
  sales_orders: [
    'sales_order_id', 'customer_order_id', 'product_code', 'product_description',
    'quantity', 'manufacturing_plant', 'due_date', 'transport_mode', 'priority',
    'production_notes', 'status', 'approved_by', 'approval_date', 'created_by',
    'created_at', 'last_updated'
  ],
  production_orders: [
    'production_order_id', 'sales_order_id', 'product_code', 'planned_qty',
    'produced_qty', 'good_count', 'reject_count', 'start_date', 'end_date',
    'tact_time', 'actual_cycle_time', 'priority', 'notes',
    'status', 'shift_id', 'operator_name', 'created_by', 'created_at', 'last_updated'
  ],
  material_orders: [
    'material_order_id', 'production_order_id', 'material_code', 'material_name',
    'material_description', 'unit_of_measure', 'quantity_required', 'quantity_issued',
    'shortage_flag', 'issue_date', 'issued_by', 'status', 'created_by',
    'created_at', 'last_updated'
  ],
  inventory: [
    'material_code', 'material_description', 'category', 'available_qty',
    'reorder_level', 'max_stock_level', 'unit_of_measure', 'consumption_rate',
    'low_stock_flag', 'shortage_qty', 'suggested_order_qty', 'supplier_name',
    'lead_time_days', 'cost_per_unit', 'last_updated', 'updated_by'
  ],
  // Products table removed - products are managed through BOM table
  bom: [
    'bom_id', 'recipe_id', 'product_code', 'product_description', 'material_code',
    'component_description', 'quantity_per_unit', 'effective_date', 'expiry_date',
    'is_active', 'created_by', 'total_components', 'created_at'
  ],
  quality_inspections: [
    'quality_id', 'production_order_id', 'bottle_id', 'inspection_date',
    'inspector', 'inspected_qty', 'passed', 'failed', 'pass_rate', 'cap_tightness',
    'ball_count', 'ball_color_match', 'leak_test', 'visual_defects', 'visual_defects_text',
    'dimension_issues', 'weight_deviation', 'cap_defects', 'label_issues', 'other_defects',
    'other_description', 'inspection_result', 'rejection_reason', 'approved_for_shipping',
    'remarks', 'disposition', 'status', 'created_by', 'created_at'
  ],
  shipping_schedules: [
    'shipping_id', 'sales_order_id', 'customer_order_id', 'product_code',
    'dispatch_date', 'expected_delivery_date', 'vehicle_number', 'driver_name',
    'driver_contact', 'quantity', 'destination', 'bottle_ids_shipped',
    'shipping_notes', 'status', 'created_by', 'created_at', 'dispatched_at', 'delivered_at'
  ],
  oee: [
    'oee_id', 'production_order_id', 'shift_id', 'calculation_date',
    'planned_production_time', 'downtime', 'operating_time', 'availability',
    'ideal_cycle_time', 'actual_cycle_time', 'performance', 'good_units',
    'total_units', 'quality', 'oee_value', 'created_at'
  ],
  spc: [
    'spc_id', 'production_order_id', 'parameter_id', 'parameter_name',
    'target_value', 'ucl', 'lcl', 'recorded_value', 'out_of_control',
    'control_chart_type', 'status', 'measured_at', 'measured_by'
  ],
  bottle_traceability: [
    'bottle_id', 'production_order_id', 'product_code', 'materials_used',
    'production_date', 'shift_id', 'operator_name', 'production_station',
    'quality_status', 'quality_inspection_id', 'shipping_status',
    'shipping_schedule_id', 'shipment_date', 'traceability_status',
    'current_location', 'created_at', 'last_updated'
  ],
  maintenance: [
    'maintenance_id', 'equipment_id', 'equipment_name', 'maintenance_type',
    'planned_start_date', 'planned_end_date', 'actual_start_date', 'actual_end_date',
    'start_date', 'end_date', 'estimated_duration', 'description',
    'assigned_technician', 'status', 'created_by', 'created_at', 'completed_at'
  ],
  sop_library: [
    'sop_id', 'sop_code', 'title', 'category', 'linked_entity', 'version',
    'file_name', 'file_path', 'file_size', 'description', 'status',
    'uploaded_by', 'uploaded_at', 'last_updated'
  ],
  // Note: Users table removed from tenant database - all users are stored in SAAS database (PostgreSQL)
  // Users are managed at SAAS level, not tenant level
  audit_log: [
    'audit_id', 'user_email', 'action', 'entity_type', 'entity_id',
    'old_value', 'new_value', 'ip_address', 'user_agent', 'timestamp'
  ],
  delivery_locations: [
    'id', 'location', 'usage_count', 'created_at'
  ],
  operations: [
    'operation_id', 'production_order_id', 'operator_name',
    'start_time', 'end_time', 'planned_cycle_time', 'actual_cycle_time',
    'status', 'downtime_minutes', 'created_at'
  ],
  scada_data: [
    'tag_name', 'production_order_id', 'station_id', 'tag_value',
    'timestamp', 'data_type'
  ],
  // Note: Dashboard table removed - KPIs are calculated on-the-fly from source tables
  // This ensures real-time accuracy and eliminates cache invalidation complexity
};

// Test database schema - verify all tables and columns exist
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

    const testResults = {
      tables: {} as any,
      summary: {
        totalTables: 0,
        tablesPassed: 0,
        tablesFailed: 0,
        totalColumns: 0,
        columnsPassed: 0,
        columnsFailed: 0,
      },
      status: 'pass' as 'pass' | 'fail',
    };

    // Test each required table
    for (const [tableName, expectedColumns] of Object.entries(REQUIRED_TABLES_SCHEMA)) {
      let tables: any[];
      if (dbType === 'mssql') {
        tables = await db.query(
          `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
           WHERE TABLE_CATALOG = ? AND TABLE_NAME = ?`,
          [config.dbName, tableName]
        );
      } else {
        tables = await db.query(
          `SELECT TABLE_NAME FROM information_schema.TABLES 
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?`,
          [config.dbName, tableName]
        );
      }

      const tableExists = tables.length > 0;

      if (!tableExists) {
        testResults.tables[tableName] = {
          exists: false,
          status: 'fail',
          error: 'Table does not exist',
        };
        testResults.summary.tablesFailed++;
        testResults.status = 'fail';
        continue;
      }

      // Get actual columns (database-specific query)
      let columns: any[];
      if (dbType === 'mssql') {
        columns = await db.query(
          `SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
           FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_CATALOG = ? AND TABLE_NAME = ?
           ORDER BY ORDINAL_POSITION`,
          [config.dbName, tableName]
        );
      } else {
        columns = await db.query(
          `SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
           FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
           ORDER BY ORDINAL_POSITION`,
          [config.dbName, tableName]
        );
      }

      const actualColumnNames = columns.map((c: any) => c.COLUMN_NAME);
      const missingColumns = expectedColumns.filter(col => !actualColumnNames.includes(col));
      const extraColumns = actualColumnNames.filter((col: string) => !expectedColumns.includes(col));

      const tableStatus = missingColumns.length === 0 ? 'pass' : 'fail';
      if (tableStatus === 'fail') {
        testResults.status = 'fail';
        testResults.summary.tablesFailed++;
      } else {
        testResults.summary.tablesPassed++;
      }

      testResults.tables[tableName] = {
        exists: true,
        status: tableStatus,
        expectedColumns: expectedColumns.length,
        actualColumns: actualColumnNames.length,
        missingColumns,
        extraColumns,
        columns: columns.map((c: any) => ({
          name: c.COLUMN_NAME,
          type: c.DATA_TYPE,
          nullable: c.IS_NULLABLE === 'YES',
          default: c.COLUMN_DEFAULT,
        })),
      };

      testResults.summary.totalColumns += expectedColumns.length;
      testResults.summary.columnsPassed += (expectedColumns.length - missingColumns.length);
      testResults.summary.columnsFailed += missingColumns.length;
    }

    testResults.summary.totalTables = Object.keys(REQUIRED_TABLES_SCHEMA).length;

    return NextResponse.json({
      success: true,
      tenantId,
      database: config.dbName,
      testResults,
      message: testResults.status === 'pass'
        ? 'All tables and columns verified successfully'
        : 'Some tables or columns are missing',
    });
  } catch (error: any) {
    console.error('Database schema test error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to test database schema',
      error: error.code,
    }, { status: 500 });
  }
}

