import { DatabaseConnection } from '@/lib/db/tenant-db';

const S6_PROCESSED_COUNT_TAG = 'S6_BTL_PROCESSED_CNT';
const QC_PASS_COUNT_TAG = 'QC_PASS_COUNT';
const QC_FAIL_COUNT_TAG = 'QC_FAIL_COUNT';

function getTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
}

function formatSqlDateTime(date: Date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function parseDateValue(value?: string | Date | number | null) {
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

async function getOperationProcessedCount(
  db: DatabaseConnection,
  productionOrderId: string
): Promise<number | null> {
  const rows: any = await db.query(
    `SELECT s6_btl_processed_cnt
     FROM operations
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?
     ORDER BY start_time DESC, created_at DESC`,
    [productionOrderId]
  );

  const rawValue = rows?.[0]?.s6_btl_processed_cnt;
  if (rawValue === null || rawValue === undefined || rawValue === '') {
    return null;
  }

  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) ? Math.max(0, Math.floor(parsedValue)) : null;
}

async function getScadaProcessedCount(
  db: DatabaseConnection,
  productionOrderId?: string | null
): Promise<number | null> {
  if (productionOrderId) {
    const operationProcessedCount = await getOperationProcessedCount(db, productionOrderId);
    if (operationProcessedCount !== null) {
      return operationProcessedCount;
    }
  }

  const rows: any = await db.query(
    'SELECT tag_value FROM scada_data WHERE tag_name = ?',
    [S6_PROCESSED_COUNT_TAG]
  );

  const rawValue = rows?.[0]?.tag_value;
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) ? Math.max(0, Math.floor(parsedValue)) : null;
}

async function getLatestScadaTagValue(
  db: DatabaseConnection,
  tagName: string,
  productionOrderId?: string | null
): Promise<number | null> {
  const rows: any = productionOrderId
    ? await db.query(
        `SELECT tag_value
         FROM scada_data
         WHERE tag_name = ?
           AND (CAST(production_order_id AS NVARCHAR(50)) = ? OR production_order_id IS NULL)
         ORDER BY CASE WHEN CAST(production_order_id AS NVARCHAR(50)) = ? THEN 0 ELSE 1 END, timestamp DESC`,
        [tagName, productionOrderId, productionOrderId]
      )
    : await db.query(
        'SELECT tag_value FROM scada_data WHERE tag_name = ? ORDER BY timestamp DESC',
        [tagName]
      );

  const rawValue = rows?.[0]?.tag_value;
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  const parsedValue = Number(rawValue);
  if (!Number.isFinite(parsedValue)) {
    return null;
  }

  return Math.max(0, Math.floor(parsedValue));
}

async function getScadaQualityCounts(db: DatabaseConnection): Promise<{
  goodCount: number | null;
  rejectCount: number | null;
}>
 {
  return {
    goodCount: await getLatestScadaTagValue(db, QC_PASS_COUNT_TAG),
    rejectCount: await getLatestScadaTagValue(db, QC_FAIL_COUNT_TAG),
  };
}

async function getLatestQualityInspectionCounts(
  db: DatabaseConnection,
  productionOrderId: string
): Promise<{
  goodCount: number | null;
  rejectCount: number | null;
}> {
  if (!productionOrderId) {
    return { goodCount: null, rejectCount: null };
  }

  const rows: any = await db.query(
    `SELECT passed, failed
     FROM quality_inspections
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?
     ORDER BY inspection_date DESC, created_at DESC`,
    [productionOrderId]
  );

  const latestInspection = rows?.[0];
  if (!latestInspection) {
    return { goodCount: null, rejectCount: null };
  }

  const passed = Number(latestInspection.passed);
  const failed = Number(latestInspection.failed);

  return {
    goodCount: Number.isFinite(passed) ? Math.max(0, Math.floor(passed)) : null,
    rejectCount: Number.isFinite(failed) ? Math.max(0, Math.floor(failed)) : null,
  };
}

export async function getBallsPerProduct(
  db: DatabaseConnection,
  dbType: string,
  productCode: string
): Promise<number> {
  const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
  const dateFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

  const bomRows: any = await db.query(
    `SELECT quantity_per_unit
     FROM bom
     WHERE product_code = ?
       AND is_active = ${booleanValue}
       AND (effective_date IS NULL OR effective_date <= ${dateFunction})
       AND (expiry_date IS NULL OR expiry_date >= ${dateFunction})
     ORDER BY created_at DESC`,
    [productCode]
  );

  if (!bomRows || bomRows.length === 0) {
    return 1;
  }

  const derivedValue = bomRows.reduce((total: number, row: any) => {
    const quantityPerUnit = Number(row.quantity_per_unit) || 0;
    return total + quantityPerUnit;
  }, 0);

  return derivedValue > 0 ? derivedValue : 1;
}

