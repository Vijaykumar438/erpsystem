import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';
import { REQUIRED_TABLES_SCHEMA, COLUMN_TYPE_MAPPINGS } from '@/lib/utils/required-schema';
import mysql from 'mysql2/promise';

export async function POST(request: NextRequest) {
  let connection;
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
        dbPort: body.dbPort || 3306,
      };
    }
    else {
      return NextResponse.json({
        success: false,
        message: 'Either tenantId or database credentials (dbHost, dbName, dbUsername, dbPassword) are required',
      }, { status: 400 });
    }

    // Connect to tenant database
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort || 3306,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get existing tables
    const [tables]: any = await connection.execute(
      `SELECT TABLE_NAME FROM information_schema.TABLES 
       WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
       ORDER BY TABLE_NAME`,
      [config.dbName]
    );

    // Store both original and lowercase versions for case-insensitive comparison
    const existingTableMap = new Map<string, string>(); // lowercase -> original
    tables.forEach((t: any) => {
      existingTableMap.set(t.TABLE_NAME.toLowerCase(), t.TABLE_NAME);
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
      const [columns]: any = await connection.execute(
        `SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COLUMN_KEY
         FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
         ORDER BY ORDINAL_POSITION`,
        [config.dbName, originalName]
      );

      // Get indexes/constraints for this table
      const [indexes]: any = await connection.execute(
        `SELECT INDEX_NAME, COLUMN_NAME, NON_UNIQUE
         FROM information_schema.STATISTICS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
         ORDER BY INDEX_NAME, SEQ_IN_INDEX`,
        [config.dbName, originalName]
      );

      currentStructure[lowercaseName] = {
        exists: true,
        originalName, // Store original name for reference
        columns: columns.map((c: any) => ({
          name: c.COLUMN_NAME,
          type: c.DATA_TYPE,
          nullable: c.IS_NULLABLE === 'YES',
          default: c.COLUMN_DEFAULT,
          isPrimaryKey: c.COLUMN_KEY === 'PRI',
        })),
        indexes: indexes.map((i: any) => ({
          name: i.INDEX_NAME,
          column: i.COLUMN_NAME,
          isUnique: i.NON_UNIQUE === 0,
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
              const defaultClause = colName === 'created_at' ? ' DEFAULT CURRENT_TIMESTAMP' : '';
              const sql = `ALTER TABLE ${tableName} ADD COLUMN ${colName} ${colType}${nullableClause}${defaultClause}`;
              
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

          // Check for UNIQUE constraint on recipe_id in bom table that needs to be removed
          if (tableName === 'bom' && currentTable.indexes) {
            const recipeIdUniqueIndex = currentTable.indexes.find(
              (idx: any) => idx.column.toLowerCase() === 'recipe_id' && idx.isUnique && idx.name !== 'PRIMARY'
            );
            if (recipeIdUniqueIndex) {
              changes.dropConstraints.push({
                table: tableName,
                constraint: recipeIdUniqueIndex.name,
                sql: `ALTER TABLE ${tableName} DROP INDEX ${recipeIdUniqueIndex.name}`,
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
  } finally {
    if (connection) await connection.end();
  }
}

