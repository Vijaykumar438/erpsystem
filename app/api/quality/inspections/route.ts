import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapQualityInspectionResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import { syncProductionOrderQualityCountsFromInspection, upsertLiveOeeForProductionOrder } from '@/lib/utils/production-progress';

const TRACEABILITY_ID_PATTERN = /^Q([1-9]\d*)$/i;

function getStatusTimestampFunction(dbType: string) {
  return dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';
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
    const capDefects = body.capDefects !== undefined ? (body.capDefects || 0) : 0;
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
        dimension_issues, weight_deviation, cap_defects, label_issues,
        other_defects, other_description, inspection_result, rejection_reason,
        approved_for_shipping, remarks, disposition, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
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

    // Update or create bottle_traceability record with quality inspection results
    if (bottleId) {
      // Determine quality status based on inspection result
      let qualityStatus = 'pending';
      if (inspectionResult === 'pass' || approvedForShipping) {
        qualityStatus = 'passed';
      } else if (inspectionResult === 'fail' || disposition === 'reject') {
        qualityStatus = 'failed';
      } else if (disposition === 'accept' || disposition === 'conditional_accept') {
        qualityStatus = 'passed';
      }

      // Check if bottle exists in traceability table
      const existingBottle: any = await db.query(
        'SELECT * FROM bottle_traceability WHERE bottle_id = ?',
        [bottleId]
      );

      const timestampFunction = dbType === 'mssql' ? 'GETDATE()' : 'CURRENT_TIMESTAMP';

      await completeProductionOrderIfApproved(
        db,
        dbType,
        productionOrderId,
        inspectionResult,
        approvedForShipping,
        disposition
      );

      if (existingBottle && existingBottle.length > 0) {
        // Update existing bottle record
        await db.query(
          `UPDATE bottle_traceability 
           SET quality_status = ?,
               quality_inspection_id = ?,
               last_updated = ${timestampFunction}
           WHERE bottle_id = ?`,
          [qualityStatus, qualityId, bottleId]
        );
      } else {
        // Create new traceability record if it doesn't exist
        // Get product code from production order if available
        let productCode = null;
        if (productionOrderId) {
          try {
            const prodOrder: any = await db.query(
              'SELECT product_code FROM production_orders WHERE CAST(production_order_id AS NVARCHAR(50)) = ?',
              [productionOrderId]
            );
            if (prodOrder && prodOrder.length > 0) {
              productCode = prodOrder[0].product_code;
            }
          } catch (error) {
            console.warn('Failed to fetch product code from production order:', error);
          }
        }

        // Create new traceability record
        await db.query(
          `INSERT INTO bottle_traceability (
            bottle_id, production_order_id, product_code,
            quality_status, quality_inspection_id, shipping_status,
            traceability_status, created_at, last_updated
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ${timestampFunction}, ${timestampFunction})`,
          [
            bottleId,
            productionOrderId || null,
            productCode,
            qualityStatus,
            qualityId,
            'pending',
            'inspected',
          ]
        );
      }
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

