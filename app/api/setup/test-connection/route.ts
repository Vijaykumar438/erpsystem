import { NextRequest, NextResponse } from 'next/server';
import { getTenantDb } from '@/lib/db/tenant-db';
import { TenantConfig, detectDatabaseType } from '@/lib/db/db-types';

export async function POST(request: NextRequest) {
  try {
    const { dbHost, dbName, dbUsername, dbPassword, dbPort } = await request.json();

    if (!dbHost || !dbName || !dbUsername || !dbPassword) {
      return NextResponse.json({
        success: false,
        message: 'Missing database configuration',
      }, { status: 400 });
    }

    const config: TenantConfig = {
      dbHost,
      dbName,
      dbUsername,
      dbPassword,
      dbPort: dbPort || (detectDatabaseType(dbPort) === 'mssql' ? 1433 : 3306),
    };

    // Attempt connection using abstraction layer
    const db = await getTenantDb(config);
    
    // Test query
    await db.query('SELECT 1');

    const dbType = detectDatabaseType(dbPort);
    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      details: {
        host: dbHost,
        database: dbName,
        port: config.dbPort,
        dbType: dbType,
      },
    });
  } catch (error: any) {
    console.error('Connection test error:', error);
    
    let errorMessage = 'Connection failed';
    
    // Handle both MySQL and SQL Server error codes
    if (error.code === 'ECONNREFUSED' || error.code === 'ESOCKET') {
      errorMessage = 'Connection refused. Check host and port.';
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR' || error.code === 'ELOGIN') {
      errorMessage = 'Access denied. Check username and password.';
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      errorMessage = 'Database does not exist.';
    } else if (error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND' || error.code === 'ETIMEOUT') {
      errorMessage = 'Cannot reach host. Check hostname/IP.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    return NextResponse.json({
      success: false,
      message: errorMessage,
      errorCode: error.code,
    }, { status: 500 });
  }
}

