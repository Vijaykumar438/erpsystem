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

// Check database status and auto-initialize if needed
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

    // Auto-initialize if tables are missing
    if (missingTables.length > 0) {
      try {
        console.log('Tables missing, initializing database...');
        await initSaasDatabase();
        
        // Re-check tables after initialization
        const newTablesResult = await sql`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_type = 'BASE TABLE'
          ORDER BY table_name
        `;
        const newTables = newTablesResult.rows.map((row: any) => row.table_name);
        const stillMissing = requiredTables.filter(t => !newTables.includes(t));

        return NextResponse.json({
          success: true,
          message: stillMissing.length === 0 ? 'SAAS database initialized successfully' : 'SAAS database partially initialized',
          info: {
            provider: 'Vercel Postgres',
            tables: newTables,
            requiredTables: requiredTables,
            missingTables: stillMissing,
            status: stillMissing.length === 0 ? 'active' : 'incomplete',
            initialized: true,
          },
        });
      } catch (initError: any) {
        console.error('Auto-initialization failed:', initError);
        return NextResponse.json({
          success: false,
          message: 'Failed to auto-initialize database',
          error: initError.message,
          info: {
            provider: 'Vercel Postgres',
            tables: tables,
            requiredTables: requiredTables,
            missingTables: missingTables,
            status: 'incomplete',
          },
        }, { status: 500 });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'SAAS database ready',
      info: {
        provider: 'Vercel Postgres',
        tables: tables,
        requiredTables: requiredTables,
        missingTables: [],
        status: 'active',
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

