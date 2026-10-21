import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapQualityInspectionResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { syncProductionOrderQualityCountsFromInspection, upsertLiveOeeForProductionOrder } from '@/lib/utils/production-progress';

const TRACEABILITY_ID_PATTERN = /^Q([1-9]\d*)$/;

function getStatusTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
}

async function ensureQualityInspectionColumns(db: any, dbType: string, dbName?: string | null) {
  const requiredColumns = ['cap_defects', 'ball_presence_defects', 'ball_and_cap_defects', 'approved_for_shipping'];

  try {
    const columns: any[] = dbType === 'mssql'
      ? await db.query(
        `SELECT COLUMN_NAME
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_CATALOG = ? AND TABLE_NAME = 'quality_inspections'`,
        [dbName || '']
      )
      : await db.query(
        `SELECT column_name
         FROM information_schema.columns
         WHERE table_schema = ? AND table_name = 'quality_inspections'`,
        [dbName || '']
      );

    const existing = new Set((columns || []).map((column: any) => String(column.COLUMN_NAME || column.column_name || '').toLowerCase()));
    const missing = requiredColumns.filter((column) => !existing.has(column));

    for (const column of missing) {
      const columnType = column === 'approved_for_shipping' ? (dbType === 'mssql' ? 'BIT' : 'BOOLEAN') : 'INT';
      const defaultClause = column === 'approved_for_shipping'
        ? (dbType === 'mssql' ? ' DEFAULT 0' : ' DEFAULT FALSE')
        : ' DEFAULT 0';

      await db.query(
        `ALTER TABLE quality_inspections ADD ${column} ${columnType} NULL${defaultClause}`,
        []
      );
    }
  } catch (error) {
    console.warn('Failed to ensure quality_inspections schema columns:', error);
  }
}

async function getSalesOrderIdForProductionOrder(db: any, productionOrderId: string | null) {
  if (!productionOrderId) {
    return null;
  }

  const rows: any = await db.query(
    'SELECT sales_order_id FROM production_orders WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
    [productionOrderId]
  );

  return Array.isArray(rows) && rows.length > 0 ? rows[0].sales_order_id : null;
}

async function areAllProductionOrdersCompletedForSalesOrder(db: any, salesOrderId: string | null) {
  if (!salesOrderId) {
    return false;
  }

  const rows: any = await db.query(
    `SELECT production_order_id, status
     FROM production_orders
     WHERE sales_order_id = ?
       AND status NOT IN ('cancelled', 'rejected', 'failed')`,
    [salesOrderId]
  );

  return Array.isArray(rows) && rows.length > 0
    && rows.every((row: any) => ['completed', 'quality_check'].includes(String(row.status || '').trim().toLowerCase()));
}

