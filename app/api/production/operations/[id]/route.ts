import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapOperationResponse } from '@/lib/utils/data-mapper';
import { syncProductionOrderProducedQtyFromScada, syncProductionOrderQualityCountsFromScada, syncProductionOrderActualCycleTimeFromOperation, syncProductionOrderTactTimeFromOperation, upsertLiveOeeForProductionOrder } from '@/lib/utils/production-progress';

const DEFAULT_BASE_BOTTLE_MINUTES = 4;
const DEFAULT_PER_BALL_SECONDS = 1;

function getStatusTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
}

function formatSqlDateTime(date: Date) {
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function parseOperationDate(value?: string | Date | number | null) {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value !== 'string') {
    const parsedNonString = new Date(value as any);
    return Number.isNaN(parsedNonString.getTime()) ? null : parsedNonString;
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
    'SELECT product_code, planned_qty FROM production_orders WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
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
    'SELECT status FROM operations WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
    [productionOrderId]
  );

  if (!operations || operations.length === 0) {
    return;
  }

  const statuses = operations.map((operation: any) => operation.status || 'pending');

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
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    [productionStatus, productionOrderId]
  );

  const linkedOrders: any = await db.query(
    'SELECT sales_order_id FROM production_orders WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const operations: any = await db.query(
        'SELECT * FROM operations WHERE CAST(operation_id AS NVARCHAR(50)) = ?',
      [params.id]
    );

    if (!operations || operations.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapOperationResponse(operations[0]),
    });
  } catch (error: any) {
    console.error('Fetch operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch operation' },
      { status: 500 }
    );
  }
}