export async function syncProductionOrderProducedQtyFromScada(
  db: DatabaseConnection,
  dbType: string,
  productionOrderId: string,
  scadaProcessedCount?: number | null
): Promise<number | null> {
  if (!productionOrderId) {
    return null;
  }

  const productionOrders: any = await db.query(
    'SELECT product_code, planned_qty FROM production_orders WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
    [productionOrderId]
  );

  if (!productionOrders || productionOrders.length === 0) {
    return null;
  }

  const productCode = productionOrders[0].product_code;
  const plannedQty = Number(productionOrders[0].planned_qty) || 0;
  const resolvedProcessedCount = productionOrderId
    ? await getScadaProcessedCount(db, productionOrderId)
    : scadaProcessedCount ?? (await getScadaProcessedCount(db));

  if (resolvedProcessedCount === null) {
    return null;
  }

  // Prefer the order-specific value from the linked operations row for S6_BTL_PROCESSED_CNT.
  // This prevents a global SCADA tag value from another production order from overwriting the correct PO total.
  const producedQty = Math.max(0, Math.floor(resolvedProcessedCount));
  const clampedProducedQty = plannedQty > 0 ? Math.min(plannedQty, producedQty) : producedQty;

  await db.query(
    `UPDATE production_orders
     SET produced_qty = ?, last_updated = ${getTimestampFunction(dbType)}
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [clampedProducedQty, productionOrderId]
  );

  return clampedProducedQty;
}

export async function syncProductionOrderQualityCountsFromScada(
  db: DatabaseConnection,
  dbType: string,
  productionOrderId: string
): Promise<void> {
  if (!productionOrderId) {
    return;
  }

  const scadaCounts = {
    goodCount: await getLatestScadaTagValue(db, QC_PASS_COUNT_TAG, productionOrderId),
    rejectCount: await getLatestScadaTagValue(db, QC_FAIL_COUNT_TAG, productionOrderId),
  };

  const inspectionCounts = await getLatestQualityInspectionCounts(db, productionOrderId);
  const goodCount = scadaCounts.goodCount ?? inspectionCounts.goodCount;
  const rejectCount = scadaCounts.rejectCount ?? inspectionCounts.rejectCount;

  await db.query(
    `UPDATE production_orders
     SET good_count = COALESCE(?, good_count),
         reject_count = COALESCE(?, reject_count),
         last_updated = ${getTimestampFunction(dbType)}
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [goodCount, rejectCount, productionOrderId]
  );
}

export async function syncProductionOrderQualityCountsFromInspection(
  db: DatabaseConnection,
  dbType: string,
  productionOrderId: string,
  goodCount?: number | null,
  rejectCount?: number | null
): Promise<void> {
  if (!productionOrderId) {
    return;
  }

  const normalizedGoodCount = goodCount === null || goodCount === undefined
    ? null
    : Math.max(0, Math.floor(Number(goodCount)));
  const normalizedRejectCount = rejectCount === null || rejectCount === undefined
    ? null
    : Math.max(0, Math.floor(Number(rejectCount)));

  await db.query(
    `UPDATE production_orders
     SET good_count = COALESCE(?, good_count),
         reject_count = COALESCE(?, reject_count),
         last_updated = ${getTimestampFunction(dbType)}
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [normalizedGoodCount, normalizedRejectCount, productionOrderId]
  );
}

export async function syncProductionOrderActualCycleTimeFromOperation(
  db: DatabaseConnection,
  dbType: string,
  productionOrderId: string,
  actualCycleTime?: number | null
): Promise<void> {
  if (!productionOrderId || actualCycleTime === null || actualCycleTime === undefined) {
    return;
  }

  await db.query(
    `UPDATE production_orders
     SET actual_cycle_time = ?, last_updated = ${getTimestampFunction(dbType)}
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [actualCycleTime, productionOrderId]
  );
}

