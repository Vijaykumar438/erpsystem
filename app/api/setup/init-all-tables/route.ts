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
      message: 'All database tables initialized successfully',
      tables: [
        'tenants', 'users', 'products', 'inventory', 'bom',
        'customer_orders', 'sales_orders', 'production_orders',
        'material_orders', 'quality_inspections', 'oee', 'spc',
        'shipping_schedules', 'bottle_traceability', 'maintenance',
        'sop_library', 'delivery_locations'
      ],
      count: 17,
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

