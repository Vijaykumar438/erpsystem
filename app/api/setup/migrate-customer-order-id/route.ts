import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';

/**
 * Migration to change customer_order_id from INT to VARCHAR(50)/NVARCHAR(50) in shipping_schedules table
 * This fixes BUG3 where string customer order IDs like 'CO-TNT-010-00279' were causing conversion errors
 */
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

    // Check if shipping_schedules table exists
    let tables: any[];
    if (dbType === 'mssql') {
      tables = await db.query(
        `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES 
         WHERE TABLE_CATALOG = ? AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME = 'shipping_schedules'`,
        [config.dbName]
      );
    } else {
      tables = await db.query(
        `SELECT TABLE_NAME FROM information_schema.TABLES 
         WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' AND TABLE_NAME = 'shipping_schedules'`,
        [config.dbName]
      );
    }

    if (!tables || tables.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'shipping_schedules table does not exist',
      }, { status: 404 });
    }

    // Check current column type
    let columns: any[];
    if (dbType === 'mssql') {
      columns = await db.query(
        `SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
         FROM INFORMATION_SCHEMA.COLUMNS 
         WHERE TABLE_CATALOG = ? AND TABLE_NAME = ? AND COLUMN_NAME = 'customer_order_id'`,
        [config.dbName, 'shipping_schedules']
      );
    } else {
      columns = await db.query(
        `SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
         FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = 'customer_order_id'`,
        [config.dbName, 'shipping_schedules']
      );
    }

    if (!columns || columns.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'customer_order_id column does not exist in shipping_schedules table',
      }, { status: 404 });
    }

    const column = columns[0];
    const currentType = column.DATA_TYPE?.toUpperCase();
    const isAlreadyString = currentType === 'VARCHAR' || currentType === 'NVARCHAR' || currentType === 'TEXT';

    if (isAlreadyString) {
      return NextResponse.json({
        success: true,
        message: 'Column is already VARCHAR/NVARCHAR type. No migration needed.',
        currentType: currentType,
        migrated: false,
      });
    }

    // Perform the migration - change INT to VARCHAR/NVARCHAR
    try {
      let alterSql: string;
      if (dbType === 'mssql') {
        // SQL Server: ALTER COLUMN syntax
        alterSql = `ALTER TABLE shipping_schedules ALTER COLUMN customer_order_id NVARCHAR(50) NULL`;
      } else {
        // MySQL: MODIFY COLUMN syntax
        alterSql = `ALTER TABLE shipping_schedules MODIFY COLUMN customer_order_id VARCHAR(50) NULL`;
      }

      await db.query(alterSql);

      return NextResponse.json({
        success: true,
        message: 'Successfully migrated customer_order_id from INT to VARCHAR(50)/NVARCHAR(50)',
        tenantId,
        database: config.dbName,
        dbType,
        previousType: currentType,
        newType: dbType === 'mssql' ? 'NVARCHAR(50)' : 'VARCHAR(50)',
        migrated: true,
      });
    } catch (error: any) {
      console.error('Migration error:', error);
      return NextResponse.json({
        success: false,
        message: error.message || 'Failed to migrate column type',
        error: error.code,
        tenantId,
        database: config.dbName,
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Migrate customer_order_id error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to migrate customer_order_id column',
      error: error.code,
    }, { status: 500 });
  }
}

// GET endpoint to check migration status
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

    // Check current column type
    let columns: any[];
    if (dbType === 'mssql') {
      columns = await db.query(
        `SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
         FROM INFORMATION_SCHEMA.COLUMNS 
         WHERE TABLE_CATALOG = ? AND TABLE_NAME = ? AND COLUMN_NAME = 'customer_order_id'`,
        [config.dbName, 'shipping_schedules']
      );
    } else {
      columns = await db.query(
        `SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH 
         FROM information_schema.COLUMNS 
         WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = 'customer_order_id'`,
        [config.dbName, 'shipping_schedules']
      );
    }

    if (!columns || columns.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'customer_order_id column does not exist',
      }, { status: 404 });
    }

    const column = columns[0];
    const currentType = column.DATA_TYPE?.toUpperCase();
    const isString = currentType === 'VARCHAR' || currentType === 'NVARCHAR' || currentType === 'TEXT';

    return NextResponse.json({
      success: true,
      columnName: 'customer_order_id',
      tableName: 'shipping_schedules',
      currentType: currentType,
      isString: isString,
      needsMigration: !isString,
      message: isString 
        ? 'Column is already VARCHAR/NVARCHAR type'
        : 'Column needs migration from INT to VARCHAR(50)/NVARCHAR(50)',
    });
  } catch (error: any) {
    console.error('Check migration status error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to check migration status',
    }, { status: 500 });
  }
}

