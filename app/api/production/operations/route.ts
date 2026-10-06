import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapOperationResponse } from '@/lib/utils/data-mapper';
import { syncProductionOrderProducedQtyFromScada, syncProductionOrderQualityCountsFromScada, syncProductionOrderActualCycleTimeFromOperation, syncProductionOrderTactTimeFromOperation, upsertLiveOeeForProductionOrder } from '@/lib/utils/production-progress';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

// SCADA tag names that map to Operations
const SCADA_OPERATIONS_TAGS = [
  'OP_Complete',
  'OP_Inprocess',
  'S1_BTL_OUT', 'S1_BTL_ID', 'S2_BTL_ID', 'S3_BTL_ID', 'S4_BTL_ID',
  'S3_CAPS_CONSUMED', 'S5_BTL_STORED_CNT', 'S2_PILL_IN_BTLS', 'S2_PILL_IN_MASHOP',
  'S1_BTL_PROCESSED_CNT', 'S2_BTL_PROCESSED_CNT', 'S3_BTL_PROCESSED_CNT',
  'S4_BTL_PROCESSED_CNT', 'S5_BTL_PROCESSED_CNT', 'S6_BTL_PROCESSED_CNT',
];

const SCADA_TAG_TO_COLUMN: Record<string, string> = {
  'S1_BTL_OUT': 's1_btl_out',
  'S1_BTL_ID': 's1_btl_id',
  'S2_BTL_ID': 's2_btl_id',
  'S3_BTL_ID': 's3_btl_id',
  'S4_BTL_ID': 's4_btl_id',
  'S3_CAPS_CONSUMED': 's3_caps_consumed',
  'S5_BTL_STORED_CNT': 's5_btl_stored_cnt',
  'S2_PILL_IN_BTLS': 's2_pill_in_btls',
  'S2_PILL_IN_MASHOP': 's2_pill_in_mashop',
  'S1_BTL_PROCESSED_CNT': 's1_btl_processed_cnt',
  'S2_BTL_PROCESSED_CNT': 's2_btl_processed_cnt',
  'S3_BTL_PROCESSED_CNT': 's3_btl_processed_cnt',
  'S4_BTL_PROCESSED_CNT': 's4_btl_processed_cnt',
  'S5_BTL_PROCESSED_CNT': 's5_btl_processed_cnt',
  'S6_BTL_PROCESSED_CNT': 's6_btl_processed_cnt',
};

const STRING_TAGS = new Set(['S1_BTL_ID', 'S2_BTL_ID', 'S3_BTL_ID', 'S4_BTL_ID']);

const DEFAULT_BASE_BOTTLE_MINUTES = 4;
const DEFAULT_PER_BALL_SECONDS = 1;
const OPERATION_ID_PATTERN = /^OP-(\d+)$/;
const DUPLICATE_KEY_ERROR_PATTERN = /duplicate key|primary key constraint/i;

function getStatusTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
}

function formatSqlDateTime(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function parseOperationDate(value?: string | Date | number | null) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== 'string') {
    const parsed = new Date(value as any);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const normalized = value.includes('T') ? value : value.replace(' ', 'T');
  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function calculateActualCycleTimeMinutes(startTime?: string | null, endTime?: string | null) {
  const start = parseOperationDate(startTime);
  const end = parseOperationDate(endTime);

  if (!start || !end) {
    return null;
  }

  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) {
    return null;
  }

  return Number((diffMs / 60000).toFixed(2));
}

function normalizeStatus(value?: string | null) {
  return String(value || '').trim().toLowerCase();
}

async function getNextOperationId(db: any) {
  const existingOperations: any = await db.query(
    "SELECT operation_id FROM operations WHERE operation_id LIKE 'OP-%'"
  );

  const maxSequence = Array.isArray(existingOperations)
    ? existingOperations.reduce((max: number, row: any) => {
        const match = OPERATION_ID_PATTERN.exec(String(row?.operation_id || '').trim());
        if (!match) {
          return max;
        }

        const sequence = Number(match[1]);
        return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
      }, 0)
    : 0;

  return `OP-${String(maxSequence + 1).padStart(3, '0')}`;
}

function isDuplicateKeyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || '');
  return DUPLICATE_KEY_ERROR_PATTERN.test(message);
}

