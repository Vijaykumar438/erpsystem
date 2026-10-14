import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType, TenantConfig } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';
import { REQUIRED_TABLES_SCHEMA, COLUMN_TYPE_MAPPINGS } from '@/lib/utils/required-schema';

export const dynamic = 'force-dynamic';
export const maxDuration = 180;

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    let config: TenantConfig;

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

    // Connect to tenant database using abstraction layer
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    // Get existing tables - use database-specific query
    let tables: any[];
    if (dbType === 'mssql') {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_CATALOG = ? AND TABLE_TYPE = 'BASE TABLE'
         ORDER BY TABLE_NAME`,
        [config.dbName]
      );
    } else {
      tables = await db.query(
        `SELECT TABLE_NAME FROM information_schema.TABLES 
         WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
         ORDER BY TABLE_NAME`,
        [config.dbName]
      );
    }

    // Store both original and lowercase versions for case-insensitive comparison
    const existingTableMap = new Map<string, string>(); // lowercase -> original
    tables.forEach((t: any) => {
      const tableName = t.TABLE_NAME || t.table_name || t.TableName;
      existingTableMap.set(tableName.toLowerCase(), tableName);
    });
    const existingTableNames = Array.from(existingTableMap.keys());
    const requiredTableNames = Object.keys(REQUIRED_TABLES_SCHEMA);

    // Analyze current structure
    const currentStructure: Record<string, any> = {};
    const expectedStructure: Record<string, any> = {};
    const changes: {
      createTables: Array<{ table: string; sql: string }>;
      alterTables: Array<{ table: string; columns: Array<{ column: string; sql: string }> }>;
      dropConstraints: Array<{ table: string; constraint: string; sql: string }>;
    } = {
      createTables: [],
      alterTables: [],
      dropConstraints: [],
    };

    // Get current table structures using original table names
    for (const [lowercaseName, originalName] of Array.from(existingTableMap.entries())) {
      let columns: any[];
      let indexes: any[];

      if (dbType === 'mssql') {
        columns = await db.query(
          `SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT
           FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_CATALOG = ? AND TABLE_NAME = ?
           ORDER BY ORDINAL_POSITION`,
          [config.dbName, originalName]
        );

        // Get indexes/constraints for SQL Server
        indexes = await db.query(
          `SELECT i.name AS INDEX_NAME, c.name AS COLUMN_NAME, i.is_unique AS NON_UNIQUE
           FROM sys.indexes i
           INNER JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
           INNER JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
           INNER JOIN sys.tables t ON i.object_id = t.object_id
           WHERE t.name = ? AND OBJECT_SCHEMA_NAME(t.object_id) = 'dbo'
           ORDER BY i.name, ic.key_ordinal`,
          [originalName]
        );
      } else {
        columns = await db.query(
          `SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_KEY
           FROM information_schema.COLUMNS 
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
           ORDER BY ORDINAL_POSITION`,
          [config.dbName, originalName]
        );

        indexes = await db.query(
          `SELECT INDEX_NAME, COLUMN_NAME, NON_UNIQUE
           FROM information_schema.STATISTICS 
           WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
           ORDER BY INDEX_NAME, SEQ_IN_INDEX`,
          [config.dbName, originalName]
        );
      }

      currentStructure[lowercaseName] = {
        exists: true,
        originalName, // Store original name for reference
        columns: columns.map((c: any) => ({
          name: c.COLUMN_NAME || c.column_name || c.ColumnName,
          type: c.DATA_TYPE || c.data_type || c.DataType,
          nullable: (c.IS_NULLABLE || c.is_nullable || c.IsNullable) === 'YES' || (c.IS_NULLABLE || c.is_nullable || c.IsNullable) === 1,
          default: c.COLUMN_DEFAULT || c.column_default || c.ColumnDefault,
          isPrimaryKey: dbType === 'mssql' 
            ? false // Will check separately for SQL Server
            : (c.COLUMN_KEY || c.column_key || c.ColumnKey) === 'PRI',
        })),
        indexes: indexes.map((i: any) => ({
          name: i.INDEX_NAME || i.index_name || i.IndexName,
          column: i.COLUMN_NAME || i.column_name || i.ColumnName,
          isUnique: dbType === 'mssql'
            ? (i.NON_UNIQUE === 0 || i.is_unique === 1)
            : (i.NON_UNIQUE === 0),
        })),
      };
    }

    // Build expected structure and identify changes
    for (const tableName of requiredTableNames) {
      const expectedColumns = REQUIRED_TABLES_SCHEMA[tableName];
      const tableExists = existingTableNames.includes(tableName.toLowerCase());
      
      expectedStructure[tableName] = {
        columns: expectedColumns,
      };

      if (!tableExists) {
        // Table needs to be created - initTenantDatabase will handle this
        changes.createTables.push({
          table: tableName,
          sql: `CREATE TABLE ${tableName} - Will be created with all required columns`,
        });
      } else {
        // Table exists - check for missing columns
        // Use lowercase for lookup since we stored with lowercase keys
        const currentTable = currentStructure[tableName.toLowerCase()];
        if (currentTable) {
          const existingColumnNames = currentTable.columns.map((c: any) => c.name.toLowerCase());
          const missingColumns = expectedColumns.filter(
            col => !existingColumnNames.includes(col.toLowerCase())
          );

          // Check for missing columns
          if (missingColumns.length > 0) {
            const alterStatements: Array<{ column: string; sql: string }> = [];
            const typeMap = COLUMN_TYPE_MAPPINGS[tableName] || {};

            for (const colName of missingColumns) {
              const colType = typeMap[colName] || 'VARCHAR(255)';
              // Determine if nullable based on common patterns
              const isNullable = !colName.includes('_id') && 
                                colName !== 'status' && 
                                !colName.includes('created_by') &&
                                !colName.includes('quantity') &&
                                !colName.includes('qty');
              
              const nullableClause = isNullable ? '' : ' NOT NULL';
              const defaultClause = colName === 'created_at' 
                ? (dbType === 'mssql' ? ' DEFAULT GETDATE()' : ' DEFAULT CURRENT_TIMESTAMP')
                : '';
              const addColumnKeyword = dbType === 'mssql' ? 'ADD' : 'ADD COLUMN';
              const sql = `ALTER TABLE ${tableName} ${addColumnKeyword} ${colName} ${colType}${nullableClause}${defaultClause}`;
              
              alterStatements.push({
                column: colName,
                sql,
              });
            }

            if (alterStatements.length > 0) {
              changes.alterTables.push({
                table: tableName,
                columns: alterStatements,
              });
            }
          }

          // Check for wrong column types (e.g., customer_order_id as INT instead of NVARCHAR)
          const typeMap = COLUMN_TYPE_MAPPINGS[tableName] || {};
          const wrongTypeColumns: Array<{ column: string; sql: string; currentType: string; expectedType: string }> = [];
          
          for (const existingCol of currentTable.columns) {
            const colName = existingCol.name.toLowerCase();
            const expectedType = typeMap[colName];
            
            // Only check specific columns that we know need type fixes
            // Focus on customer_order_id in shipping_schedules (INT -> NVARCHAR for MS SQL Server)
            if (tableName === 'shipping_schedules' && colName === 'customer_order_id' && expectedType) {
              const currentType = (existingCol.type || '').toUpperCase();
              // For MS SQL Server, expected type should be NVARCHAR(50)
              const expectedTypeForDb = dbType === 'mssql' ? 'NVARCHAR(50)' : expectedType.toUpperCase();
              const expectedTypeUpper = expectedTypeForDb.toUpperCase();
              
              // Check if current type is INT but expected is NVARCHAR/VARCHAR
              // Also handle case where it might be NVARCHAR already (correct) vs INT (wrong)
              if (currentType === 'INT' && (expectedTypeUpper.includes('VARCHAR') || expectedTypeUpper.includes('NVARCHAR'))) {
                const alterSql = dbType === 'mssql'
                  ? `ALTER TABLE ${tableName} ALTER COLUMN ${existingCol.name} NVARCHAR(50) NULL`
                  : `ALTER TABLE ${tableName} MODIFY COLUMN ${existingCol.name} ${expectedType} NULL`;
                
                wrongTypeColumns.push({
                  column: existingCol.name,
                  sql: alterSql,
                  currentType: currentType,
                  expectedType: expectedTypeForDb,
                });
              }
            }
          }

          if (wrongTypeColumns.length > 0) {
            changes.alterTables.push({
              table: tableName,
              columns: wrongTypeColumns.map(wtc => ({
                column: wtc.column,
                sql: wtc.sql,
                reason: `Type mismatch: current type is ${wtc.currentType}, expected ${wtc.expectedType}`,
              })),
            });
          }

          // Check for UNIQUE constraint on recipe_id in bom table that needs to be removed
          if (tableName === 'bom' && currentTable.indexes) {
            const recipeIdUniqueIndex = currentTable.indexes.find(
              (idx: any) => idx.column.toLowerCase() === 'recipe_id' && idx.isUnique && idx.name !== 'PRIMARY'
            );
            if (recipeIdUniqueIndex) {
              const dropIndexSql = dbType === 'mssql'
                ? `DROP INDEX ${recipeIdUniqueIndex.name} ON ${tableName}`
                : `ALTER TABLE ${tableName} DROP INDEX ${recipeIdUniqueIndex.name}`;
              changes.dropConstraints.push({
                table: tableName,
                constraint: recipeIdUniqueIndex.name,
                sql: dropIndexSql,
              });
            }
          }
        }
      }
    }

    // Build operations list for execution
    const operations: Array<{
      id: string;
      type: 'create_table' | 'alter_table' | 'drop_constraint';
      table: string;
      column?: string;
      constraint?: string;
      sql: string;
      status: 'pending';
    }> = [];

    // Add CREATE TABLE operations
    for (const createOp of changes.createTables) {
      operations.push({
        id: `create_${createOp.table}`,
        type: 'create_table',
        table: createOp.table,
        sql: createOp.sql,
        status: 'pending',
      });
    }

    // Add ALTER TABLE operations
    for (const alterOp of changes.alterTables) {
      for (const colOp of alterOp.columns) {
        operations.push({
          id: `alter_${alterOp.table}_${colOp.column}`,
          type: 'alter_table',
          table: alterOp.table,
          column: colOp.column,
          sql: colOp.sql,
          status: 'pending',
        });
      }
    }

    // Add DROP CONSTRAINT operations (e.g., remove UNIQUE constraint from recipe_id)
    for (const dropOp of changes.dropConstraints) {
      operations.push({
        id: `drop_constraint_${dropOp.table}_${dropOp.constraint}`,
        type: 'drop_constraint',
        table: dropOp.table,
        constraint: dropOp.constraint,
        sql: dropOp.sql,
        status: 'pending',
      });
    }

    // Build summary
    const summary = {
      totalRequiredTables: requiredTableNames.length,
      existingTables: existingTableNames.length,
      missingTables: changes.createTables.length,
      tablesNeedingAlter: changes.alterTables.length,
      totalColumnsToAdd: changes.alterTables.reduce((sum, alt) => sum + alt.columns.length, 0),
      constraintsToDrop: changes.dropConstraints.length,
      hasChanges: changes.createTables.length > 0 || changes.alterTables.length > 0 || changes.dropConstraints.length > 0,
      totalOperations: operations.length,
    };

    return NextResponse.json({
      success: true,
      tenantId: body.tenantId || 'manual',
      database: config.dbName,
      currentStructure,
      expectedStructure,
      changes,
      operations, // Include operations for execution
      summary,
      message: summary.hasChanges
        ? `Schema validation complete. ${summary.missingTables} table(s) need to be created, ${summary.tablesNeedingAlter} table(s) need column updates, ${summary.constraintsToDrop} constraint(s) need to be removed.`
        : 'Schema is up to date. No changes needed.',
    });
  } catch (error: any) {
    console.error('Schema validation error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to validate schema',
      error: error.code,
    }, { status: 500 });
  }
}

