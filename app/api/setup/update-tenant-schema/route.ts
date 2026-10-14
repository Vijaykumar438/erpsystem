import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';
import {
  generateCustomerOrdersSchema,
  generateSalesOrdersSchema,
  generateProductionOrdersSchema,
  generateInventorySchema,
  generateBomSchema,
  generateMaterialOrdersSchema,
  generateQualityInspectionsSchema,
  generateShippingSchedulesSchema,
  generateOeeSchema,
  generateSpcSchema,
  generateBottleTraceabilitySchema,
  generateMaintenanceSchema,
  generateSopLibrarySchema,
  generateAuditLogSchema,
  generateDeliveryLocationsSchema,
  generateOperationsSchema,
  generateScadaDataSchema,
  generateStationsSchema,
  generateShiftsSchema,
  generateOperationPlanningSettingsSchema,
} from '@/lib/db/schema-generator';
import { REQUIRED_TABLES_SCHEMA, COLUMN_TYPE_MAPPINGS } from '@/lib/utils/required-schema';

export const dynamic = 'force-dynamic';
export const maxDuration = 180;

type OperationStatus = 'pending' | 'in_progress' | 'completed' | 'failed' | 'skipped';

interface Operation {
  id: string;
  type: 'create_table' | 'alter_table' | 'drop_constraint';
  table: string;
  column?: string;
  constraint?: string;
  sql: string;
  status: OperationStatus;
  error?: string;
  retryCount?: number;
}

function getCreateTableSql(tableName: string, dbType: string) {
  const createMap: Record<string, (dbType: any) => string> = {
    customer_orders: generateCustomerOrdersSchema,
    sales_orders: generateSalesOrdersSchema,
    production_orders: generateProductionOrdersSchema,
    inventory: generateInventorySchema,
    bom: generateBomSchema,
    material_orders: generateMaterialOrdersSchema,
    quality_inspections: generateQualityInspectionsSchema,
    shipping_schedules: generateShippingSchedulesSchema,
    oee: generateOeeSchema,
    spc: generateSpcSchema,
    bottle_traceability: generateBottleTraceabilitySchema,
    maintenance: generateMaintenanceSchema,
    sop_library: generateSopLibrarySchema,
    audit_log: generateAuditLogSchema,
    delivery_locations: generateDeliveryLocationsSchema,
    operations: generateOperationsSchema,
    scada_data: generateScadaDataSchema,
    stations: generateStationsSchema,
    shifts: generateShiftsSchema,
    operation_planning_settings: generateOperationPlanningSettingsSchema,
  };

  const generator = createMap[tableName];
  return generator ? generator(dbType as any) : null;
}

