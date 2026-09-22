import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';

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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete BOM items');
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

