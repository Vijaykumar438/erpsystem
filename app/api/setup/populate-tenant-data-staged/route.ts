import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { saasDb } from '@/lib/db/saas-db';
import { TenantDataGenerator } from '@/lib/data/generators/tenant-data-generator';
import { getProgress, setProgress } from '@/lib/utils/populate-progress-store';
import { STAGES, getStageDescription } from '@/lib/utils/populate-stages';
import mysql from 'mysql2/promise';

const STAGES_LIST = STAGES;

// GET: Get stage information and estimates
export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json(
        { success: false, message: 'Only super admin can access this' },
        { status: 403 }
      );
    }

    const tenantId = request.nextUrl.searchParams.get('tenantId');
    const monthsParam = request.nextUrl.searchParams.get('months');
    
    // Parse and validate months parameter
    let months = 6; // Default to 6 months
    if (monthsParam) {
      const parsed = parseInt(monthsParam, 10);
      if (!isNaN(parsed) && [6, 12, 18].includes(parsed)) {
        months = parsed;
      } else {
        return NextResponse.json({
          success: false,
          message: 'Months must be 6, 12, or 18',
        }, { status: 400 });
      }
    }

    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    // Calculate total estimates (scaled by months)
    const multiplier = months / 6;
    const totalEstimatedTime = STAGES_LIST.reduce((sum, stage) => sum + stage.estimatedTime, 0);
    const totalEstimatedCount = {
      min: Math.floor(STAGES_LIST.reduce((sum, stage) => sum + stage.estimatedCount.min, 0) * multiplier),
      max: Math.floor(STAGES_LIST.reduce((sum, stage) => sum + stage.estimatedCount.max, 0) * multiplier),
    };

    // Scale individual stage estimates and update descriptions with months
    const scaledStages = STAGES_LIST.map(stage => ({
      ...stage,
      description: getStageDescription(stage.id, months),
      estimatedCount: {
        min: Math.floor(stage.estimatedCount.min * multiplier),
        max: Math.floor(stage.estimatedCount.max * multiplier),
      },
    }));

    return NextResponse.json({
      success: true,
      stages: scaledStages,
      estimates: {
        totalStages: STAGES_LIST.length,
        totalEstimatedTime,
        totalEstimatedCount,
        estimatedTimeFormatted: `${Math.floor(totalEstimatedTime / 60)}m ${totalEstimatedTime % 60}s`,
        months: months,
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to get stage information',
    }, { status: 500 });
  }
}

