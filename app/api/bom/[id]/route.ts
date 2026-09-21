import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapBOMResponse } from '@/lib/utils/data-mapper';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const body = await request.json();
    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);
    const isActive = body.isActive !== undefined ? body.isActive : true;
    const isActiveValue = dbType === 'mssql' ? (isActive ? 1 : 0) : isActive;

    await db.query(
      'UPDATE bom SET is_active = ? WHERE bom_id = ?',
      [isActiveValue, params.id]
    );

    const updated: any = await db.query(
      'SELECT * FROM bom WHERE bom_id = ?',
      [params.id]
    );

    if (!updated || updated.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'BOM item not found',
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: mapBOMResponse(updated[0]),
      message: `BOM item ${isActive ? 'activated' : 'deactivated'} successfully`,
    });
  } catch (error: any) {
    console.error('Update BOM error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update BOM item' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    await db.query(
      'DELETE FROM bom WHERE bom_id = ?',
      [params.id]
    );

    // Verify deletion by checking if record still exists
    const check: any = await db.query(
      'SELECT bom_id FROM bom WHERE bom_id = ?',
      [params.id]
    );

    if (check && check.length > 0) {
      return NextResponse.json(
        { success: false, message: 'BOM item not found or could not be deleted' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'BOM item deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete BOM error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete BOM item' },
      { status: 500 }
    );
  }
}

