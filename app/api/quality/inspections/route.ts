import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapQualityInspectionResponse } from '@/lib/utils/data-mapper';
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

    const [inspections]: any = await connection.execute(
      'SELECT * FROM quality_inspections ORDER BY inspection_date DESC'
    );

    // Map snake_case to camelCase
    const mappedInspections = inspections.map(mapQualityInspectionResponse);

    return NextResponse.json({
      success: true,
      data: mappedInspections,
      source: 'mysql',
    });
  } catch (error: any) {
    console.error('Fetch inspections error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch inspections',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const config = await getTenantDbConfig(tenantId);
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    await connection.execute(
      `INSERT INTO quality_inspections (
        quality_id, production_order_id, bottle_id, inspection_date, inspector,
        inspected_qty, passed, failed, pass_rate, cap_tightness, ball_count,
        ball_color_match, leak_test, visual_defects, visual_defects_text,
        dimension_issues, weight_deviation, cap_defects, label_issues,
        other_defects, other_description, inspection_result, rejection_reason,
        approved_for_shipping, remarks, disposition, status, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.qualityId || `QI-${Date.now()}`,
        body.productionOrderId,
        body.bottleId || null,
        body.inspectionDate,
        body.inspector,
        body.inspectedQty,
        body.passed,
        body.failed,
        body.passRate,
        body.capTightness || null,
        body.ballCount || null,
        body.ballColorMatch !== undefined ? body.ballColorMatch : null,
        body.leakTest || null,
        body.visualDefects || 0,
        body.visualDefectsText || null,
        body.dimensionIssues || 0,
        body.weightDeviation || 0,
        body.capDefects || 0,
        body.labelIssues || 0,
        body.otherDefects || 0,
        body.otherDescription || null,
        body.inspectionResult || null,
        body.rejectionReason || null,
        body.approvedForShipping !== undefined ? body.approvedForShipping : false,
        body.remarks || null,
        body.disposition || null,
        body.status || 'completed',
        body.createdBy || user.email,
      ]
    );

    const [newInspection]: any = await connection.execute(
      'SELECT * FROM quality_inspections ORDER BY created_at DESC LIMIT 1'
    );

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
  } finally {
    if (connection) await connection.end();
  }
}

