import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapBottleTraceabilityResponse } from '@/lib/utils/data-mapper';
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

    const [traceability]: any = await connection.execute(
      'SELECT * FROM bottle_traceability ORDER BY created_at DESC'
    );

    // Map snake_case to camelCase
    const mappedTraceability = traceability.map(mapBottleTraceabilityResponse);

    return NextResponse.json({
      success: true,
      data: mappedTraceability,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch traceability error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch traceability data',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