// SCADA tag name → operations column name mapping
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

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete operations');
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

    const current: any = await db.query(
      'SELECT production_order_id, start_time, end_time, planned_cycle_time, status, operator_name FROM operations WHERE CAST(operation_id AS NVARCHAR(50)) = ?',
      [params.id]
    );

    const resolvedOperatorName = body.operatorName !== undefined
      ? (typeof body.operatorName === 'string' ? body.operatorName.trim() : String(body.operatorName).trim())
      : (current[0]?.operator_name !== null && current[0]?.operator_name !== undefined ? String(current[0].operator_name).trim() : null);

    if (!resolvedOperatorName) {
      return NextResponse.json({
        success: false,
        message: 'Operator name is required',
      }, { status: 400 });
    }

    if (body.status === 'in_progress') {
      const blockingMaintenance = await getBlockingMaintenance(db);
      if (blockingMaintenance) {
        return NextResponse.json({
          success: false,
          message: `Cannot set operation to in_progress during maintenance window ${blockingMaintenance.maintenance_id}${blockingMaintenance.equipment_name ? ` (${blockingMaintenance.equipment_name})` : ''}.`,
        }, { status: 400 });
      }

      const targetProductionOrderId = body.productionOrderId !== undefined
        ? (body.productionOrderId || current[0].production_order_id || null)
        : (current[0].production_order_id || null);

      const materialIssueStatus = await getProductionOrderMaterialIssueStatus(db, targetProductionOrderId);
      if (materialIssueStatus.hasPendingMaterials) {
        return NextResponse.json({
          success: false,
          message: `Materials must be issued before starting operations for production order ${targetProductionOrderId}.`,
          error: 'MATERIALS_NOT_ISSUED',
          shortMaterials: materialIssueStatus.materialList,
        }, { status: 400 });
      }
    }

    if (!current || current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found' },
        { status: 404 }
      );
    }

    const currentStatus = String(current[0].status || '').toLowerCase();
    const requestedStatus = body.status !== undefined ? String(body.status || '').toLowerCase() : null;
    if (requestedStatus === 'cancelled' && !['scheduled', 'pending'].includes(currentStatus)) {
      return NextResponse.json({
        success: false,
        message: 'Only scheduled or pending operations can be cancelled before they start.',
      }, { status: 400 });
    }

    const targetProductionOrderId = body.productionOrderId !== undefined
      ? (body.productionOrderId || null)
      : (current[0].production_order_id || null);

    const autoStartTime = body.status === 'in_progress' && !current[0].start_time && body.startTime === undefined
      ? formatSqlDateTime(new Date())
      : undefined;
    const resolvedPlannedCycleTime = body.plannedCycleTime !== undefined
      ? (body.plannedCycleTime ?? null)
      : (body.productionOrderId !== undefined
        ? await calculateAutomaticPlannedCycleTime(db, dbType, targetProductionOrderId)
        : undefined);

    const completionMetrics = body.status === 'completed'
      ? calculateCompletionMetrics(
          body.startTime !== undefined ? body.startTime : (current[0].start_time || autoStartTime || formatSqlDateTime(new Date())),
          resolvedPlannedCycleTime !== undefined ? resolvedPlannedCycleTime : current[0].planned_cycle_time
        )
      : null;

    if (completionMetrics) {
      const completionUpdateFields: string[] = ['status = ?', 'end_time = ?'];
      const completionUpdateValues: any[] = ['completed', completionMetrics.completionTimestamp];

      if (body.operatorName !== undefined || current[0]?.operator_name === null || current[0]?.operator_name === undefined) {
        completionUpdateFields.push('operator_name = ?');
        completionUpdateValues.push(resolvedOperatorName);
      }

      if (body.startTime !== undefined) {
        completionUpdateFields.push('start_time = ?');
        completionUpdateValues.push(body.startTime || null);
      } else if (!current[0].start_time) {
        completionUpdateFields.push('start_time = ?');
        completionUpdateValues.push(autoStartTime || formatSqlDateTime(new Date()));
      }

      if (resolvedPlannedCycleTime !== undefined) {
        completionUpdateFields.push('planned_cycle_time = ?');
        completionUpdateValues.push(resolvedPlannedCycleTime ?? null);
      }

      if (completionMetrics.actualCycleTime !== null) {
        completionUpdateFields.push('actual_cycle_time = ?');
        completionUpdateValues.push(completionMetrics.actualCycleTime);
      }

      if (completionMetrics.downtimeMinutes !== null) {
        completionUpdateFields.push('downtime_minutes = ?');
        completionUpdateValues.push(completionMetrics.downtimeMinutes);
      }

      await db.query(
        `UPDATE operations SET ${completionUpdateFields.join(', ')} WHERE operation_id = ?`,
        [...completionUpdateValues, params.id]
      );
    } else if (body.downtimeMinutes !== undefined) {
      await db.query(
        `UPDATE operations SET downtime_minutes = ? WHERE operation_id = ?`,
        [body.downtimeMinutes ?? null, params.id]
      );
    } else {
      // Build dynamic UPDATE query - only update fields that are provided
      const updateFields: string[] = [];
      const updateValues: any[] = [];

      if (
        body.productionOrderId !== undefined
        && (body.productionOrderId || null) !== (current[0].production_order_id || null)
      ) {
        updateFields.push('production_order_id = ?');
        updateValues.push(body.productionOrderId || null);
      }
      if (body.operatorName !== undefined || current[0]?.operator_name === null || current[0]?.operator_name === undefined) {
        updateFields.push('operator_name = ?');
        updateValues.push(resolvedOperatorName);
      }
      if (body.startTime !== undefined) {
        updateFields.push('start_time = ?');
        updateValues.push(body.startTime || null);
      } else if (autoStartTime !== undefined) {
        updateFields.push('start_time = ?');
        updateValues.push(autoStartTime);
      }
      if (body.endTime !== undefined) {
        updateFields.push('end_time = ?');
        updateValues.push(body.endTime || null);
      }
      if (resolvedPlannedCycleTime !== undefined) {
        updateFields.push('planned_cycle_time = ?');
        updateValues.push(resolvedPlannedCycleTime ?? null);
      }
      if (body.actualCycleTime !== undefined) {
        updateFields.push('actual_cycle_time = ?');
        updateValues.push(body.actualCycleTime ?? null);
      }
      if (body.status !== undefined) {
        updateFields.push('status = ?');
        updateValues.push(body.status || null);
      }

      if (updateFields.length === 0) {
        return NextResponse.json({
          success: false,
          message: 'No fields to update',
        }, { status: 400 });
      }

      // Add the operation_id for the WHERE clause
      updateValues.push(params.id);

      await db.query(
        `UPDATE operations SET ${updateFields.join(', ')} WHERE operation_id = ?`,
        updateValues
      );
    }

    // When completing an operation, snapshot current SCADA values using a separate update so field order cannot shift.
    if (body.status === 'completed') {
      try {
        const tagNames = Object.keys(SCADA_TAG_TO_COLUMN);
        const scadaRows: any = await db.query(
          'SELECT tag_name, tag_value, data_type FROM scada_data WHERE tag_name IN (' +
          tagNames.map(() => '?').join(', ') + ')',
          tagNames
        );

        const scadaFields: string[] = [];
        const scadaValues: any[] = [];

        for (const row of scadaRows) {
          const column = SCADA_TAG_TO_COLUMN[row.tag_name];
          if (column) {
            scadaFields.push(`${column} = ?`);
            if (STRING_TAGS.has(row.tag_name)) {
              scadaValues.push(row.tag_value != null ? String(row.tag_value) : null);
            } else {
              scadaValues.push(row.tag_value != null ? Number(row.tag_value) : null);
            }
          }
        }

        if (scadaFields.length > 0) {
          await db.query(
            `UPDATE operations SET ${scadaFields.join(', ')} WHERE operation_id = ?`,
            [...scadaValues, params.id]
          );
        }
      } catch (error) {
        console.warn('Failed to snapshot SCADA data on operation complete:', error);
        // Continue without SCADA snapshot — don't block the completion
      }
    }

    const refreshedOperationRows: any = await db.query(
      'SELECT * FROM operations WHERE operation_id = ?',
      [params.id]
    );

    if (!refreshedOperationRows || refreshedOperationRows.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found' },
        { status: 404 }
      );
    }

    if (body.status === 'completed' && targetProductionOrderId) {
      await syncProductionOrderProducedQtyFromScada(
        db,
        dbType,
        targetProductionOrderId
      );
      await syncProductionOrderQualityCountsFromScada(
        db,
        dbType,
        targetProductionOrderId
      );
      await syncProductionOrderActualCycleTimeFromOperation(
        db,
        dbType,
        targetProductionOrderId,
        refreshedOperationRows[0].actual_cycle_time ?? null
      );
      await syncProductionOrderTactTimeFromOperation(
        db,
        dbType,
        targetProductionOrderId,
        refreshedOperationRows[0].planned_cycle_time ?? null
      );
      await upsertLiveOeeForProductionOrder(
        db,
        dbType,
        targetProductionOrderId
      );
    }

    // When completing, store RFID bottle IDs into bottle_traceability
    if (body.status === 'completed') {
      const op = refreshedOperationRows[0];
      const bottleIdColumns = ['s1_btl_id', 's2_btl_id', 's3_btl_id', 's4_btl_id'];
      const productionOrderId = op.production_order_id;

      // Get product_code from production order if available
      let productCode: string | null = null;
      if (productionOrderId) {
        try {
          const poRows: any = await db.query(
            'SELECT product_code, operator_name, shift_id FROM production_orders WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
            [productionOrderId]
          );
          if (poRows && poRows.length > 0) {
            productCode = poRows[0].product_code;
          }
        } catch { /* ignore */ }
      }

      for (const col of bottleIdColumns) {
        const btlId = op[col];
        if (btlId && String(btlId).trim()) {
          try {
            // Check if bottle already exists
            const existing: any = await db.query(
              'SELECT bottle_id FROM bottle_traceability WHERE bottle_id = ?',
              [String(btlId)]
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
                  String(btlId),
                  productionOrderId || null,
                  productCode,
                  op.operator_name || null,
                ]
              );
            }
          } catch (error) {
            console.warn(`Failed to create traceability for bottle ${btlId}:`, error);
          }
        }
      }
    }

    await syncParentStatuses(db, dbType, targetProductionOrderId);

    return NextResponse.json({
      success: true,
      data: mapOperationResponse(refreshedOperationRows[0]),
      message: 'Operation updated successfully',
    });
  } catch (error: any) {
    console.error('Update operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update operation' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete operations');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    await db.query(
      'DELETE FROM operations WHERE operation_id = ?',
      [params.id]
    );

    // Verify deletion
    const check: any = await db.query(
      'SELECT operation_id FROM operations WHERE operation_id = ?',
      [params.id]
    );

    if (check && check.length > 0) {
      return NextResponse.json(
        { success: false, message: 'Operation not found or could not be deleted' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Operation deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete operation error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete operation' },
      { status: 500 }
    );
  }
}