export async function POST(request: NextRequest) {
  try {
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

    // Connect to tenant database
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort || 1433);

    // Get existing tables (database-specific query)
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

    const existingTableNames = tables.map((t: any) => t.TABLE_NAME.toLowerCase());
    const requiredTableNames = Object.keys(REQUIRED_TABLES_SCHEMA);

    // If operations are provided in the request (for resume/retry), use those
    // Otherwise, build the full list from current database state
    let operationsToExecute: Operation[] = [];

    if (body.operations && Array.isArray(body.operations) && body.operations.length > 0) {
      // Resume/Retry mode - regenerate SQL for failed ALTER TABLE operations
      // to pick up any fixes (e.g. NULL vs NOT NULL, correct quoting)
      const failedOps = body.operations.filter(
        (op: any) => op.status === 'failed' || op.status === 'pending'
      );

      if (failedOps.length === 0) {
        return NextResponse.json({
          success: true,
          message: 'No pending or failed operations to execute',
          operations: [],
          progress: { total: 0, completed: 0, failed: 0, pending: 0, inProgress: 0, percentage: 100 },
          canResume: false,
        });
      }

      // Regenerate SQL for alter_table operations using current code logic
      const q = dbType === 'mssql' ? (n: string) => `[${n}]` : (n: string) => `"${n}"`;
      operationsToExecute = failedOps.map((op: any) => {
        let regeneratedSql = op.sql;
        if (op.type === 'alter_table' && op.table && op.column) {
          const typeMap = COLUMN_TYPE_MAPPINGS[op.table] || {};
          let colType = typeMap[op.column] || 'VARCHAR(255)';
          if (dbType === 'mssql') {
            if (colType === 'BOOLEAN') colType = 'BIT';
            if (colType === 'TIMESTAMP') colType = 'DATETIME2';
            if (colType === 'TEXT') colType = 'NVARCHAR(MAX)';
          }
          let defaultClause = '';
          if (op.column === 'created_at') {
            defaultClause = dbType === 'mssql' ? ' DEFAULT GETDATE()' : ' DEFAULT CURRENT_TIMESTAMP';
          }
          regeneratedSql = `ALTER TABLE ${q(op.table)} ADD ${q(op.column)} ${colType} NULL${defaultClause}`;
        }
        return {
          ...op,
          sql: regeneratedSql,
          status: 'pending' as OperationStatus,
          error: undefined,
        };
      });
    } else {
      // Full execution mode - build operations from current state
      
      // Step 1: Create missing tables
      const missingTables = requiredTableNames.filter(
        t => !existingTableNames.includes(t.toLowerCase())
      );

      for (const tableName of missingTables) {
        // Validate table name is in our whitelist
        if (!REQUIRED_TABLES_SCHEMA[tableName]) {
          console.warn(`Skipping invalid table name: ${tableName}`);
          continue;
        }
        
        operationsToExecute.push({
          id: `create_${tableName}`,
          type: 'create_table',
          table: tableName,
          sql: getCreateTableSql(tableName, dbType) || (dbType === 'mssql' ? `CREATE TABLE [${tableName}]` : `CREATE TABLE "${tableName}"`),
          status: 'pending',
        });
      }

      // Step 2: Add missing columns
      let allTables: any[];
      if (dbType === 'mssql') {
        allTables = await db.query(
          `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
           WHERE TABLE_CATALOG = ? AND TABLE_TYPE = 'BASE TABLE'`,
          [config.dbName]
        );
      } else {
        allTables = await db.query(
          `SELECT TABLE_NAME FROM information_schema.TABLES 
           WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'`,
          [config.dbName]
        );
      }
      const allTableNames = allTables.map((t: any) => t.TABLE_NAME.toLowerCase());

      for (const tableName of requiredTableNames) {
        if (!allTableNames.includes(tableName.toLowerCase())) {
          continue; // Will be created, skip column checks
        }

        const expectedColumns = REQUIRED_TABLES_SCHEMA[tableName];
        const typeMap = COLUMN_TYPE_MAPPINGS[tableName] || {};

        // Get current columns (database-specific query)
        let columns: any[];
        if (dbType === 'mssql') {
          columns = await db.query(
            `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
             WHERE TABLE_CATALOG = ? AND TABLE_NAME = ?
             ORDER BY ORDINAL_POSITION`,
            [config.dbName, tableName]
          );
        } else {
          columns = await db.query(
            `SELECT COLUMN_NAME FROM information_schema.COLUMNS 
             WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
             ORDER BY ORDINAL_POSITION`,
            [config.dbName, tableName]
          );
        }

        const existingColumnNames = columns.map((c: any) => c.COLUMN_NAME.toLowerCase());
        const missingColumns = expectedColumns.filter(
          col => !existingColumnNames.includes(col.toLowerCase())
        );

        for (const colName of missingColumns) {
          let colType = typeMap[colName] || 'VARCHAR(255)';

          // Convert generic types to SQL Server types
          if (dbType === 'mssql') {
            if (colType === 'BOOLEAN') colType = 'BIT';
            if (colType === 'TIMESTAMP') colType = 'DATETIME2';
            if (colType === 'TEXT') colType = 'NVARCHAR(MAX)';
          }

          // When adding columns to existing (non-empty) tables via ALTER TABLE,
          // always make them NULL — SQL Server rejects NOT NULL without DEFAULT on non-empty tables.
          // NOT NULL constraints are only enforced during initial CREATE TABLE (schema-generator.ts).
          let defaultClause = '';
          if (colName === 'created_at') {
            defaultClause = dbType === 'mssql' ? ' DEFAULT GETDATE()' : ' DEFAULT CURRENT_TIMESTAMP';
          }

          // Validate table and column names to prevent SQL injection
          // Table and column names should only contain alphanumeric, underscore, and be from our whitelist
          if (!REQUIRED_TABLES_SCHEMA[tableName] || !REQUIRED_TABLES_SCHEMA[tableName].includes(colName)) {
            console.warn(`Skipping invalid table/column: ${tableName}.${colName}`);
            continue;
          }

          // Use database-appropriate quoting: square brackets for MSSQL, double quotes for PostgreSQL
          const q = dbType === 'mssql' ? (n: string) => `[${n}]` : (n: string) => `"${n}"`;
          const sql = `ALTER TABLE ${q(tableName)} ADD ${q(colName)} ${colType} NULL${defaultClause}`;
          
          operationsToExecute.push({
            id: `alter_${tableName}_${colName}`,
            type: 'alter_table',
            table: tableName,
            column: colName,
            sql,
            status: 'pending',
          });
        }
      }
    }

    // Validate we have operations to execute
    if (operationsToExecute.length === 0) {
      return NextResponse.json({
        success: true,
        tenantId: body.tenantId || 'manual',
        database: config.dbName,
        operations: [],
        progress: { total: 0, completed: 0, failed: 0, pending: 0, inProgress: 0, percentage: 100 },
        summary: { tablesCreated: 0, tablesAltered: 0, totalColumnsAdded: 0, errors: 0 },
        canResume: false,
        message: 'No operations to execute. Schema is already up to date.',
      });
    }

    // Execute operations one by one
    const executedOperations: Operation[] = [];
    let tablesCreated: string[] = [];
    const tablesToCreate = operationsToExecute
      .filter(op => op.type === 'create_table' && op.status === 'pending')
      .map(op => op.table);

    // First, create missing tables directly so small schema additions do not run the full init path.
    if (tablesToCreate.length > 0) {
      for (const tableName of tablesToCreate) {
        const operation = operationsToExecute.find(op => op.id === `create_${tableName}`);
        if (!operation) {
          continue;
        }

        try {
          operation.status = 'in_progress';
          executedOperations.push({ ...operation });

          const createSql = getCreateTableSql(tableName, dbType) || operation.sql;
          await db.execute(createSql);

          operation.status = 'completed';
          tablesCreated.push(tableName);
          const existingOp = executedOperations.find(op => op.id === operation.id);
          if (existingOp) {
            existingOp.status = 'completed';
            existingOp.error = undefined;
          }
        } catch (error: any) {
          operation.status = 'failed';
          operation.error = error.message || 'Failed to create table';
          const existingOp = executedOperations.find(op => op.id === operation.id);
          if (existingOp) {
            existingOp.status = 'failed';
            existingOp.error = operation.error;
          } else {
            executedOperations.push({ ...operation, status: 'failed' });
          }
        }
      }
    }

    // Then execute ALTER TABLE operations one by one
    const alterOperations = operationsToExecute.filter(
      op => op.type === 'alter_table' && op.status === 'pending'
    );

    for (const operation of alterOperations) {
      try {
        operation.status = 'in_progress';
        executedOperations.push({ ...operation });

        // Execute the SQL statement
        await db.query(operation.sql);
        
        // Update operation status
        operation.status = 'completed';
        const existingOp = executedOperations.find(op => op.id === operation.id);
        if (existingOp) {
          existingOp.status = 'completed';
          existingOp.error = undefined; // Clear any previous errors
        } else {
          // If not found in executedOperations, add it
          executedOperations.push({ ...operation, status: 'completed' });
        }
      } catch (error: any) {
        operation.status = 'failed';
        operation.error = error.message || 'Failed to add column';
        operation.retryCount = (operation.retryCount || 0) + 1;
        
        const existingOp = executedOperations.find(op => op.id === operation.id);
        if (existingOp) {
          existingOp.status = 'failed';
          existingOp.error = operation.error;
          existingOp.retryCount = operation.retryCount;
        } else {
          // If not found in executedOperations, add it with failed status
          executedOperations.push({ ...operation, status: 'failed' });
        }
      }
    }

    // Execute DROP CONSTRAINT operations (e.g., remove UNIQUE constraint from recipe_id)
    const dropConstraintOperations = operationsToExecute.filter(
      op => op.type === 'drop_constraint' && op.status === 'pending'
    );

    for (const operation of dropConstraintOperations) {
      try {
        operation.status = 'in_progress';
        executedOperations.push({ ...operation });

        // Execute the SQL statement to drop the constraint/index
        await db.query(operation.sql);
        
        // Update operation status
        operation.status = 'completed';
        const existingOp = executedOperations.find(op => op.id === operation.id);
        if (existingOp) {
          existingOp.status = 'completed';
          existingOp.error = undefined; // Clear any previous errors
        } else {
          // If not found in executedOperations, add it
          executedOperations.push({ ...operation, status: 'completed' });
        }
      } catch (error: any) {
        operation.status = 'failed';
        operation.error = error.message || 'Failed to drop constraint';
        operation.retryCount = (operation.retryCount || 0) + 1;
        
        const existingOp = executedOperations.find(op => op.id === operation.id);
        if (existingOp) {
          existingOp.status = 'failed';
          existingOp.error = operation.error;
          existingOp.retryCount = operation.retryCount;
        } else {
          // If not found in executedOperations, add it with failed status
          executedOperations.push({ ...operation, status: 'failed' });
        }
      }
    }

    // Calculate summary
    const completed = executedOperations.filter(op => op.status === 'completed').length;
    const failed = executedOperations.filter(op => op.status === 'failed').length;
    const pending = executedOperations.filter(op => op.status === 'pending').length;
    const total = executedOperations.length;

    const success = failed === 0 && pending === 0;

    // Seed initial data if schema operations were successful
    let seedingResult = null;
    if (success) {
      try {
        const { seedInitialData } = await import('@/lib/db/tenant-db');
        seedingResult = await seedInitialData(db, dbType);
        console.log('✅ Initial data seeded:', seedingResult);
      } catch (error: any) {
        console.error('Failed to seed initial data:', error);
        seedingResult = {
          rawMaterials: 0,
          stations: 0,
          shifts: 0,
          scadaControlRows: 0,
          errors: [error.message || 'Failed to seed initial data'],
        };
      }
    }

    return NextResponse.json({
      success,
      tenantId: body.tenantId || 'manual',
      database: config.dbName,
      operations: executedOperations,
      progress: {
        total,
        completed,
        failed,
        pending,
        inProgress: executedOperations.filter(op => op.status === 'in_progress').length,
        percentage: total > 0 ? Math.round((completed / total) * 100) : 100,
      },
      summary: {
        tablesCreated: tablesCreated.length,
        tablesAltered: executedOperations.filter(op => op.type === 'alter_table' && op.status === 'completed').length,
        totalColumnsAdded: executedOperations.filter(op => op.type === 'alter_table' && op.status === 'completed').length,
        constraintsDropped: executedOperations.filter(op => op.type === 'drop_constraint' && op.status === 'completed').length,
        errors: failed,
      },
      seeding: seedingResult,
      canResume: failed > 0 || pending > 0,
      message: success
        ? `Schema update completed successfully. ${completed} operation(s) completed.${seedingResult && seedingResult.errors.length === 0 ? ' Initial data (3 raw materials, 6 stations, 3 shifts) seeded successfully.' : seedingResult ? ` Initial data seeding completed with ${seedingResult.errors.length} error(s).` : ''}`
        : `Schema update completed with ${failed} error(s). ${completed} operation(s) completed, ${pending} pending.`,
    });
  } catch (error: any) {
    console.error('Schema update error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to update schema',
      error: error.code,
    }, { status: 500 });
  }
}
