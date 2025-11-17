import { NextRequest, NextResponse } from 'next/server';
import { initTenantDatabase } from '@/lib/db/tenant-db';

// Initialize a tenant's database with all required tables
export async function POST(request: NextRequest) {
  try {
    const { dbHost, dbName, dbUsername, dbPassword, dbPort } = await request.json();

    if (!dbHost || !dbName || !dbUsername || !dbPassword) {
      return NextResponse.json({
        success: false,
        message: 'Missing database configuration',
      }, { status: 400 });
    }

    const config = {
      dbHost,
      dbName,
      dbUsername,
      dbPassword,
      dbPort: dbPort || 3306,
    };

    await initTenantDatabase(config);

    return NextResponse.json({
      success: true,
      message: `Tenant database ${dbName} initialized successfully`,
      tables: [
        'customer_orders',
        'sales_orders', 
        'production_orders',
        'material_orders',
        'inventory',
        'products',
        'bom',
        'quality_inspections',
        'shipping_schedules',
        'oee',
        'spc',
        'bottle_traceability',
        'maintenance',
        'sop_library',
        'users',
        'audit_log',
        'delivery_locations',
      ],
      tableCount: 17,
    });
  } catch (error: any) {
    console.error('Tenant DB initialization error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to initialize tenant database',
      error: error.code,
    }, { status: 500 });
  }
}

