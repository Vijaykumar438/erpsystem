import { NextResponse } from 'next/server';
import { initSaasDatabase } from '@/lib/db/saas-db';
import { sql } from '@vercel/postgres';

// Initialize SAAS-level database (run once)
export async function POST() {
  try {
    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'POSTGRES_URL not configured',
      }, { status: 500 });
    }

    await initSaasDatabase();
    
    return NextResponse.json({
      success: true,
      message: 'SAAS database initialized successfully',
    });
  } catch (error: any) {
    console.error('Init SAAS DB error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Database initialization failed',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    }, { status: 500 });
  }
}

// Check database status - actually queries the database
export async function GET() {
  try {
    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'POSTGRES_URL not configured',
      }, { status: 500 });
    }

    // Query actual tables from information_schema
    const tablesResult = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `;

    const tables = tablesResult.rows.map((row: any) => row.table_name);

    // Check if required tables exist
    const requiredTables = ['tenants', 'users'];
    const missingTables = requiredTables.filter(t => !tables.includes(t));

    return NextResponse.json({
      success: true,
      message: missingTables.length === 0 ? 'SAAS database ready' : 'SAAS database partially initialized',
      info: {
        provider: 'Vercel Postgres',
        tables: tables,
        requiredTables: requiredTables,
        missingTables: missingTables,
        status: missingTables.length === 0 ? 'active' : 'incomplete',
      },
    });
  } catch (error: any) {
    console.error('Check DB status error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to check database status',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    }, { status: 500 });
  }
}

