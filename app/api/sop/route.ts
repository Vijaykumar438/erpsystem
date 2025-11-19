import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapSOPResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import mysql from 'mysql2/promise';

export async function GET(request: NextRequest) {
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

    const [sops]: any = await connection.execute(
      'SELECT * FROM sop_library ORDER BY uploaded_at DESC'
    );

    // Map snake_case to camelCase
    const mappedSOPs = sops.map(mapSOPResponse);

    return NextResponse.json({
      success: true,
      data: mappedSOPs,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch SOPs error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch SOPs',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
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

    // Convert undefined to null for SQL parameters
    const sopCode = body.sopCode !== undefined ? body.sopCode : null;
    const title = body.title !== undefined ? body.title : null;
    const category = body.category !== undefined ? (body.category || null) : null;
    const linkedEntity = body.linkedEntity !== undefined ? (body.linkedEntity || null) : null;
    const version = body.version !== undefined ? (body.version || '1.0') : '1.0';
    const fileName = body.fileName !== undefined ? body.fileName : null;
    const filePath = body.filePath !== undefined ? (body.filePath || null) : null;
    const fileSize = body.fileSize !== undefined ? (body.fileSize || null) : null;
    const description = body.description !== undefined ? (body.description || null) : null;
    const status = body.status !== undefined ? (body.status || 'active') : 'active';
    const uploadedBy = body.uploadedBy !== undefined ? (body.uploadedBy || user.email) : user.email;

    await connection.execute(
      `INSERT INTO sop_library (
        sop_code, title, category, linked_entity, version,
        file_name, file_path, file_size, description, status, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sopCode,
        title,
        category,
        linkedEntity,
        version,
        fileName,
        filePath,
        fileSize,
        description,
        status,
        uploadedBy,
      ]
    );

    const [newSOP]: any = await connection.execute(
      'SELECT * FROM sop_library WHERE sop_code = ? ORDER BY uploaded_at DESC LIMIT 1',
      [body.sopCode]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: uploadedBy || user.email,
      action: 'CREATE',
      entityType: 'SOP',
      entityId: body.sopCode,
      newValue: serializeForAudit(newSOP[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapSOPResponse(newSOP[0]),
      message: 'SOP uploaded successfully',
    });
  } catch (error: any) {
    console.error('Upload SOP error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to upload SOP' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

