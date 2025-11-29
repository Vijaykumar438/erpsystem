// Tenant-Level Database Connector
// Connects to tenant-specific MySQL and SQL Server databases

import mysql from 'mysql2/promise';
import sql from 'mssql';
import { TenantConfig, detectDatabaseType, getDefaultPort, DatabaseType } from './db-types';
import { RAW_MATERIALS } from '@/lib/utils/raw-materials';

// Connection pool cache for MySQL
const mysqlPools: Record<string, mysql.Pool> = {};

// Connection pool cache for SQL Server
const mssqlPools: Record<string, sql.ConnectionPool> = {};

// Unified database connection interface
export interface DatabaseConnection {
  execute: (query: string, params?: any[]) => Promise<[any[], any]>;
  query: (query: string, params?: any[]) => Promise<any>;
  end?: () => Promise<void>;
  dbType: DatabaseType; // Expose database type for query translation
}

/**
 * Get MySQL connection pool
 */
function getMySQLPool(config: TenantConfig): mysql.Pool {
  const poolKey = `${config.dbHost}:${config.dbPort || 3306}:${config.dbName}`;

  if (mysqlPools[poolKey]) {
    return mysqlPools[poolKey];
  }

  const pool = mysql.createPool({
    host: config.dbHost,
    port: config.dbPort || 3306,
    user: config.dbUsername,
    password: config.dbPassword,
    database: config.dbName,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    connectTimeout: 20000,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

  mysqlPools[poolKey] = pool;
  return pool;
}

/**
 * Get SQL Server connection pool
 */
async function getMSSQLPool(config: TenantConfig): Promise<sql.ConnectionPool> {
  const poolKey = `${config.dbHost}:${config.dbPort || 1433}:${config.dbName}`;

  if (mssqlPools[poolKey]) {
    return mssqlPools[poolKey];
  }

  const pool = new sql.ConnectionPool({
    server: config.dbHost,
    port: config.dbPort || 1433,
    database: config.dbName,
    user: config.dbUsername,
    password: config.dbPassword,
    options: {
      encrypt: true, // Use encryption
      trustServerCertificate: true, // For local/dev environments
      enableArithAbort: true,
      connectTimeout: 20000,
    },
    pool: {
      max: 5,
      min: 0,
      idleTimeoutMillis: 30000,
    },
  });

  await pool.connect();
  mssqlPools[poolKey] = pool;
  return pool;
}

/**
 * Get tenant database connection (MySQL or SQL Server)
 * Returns a unified interface for database operations
 */
export async function getTenantDb(config: TenantConfig): Promise<DatabaseConnection> {
  const dbType = detectDatabaseType(config.dbPort);
  const poolKey = `${config.dbHost}:${config.dbPort || getDefaultPort(dbType)}:${config.dbName}`;

  if (dbType === 'mssql') {
    const pool = await getMSSQLPool(config);
    return {
      dbType: 'mssql' as DatabaseType,
      execute: async (query: string, params: any[] = []) => {
        const request = pool.request();
        // SQL Server requires named parameters (@param0, @param1, etc.)
        // Replace ? placeholders with @paramN
        let translatedQuery = query;
        if (params && params.length > 0) {
          // Replace each ? with @paramN and bind the parameter
          params.forEach((param, index) => {
            const paramName = `param${index}`;
            // Replace first occurrence of ? with @paramN
            translatedQuery = translatedQuery.replace('?', `@${paramName}`);
            // Determine parameter type for proper binding
            if (typeof param === 'boolean') {
              request.input(paramName, sql.Bit, param);
            } else if (typeof param === 'number') {
              if (Number.isInteger(param)) {
                request.input(paramName, sql.Int, param);
              } else {
                request.input(paramName, sql.Decimal(18, 2), param);
              }
            } else if (param instanceof Date) {
              request.input(paramName, sql.DateTime2, param);
            } else if (typeof param === 'string') {
              request.input(paramName, sql.NVarChar(sql.MAX), param);
            } else {
              // For null or other types, let mssql infer the type
              request.input(paramName, param);
            }
          });
        }
        const result = await request.query(translatedQuery);
        return [result.recordset, null];
      },
      query: async (query: string, params: any[] = []) => {
        const request = pool.request();
        // SQL Server requires named parameters (@param0, @param1, etc.)
        // Replace ? placeholders with @paramN
        let translatedQuery = query;
        if (params && params.length > 0) {
          // Replace each ? with @paramN and bind the parameter
          params.forEach((param, index) => {
            const paramName = `param${index}`;
            // Replace first occurrence of ? with @paramN
            translatedQuery = translatedQuery.replace('?', `@${paramName}`);
            // Determine parameter type for proper binding
            if (typeof param === 'boolean') {
              request.input(paramName, sql.Bit, param);
            } else if (typeof param === 'number') {
              if (Number.isInteger(param)) {
                request.input(paramName, sql.Int, param);
              } else {
                request.input(paramName, sql.Decimal(18, 2), param);
              }
            } else if (param instanceof Date) {
              request.input(paramName, sql.DateTime2, param);
            } else if (typeof param === 'string') {
              request.input(paramName, sql.NVarChar(sql.MAX), param);
            } else {
              // For null or other types, let mssql infer the type
              request.input(paramName, param);
            }
          });
        }
        const result = await request.query(translatedQuery);
        return result.recordset;
      },
    };
  } else {
    const pool = getMySQLPool(config);
    return {
      dbType: 'mysql' as DatabaseType,
      execute: async (query: string, params: any[] = []) => {
        return await pool.execute(query, params);
      },
      query: async (query: string, params: any[] = []) => {
        const [rows] = await pool.execute(query, params);
        return rows;
      },
    };
  }
}

// Initialize tenant database schema
export async function initTenantDatabase(config: TenantConfig) {
  const dbType = detectDatabaseType(config.dbPort);
  const db = await getTenantDb(config);

  try {
    // Import schema generators
    const {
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
    } = await import('./schema-generator');

    // Create all tenant tables using database-specific schemas
    await db.execute(generateCustomerOrdersSchema(dbType));
    await db.execute(generateSalesOrdersSchema(dbType));
    await db.execute(generateProductionOrdersSchema(dbType));
    await db.execute(generateInventorySchema(dbType));
    await db.execute(generateBomSchema(dbType));
    await db.execute(generateMaterialOrdersSchema(dbType));
    await db.execute(generateQualityInspectionsSchema(dbType));
    await db.execute(generateShippingSchedulesSchema(dbType));
    await db.execute(generateOeeSchema(dbType));
    await db.execute(generateSpcSchema(dbType));
    await db.execute(generateBottleTraceabilitySchema(dbType));
    await db.execute(generateMaintenanceSchema(dbType));
    await db.execute(generateSopLibrarySchema(dbType));
    await db.execute(generateAuditLogSchema(dbType));
    await db.execute(generateDeliveryLocationsSchema(dbType));
    await db.execute(generateOperationsSchema(dbType));
    await db.execute(generateScadaDataSchema(dbType));

    console.log(`✅ Tenant database schema initialized (${dbType.toUpperCase()}) - ALL 18 tables created`);

    // Seed the 5 predefined raw materials automatically
    await seedRawMaterials(db, dbType);

    return true;
  } catch (error) {
    console.error('Failed to initialize tenant database:', error);
    throw error;
  }
}

/**
 * Seed the 5 predefined raw materials into the inventory table
 * This is called automatically when creating the database schema
 */
export async function seedRawMaterials(db: DatabaseConnection, dbType: DatabaseType): Promise<void> {
  const inventory = [
    {
      materialCode: RAW_MATERIALS.BOTTLE.code,
      materialDescription: RAW_MATERIALS.BOTTLE.description,
      category: 'Raw Material',
      availableQty: 10000,
      reorderLevel: 2000,
      unitOfMeasure: 'pieces',
      supplierName: 'Bottle Suppliers Inc',
      leadTimeDays: 7,
      costPerUnit: 5.00,
      maxStockLevel: 20000,
    },
    {
      materialCode: RAW_MATERIALS.BALL_GREEN.code,
      materialDescription: RAW_MATERIALS.BALL_GREEN.description,
      category: 'Raw Material',
      availableQty: 5000,
      reorderLevel: 1000,
      unitOfMeasure: 'pieces',
      supplierName: 'Ball Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 2.50,
      maxStockLevel: 10000,
    },
    {
      materialCode: RAW_MATERIALS.BALL_BLUE.code,
      materialDescription: RAW_MATERIALS.BALL_BLUE.description,
      category: 'Raw Material',
      availableQty: 5000,
      reorderLevel: 1000,
      unitOfMeasure: 'pieces',
      supplierName: 'Ball Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 2.50,
      maxStockLevel: 10000,
    },
    {
      materialCode: RAW_MATERIALS.BALL_ORANGE.code,
      materialDescription: RAW_MATERIALS.BALL_ORANGE.description,
      category: 'Raw Material',
      availableQty: 5000,
      reorderLevel: 1000,
      unitOfMeasure: 'pieces',
      supplierName: 'Ball Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 2.50,
      maxStockLevel: 10000,
    },
    {
      materialCode: RAW_MATERIALS.CAP.code,
      materialDescription: RAW_MATERIALS.CAP.description,
      category: 'Raw Material',
      availableQty: 10000,
      reorderLevel: 2000,
      unitOfMeasure: 'pieces',
      supplierName: 'Cap Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 1.50,
      maxStockLevel: 20000,
    },
  ];

  let seededCount = 0;
  for (const item of inventory) {
    try {
      // Check if material exists
      const existing: any = await db.query(
        'SELECT * FROM inventory WHERE material_code = ?',
        [item.materialCode]
      );

      if (Array.isArray(existing) && existing.length === 0) {
        // Calculate low_stock_flag and shortage_qty
        const availableQty = item.availableQty || 0;
        const reorderLevel = item.reorderLevel || 0;
        const lowStockFlag = availableQty <= reorderLevel;
        const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
        const maxStockLevel = item.maxStockLevel || (item.availableQty * 2);
        const suggestedOrderQty = maxStockLevel - availableQty;

        // Handle boolean values for SQL Server
        const lowStockValue = dbType === 'mssql' ? (lowStockFlag ? 1 : 0) : lowStockFlag;

        await db.query(
          `INSERT INTO inventory (
            material_code, material_description, category, available_qty,
            reorder_level, max_stock_level, unit_of_measure, consumption_rate,
            low_stock_flag, shortage_qty, suggested_order_qty,
            supplier_name, lead_time_days, cost_per_unit, updated_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            item.materialCode,
            item.materialDescription,
            item.category,
            availableQty,
            reorderLevel,
            maxStockLevel,
            item.unitOfMeasure,
            null, // consumption_rate
            lowStockValue,
            shortageQty,
            suggestedOrderQty > 0 ? suggestedOrderQty : null,
            item.supplierName,
            item.leadTimeDays,
            item.costPerUnit,
            'system',
          ]
        );
        seededCount++;
      }
    } catch (error: any) {
      console.warn(`Could not seed material ${item.materialCode}:`, error.message);
      // Continue with other materials even if one fails
    }
  }

  if (seededCount > 0) {
    console.log(`✅ Seeded ${seededCount} raw materials into inventory`);
  } else {
    console.log(`ℹ️  Raw materials already exist in inventory (skipped seeding)`);
  }
}

// Helper to execute queries on tenant DB
export async function queryTenantDb(config: TenantConfig, query: string, params: any[] = []) {
  const dbType = detectDatabaseType(config.dbPort);
  const db = await getTenantDb(config);
  try {
    // Translate query for SQL Server if needed
    const { translateQuery, translateParameters } = await import('./query-translator');
    let translatedQuery = translateQuery(query, dbType);
    
    // Handle parameter translation for SQL Server
    if (dbType === 'mssql' && params && params.length > 0) {
      const { query: paramQuery, params: translatedParams } = translateParameters(translatedQuery, params, dbType);
      translatedQuery = paramQuery;
      // For SQL Server, parameters are handled differently in the connection layer
      // We'll pass them through and let the connection handle binding
    }
    
    const result = await db.query(translatedQuery, params);
    return result;
  } catch (error) {
    console.error('Query tenant DB error:', error);
    throw error;
  }
}