function calculateCompletionMetrics(
  startTime?: string | null,
  plannedCycleTime?: number | string | null,
  completionTime: Date = new Date()
) {
  const completionTimestamp = formatSqlDateTime(completionTime);
  const actualCycleTime = calculateActualCycleTimeMinutes(startTime, completionTimestamp);
  const plannedMinutes = plannedCycleTime === null || plannedCycleTime === undefined
    ? null
    : Number(plannedCycleTime);

  const downtimeMinutes = actualCycleTime !== null && plannedMinutes !== null
    ? Math.max(0, Number((actualCycleTime - plannedMinutes).toFixed(2)))
    : null;

  return {
    completionTimestamp,
    actualCycleTime,
    downtimeMinutes,
  };
}

async function getOperationPlanningSettings(db: any): Promise<{ baseBottleMinutes: number; perBallSeconds: number }> {
  try {
    const rows: any = await db.query(
      'SELECT TOP 1 base_bottle_minutes, per_ball_seconds FROM operation_planning_settings ORDER BY id DESC'
    );
    const row = rows?.[0];
    return {
      baseBottleMinutes: row?.base_bottle_minutes != null ? Number(row.base_bottle_minutes) : DEFAULT_BASE_BOTTLE_MINUTES,
      perBallSeconds: row?.per_ball_seconds != null ? Number(row.per_ball_seconds) : DEFAULT_PER_BALL_SECONDS,
    };
  } catch {
    return {
      baseBottleMinutes: DEFAULT_BASE_BOTTLE_MINUTES,
      perBallSeconds: DEFAULT_PER_BALL_SECONDS,
    };
  }
}

async function calculateAutomaticPlannedCycleTime(
  db: any,
  dbType: string,
  productionOrderId?: string | null
) {
  if (!productionOrderId) {
    return null;
  }

  const productionOrders: any = await db.query(
    'SELECT product_code, planned_qty FROM production_orders WHERE production_order_id = ?',
    [productionOrderId]
  );

  const productionOrder = productionOrders?.[0];
  if (!productionOrder) {
    return null;
  }

  const plannedQty = Number(productionOrder.planned_qty) || 0;
  if (plannedQty <= 0) {
    return null;
  }

  const dateFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
  const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
  const bomRows: any = await db.query(
    `SELECT quantity_per_unit
     FROM bom
     WHERE product_code = ?
       AND is_active = ${booleanValue}
       AND (effective_date IS NULL OR effective_date <= ${dateFunction})
       AND (expiry_date IS NULL OR expiry_date >= ${dateFunction})`,
    [productionOrder.product_code]
  );

  const ballsPerBottle = (bomRows || []).reduce((sum: number, row: any) => sum + (Number(row.quantity_per_unit) || 0), 0);
  const settings = await getOperationPlanningSettings(db);
  const totalMinutes = (plannedQty * settings.baseBottleMinutes)
    + ((plannedQty * ballsPerBottle * settings.perBallSeconds) / 60);

  return Number(totalMinutes.toFixed(2));
}

async function getProductionOrderMaterialIssueStatus(db: any, productionOrderId?: string | null) {
  if (!productionOrderId) {
    return { hasPendingMaterials: false, materialList: [] };
  }

  const materialOrders: any = await db.query(
    `SELECT material_order_id, material_code, quantity_required, quantity_issued, status
     FROM material_orders
     WHERE production_order_id = ?`,
    [productionOrderId]
  );

  const materialList = (materialOrders || []).filter((mo: any) => {
    const quantityRequired = Number(mo.quantity_required || 0);
    const quantityIssued = Number(mo.quantity_issued || 0);
    return String(mo.status || '').toLowerCase() !== 'issued' || quantityIssued < quantityRequired;
  });

  return {
    hasPendingMaterials: materialList.length > 0,
    materialList: materialList.map((mo: any) => ({
      materialOrderId: mo.material_order_id,
      materialCode: mo.material_code,
      quantityRequired: Number(mo.quantity_required || 0),
      quantityIssued: Number(mo.quantity_issued || 0),
      shortageQty: Math.max(Number(mo.quantity_required || 0) - Number(mo.quantity_issued || 0), 0),
    })),
  };
}

async function getBlockingMaintenance(db: any) {
  const maintenances: any = await db.query(
    `SELECT maintenance_id, equipment_name, status,
            planned_start_date, planned_end_date,
            actual_start_date, actual_end_date,
            start_date, end_date
     FROM maintenance
     WHERE status IN ('scheduled', 'in_progress')`
  );

  const now = new Date();

  return (maintenances || []).find((maintenance: any) => {
    const startValue = maintenance.status === 'in_progress'
      ? (maintenance.actual_start_date || maintenance.start_date || maintenance.planned_start_date)
      : (maintenance.planned_start_date || maintenance.start_date || maintenance.actual_start_date);
    const endValue = maintenance.status === 'in_progress'
      ? (maintenance.actual_end_date || maintenance.end_date || maintenance.planned_end_date)
      : (maintenance.planned_end_date || maintenance.end_date || maintenance.actual_end_date);

    const start = parseOperationDate(startValue);
    const end = parseOperationDate(endValue);

    return start && end && now >= start && now <= end;
  }) || null;
}

