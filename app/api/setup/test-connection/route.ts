import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

export async function POST(request: NextRequest) {
  let connection;
  
  try {
    const { dbHost, dbName, dbUsername, dbPassword, dbPort } = await request.json();

    if (!dbHost || !dbName || !dbUsername || !dbPassword) {
      return NextResponse.json({
        success: false,
        message: 'Missing database configuration',
      }, { status: 400 });
    }

    // Attempt connection
    connection = await mysql.createConnection({
      host: dbHost,
      port: dbPort || 3306,
      user: dbUsername,
      password: dbPassword,
      database: dbName,
      connectTimeout: 10000, // 10 seconds
    });

    // Test query
    await connection.query('SELECT 1');

    return NextResponse.json({
      success: true,
      message: 'Database connection successful',
      details: {
        host: dbHost,
        database: dbName,
        port: dbPort || 3306,
      },
    });
  } catch (error: any) {
    console.error('Connection test error:', error);
    
    let errorMessage = 'Connection failed';
    
    if (error.code === 'ECONNREFUSED') {
      errorMessage = 'Connection refused. Check host and port.';
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      errorMessage = 'Access denied. Check username and password.';
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      errorMessage = 'Database does not exist.';
    } else if (error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      errorMessage = 'Cannot reach host. Check hostname/IP.';
    } else if (error.message) {
      errorMessage = error.message;
    }

    return NextResponse.json({
      success: false,
      message: errorMessage,
      errorCode: error.code,
    }, { status: 500 });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