// POST: Execute a single stage
export async function POST(request: NextRequest) {
  let connection;
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json(
        { success: false, message: 'Only super admin can populate tenant data' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { tenantId, stageId, clearExisting = false, resumeFromStage, months: monthsParam } = body;
    
    // Parse and validate months parameter
    let months = 6; // Default to 6 months
    if (monthsParam !== undefined && monthsParam !== null) {
      const parsed = typeof monthsParam === 'number' ? monthsParam : parseInt(String(monthsParam), 10);
      if (!isNaN(parsed) && [6, 12, 18].includes(parsed)) {
        months = parsed;
      } else {
        return NextResponse.json({
          success: false,
          message: 'Months must be 6, 12, or 18',
        }, { status: 400 });
      }
    }

    if (!tenantId || !stageId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID and Stage ID are required',
      }, { status: 400 });
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Verify tenant exists
    const tenant = await saasDb.getTenant(tenantId);
    if (!tenant) {
      return NextResponse.json({
        success: false,
        message: 'Tenant not found',
      }, { status: 404 });
    }

    // Get tenant database config
    const config = await getTenantDbConfig(tenantId);
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000, // 30 seconds for connection
      // Note: No query timeout - queries can run for hours if needed
      // MySQL default timeout is 28800 seconds (8 hours), which is sufficient
    });

    // Create progress callback to update progress store in real-time
    const progressCallback = (stageId: string, progress: any) => {
      const currentProgress = getProgress(tenantId, stageId);
      if (currentProgress) {
        // Preserve status and other important fields when updating progress
        setProgress(tenantId, stageId, {
          ...currentProgress,
          // Only update these fields if they're provided in progress
          currentOperation: progress.currentOperation ?? currentProgress.currentOperation,
          recordsGenerated: progress.recordsGenerated ?? currentProgress.recordsGenerated,
          totalRecords: progress.totalRecords ?? currentProgress.totalRecords,
          progressPercentage: progress.progressPercentage ?? currentProgress.progressPercentage,
          // Preserve status - don't overwrite 'completed' or 'failed' status
          status: currentProgress.status === 'completed' || currentProgress.status === 'failed' 
            ? currentProgress.status 
            : (progress.status ?? currentProgress.status),
        });
      } else {
        // If progress doesn't exist, initialize it
        setProgress(tenantId, stageId, {
          stageId,
          status: 'in_progress',
          startTime: new Date().toISOString(),
          currentOperation: progress.currentOperation,
          recordsGenerated: progress.recordsGenerated,
          totalRecords: progress.totalRecords,
          progressPercentage: progress.progressPercentage,
        });
      }
    };

    // Initialize generator with months parameter and progress callback
    const generator = new TenantDataGenerator(connection, tenantId, months, progressCallback);
    
    // Ensure progress is initialized before execution
    // This prevents completed stages from showing as pending
    const existingProgress = getProgress(tenantId, stageId);
    if (!existingProgress || existingProgress.status === 'pending') {
      setProgress(tenantId, stageId, {
        stageId,
        status: 'in_progress',
        startTime: new Date().toISOString(),
      });
    }

    // Clear existing data only on first stage of a fresh run (not when resuming)
    // Only clear if clearExisting is true AND we're not resuming
    if (clearExisting && !resumeFromStage) {
      await generator.clearAllData();
    }

    // Execute specific stage
    const stage = STAGES_LIST.find(s => s.id === stageId);
    if (!stage) {
      return NextResponse.json({
        success: false,
        message: `Invalid stage ID: ${stageId}`,
      }, { status: 400 });
    }

    let result: any = {};

    try {
      // Check if stage is already in progress (prevent concurrent execution)
      const existingProgress = getProgress(tenantId, stageId);
      if (existingProgress?.status === 'in_progress') {
        return NextResponse.json({
          success: false,
          stageId,
          stageName: stage.name,
          message: `Stage ${stage.name} is already in progress`,
        }, { status: 409 }); // 409 Conflict
      }

      // Update progress to in_progress
      setProgress(tenantId, stageId, {
        stageId,
        status: 'in_progress',
        startTime: new Date().toISOString(),
      });

      // Execute stage based on stageId
      switch (stageId) {
        case 'users':
          result.users = await generator.generators.users.generate();
          break;
        case 'products_materials':
          result.products = await generator.generators.products.generate();
          result.materials = await generator.generators.materials.generate();
          break;
        case 'bom':
          result.bom = await generator.generators.bom.generate();
          break;
        case 'customer_orders':
          result.customerOrders = await generator.generators.customerOrders.generate();
          break;
        case 'sales_orders':
          result.salesOrders = await generator.generators.salesOrders.generate();
          break;
        case 'production_orders':
          result.productionOrders = await generator.generators.productionOrders.generate();
          break;
        case 'material_orders':
          result.materialOrders = await generator.generators.materialOrders.generate();
          break;
        case 'quality_inspections':
          result.qualityInspections = await generator.generators.quality.generate();
          break;
        case 'shipping_schedules':
          result.shippingSchedules = await generator.generators.shipping.generate();
          break;
        case 'oee_records':
          result.oeeRecords = await generator.generators.oee.generate();
          break;
        case 'spc_records':
          result.spcRecords = await generator.generators.spc.generate();
          break;
        case 'operations':
          result.operations = await generator.generators.operations.generate();
          break;
        case 'traceability':
          result.traceability = await generator.generators.traceability.generate();
          break;
        case 'maintenance':
          result.maintenance = await generator.generators.maintenance.generate();
          break;
        case 'sops':
          result.sops = await generator.generators.sops.generate();
          break;
        default:
          throw new Error(`Unknown stage: ${stageId}`);
      }

      // Update progress to completed - preserve real-time progress fields
      const currentProgress = getProgress(tenantId, stageId);
      setProgress(tenantId, stageId, {
        stageId,
        status: 'completed',
        startTime: currentProgress?.startTime || new Date().toISOString(),
        endTime: new Date().toISOString(),
        result,
        // Preserve real-time progress fields if they exist
        currentOperation: currentProgress?.currentOperation || `Completed generating ${stage.name}`,
        recordsGenerated: currentProgress?.recordsGenerated,
        totalRecords: currentProgress?.totalRecords,
        progressPercentage: 100, // Always 100% when completed
      });

      return NextResponse.json({
        success: true,
        stageId,
        stageName: stage.name,
        message: `${stage.name} generated successfully`,
        result,
      });
    } catch (error: any) {
      // Update progress to failed
      const currentProgress = getProgress(tenantId, stageId);
      setProgress(tenantId, stageId, {
        stageId,
        status: 'failed',
        startTime: currentProgress?.startTime || new Date().toISOString(),
        endTime: new Date().toISOString(),
        error: error.message || 'Stage execution failed',
      });

      return NextResponse.json({
        success: false,
        stageId,
        stageName: stage.name,
        message: error.message || `Failed to generate ${stage.name}`,
        error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Populate tenant data staged error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to populate tenant data',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
  }
}

