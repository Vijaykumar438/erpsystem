import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';

const DEFAULT_BASE_BOTTLE_MINUTES = 4;
const DEFAULT_PER_BALL_SECONDS = 1;

function getTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
}

async function ensureOperationPlanningSettingsTable(db: any, dbType: string) {
  try {
    await db.query('SELECT TOP 1 id FROM operation_planning_settings');
    return;
  } catch {
    if (dbType === 'mssql') {
      await db.query(`
        IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[operation_planning_settings]') AND type in (N'U'))
        BEGIN
          CREATE TABLE operation_planning_settings (
            id INT IDENTITY(1,1) PRIMARY KEY,
            base_bottle_minutes DECIMAL(10,2) NOT NULL DEFAULT 4,
            per_ball_seconds DECIMAL(10,2) NOT NULL DEFAULT 1,
            created_by NVARCHAR(150),
            created_at DATETIME2 DEFAULT GETDATE(),
            updated_at DATETIME2 NULL
          )
        END
      `);
      return;
    }

    await db.query(`
      CREATE TABLE IF NOT EXISTS operation_planning_settings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        base_bottle_minutes DECIMAL(10,2) NOT NULL DEFAULT 4,
        per_ball_seconds DECIMAL(10,2) NOT NULL DEFAULT 1,
        created_by VARCHAR(150),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NULL
      )
    `);
  }
}

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) return unauthorizedResponse();

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, message: 'Tenant ID is required' }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({ success: false, message: 'Database not configured' }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);
    await ensureOperationPlanningSettingsTable(db, dbType);

    const rows: any = await db.query('SELECT TOP 1 * FROM operation_planning_settings ORDER BY id DESC');
    const row = rows?.[0];

    return NextResponse.json({
      success: true,
      data: {
        id: row?.id || null,
        baseBottleMinutes: row?.base_bottle_minutes != null ? Number(row.base_bottle_minutes) : DEFAULT_BASE_BOTTLE_MINUTES,
        perBallSeconds: row?.per_ball_seconds != null ? Number(row.per_ball_seconds) : DEFAULT_PER_BALL_SECONDS,
        createdBy: row?.created_by || null,
        createdAt: row?.created_at || null,
        updatedAt: row?.updated_at || null,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Failed to get operation planning settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) return unauthorizedResponse();

    const body = await request.json();
    const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, message: 'Tenant ID is required' }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can manage operation planning settings');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({ success: false, message: 'Database not configured' }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);
    await ensureOperationPlanningSettingsTable(db, dbType);

    const baseBottleMinutes = Number(body.baseBottleMinutes ?? DEFAULT_BASE_BOTTLE_MINUTES);
    const perBallSeconds = Number(body.perBallSeconds ?? DEFAULT_PER_BALL_SECONDS);
    if (!Number.isFinite(baseBottleMinutes) || baseBottleMinutes < 0 || !Number.isFinite(perBallSeconds) || perBallSeconds < 0) {
      return NextResponse.json({ success: false, message: 'Planning settings must be non-negative numbers' }, { status: 400 });
    }

    const existing: any = await db.query('SELECT TOP 1 id FROM operation_planning_settings ORDER BY id DESC');
    const timestampFunction = getTimestampFunction(dbType);

    if (existing && existing.length > 0) {
      await db.query(
        `UPDATE operation_planning_settings
         SET base_bottle_minutes = ?,
             per_ball_seconds = ?,
             created_by = ?,
             updated_at = ${timestampFunction}
         WHERE id = ?`,
        [baseBottleMinutes, perBallSeconds, user.email, existing[0].id]
      );
    } else {
      await db.query(
        `INSERT INTO operation_planning_settings (
          base_bottle_minutes, per_ball_seconds, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ${timestampFunction}, ${timestampFunction})`,
        [baseBottleMinutes, perBallSeconds, user.email]
      );
    }

    return NextResponse.json({ success: true, message: 'Operation planning settings saved successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Failed to save operation planning settings' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) return unauthorizedResponse();

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, message: 'Tenant ID is required' }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete operation planning settings');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({ success: false, message: 'Database not configured' }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);
    await ensureOperationPlanningSettingsTable(db, dbType);
    await db.query('DELETE FROM operation_planning_settings');

    return NextResponse.json({ success: true, message: 'Operation planning settings deleted successfully' });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Failed to delete operation planning settings' }, { status: 500 });
  }
}