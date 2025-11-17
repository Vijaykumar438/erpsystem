import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapMaintenanceResponse } from '@/lib/utils/data-mapper';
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

    const [result]: any = await connection.execute(
      `UPDATE maintenance SET 
        equipment_id = ?, equipment_name = ?, maintenance_type = ?,
        planned_start_date = ?, planned_end_date = ?,
        actual_start_date = ?, actual_end_date = ?,
        start_date = ?, end_date = ?, estimated_duration = ?,
        description = ?, assigned_technician = ?, status = ?, completed_at = ?
       WHERE maintenance_id = ?`,
      [
        body.equipmentId || null,
        body.equipmentName || null,
        body.maintenanceType || null,
        body.plannedStartDate || null,
        body.plannedEndDate || null,
        actualStartDate || null,
        actualEndDate || null,
        body.startDate || null,
        body.endDate || null,
        body.estimatedDuration || null,
        body.description || null,
        body.assignedTechnician || null,
        body.status || null,
        completedAt || null,
        params.id,
      ]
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