export async function syncProductionOrderTactTimeFromOperation(
  db: DatabaseConnection,
  dbType: string,
  productionOrderId: string,
  plannedCycleTime?: number | null
): Promise<void> {
  if (!productionOrderId || plannedCycleTime === null || plannedCycleTime === undefined) {
    return;
  }

  const normalizedPlannedCycleTime = Number(plannedCycleTime);
  if (!Number.isFinite(normalizedPlannedCycleTime) || normalizedPlannedCycleTime <= 0) {
    return;
  }

  await db.query(
    `UPDATE production_orders
     SET tact_time = ?, last_updated = ${getTimestampFunction(dbType)}
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [normalizedPlannedCycleTime, productionOrderId]
  );
}

export async function upsertLiveOeeForProductionOrder(
  db: DatabaseConnection,
  dbType: string,
  productionOrderId: string
): Promise<void> {
  if (!productionOrderId) {
    return;
  }

  const productionOrders: any = await db.query(
    `SELECT production_order_id, planned_qty, produced_qty, good_count, reject_count,
            start_date, end_date, tact_time, actual_cycle_time, shift_id, status
     FROM production_orders
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [productionOrderId]
  );

  const productionOrder = productionOrders?.[0];
  if (!productionOrder) {
    return;
  }

  const operationRows: any = await db.query(
    `SELECT downtime_minutes, actual_cycle_time, end_time
     FROM operations
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?
     ORDER BY end_time DESC, created_at DESC`,
    [productionOrderId]
  );

  const totalDowntime = (operationRows || []).reduce((sum: number, row: any) => {
    const downtime = Number(row.downtime_minutes);
    return sum + (Number.isFinite(downtime) ? downtime : 0);
  }, 0);

  const latestOperationWithCycleTime = (operationRows || []).find((row: any) => {
    const cycleTime = Number(row.actual_cycle_time);
    return Number.isFinite(cycleTime) && cycleTime > 0;
  });

  const startTime = parseDateValue(productionOrder.start_date);
  const endTime = parseDateValue(productionOrder.end_date) || new Date();
  const elapsedMinutes = startTime
    ? Math.max(1, Math.round((endTime.getTime() - startTime.getTime()) / 60000))
    : Math.max(1, Math.ceil((Number(productionOrder.planned_qty) || 0) * (Number(productionOrder.tact_time) || 1)));

  const plannedQty = Math.max(0, Number(productionOrder.planned_qty) || 0);
  const producedQty = Math.max(0, Number(productionOrder.produced_qty) || 0);
  const goodCount = Math.max(0, Number(productionOrder.good_count) || 0);
  const rejectCount = Math.max(0, Number(productionOrder.reject_count) || 0);
  const idealCycleTime = Math.max(0.01, Number(productionOrder.tact_time) || 1);
  const actualCycleTime = Math.max(
    0.01,
    Number(latestOperationWithCycleTime?.actual_cycle_time)
      || Number(productionOrder.actual_cycle_time)
      || idealCycleTime
  );
  const plannedProductionTime = Math.max(elapsedMinutes, Math.ceil(plannedQty * idealCycleTime) || 1);
  const downtime = Math.max(0, Math.min(plannedProductionTime - 1, Math.round(totalDowntime)));
  const operatingTime = Math.max(1, plannedProductionTime - downtime);
  const availability = (operatingTime / plannedProductionTime) * 100;
  const performance = Math.min(100, (idealCycleTime / actualCycleTime) * 100);
  const totalUnits = Math.max(producedQty, goodCount + rejectCount, plannedQty > 0 ? Math.min(plannedQty, producedQty || plannedQty) : producedQty);
  const effectiveGoodUnits = Math.min(totalUnits || goodCount, goodCount || totalUnits);
  const quality = totalUnits > 0 ? (effectiveGoodUnits / totalUnits) * 100 : 0;
  const oeeValue = (availability * performance * quality) / 10000;
  const calculationDate = formatSqlDateTime(endTime);
  const liveOeeId = `OEE-LIVE-${productionOrderId}`;

  const existingRows: any = await db.query(
    'SELECT oee_id FROM oee WHERE oee_id = ?',
    [liveOeeId]
  );

  if (existingRows && existingRows.length > 0) {
    await db.query(
      `UPDATE oee
       SET production_order_id = ?,
           shift_id = ?,
           calculation_date = ?,
           planned_production_time = ?,
           downtime = ?,
           operating_time = ?,
           availability = ?,
           ideal_cycle_time = ?,
           actual_cycle_time = ?,
           performance = ?,
           good_units = ?,
           total_units = ?,
           quality = ?,
           oee_value = ?
       WHERE oee_id = ?`,
      [
        productionOrderId,
        productionOrder.shift_id || null,
        calculationDate,
        plannedProductionTime,
        downtime,
        operatingTime,
        availability,
        idealCycleTime,
        actualCycleTime,
        performance,
        effectiveGoodUnits,
        totalUnits,
        quality,
        oeeValue,
        liveOeeId,
      ]
    );
    return;
  }

  await db.query(
    `INSERT INTO oee (
      oee_id, production_order_id, shift_id, calculation_date,
      planned_production_time, downtime, operating_time, availability,
      ideal_cycle_time, actual_cycle_time, performance,
      good_units, total_units, quality, oee_value
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      liveOeeId,
      productionOrderId,
      productionOrder.shift_id || null,
      calculationDate,
      plannedProductionTime,
      downtime,
      operatingTime,
      availability,
      idealCycleTime,
      actualCycleTime,
      performance,
      effectiveGoodUnits,
      totalUnits,
      quality,
      oeeValue,
    ]
  );
}
