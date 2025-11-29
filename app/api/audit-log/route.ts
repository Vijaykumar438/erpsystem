import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';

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

    // Get query parameters for filtering
    const entityType = request.nextUrl.searchParams.get('entityType');
    const action = request.nextUrl.searchParams.get('action');
    const userEmail = request.nextUrl.searchParams.get('userEmail');
    const startDate = request.nextUrl.searchParams.get('startDate');
    const endDate = request.nextUrl.searchParams.get('endDate');
    const limit = parseInt(request.nextUrl.searchParams.get('limit') || '100');
    const offset = parseInt(request.nextUrl.searchParams.get('offset') || '0');

    // Build query with filters
    let query = 'SELECT * FROM audit_log WHERE 1=1';
    const params: any[] = [];

    if (entityType) {
      query += ' AND entity_type = ?';
      params.push(entityType);
    }

    if (action) {
      query += ' AND action = ?';
      params.push(action);
    }

    if (userEmail) {
      query += ' AND user_email = ?';
      params.push(userEmail);
    }

    if (startDate) {
      query += ' AND timestamp >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND timestamp <= ?';
      params.push(endDate);
    }

    // Translate LIMIT/OFFSET for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    if (dbType === 'mssql') {
      query += ` ORDER BY timestamp DESC OFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY`;
    } else {
      query += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
      params.push(limit, offset);
    }

    const logs: any = await db.query(query, params);

    // Map snake_case to camelCase
    const mappedLogs = logs.map((log: any) => ({
      auditId: log.audit_id,
      userEmail: log.user_email,
      action: log.action,
      entityType: log.entity_type,
      entityId: log.entity_id,
      oldValue: log.old_value,
      newValue: log.new_value,
      ipAddress: log.ip_address,
      userAgent: log.user_agent,
      timestamp: log.timestamp,
    }));

    // Get total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM audit_log WHERE 1=1';
    const countParams: any[] = [];

    if (entityType) {
      countQuery += ' AND entity_type = ?';
      countParams.push(entityType);
    }

    if (action) {
      countQuery += ' AND action = ?';
      countParams.push(action);
    }

    if (userEmail) {
      countQuery += ' AND user_email = ?';
      countParams.push(userEmail);
    }

    if (startDate) {
      countQuery += ' AND timestamp >= ?';
      countParams.push(startDate);
    }

    if (endDate) {
      countQuery += ' AND timestamp <= ?';
      countParams.push(endDate);
    }

    const countResult: any = await db.query(countQuery, countParams);
    const total = countResult[0]?.total || 0;

    return NextResponse.json({
      success: true,
      data: mappedLogs,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    });
  } catch (error: any) {
    console.error('Fetch audit logs error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch audit logs',
    }, { status: 500 });
  }
}

