import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapSPCResponse } from '@/lib/utils/data-mapper';

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const spcData: any = await db.query(
      'SELECT * FROM spc ORDER BY measured_at DESC'
    );

    // Map snake_case to camelCase
    const mappedSPC = spcData.map(mapSPCResponse);

    return NextResponse.json({
      success: true,
      data: mappedSPC,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch SPC error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch SPC data',
    }, { status: 500 });
  }
}