async function syncParentStatuses(db: any, dbType: string, productionOrderId?: string | null) {
  if (!productionOrderId) {
    return;
  }

  const operations: any = await db.query(
    'SELECT status FROM operations WHERE production_order_id = ?',
    [productionOrderId]
  );

  if (!operations || operations.length === 0) {
    return;
  }

  const statuses = operations.map((operation: any) => normalizeStatus(operation.status) || 'pending');

  let productionStatus: string | null = null;
  let salesStatus: string | null = null;

  if (statuses.every((status: string) => status === 'cancelled')) {
    productionStatus = 'cancelled';
    salesStatus = 'cancelled';
  } else if (statuses.some((status: string) => status === 'in_progress')) {
    productionStatus = 'in_progress';
    salesStatus = 'in_production';
  } else if (statuses.every((status: string) => status === 'completed')) {
    productionStatus = 'quality_check';
    salesStatus = 'in_production';
  } else if (statuses.some((status: string) => status === 'paused')) {
    productionStatus = 'scheduled';
    salesStatus = 'in_production';
  }

  if (!productionStatus) {
    return;
  }

  const timestampFunction = getStatusTimestampFunction(dbType);

  await db.query(
    `UPDATE production_orders
     SET status = ?, last_updated = ${timestampFunction}
     WHERE production_order_id = ?`,
    [productionStatus, productionOrderId]
  );

  const linkedOrders: any = await db.query(
    'SELECT sales_order_id FROM production_orders WHERE production_order_id = ?',
    [productionOrderId]
  );

  const salesOrderId = linkedOrders?.[0]?.sales_order_id;
  if (!salesOrderId || !salesStatus) {
    return;
  }

  await db.query(
    `UPDATE sales_orders
     SET status = ?, last_updated = ${timestampFunction}
     WHERE sales_order_id = ?`,
    [salesStatus, salesOrderId]
  );

  const salesOrders: any = await db.query(
    'SELECT customer_order_id FROM sales_orders WHERE sales_order_id = ?',
    [salesOrderId]
  );

  const customerOrderId = salesOrders?.[0]?.customer_order_id;
  if (!customerOrderId) {
    return;
  }

  let customerStatus: string | null = null;
  if (salesStatus === 'in_production') {
    customerStatus = 'in_production';
  } else if (salesStatus === 'cancelled') {
    const relatedSalesOrders: any = await db.query(
      'SELECT status FROM sales_orders WHERE customer_order_id = ?',
      [customerOrderId]
    );
    const allCancelled = Array.isArray(relatedSalesOrders)
      && relatedSalesOrders.length > 0
      && relatedSalesOrders.every((row: any) => row.status === 'cancelled');

    if (allCancelled) {
      customerStatus = 'cancelled';
    }
  }

  if (!customerStatus) {
    return;
  }

  await db.query(
    `UPDATE customer_orders
     SET status = ?, last_updated = ${timestampFunction}
     WHERE customer_order_id = ?`,
    [customerStatus, customerOrderId]
  );
}

