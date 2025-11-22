import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapMaintenanceResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { isValidStation, STATION_OPTIONS } from '@/lib/utils/stations';
import mysql from 'mysql2/promise';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get current maintenance to check status change
    const [current]: any = await connection.execute(
      'SELECT status FROM maintenance WHERE maintenance_id = ?',
      [params.id]
    );

    const currentStatus = current[0]?.status;
    const newStatus = body.status;
    
    // Set actual_start_date when status changes to "in_progress"
    let actualStartDate = body.actualStartDate;
    if (newStatus === 'in_progress' && currentStatus !== 'in_progress' && !actualStartDate) {
      actualStartDate = new Date().toISOString().slice(0, 19).replace('T', ' ');
    }

    // Set actual_end_date and completed_at when status changes to "completed"
    let actualEndDate = body.actualEndDate;
    let completedAt = body.completedAt;
    if (newStatus === 'completed' && currentStatus !== 'completed') {
      if (!actualEndDate) {
        actualEndDate = new Date().toISOString().slice(0, 19).replace('T', ' ');
      }
      if (!completedAt) {
        completedAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
      }
    }

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.equipmentId !== undefined) {
      updateFields.push('equipment_id = ?');
      updateValues.push(body.equipmentId || null);
    }
    if (body.equipmentName !== undefined) {
      // Validate equipment name is one of the 6 allowed stations
      if (body.equipmentName && !isValidStation(body.equipmentName)) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid equipment name. Must be one of the 6 stations: ${STATION_OPTIONS.map(s => s.value).join(', ')}`,
          },
          { status: 400 }
        );
      }
      updateFields.push('equipment_name = ?');
      updateValues.push(body.equipmentName || null);
    }
    if (body.maintenanceType !== undefined) {
      updateFields.push('maintenance_type = ?');
      updateValues.push(body.maintenanceType || null);
    }
    if (body.plannedStartDate !== undefined) {
      updateFields.push('planned_start_date = ?');
      updateValues.push(body.plannedStartDate || null);
    }
    if (body.plannedEndDate !== undefined) {
      updateFields.push('planned_end_date = ?');
      updateValues.push(body.plannedEndDate || null);
    }
    if (actualStartDate !== undefined) {
      updateFields.push('actual_start_date = ?');
      updateValues.push(actualStartDate || null);
    }
    if (actualEndDate !== undefined) {
      updateFields.push('actual_end_date = ?');
      updateValues.push(actualEndDate || null);
    }
    if (body.startDate !== undefined) {
      updateFields.push('start_date = ?');
      updateValues.push(body.startDate || null);
    }
    if (body.endDate !== undefined) {
      updateFields.push('end_date = ?');
      updateValues.push(body.endDate || null);
    }
    if (body.estimatedDuration !== undefined) {
      updateFields.push('estimated_duration = ?');
      updateValues.push(body.estimatedDuration || null);
    }
    if (body.description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(body.description || null);
    }
    if (body.assignedTechnician !== undefined) {
      updateFields.push('assigned_technician = ?');
      updateValues.push(body.assignedTechnician || null);
    }
    if (body.status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(body.status || null);
    }
    if (completedAt !== undefined) {
      updateFields.push('completed_at = ?');
      updateValues.push(completedAt || null);
    }

    if (updateFields.length === 0) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the maintenance_id for the WHERE clause
    updateValues.push(params.id);

    const [result]: any = await connection.execute(
      `UPDATE maintenance SET ${updateFields.join(', ')} WHERE maintenance_id = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Maintenance not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM maintenance WHERE maintenance_id = ?',
      [params.id]
    );

    return NextResponse.json({
      success: true,
      data: mapMaintenanceResponse(updated[0]),
      message: 'Maintenance updated successfully',
    });
  } catch (error: any) {
    console.error('Update maintenance error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update maintenance' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const [result]: any = await connection.execute(
      'DELETE FROM maintenance WHERE maintenance_id = ?',
      [params.id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Maintenance not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Maintenance deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete maintenance error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete maintenance' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}