async function completeProductionOrderIfApproved(
  db: any,
  dbType: string,
  productionOrderId: string | null,
  inspectionResult: string | null,
  approvedForShipping: boolean,
  disposition: string | null
) {
  if (!productionOrderId) {
    return;
  }

  const inspectionAccepted =
    approvedForShipping ||
    inspectionResult === 'pass' ||
    disposition === 'accept' ||
    disposition === 'conditional_accept';

  if (!inspectionAccepted) {
    return;
  }

  const timestampFunction = getStatusTimestampFunction(dbType);

  await db.query(
    `UPDATE production_orders
     SET status = ?, last_updated = ${timestampFunction}
     WHERE CAST(production_order_id AS NVARCHAR(50)) = ?`,
    ['completed', productionOrderId]
  );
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

    const inspections: any = await db.query(
      'SELECT * FROM quality_inspections ORDER BY inspection_date DESC'
    );

    // Map snake_case to camelCase
    const mappedInspections = inspections.map(mapQualityInspectionResponse);

    return NextResponse.json({
      success: true,
      data: mappedInspections,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch inspections error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch inspections',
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

    await ensureQualityInspectionColumns(db, dbType, config.dbName);

    // Convert undefined to null for SQL parameters
    const qualityId = body.qualityId !== undefined ? body.qualityId : `QI-${Date.now()}`;
    const productionOrderId = body.productionOrderId !== undefined ? body.productionOrderId : null;
    const bottleId = body.bottleId !== undefined ? (body.bottleId || null) : null;
    if (bottleId && !TRACEABILITY_ID_PATTERN.test(String(bottleId).trim())) {
      return NextResponse.json({
        success: false,
        message: 'Traceability ID must use Q1 to Qn format.',
      }, { status: 400 });
    }
    const inspectionDate = body.inspectionDate !== undefined ? body.inspectionDate : null;
    const inspector = body.inspector !== undefined ? body.inspector : null;
    
    // Fetch quality counts from SCADA tags if not provided
    let inspectedQty = body.inspectedQty !== undefined ? body.inspectedQty : null;
    let passed = body.passed !== undefined ? body.passed : null;
    let failed = body.failed !== undefined ? body.failed : null;

    // Auto-populate from SCADA: S4_Q_OK_CNT (passed) and S4_Q_NOTOK_CNT (failed)
    if (passed == null || failed == null) {
      try {
        const scadaRows: any = await db.query(
          "SELECT tag_name, tag_value FROM scada_data WHERE tag_name IN ('S4_Q_OK_CNT', 'S4_Q_NOTOK_CNT')",
          []
        );
        for (const row of scadaRows) {
          if (row.tag_name === 'S4_Q_OK_CNT' && passed == null && row.tag_value != null) {
            passed = parseInt(row.tag_value);
          }
          if (row.tag_name === 'S4_Q_NOTOK_CNT' && failed == null && row.tag_value != null) {
            failed = parseInt(row.tag_value);
          }
        }
        // Auto-compute inspectedQty if both passed and failed are now available
        if (inspectedQty == null && passed != null && failed != null) {
          inspectedQty = passed + failed;
        }
      } catch (error) {
        console.warn('Failed to fetch SCADA quality tags:', error);
        // Continue without SCADA data
      }
    }

    // Legacy fallback: fetch GoodCount if inspectedQty still not available
    if (!inspectedQty && productionOrderId) {
      try {
        const { translateQuery } = await import('@/lib/db/query-translator');
        const scadaQuery = translateQuery(
          `SELECT tag_value FROM scada_data
           WHERE tag_name = 'GoodCount' AND CAST(production_order_id AS NVARCHAR(50)) = ?
           ORDER BY timestamp DESC LIMIT 1`,
          dbType
        );
        const scadaData: any = await db.query(scadaQuery, [productionOrderId]);
        if (scadaData && scadaData.length > 0 && scadaData[0].tag_value) {
          inspectedQty = parseInt(scadaData[0].tag_value);
        }
      } catch (error) {
        console.warn('Failed to fetch SCADA GoodCount:', error);
      }
    }
    const passRate = body.passRate !== undefined ? body.passRate : null;
    const capTightness = body.capTightness !== undefined ? (body.capTightness || null) : null;
    const ballCount = body.ballCount !== undefined ? (body.ballCount || null) : null;
    const ballColorMatch = body.ballColorMatch !== undefined ? body.ballColorMatch : null;
    const leakTest = body.leakTest !== undefined ? (body.leakTest || null) : null;
    const visualDefects = body.visualDefects !== undefined ? (body.visualDefects || 0) : 0;
    const visualDefectsText = body.visualDefectsText !== undefined ? (body.visualDefectsText || null) : null;
    const dimensionIssues = body.dimensionIssues !== undefined ? (body.dimensionIssues || 0) : 0;
    const weightDeviation = body.weightDeviation !== undefined ? (body.weightDeviation || 0) : 0;
    const normalizeScadaTagName = (value: string | null | undefined) => (value || '').replace(/[\s_-]+/g, '').toLowerCase();
    const defectTagCandidates = {
      capDefects: ['capdefect', 'capdefects', 'cap_defect', 'cap_defects', 's4capdefect', 's4capdefects'],
      ballPresenceDefects: ['ballpresencedefect', 'ballpresencedefects', 's4ballpresencedefect', 's4ballpresencedefects', 'ballpresence', 'ballpresences', 'ball_presence_defect', 'ball_presence_defects'],
      ballAndCapDefects: ['ballcapdefect', 'ballcapdefects', 'ballandcapdefect', 'ballandcapdefects', 'ball_cap_defect', 'ball_cap_defects', 'ball_and_cap_defect', 'ball_and_cap_defects'],
    };
    let scadaCapDefects: number | null = null;
    let scadaBallPresenceDefects: number | null = null;
    let scadaBallAndCapDefects: number | null = null;
    try {
      const scadaDefectRows: any = await db.query(
        "SELECT tag_name, tag_value FROM scada_data WHERE tag_name IN (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          'CapDefect', 'CapDefects', 'cap_defect', 'cap_defects', 'S4_CAP_DEFECT', 'S4_CAP_DEFECTS',
          'BallPresenceDefect', 'BallPresenceDefects', 'ball_presence_defect', 'ball_presence_defects', 'BallPresence', 'BallPresenceDefects',
          'BallCapDefect', 'BallCapDefects', 'ball_cap_defect', 'ball_cap_defects', 'BallAndCapDefect', 'BallAndCapDefects', 'ball_and_cap_defect', 'ball_and_cap_defects'
        ]
      );
      for (const row of scadaDefectRows) {
        const normalizedName = normalizeScadaTagName(row.tag_name);
        if (defectTagCandidates.capDefects.includes(normalizedName) && row.tag_value != null) {
          scadaCapDefects = Number(row.tag_value);
        }
        if (defectTagCandidates.ballPresenceDefects.includes(normalizedName) && row.tag_value != null) {
          scadaBallPresenceDefects = Number(row.tag_value);
        }
        if (defectTagCandidates.ballAndCapDefects.includes(normalizedName) && row.tag_value != null) {
          scadaBallAndCapDefects = Number(row.tag_value);
        }
      }
    } catch (error) {
      console.warn('Failed to fetch SCADA defect tags:', error);
    }
    const capDefectsInput = body.capDefects ?? body.capDefect ?? body.cap_defects ?? body.cap_defect ?? null;
    const ballPresenceDefectsInput = body.ballPresenceDefects ?? body.ballPresenceDefect ?? body.ball_presence_defects ?? body.ball_presence_defect ?? null;
    const ballAndCapDefectsInput = body.ballAndCapDefects ?? body.ballAndCapDefect ?? body.ball_and_cap_defects ?? body.ball_and_cap_defect ?? null;
    const capDefects = capDefectsInput !== null ? Number(capDefectsInput || 0) : (scadaCapDefects ?? 0);
    const ballPresenceDefects = ballPresenceDefectsInput !== null ? Number(ballPresenceDefectsInput || 0) : (scadaBallPresenceDefects ?? 0);
    const ballAndCapDefects = ballAndCapDefectsInput !== null ? Number(ballAndCapDefectsInput || 0) : (scadaBallAndCapDefects ?? 0);
    const labelIssues = body.labelIssues !== undefined ? (body.labelIssues || 0) : 0;
    const otherDefects = body.otherDefects !== undefined ? (body.otherDefects || 0) : 0;
    const otherDescription = body.otherDescription !== undefined ? (body.otherDescription || null) : null;
    const inspectionResult = body.inspectionResult !== undefined ? (body.inspectionResult || null) : null;
    const rejectionReason = body.rejectionReason !== undefined ? (body.rejectionReason || null) : null;
    const approvedForShipping = body.approvedForShipping !== undefined ? body.approvedForShipping : false;
    const remarks = body.remarks !== undefined ? (body.remarks || null) : null;
    const disposition = body.disposition !== undefined ? (body.disposition || null) : null;
    const status = body.status !== undefined ? (body.status || 'completed') : 'completed';
    const createdBy = body.createdBy !== undefined ? (body.createdBy || user.email) : user.email;

    const salesOrderIdForApprovalCheck = productionOrderId ? await getSalesOrderIdForProductionOrder(db, productionOrderId) : null;

    if (approvedForShipping && productionOrderId) {
      const hasAllRelatedProductionOrdersCompleted = await areAllProductionOrdersCompletedForSalesOrder(db, salesOrderIdForApprovalCheck);
      if (!hasAllRelatedProductionOrdersCompleted) {
        return NextResponse.json({
          success: false,
          message: 'Approved for shipping can only be marked after all production orders for this sales order are completed.',
        }, { status: 400 });
      }

      const operationRows: any = await db.query(
        'SELECT status FROM operations WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
        [productionOrderId]
      );

      if (!operationRows || operationRows.length === 0 || !operationRows.every((row: any) => String(row.status || '').toLowerCase() === 'completed')) {
        return NextResponse.json({
          success: false,
          message: 'Approved for shipping can only be marked after all production operations for this order are completed.',
        }, { status: 400 });
      }

      const salesOrderRows: any = await db.query(
        `SELECT so.quantity AS sales_order_qty,
                po.production_order_id,
                po.good_count
         FROM sales_orders so
         LEFT JOIN production_orders po ON po.sales_order_id = so.sales_order_id
           AND po.status NOT IN ('cancelled', 'rejected', 'failed')
         WHERE so.sales_order_id = ?
         ORDER BY po.production_order_id`,
        [salesOrderIdForApprovalCheck]
      );

      const salesOrderQty = Number((salesOrderRows && salesOrderRows[0]?.sales_order_qty) || 0);
      const totalGoodCount = (salesOrderRows || []).reduce((sum: number, row: any) => {
        if (String(row.production_order_id || '') === String(productionOrderId) && passed !== null && passed !== undefined) {
          return sum + Number(passed || 0);
        }
        return sum + Number(row.good_count || 0);
      }, 0);
      if (salesOrderQty > 0 && totalGoodCount !== salesOrderQty) {
        return NextResponse.json({
          success: false,
          message: 'Approved for shipping can only be marked when the combined good count for this Production Order matches the sales order quantity.',
        }, { status: 400 });
      }
    }

    // Handle boolean for database type
    const approvedValue = dbType === 'mssql' ? (approvedForShipping ? 1 : 0) : approvedForShipping;
    const ballColorMatchValue = dbType === 'mssql' && ballColorMatch !== null 
      ? (ballColorMatch ? 1 : 0) 
      : ballColorMatch;

    await db.query(
      `INSERT INTO quality_inspections (
        quality_id, production_order_id, bottle_id, inspection_date, inspector,
        inspected_qty, passed, failed, pass_rate, cap_tightness, ball_count,
        ball_color_match, leak_test, visual_defects, visual_defects_text,
        dimension_issues, weight_deviation, cap_defects, ball_presence_defects, ball_and_cap_defects, label_issues,
        other_defects, other_description, inspection_result, rejection_reason,
        approved_for_shipping, remarks, disposition, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        qualityId,
        productionOrderId,
        bottleId,
        inspectionDate,
        inspector,
        inspectedQty,
        passed,
        failed,
        passRate,
        capTightness,
        ballCount,
        ballColorMatchValue,
        leakTest,
        visualDefects,
        visualDefectsText,
        dimensionIssues,
        weightDeviation,
        capDefects,
        ballPresenceDefects,
        ballAndCapDefects,
        labelIssues,
        otherDefects,
        otherDescription,
        inspectionResult,
        rejectionReason,
        approvedValue,
        remarks,
        disposition,
        status,
        createdBy,
      ]
    );

    if (productionOrderId) {
      await syncProductionOrderQualityCountsFromInspection(
        db,
        dbType,
        productionOrderId,
        passed,
        failed
      );
      await upsertLiveOeeForProductionOrder(
        db,
        dbType,
        productionOrderId
      );
    }

    // Update bottle_traceability records with quality inspection results.
    // Inspections are captured at the production-order level (no per-bottle
    // entry in the Inspection form), so apply the result to every bottle
    // already generated for this production order rather than requiring a
    // bottleId that the form no longer collects.
    if (productionOrderId) {
      // Determine quality status based on inspection result
      let qualityStatus = 'pending';
      if (inspectionResult === 'pass' || approvedForShipping) {
        qualityStatus = 'passed';
      } else if (inspectionResult === 'fail' || disposition === 'reject') {
        qualityStatus = 'failed';
      } else if (disposition === 'accept' || disposition === 'conditional_accept') {
        qualityStatus = 'passed';
      }

      const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

      await completeProductionOrderIfApproved(
        db,
        dbType,
        productionOrderId,
        inspectionResult,
        approvedForShipping,
        disposition
      );

      // Only update bottles already generated for this production order;
      // never fabricate a traceability row here (bottle IDs are only ever
      // created by production's generate-bottle-ids flow).
      await db.query(
        `UPDATE bottle_traceability
         SET quality_status = ?,
             quality_inspection_id = ?,
             last_updated = ${timestampFunction}
         WHERE production_order_id = ?`,
        [qualityStatus, qualityId, productionOrderId]
      );
    }

    if (productionOrderId) {
      await upsertLiveOeeForProductionOrder(
        db,
        dbType,
        productionOrderId
      );
    }

    // Translate LIMIT for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    const selectQuery = translateQuery(
      'SELECT * FROM quality_inspections ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const newInspection: any = await db.query(selectQuery);

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: createdBy || user.email,
      action: 'CREATE',
      entityType: 'QualityInspection',
      entityId: qualityId,
      newValue: serializeForAudit(newInspection[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapQualityInspectionResponse(newInspection[0]),
      message: 'Quality inspection created successfully',
    });
  } catch (error: any) {
    console.error('Create inspection error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create inspection' },
      { status: 500 }
    );
  }
}

