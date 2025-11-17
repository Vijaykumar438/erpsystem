import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapSCADADataResponse } from '@/lib/utils/data-mapper';
import mysql from 'mysql2/promise';

// SCADA Data API - Read-only for ERP
// Note: SCADA system writes directly to database, ERP only reads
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

    // Get filter parameters
    const productionOrderId = request.nextUrl.searchParams.get('productionOrderId');
    const stationId = request.nextUrl.searchParams.get('stationId');
    const tagName = request.nextUrl.searchParams.get('tagName');
    const startTime = request.nextUrl.searchParams.get('startTime');
    const endTime = request.nextUrl.searchParams.get('endTime');

    // Build query with filters
    let query = 'SELECT * FROM scada_data WHERE 1=1';
    const params: any[] = [];

    if (productionOrderId) {
      query += ' AND production_order_id = ?';
      params.push(productionOrderId);
    }

    if (stationId) {
      query += ' AND station_id = ?';
      params.push(stationId);
    }

    if (tagName) {
      query += ' AND tag_name = ?';
      params.push(tagName);
    }

    if (startTime) {
      query += ' AND timestamp >= ?';
      params.push(startTime);
    }

    if (endTime) {
      query += ' AND timestamp <= ?';
      params.push(endTime);
    }

    query += ' ORDER BY timestamp DESC LIMIT 1000'; // Limit to prevent huge responses

    const [scadaData]: any = await connection.execute(query, params);

    // Map snake_case to camelCase
    const mappedData = scadaData.map(mapSCADADataResponse);

    return NextResponse.json({
      success: true,
      data: mappedData,
      count: mappedData.length,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch SCADA data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch SCADA data',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

