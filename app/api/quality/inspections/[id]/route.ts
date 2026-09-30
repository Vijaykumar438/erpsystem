import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { syncProductionOrderQualityCountsFromScada, upsertLiveOeeForProductionOrder } from '@/lib/utils/production-progress';

function getTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete quality inspections');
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

    const current: any = await db.query(
      'SELECT * FROM quality_inspections WHERE quality_id = ?',
      [params.id]
    );

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Quality inspection not found' },
        { status: 404 }
      );
    }

    const inspection = current[0];
    const timestampFunction = getTimestampFunction(dbType);

    await db.query(
      'DELETE FROM quality_inspections WHERE quality_id = ?',
      [params.id]
    );

    if (inspection.bottle_id) {
      await db.query(
        `UPDATE bottle_traceability
         SET quality_status = ?,
             quality_inspection_id = NULL,
             traceability_status = ?,
             last_updated = ${timestampFunction}
         WHERE bottle_id = ? AND quality_inspection_id = ?`,
        ['pending', 'produced', inspection.bottle_id, params.id]
      );
    } else if (inspection.production_order_id) {
      // Inspections are captured at the production-order level; reset every
      // bottle that had been marked with this inspection's result.
      await db.query(
        `UPDATE bottle_traceability
         SET quality_status = ?,
             quality_inspection_id = NULL,
             traceability_status = ?,
             last_updated = ${timestampFunction}
         WHERE production_order_id = ? AND quality_inspection_id = ?`,
        ['pending', 'produced', inspection.production_order_id, params.id]
      );
    }

    if (inspection.production_order_id) {
      await syncProductionOrderQualityCountsFromScada(
        db,
        dbType,
        inspection.production_order_id
      );
      await upsertLiveOeeForProductionOrder(
        db,
        dbType,
        inspection.production_order_id
      );
    }

    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'QualityInspection',
      entityId: params.id,
      oldValue: serializeForAudit(inspection),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      message: 'Quality inspection deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete quality inspection error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete quality inspection' },
      { status: 500 }
    );
  }
}