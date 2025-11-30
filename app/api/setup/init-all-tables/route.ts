import { NextResponse } from 'next/server';
import { initializeAllTables } from '@/lib/db/schema';

export async function POST() {
  try {
    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured. Add POSTGRES_URL to .env.local',
      }, { status: 400 });
    }

    await initializeAllTables();

    return NextResponse.json({
      success: true,
      message: 'SAAS database tables initialized successfully (tenants and users only)',
      tables: [
        'tenants', 'users'
      ],
      count: 2,
      note: 'Tenant operational data tables are created in each tenant\'s MS SQL Server 2022 database via init-tenant-db endpoint',
    });
  } catch (error: any) {
    console.error('Schema initialization error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to initialize tables',
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'Database ready',
    configured: !!process.env.POSTGRES_URL,
  });
}

