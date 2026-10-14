// Tenant-Level Database Connector
// Connects to tenant-specific SQL Server databases

import sql from 'mssql';
import { TenantConfig, detectDatabaseType, getDefaultPort, DatabaseType } from './db-types';
import { RAW_MATERIALS } from '@/lib/utils/raw-materials';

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
      connectTimeout: 30000,
      requestTimeout: 300000,
    },
    pool: {
      max: 5,
      min: 0,
      idleTimeoutMillis: 60000,
    },
  });

  await pool.connect();
  mssqlPools[poolKey] = pool;
  return pool;
}

/**
 * Get tenant database connection (SQL Server)
 * Returns a unified interface for database operations
 */
export async function getTenantDb(config: TenantConfig): Promise<DatabaseConnection> {
  const dbType = detectDatabaseType(config.dbPort);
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
      generateStationsSchema,
      generateShiftsSchema,
      generateOperationPlanningSettingsSchema,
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
    await db.execute(generateStationsSchema(dbType));
    await db.execute(generateShiftsSchema(dbType));
    await db.execute(generateOperationPlanningSettingsSchema(dbType));

    console.log(`✅ Tenant database schema initialized (${dbType.toUpperCase()}) - ALL 21 tables created`);

    // Seed the predefined raw materials automatically
    await seedRawMaterials(db, dbType);

    // Seed the 6 predefined stations automatically
    await seedStations(db, dbType);

    // Seed the 3 static shifts automatically
    await seedShifts(db, dbType);

    // Ensure the SCADA control row exists for OP_Complete.
    // Actual SCADA telemetry still comes from the external SCADA writer.
    await ensureScadaControlRows(db, dbType);

    return true;
  } catch (error) {
    console.error('Failed to initialize tenant database:', error);
    throw error;
  }
}

/**
 * Seed the predefined raw materials into the inventory table
 * This is called automatically when creating the database schema
 */
export async function seedRawMaterials(db: DatabaseConnection, dbType: DatabaseType): Promise<void> {
  const inventory = [
    {
      materialCode: RAW_MATERIALS.BALL_GREEN.code,
      materialDescription: RAW_MATERIALS.BALL_GREEN.description,
      category: 'Raw Material',
      availableQty: 30,
      reorderLevel: 10,
      unitOfMeasure: 'pieces',
      supplierName: 'Ball Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 2.50,
      maxStockLevel: 30,
    },
    {
      materialCode: RAW_MATERIALS.BALL_BLUE.code,
      materialDescription: RAW_MATERIALS.BALL_BLUE.description,
      category: 'Raw Material',
      availableQty: 30,
      reorderLevel: 10,
      unitOfMeasure: 'pieces',
      supplierName: 'Ball Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 2.50,
      maxStockLevel: 30,
    },
    {
      materialCode: RAW_MATERIALS.BALL_ORANGE.code,
      materialDescription: RAW_MATERIALS.BALL_ORANGE.description,
      category: 'Raw Material',
      availableQty: 30,
      reorderLevel: 10,
      unitOfMeasure: 'pieces',
      supplierName: 'Ball Manufacturers Ltd',
      leadTimeDays: 5,
      costPerUnit: 2.50,
      maxStockLevel: 30,
    },
  ];

  let seededCount = 0;
  let skippedCount = 0;
  for (const item of inventory) {
    try {
      // Check if material exists - use COUNT for more reliable check
      const existing: any = await db.query(
        'SELECT COUNT(*) as count FROM inventory WHERE material_code = ?',
        [item.materialCode]
      );

      // MS SQL returns array with object containing count property
      const count = Array.isArray(existing) && existing.length > 0 
        ? (existing[0]?.count ?? existing[0]?.[''] ?? 0)
        : 0;
      const exists = count > 0;

      if (!exists) {
        // Calculate low_stock_flag and shortage_qty
        const availableQty = item.availableQty || 0;
        const reorderLevel = item.reorderLevel || 0;
        const lowStockFlag = availableQty <= reorderLevel;
        const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
        const maxStockLevel = item.maxStockLevel || (item.availableQty * 2);
        const suggestedOrderQty = maxStockLevel - availableQty;

        // Handle boolean values for SQL Server (always MS SQL now)
        const lowStockValue = lowStockFlag ? 1 : 0;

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
      } else {
        skippedCount++;
      }
    } catch (error: any) {
      console.warn(`Could not seed material ${item.materialCode}:`, error.message);
      // Continue with other materials even if one fails
    }
  }

  if (seededCount > 0) {
    console.log(`✅ Seeded ${seededCount} raw materials into inventory`);
  }
  if (skippedCount > 0) {
    console.log(`ℹ️  Skipped ${skippedCount} raw materials (already exist)`);
  }
  if (seededCount === 0 && skippedCount === 0) {
    console.log(`⚠️  No materials were processed`);
  }
}

