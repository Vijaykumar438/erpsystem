import { DatabaseConnection } from '@/lib/db/tenant-db';

const S6_PROCESSED_COUNT_TAG = 'S6_BTL_PROCESSED_CNT';
const QC_PASS_COUNT_TAG = 'QC_PASS_COUNT';
const QC_FAIL_COUNT_TAG = 'QC_FAIL_COUNT';

function getTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
}

async function getScadaProcessedCount(db: DatabaseConnection): Promise<number | null> {
  const rows: any = await db.query(
    'SELECT tag_value FROM scada_data WHERE tag_name = ?',
    [S6_PROCESSED_COUNT_TAG]
  );

  const rawValue = rows?.[0]?.tag_value;
  if (rawValue === null || rawValue === undefined) {
    return null;
  }

  const parsedValue = Number(rawValue);
  return Number.isFinite(parsedValue) ? parsedValue : null;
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
           AND (production_order_id = ? OR production_order_id IS NULL)
         ORDER BY CASE WHEN production_order_id = ? THEN 0 ELSE 1 END, timestamp DESC`,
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
     WHERE production_order_id = ?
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
    'SELECT product_code, planned_qty FROM production_orders WHERE production_order_id = ?',
    [productionOrderId]
  );

  if (!productionOrders || productionOrders.length === 0) {
    return null;
  }

  const productCode = productionOrders[0].product_code;
  const plannedQty = Number(productionOrders[0].planned_qty) || 0;
  const scadaCount = scadaProcessedCount ?? (await getScadaProcessedCount(db));

  if (scadaCount === null) {
    return null;
  }

  const ballsPerProduct = await getBallsPerProduct(db, dbType, productCode);
  const producedQty = Math.max(0, Math.floor(scadaCount / ballsPerProduct));
  const clampedProducedQty = plannedQty > 0 ? Math.min(plannedQty, producedQty) : producedQty;

  await db.query(
    `UPDATE production_orders
     SET produced_qty = ?, last_updated = ${getTimestampFunction(dbType)}
     WHERE production_order_id = ?`,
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
     WHERE production_order_id = ?`,
    [goodCount, rejectCount, productionOrderId]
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
     WHERE production_order_id = ?`,
    [actualCycleTime, productionOrderId]
  );
}