async function completeOperationFromScada(db: any, dbType: string, operation: any) {
  let scadaRows: any[] = [];

  try {
    const tagNames = Object.keys(SCADA_TAG_TO_COLUMN);
    scadaRows = await db.query(
      'SELECT tag_name, tag_value, data_type FROM scada_data WHERE tag_name IN (' +
      tagNames.map(() => '?').join(', ') + ')',
      tagNames
    );
  } catch (error) {
    console.warn('Failed to snapshot SCADA data before automatic operation completion:', error);
    return;
  }

  if (!Array.isArray(scadaRows) || scadaRows.length === 0) {
    console.warn(`Skipping automatic completion for operation ${operation.operation_id} because no SCADA snapshot rows were available.`);
    return;
  }

  const updateFields: string[] = ['status = ?'];
  const updateValues: any[] = ['completed'];

  const completionMetrics = calculateCompletionMetrics(
    operation.start_time,
    operation.planned_cycle_time
  );

  updateFields.push('end_time = ?');
  updateValues.push(completionMetrics.completionTimestamp);

  if (completionMetrics.actualCycleTime !== null) {
    updateFields.push('actual_cycle_time = ?');
    updateValues.push(completionMetrics.actualCycleTime);
  }

  if (completionMetrics.downtimeMinutes !== null) {
    updateFields.push('downtime_minutes = ?');
    updateValues.push(completionMetrics.downtimeMinutes);
  }

  for (const row of scadaRows) {
    const column = SCADA_TAG_TO_COLUMN[row.tag_name];
    if (column) {
      updateFields.push(`${column} = ?`);
      if (STRING_TAGS.has(row.tag_name)) {
        updateValues.push(row.tag_value != null ? String(row.tag_value) : null);
      } else {
        updateValues.push(row.tag_value != null ? parseInt(row.tag_value) : null);
      }
    }
  }

  updateValues.push(operation.operation_id);
  await db.query(
    `UPDATE operations SET ${updateFields.join(', ')} WHERE operation_id = ?`,
    updateValues
  );

  const updatedRows: any = await db.query(
    'SELECT * FROM operations WHERE operation_id = ?',
    [operation.operation_id]
  );
  const updated = updatedRows?.[0];

  if (updated) {
    const bottleIdColumns = ['s1_btl_id', 's2_btl_id', 's3_btl_id', 's4_btl_id'];
    let productCode: string | null = null;

    if (updated.production_order_id) {
      try {
        const poRows: any = await db.query(
          'SELECT product_code FROM production_orders WHERE production_order_id = ?',
          [updated.production_order_id]
        );
        if (poRows && poRows.length > 0) {
          productCode = poRows[0].product_code;
        }
      } catch {
        productCode = null;
      }
    }

    for (const col of bottleIdColumns) {
      const bottleId = updated[col];
      if (bottleId && String(bottleId).trim()) {
        try {
          const existing: any = await db.query(
            'SELECT bottle_id FROM bottle_traceability WHERE bottle_id = ?',
            [String(bottleId)]
          );
          if (!existing || existing.length === 0) {
            await db.query(
              `INSERT INTO bottle_traceability (
                bottle_id, production_order_id, product_code,
                operator_name, production_date,
                quality_status, shipping_status, traceability_status,
                created_at, last_updated
              ) VALUES (?, ?, ?, ?, GETDATE(), 'pending', 'pending', 'produced', GETDATE(), GETDATE())`,
              [
                String(bottleId),
                updated.production_order_id || null,
                productCode,
                updated.operator_name || null,
              ]
            );
          }
        } catch (error) {
          console.warn(`Failed to create traceability for bottle ${bottleId}:`, error);
        }
      }
    }
  }

  if (updated?.production_order_id) {
    await syncProductionOrderQualityCountsFromScada(
      db,
      dbType,
      updated.production_order_id
    );
    await syncProductionOrderActualCycleTimeFromOperation(
      db,
      dbType,
      updated.production_order_id,
      updated.actual_cycle_time ?? null
    );
    await syncProductionOrderTactTimeFromOperation(
      db,
      dbType,
      updated.production_order_id,
      updated.planned_cycle_time ?? null
    );
    await upsertLiveOeeForProductionOrder(
      db,
      dbType,
      updated.production_order_id
    );
  }

  await syncParentStatuses(db, dbType, operation.production_order_id || null);
}

async function autoStartPendingOperationFromScada(db: any, dbType: string, productionOrderId?: string | null) {
  try {
    const opInProcessRows: any = await db.query(
      'SELECT tag_value FROM scada_data WHERE tag_name = ? ORDER BY timestamp DESC',
      ['OP_Inprocess']
    );

    const opInProcessValue = opInProcessRows?.[0]?.tag_value;
    const normalizedOpInProcessValue = Number(opInProcessValue);
    const shouldStart = opInProcessValue === true || (!Number.isNaN(normalizedOpInProcessValue) && normalizedOpInProcessValue >= 1);
    if (!shouldStart) {
      return;
    }

    let query = 'SELECT * FROM operations WHERE LOWER(LTRIM(RTRIM(status))) = ?';
    const params: any[] = ['pending'];
    if (productionOrderId) {
      query += ' AND production_order_id = ?';
      params.push(productionOrderId);
    }
    query += ' ORDER BY created_at ASC LIMIT 1';

    const pendingOperations: any = await db.query(query, params);
    if (!pendingOperations || pendingOperations.length === 0) {
      return;
    }

    const nextOperation = pendingOperations[0];
    const startTime = nextOperation.start_time || formatSqlDateTime(new Date());
    const timestampFunction = getStatusTimestampFunction(dbType);

    await db.query(
      `UPDATE operations
       SET status = ?, start_time = ?, last_updated = ${timestampFunction}
       WHERE operation_id = ?`,
      ['in_progress', startTime, nextOperation.operation_id]
    );

    await syncParentStatuses(db, dbType, nextOperation.production_order_id || null);
  } catch (error) {
    console.warn('Failed to auto-start pending operation from SCADA OP_Inprocess:', error);
  }
}