/**
 * Seed the 6 predefined production stations into the stations table
 * This is called automatically when creating the database schema
 */
export async function seedStations(db: DatabaseConnection, dbType: DatabaseType): Promise<void> {
  const stations = [
    {
      stationName: 'Bottle Feeding station',
      stationCode: 'STN-001',
      description: 'Bottle Feeding station',
      sequenceOrder: 1,
    },
    {
      stationName: 'Sorting and filling station',
      stationCode: 'STN-002',
      description: 'Sorting and filling station',
      sequenceOrder: 2,
    },
    {
      stationName: 'Capping Station',
      stationCode: 'STN-003',
      description: 'Capping Station',
      sequenceOrder: 3,
    },
    {
      stationName: 'Inspection station',
      stationCode: 'STN-004',
      description: 'Inspection station',
      sequenceOrder: 4,
    },
    {
      stationName: 'Storing station',
      stationCode: 'STN-005',
      description: 'Storing station',
      sequenceOrder: 5,
    },
    {
      stationName: 'COBOT Station',
      stationCode: 'STN-006',
      description: 'COBOT Station',
      sequenceOrder: 6,
    },
  ];

  let seededCount = 0;
  let skippedCount = 0;
  for (const station of stations) {
    try {
      // Check if station exists - use COUNT for more reliable check
      const existing: any = await db.query(
        'SELECT COUNT(*) as count FROM stations WHERE station_code = ? OR station_name = ?',
        [station.stationCode, station.stationName]
      );

      // MS SQL returns array with object containing count property
      const count = Array.isArray(existing) && existing.length > 0 
        ? (existing[0]?.count ?? existing[0]?.[''] ?? 0)
        : 0;
      const exists = count > 0;

      if (!exists) {
        // Handle boolean values for SQL Server (always MS SQL now)
        const isActiveValue = 1;

        await db.query(
          `INSERT INTO stations (
            station_name, station_code, description, sequence_order, is_active
          ) VALUES (?, ?, ?, ?, ?)`,
          [
            station.stationName,
            station.stationCode,
            station.description,
            station.sequenceOrder,
            isActiveValue,
          ]
        );
        seededCount++;
      } else {
        skippedCount++;
      }
    } catch (error: any) {
      console.warn(`Could not seed station ${station.stationCode}:`, error.message);
      // Continue with other stations even if one fails
    }
  }

  if (seededCount > 0) {
    console.log(`✅ Seeded ${seededCount} production stations`);
  }
  if (skippedCount > 0) {
    console.log(`ℹ️  Skipped ${skippedCount} production stations (already exist)`);
  }
  if (seededCount === 0 && skippedCount === 0) {
    console.log(`⚠️  No stations were processed`);
  }
}

/**
 * Seed the 3 static shifts into the shifts table
 * This is called automatically when creating the database schema
 */
export async function seedShifts(db: DatabaseConnection, dbType: DatabaseType): Promise<void> {
  const shifts = [
    {
      shiftId: 'SHIFT-A',
      shiftName: 'Shift A',
      description: 'Shift A',
    },
    {
      shiftId: 'SHIFT-B',
      shiftName: 'Shift B',
      description: 'Shift B',
    },
    {
      shiftId: 'SHIFT-C',
      shiftName: 'Shift C',
      description: 'Shift C',
    },
  ];

  let seededCount = 0;
  let skippedCount = 0;
  for (const shift of shifts) {
    try {
      // Check if shift exists - use COUNT for more reliable check
      const existing: any = await db.query(
        'SELECT COUNT(*) as count FROM shifts WHERE shift_id = ? OR shift_name = ?',
        [shift.shiftId, shift.shiftName]
      );

      // MS SQL returns array with object containing count property
      const count = Array.isArray(existing) && existing.length > 0 
        ? (existing[0]?.count ?? existing[0]?.[''] ?? 0)
        : 0;
      const exists = count > 0;

      if (!exists) {
        // Handle boolean values for SQL Server (always MS SQL now)
        const isActiveValue = 1;

        await db.query(
          `INSERT INTO shifts (
            shift_id, shift_name, description, is_active
          ) VALUES (?, ?, ?, ?)`,
          [
            shift.shiftId,
            shift.shiftName,
            shift.description,
            isActiveValue,
          ]
        );
        seededCount++;
      } else {
        skippedCount++;
      }
    } catch (error: any) {
      console.warn(`Could not seed shift ${shift.shiftId}:`, error.message);
      // Continue with other shifts even if one fails
    }
  }

  if (seededCount > 0) {
    console.log(`✅ Seeded ${seededCount} shifts`);
  }
  if (skippedCount > 0) {
    console.log(`ℹ️  Skipped ${skippedCount} shifts (already exist)`);
  }
  if (seededCount === 0 && skippedCount === 0) {
    console.log(`⚠️  No shifts were processed`);
  }
}

