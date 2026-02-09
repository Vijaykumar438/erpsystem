import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapOperationResponse } from '@/lib/utils/data-mapper';

// SCADA tag names that map to Operations
const SCADA_OPERATIONS_TAGS = [
  'S1_BTL_OUT', 'S1_BTL_ID', 'S2_BTL_ID', 'S3_BTL_ID', 'S4_BTL_ID',
  'S3_CAPS_CONSUMED', 'S5_BTL_STORED_CNT', 'S2_PILL_IN_BTLS', 'S2_PILL_IN_MASHOP',
  'S1_BTL_PROCESSED_CNT', 'S2_BTL_PROCESSED_CNT', 'S3_BTL_PROCESSED_CNT',
  'S4_BTL_PROCESSED_CNT', 'S5_BTL_PROCESSED_CNT', 'S6_BTL_PROCESSED_CNT',
];

// Helper: fetch all SCADA tag values as a key-value map
async function fetchScadaData(db: any): Promise<Record<string, any>> {
  try {
    const scadaRows: any = await db.query(
      'SELECT tag_name, tag_value, data_type FROM scada_data WHERE tag_name IN (' +
      SCADA_OPERATIONS_TAGS.map(() => '?').join(', ') + ')',
      SCADA_OPERATIONS_TAGS
    );
    const scadaMap: Record<string, any> = {};
    for (const row of scadaRows) {
      const tagName = row.tag_name;
      if (row.data_type === 'STRING') {
        scadaMap[tagName] = row.tag_value != null ? String(row.tag_value) : null;
      } else {
        scadaMap[tagName] = row.tag_value != null ? parseInt(row.tag_value) : null;
      }
    }
    return scadaMap;
  } catch {
    return {};
  }
}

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

    const productionOrderId = request.nextUrl.searchParams.get('productionOrderId');
    let query = 'SELECT * FROM operations ORDER BY created_at DESC';
    let params: any[] = [];

    if (productionOrderId) {
      query = 'SELECT * FROM operations WHERE production_order_id = ? ORDER BY created_at DESC';
      params = [productionOrderId];
    }

    const operations: any = await db.query(query, params);

    // Map snake_case to camelCase
    const mappedOperations = operations.map(mapOperationResponse);

    // For in_progress operations, fetch live SCADA data and attach
    const hasInProgress = mappedOperations.some((op: any) => op.status === 'in_progress');
    if (hasInProgress) {
      const scadaMap = await fetchScadaData(db);
      if (Object.keys(scadaMap).length > 0) {
        for (const op of mappedOperations) {
          if (op.status === 'in_progress') {
            op.scadaLive = scadaMap;
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: mappedOperations,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch operations error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch operations',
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

    // Generate operation ID if not provided
    const existing: any = await db.query('SELECT COUNT(*) as count FROM operations');
    const count = existing[0]?.count || 0;
    const operationId = body.operationId || `OP-${String(count + 1).padStart(3, '0')}`;

    // Convert undefined to null for SQL parameters
    const productionOrderId = body.productionOrderId !== undefined ? (body.productionOrderId || null) : null;
    const operatorName = body.operatorName !== undefined ? (body.operatorName || null) : null;
    const startTime = body.startTime !== undefined ? (body.startTime || null) : null;
    const endTime = body.endTime !== undefined ? (body.endTime || null) : null;
    // Cycle times are in decimal minutes (converted from mm:ss format in frontend)
    const plannedCycleTime = body.plannedCycleTime !== undefined ? (body.plannedCycleTime || null) : null;
    const actualCycleTime = body.actualCycleTime !== undefined ? (body.actualCycleTime || null) : null;
    const status = body.status !== undefined ? (body.status || null) : null;
    const downtimeMinutes = body.downtimeMinutes !== undefined ? (body.downtimeMinutes || null) : null;

    await db.query(
      `INSERT INTO operations (
        operation_id, production_order_id, operator_name,
        start_time, end_time, planned_cycle_time, actual_cycle_time,
        status, downtime_minutes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        operationId,
        productionOrderId,
        operatorName,
        startTime,
        endTime,
        plannedCycleTime,
        actualCycleTime,
        status,
        downtimeMinutes,
      ]
    );

    const newOperation: any = await db.query(
      'SELECT * FROM operations WHERE operation_id = ?',
      [operationId]
    );

    return NextResponse.json({
      success: true,
      data: mapOperationResponse(newOperation[0]),
      message: 'Operation created successfully',
    });
  } catch (error: any) {
    console.error('Create operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create operation' },
      { status: 500 }
    );
  }
}

