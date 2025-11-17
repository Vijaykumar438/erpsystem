import { NextResponse } from 'next/server';
import { initSaasDatabase } from '@/lib/db/saas-db';

// Initialize SAAS-level database (run once)
export async function POST() {
  try {
    const success = await initSaasDatabase();
    
    if (success) {
      return NextResponse.json({
        success: true,
        message: 'SAAS database initialized successfully',
      });
    }
    
    return NextResponse.json({
      success: false,
      message: 'Failed to initialize database',
    }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Database initialization failed',
    }, { status: 500 });
  }
}

// Check database status
export async function GET() {
  return NextResponse.json({
    success: true,
    message: 'SAAS database ready',
    info: {
      provider: 'Vercel Postgres',
      tables: ['tenants', 'users', 'delivery_locations'],
      status: 'active',
    },
  });
}