async function autoCompleteCurrentOperationFromScada(db: any, dbType: string, productionOrderId?: string | null) {
  try {
    const opCompleteRows: any = await db.query(
      'SELECT tag_value FROM scada_data WHERE tag_name = ? ORDER BY timestamp DESC',
      ['OP_Complete']
    );

    const opCompleteValue = opCompleteRows?.[0]?.tag_value;
    const normalizedOpCompleteValue = Number(opCompleteValue);
    const shouldComplete = opCompleteValue === true || (!Number.isNaN(normalizedOpCompleteValue) && normalizedOpCompleteValue >= 1);
    if (!shouldComplete) {
      return;
    }
    let query = 'SELECT * FROM operations WHERE LOWER(LTRIM(RTRIM(status))) = ?';
    const params: any[] = ['in_progress'];
    if (productionOrderId) {
      query += ' AND production_order_id = ?';
      params.push(productionOrderId);
    }
    query += ' ORDER BY start_time DESC, created_at DESC';

    const activeOperations: any = await db.query(query, params);
    if (!activeOperations || activeOperations.length === 0) {
      return;
    }

    for (const currentOperation of activeOperations) {
      await completeOperationFromScada(db, dbType, currentOperation);
    }
  } catch (error) {
    console.warn('Failed to auto-complete operation from SCADA OP_Complete:', error);
  }
}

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

    const productionOrderId = request.nextUrl.searchParams.get('productionOrderId');
    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const scadaMap = await fetchScadaData(db);
    const debugSummary = {
      readValues: Object.fromEntries(
        SCADA_OPERATIONS_TAGS.filter((tag) => scadaMap[tag] !== undefined && scadaMap[tag] !== null)
          .map((tag) => [tag, scadaMap[tag]])
      ),
      statusChanges: {
        started: [] as string[],
        completed: [] as string[],
      },
    };

    if ((scadaMap['OP_Inprocess'] ?? 0) >= 1) {
      const pendingRows: any = await db.query(
        productionOrderId
          ? 'SELECT * FROM operations WHERE LOWER(LTRIM(RTRIM(status))) = ? AND production_order_id = ? ORDER BY start_time DESC, created_at DESC'
          : 'SELECT * FROM operations WHERE LOWER(LTRIM(RTRIM(status))) = ? ORDER BY start_time DESC, created_at DESC',
        productionOrderId ? ['pending', productionOrderId] : ['pending']
      );

      if (pendingRows && pendingRows.length > 0) {
        for (const row of pendingRows) {
          const startTime = row.start_time || formatSqlDateTime(new Date());
          const timestampFunction = getStatusTimestampFunction(dbType);

          await db.query(
            `UPDATE operations
             SET status = ?, start_time = ?, last_updated = ${timestampFunction}
             WHERE operation_id = ?`,
            ['in_progress', startTime, row.operation_id]
          );

          debugSummary.statusChanges.started.push(row.operation_id);
          await syncParentStatuses(db, dbType, row.production_order_id || null);
        }
      }
    }

    if ((scadaMap['OP_Complete'] ?? 0) >= 1) {
      const inProgressRows: any = await db.query(
        productionOrderId
          ? 'SELECT * FROM operations WHERE LOWER(LTRIM(RTRIM(status))) = ? AND production_order_id = ? ORDER BY start_time DESC, created_at DESC'
          : 'SELECT * FROM operations WHERE LOWER(LTRIM(RTRIM(status))) = ? ORDER BY start_time DESC, created_at DESC',
        productionOrderId ? ['in_progress', productionOrderId] : ['in_progress']
      );

      if (inProgressRows && inProgressRows.length > 0) {
        for (const row of inProgressRows) {
          await completeOperationFromScada(db, dbType, row);
          debugSummary.statusChanges.completed.push(row.operation_id);
        }
      }
    }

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
    const hasInProgress = mappedOperations.some((op: any) => normalizeStatus(op.status) === 'in_progress');
    if (hasInProgress && Object.keys(scadaMap).length > 0) {
      const scadaProcessedCount = scadaMap['S6_BTL_PROCESSED_CNT'];
      for (const op of mappedOperations) {
        if (normalizeStatus(op.status) === 'in_progress') {
          op.scadaLive = scadaMap;
          if (op.productionOrderId) {
            await syncProductionOrderProducedQtyFromScada(
              db,
              dbType,
              op.productionOrderId,
              scadaProcessedCount != null ? Number(scadaProcessedCount) : null
            );
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      data: mappedOperations,
      scadaDebug: {
        opInProcess: scadaMap['OP_Inprocess'] ?? null,
        opComplete: scadaMap['OP_Complete'] ?? null,
      },
      debugSummary,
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
  const dbType = detectDatabaseType(config.dbPort);

    if (body.status === 'in_progress') {
      const blockingMaintenance = await getBlockingMaintenance(db);
      if (blockingMaintenance) {
        return NextResponse.json({
          success: false,
          message: `Cannot set operation to in_progress during maintenance window ${blockingMaintenance.maintenance_id}${blockingMaintenance.equipment_name ? ` (${blockingMaintenance.equipment_name})` : ''}.`,
        }, { status: 400 });
      }

      const materialIssueStatus = await getProductionOrderMaterialIssueStatus(db, body.productionOrderId);
      if (materialIssueStatus.hasPendingMaterials) {
        return NextResponse.json({
          success: false,
          message: `Materials must be issued before starting operations for production order ${body.productionOrderId}.`,
          error: 'MATERIALS_NOT_ISSUED',
          shortMaterials: materialIssueStatus.materialList,
        }, { status: 400 });
      }
    }

    const requestedOperationId = typeof body.operationId === 'string' && body.operationId.trim().length > 0
      ? body.operationId.trim()
      : null;
    let operationId = requestedOperationId || await getNextOperationId(db);

    // Convert undefined to null for SQL parameters
    const productionOrderId = body.productionOrderId !== undefined ? (body.productionOrderId || null) : null;
    const operatorName = body.operatorName !== undefined ? (body.operatorName || null) : null;
    const status = body.status !== undefined ? (body.status || null) : null;
    const startTime = body.startTime !== undefined
      ? (body.startTime || null)
      : ((status === 'in_progress' || status === 'completed') ? formatSqlDateTime(new Date()) : null);
    const plannedCycleTime = body.plannedCycleTime !== undefined
      ? (body.plannedCycleTime || null)
      : await calculateAutomaticPlannedCycleTime(db, dbType, productionOrderId);
    const completionMetrics = status === 'completed'
      ? calculateCompletionMetrics(startTime, plannedCycleTime)
      : null;
    const endTime = completionMetrics ? completionMetrics.completionTimestamp : (body.endTime !== undefined ? (body.endTime || null) : null);
    const actualCycleTime = completionMetrics ? completionMetrics.actualCycleTime : (body.actualCycleTime !== undefined ? (body.actualCycleTime || null) : null);
    const downtimeMinutes = completionMetrics ? completionMetrics.downtimeMinutes : (body.downtimeMinutes !== undefined ? (body.downtimeMinutes || null) : null);

    const insertValues = [
      productionOrderId,
      operatorName,
      startTime,
      endTime,
      plannedCycleTime,
      actualCycleTime,
      status,
      downtimeMinutes,
    ];

    let inserted = false;
    const maxInsertAttempts = requestedOperationId ? 1 : 5;

    for (let attempt = 0; attempt < maxInsertAttempts; attempt += 1) {
      try {
        await db.query(
          `INSERT INTO operations (
            operation_id, production_order_id, operator_name,
            start_time, end_time, planned_cycle_time, actual_cycle_time,
            status, downtime_minutes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [operationId, ...insertValues]
        );
        inserted = true;
        break;
      } catch (error) {
        if (!isDuplicateKeyError(error)) {
          throw error;
        }

        if (requestedOperationId) {
          return NextResponse.json({
            success: false,
            message: `Operation ID ${requestedOperationId} already exists.`,
          }, { status: 409 });
        }

        if (attempt === maxInsertAttempts - 1) {
          return NextResponse.json({
            success: false,
            message: 'Failed to generate a unique Operation ID. Please try again.',
          }, { status: 409 });
        }

        operationId = await getNextOperationId(db);
      }
    }

    if (!inserted) {
      return NextResponse.json({
        success: false,
        message: 'Failed to create operation.',
      }, { status: 500 });
    }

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

