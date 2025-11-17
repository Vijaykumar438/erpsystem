import { NextRequest, NextResponse } from 'next/server';
import { initTenantDatabase } from '@/lib/db/tenant-db';
import { getTenantDbConfig } from '@/lib/db/db';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';

// Initialize a tenant's database with all required tables
// Supports two methods:
// 1. Pass tenantId - looks up credentials from Neon DB
// 2. Pass credentials directly - for manual setup
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    let config;

    // Method 1: Use tenantId to get credentials from Neon DB
    if (body.tenantId) {
      if (!process.env.POSTGRES_URL) {
        return NextResponse.json({
          success: false,
          message: 'Database not configured',
        }, { status: 500 });
      }

      try {
        config = await getTenantDbConfig(body.tenantId);
      } catch (error: any) {
        return NextResponse.json({
          success: false,
          message: `Failed to get tenant configuration: ${error.message}`,
        }, { status: 404 });
      }
    }
    // Method 2: Use credentials directly
    else if (body.dbHost && body.dbName && body.dbUsername && body.dbPassword) {
      config = {
        dbHost: body.dbHost,
        dbName: body.dbName,
        dbUsername: body.dbUsername,
        dbPassword: body.dbPassword,
        dbPort: body.dbPort || 3306,
      };
    }
    else {
      return NextResponse.json({
        success: false,
        message: 'Either tenantId or database credentials (dbHost, dbName, dbUsername, dbPassword) are required',
      }, { status: 400 });
    }

    await initTenantDatabase(config);

    return NextResponse.json({
      success: true,
      message: `Tenant database ${config.dbName} initialized successfully`,
      tenantId: body.tenantId || 'manual',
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
        'operations',
        'scada_data',
        'dashboard',
      ],
      tableCount: 20, // 17 core + 3 new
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