/**
 * Ensure required SCADA control rows exist in scada_data.
 * This does not seed telemetry; it only initializes control tags the ERP expects.
 */
export async function ensureScadaControlRows(db: DatabaseConnection, dbType: DatabaseType): Promise<void> {
  const scadaControlRows = [
    {
      tagName: 'OP_Complete',
      productionOrderId: null,
      stationId: null,
      tagValue: 0,
      dataType: 'BOOLEAN',
    },
    {
      tagName: 'OP_Inprocess',
      productionOrderId: null,
      stationId: null,
      tagValue: 0,
      dataType: 'BOOLEAN',
    },
    {
      tagName: 'CapDefect',
      productionOrderId: null,
      stationId: null,
      tagValue: 0,
      dataType: 'INTEGER',
    },
    {
      tagName: 'BallPresenceDefect',
      productionOrderId: null,
      stationId: null,
      tagValue: 0,
      dataType: 'INTEGER',
    },
  ];

  let seededCount = 0;
  let skippedCount = 0;
  for (const tag of scadaControlRows) {
    try {
      const existing: any = await db.query(
        'SELECT COUNT(*) as count FROM scada_data WHERE tag_name = ?',
        [tag.tagName]
      );

      const count = Array.isArray(existing) && existing.length > 0
        ? (existing[0]?.count ?? existing[0]?.[''] ?? 0)
        : 0;
      const exists = count > 0;

      if (!exists) {
        await db.query(
          `INSERT INTO scada_data (
            tag_name, production_order_id, station_id, tag_value, timestamp, data_type
          ) VALUES (?, ?, ?, ?, GETDATE(), ?)`,
          [
            tag.tagName,
            tag.productionOrderId,
            tag.stationId,
            tag.tagValue,
            tag.dataType,
          ]
        );
        seededCount++;
      } else {
        skippedCount++;
      }
    } catch (error: any) {
        console.warn(`Could not initialize SCADA control row ${tag.tagName}:`, error.message);
    }
  }

  if (seededCount > 0) {
    console.log(`✅ Initialized ${seededCount} SCADA control rows`);
  }
  if (skippedCount > 0) {
    console.log(`ℹ️  Skipped ${skippedCount} SCADA control rows (already exist)`);
  }
}

/**
 * Seed initial data (raw materials, stations, and shifts)
 * This is called after schema validation/update
 */
export async function seedInitialData(db: DatabaseConnection, dbType: DatabaseType): Promise<{
  rawMaterials: number;
  stations: number;
  shifts: number;
  scadaControlRows: number;
  errors: string[];
}> {
  const results = {
    rawMaterials: 0,
    stations: 0,
    shifts: 0,
    scadaControlRows: 0,
    errors: [] as string[],
  };

  try {
    await seedRawMaterials(db, dbType);
    // Check how many materials were actually seeded by querying the database
    const materials: any = await db.query(
      'SELECT COUNT(*) as count FROM inventory WHERE material_code IN (?, ?, ?)', 
      ['BALL-GREEN', 'BALL-BLUE', 'BALL-ORANGE']
    );
    // MS SQL returns array with object containing count property
    results.rawMaterials = Array.isArray(materials) && materials.length > 0 
      ? (materials[0]?.count ?? materials[0]?.[''] ?? 0) 
      : 0;
  } catch (error: any) {
    results.errors.push(`Raw materials: ${error.message}`);
  }

  try {
    await seedStations(db, dbType);
    // Check how many stations were actually seeded
    const stations: any = await db.query('SELECT COUNT(*) as count FROM stations');
    results.stations = Array.isArray(stations) && stations.length > 0 
      ? (stations[0]?.count ?? stations[0]?.[''] ?? 0) 
      : 0;
  } catch (error: any) {
    results.errors.push(`Stations: ${error.message}`);
  }

  try {
    await seedShifts(db, dbType);
    // Check how many shifts were actually seeded
    const shifts: any = await db.query('SELECT COUNT(*) as count FROM shifts');
    results.shifts = Array.isArray(shifts) && shifts.length > 0 
      ? (shifts[0]?.count ?? shifts[0]?.[''] ?? 0) 
      : 0;
  } catch (error: any) {
    results.errors.push(`Shifts: ${error.message}`);
  }

  try {
    await ensureScadaControlRows(db, dbType);
    const scadaControlRows: any = await db.query(
      'SELECT COUNT(*) as count FROM scada_data WHERE tag_name = ?',
      ['OP_Complete']
    );
    results.scadaControlRows = Array.isArray(scadaControlRows) && scadaControlRows.length > 0
      ? (scadaControlRows[0]?.count ?? scadaControlRows[0]?.[''] ?? 0)
      : 0;
  } catch (error: any) {
    results.errors.push(`SCADA control rows: ${error.message}`);
  }

  return results;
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

