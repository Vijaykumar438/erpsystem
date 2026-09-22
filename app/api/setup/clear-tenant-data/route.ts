import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { saasDb } from '@/lib/db/saas-db';
import { TenantDataGenerator } from '@/lib/data/generators/tenant-data-generator';

// Clear tenant SQL data only. Does not remove SaaS tenant records or SaaS users.
export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json(
        { success: false, message: 'Only super admin can clear tenant data' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { tenantId } = body;

    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const tenant = await saasDb.getTenant(tenantId);
    if (!tenant) {
      return NextResponse.json({
        success: false,
        message: 'Tenant not found',
      }, { status: 404 });
    }

    const config = await getTenantDbConfig(tenantId);
    const connection = await getTenantDb(config);
    const generator = new TenantDataGenerator(connection, tenantId);

    await generator.clearAllData();

    return NextResponse.json({
      success: true,
      message: 'Tenant SQL table data cleared successfully. SaaS tenant data was not changed.',
      cleared: {
        tenantId,
        scope: 'tenant_sql_only',
      },
    });
  } catch (error: any) {
    console.error('Clear tenant data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to clear tenant data',
    }, { status: 500 });
  }
}
