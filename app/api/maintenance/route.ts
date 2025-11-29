import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapMaintenanceResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { isValidStation, STATION_OPTIONS } from '@/lib/utils/stations';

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

    const maintenances: any = await db.query(
      'SELECT * FROM maintenance ORDER BY start_date DESC'
    );

    // Map snake_case to camelCase
    const mappedMaintenances = maintenances.map(mapMaintenanceResponse);

    return NextResponse.json({
      success: true,
      data: mappedMaintenances,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch maintenance error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch maintenance schedules',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');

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

    // Convert undefined to null for SQL parameters
    const maintenanceId = body.maintenanceId !== undefined ? body.maintenanceId : `MNT-${Date.now()}`;
    const equipmentId = body.equipmentId !== undefined ? (body.equipmentId || null) : null;
    const equipmentName = body.equipmentName !== undefined ? body.equipmentName : null;
    
    // Validate equipment name is one of the 6 allowed stations
    if (equipmentName && !isValidStation(equipmentName)) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid equipment name. Must be one of the 6 stations: ${STATION_OPTIONS.map(s => s.value).join(', ')}`,
        },
        { status: 400 }
      );
    }
    const maintenanceType = body.maintenanceType !== undefined ? body.maintenanceType : null;
    const plannedStartDate = body.plannedStartDate !== undefined ? (body.plannedStartDate || null) : null;
    const plannedEndDate = body.plannedEndDate !== undefined ? (body.plannedEndDate || null) : null;
    const actualStartDate = body.actualStartDate !== undefined ? (body.actualStartDate || null) : null;
    const actualEndDate = body.actualEndDate !== undefined ? (body.actualEndDate || null) : null;
    const startDate = body.startDate !== undefined ? body.startDate : null;
    const endDate = body.endDate !== undefined ? body.endDate : null;
    const estimatedDuration = body.estimatedDuration !== undefined ? (body.estimatedDuration || null) : null;
    const description = body.description !== undefined ? (body.description || null) : null;
    const assignedTechnician = body.assignedTechnician !== undefined ? (body.assignedTechnician || null) : null;
    const status = body.status !== undefined ? (body.status || 'scheduled') : 'scheduled';
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

    await db.query(
      `INSERT INTO maintenance (
        maintenance_id, equipment_id, equipment_name, maintenance_type,
        planned_start_date, planned_end_date, actual_start_date, actual_end_date,
        start_date, end_date, estimated_duration, description,
        assigned_technician, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        maintenanceId,
        equipmentId,
        equipmentName,
        maintenanceType,
        plannedStartDate,
        plannedEndDate,
        actualStartDate,
        actualEndDate,
        startDate,
        endDate,
        estimatedDuration,
        description,
        assignedTechnician,
        status,
        createdBy,
      ]
    );

    // Translate LIMIT for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    const selectQuery = translateQuery(
      'SELECT * FROM maintenance ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const newMaintenance: any = await db.query(selectQuery);

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'Maintenance',
      entityId: maintenanceId,
      newValue: serializeForAudit(newMaintenance[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapMaintenanceResponse(newMaintenance[0]),
      message: 'Maintenance scheduled successfully',
    });
  } catch (error: any) {
    console.error('Create maintenance error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to schedule maintenance' },
      { status: 500 }
    );
  }
}

