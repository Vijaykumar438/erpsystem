import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { saasDb } from '@/lib/db/saas-db';
import { TenantDataGenerator } from '@/lib/data/generators/tenant-data-generator';
import mysql from 'mysql2/promise';

// In-memory progress store (in production, use Redis or database)
const progressStore = new Map<string, any>();

export type StageId = 
  | 'users'
  | 'products_materials'
  | 'bom'
  | 'customer_orders'
  | 'sales_orders'
  | 'production_orders'
  | 'material_orders'
  | 'quality_inspections'
  | 'shipping_schedules'
  | 'oee_records'
  | 'spc_records'
  | 'operations'
  | 'traceability'
  | 'maintenance'
  | 'sops';

export interface Stage {
  id: StageId;
  name: string;
  description: string;
  estimatedTime: number; // in seconds
  estimatedCount: { min: number; max: number };
  dependencies?: StageId[];
}

export const STAGES: Stage[] = [
  {
    id: 'users',
    name: 'Users',
    description: 'Generate tenant users (admin, operators, viewers)',
    estimatedTime: 2,
    estimatedCount: { min: 5, max: 5 },
  },
  {
    id: 'products_materials',
    name: 'Products & Materials',
    description: 'Generate products and raw materials',
    estimatedTime: 5,
    estimatedCount: { min: 23, max: 32 }, // 8-12 products + 15-20 materials
  },
  {
    id: 'bom',
    name: 'Bill of Materials',
    description: 'Generate BOM relationships',
    estimatedTime: 3,
    estimatedCount: { min: 16, max: 48 }, // 2-4 materials per product
  },
  {
    id: 'customer_orders',
    name: 'Customer Orders',
    description: 'Generate customer orders (6 months of data)',
    estimatedTime: 8,
    estimatedCount: { min: 60, max: 80 },
  },
  {
    id: 'sales_orders',
    name: 'Sales Orders',
    description: 'Generate sales orders linked to customer orders',
    estimatedTime: 7,
    estimatedCount: { min: 50, max: 70 },
  },
  {
    id: 'production_orders',
    name: 'Production Orders',
    description: 'Generate production orders linked to sales orders',
    estimatedTime: 10,
    estimatedCount: { min: 45, max: 65 },
  },
  {
    id: 'material_orders',
    name: 'Material Orders',
    description: 'Generate material orders from BOM',
    estimatedTime: 12,
    estimatedCount: { min: 90, max: 130 },
  },
  {
    id: 'quality_inspections',
    name: 'Quality Inspections',
    description: 'Generate quality inspection records',
    estimatedTime: 8,
    estimatedCount: { min: 40, max: 60 },
  },
  {
    id: 'shipping_schedules',
    name: 'Shipping Schedules',
    description: 'Generate shipping and delivery schedules',
    estimatedTime: 6,
    estimatedCount: { min: 35, max: 50 },
  },
  {
    id: 'oee_records',
    name: 'OEE Records',
    description: 'Generate Overall Equipment Effectiveness records',
    estimatedTime: 5,
    estimatedCount: { min: 50, max: 70 },
  },
  {
    id: 'spc_records',
    name: 'SPC Records',
    description: 'Generate Statistical Process Control records',
    estimatedTime: 7,
    estimatedCount: { min: 100, max: 150 },
  },
  {
    id: 'operations',
    name: 'Operations',
    description: 'Generate production operations tracking records',
    estimatedTime: 6,
    estimatedCount: { min: 60, max: 80 },
  },
  {
    id: 'traceability',
    name: 'Bottle Traceability',
    description: 'Generate bottle traceability records',
    estimatedTime: 15,
    estimatedCount: { min: 500, max: 800 },
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    description: 'Generate maintenance records',
    estimatedTime: 4,
    estimatedCount: { min: 15, max: 25 },
  },
  {
    id: 'sops',
    name: 'SOP Library',
    description: 'Generate Standard Operating Procedures',
    estimatedTime: 3,
    estimatedCount: { min: 10, max: 15 },
  },
];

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
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    // Calculate total estimates
    const totalEstimatedTime = STAGES.reduce((sum, stage) => sum + stage.estimatedTime, 0);
    const totalEstimatedCount = {
      min: STAGES.reduce((sum, stage) => sum + stage.estimatedCount.min, 0),
      max: STAGES.reduce((sum, stage) => sum + stage.estimatedCount.max, 0),
    };

    return NextResponse.json({
      success: true,
      stages: STAGES,
      estimates: {
        totalStages: STAGES.length,
        totalEstimatedTime,
        totalEstimatedCount,
        estimatedTimeFormatted: `${Math.floor(totalEstimatedTime / 60)}m ${totalEstimatedTime % 60}s`,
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
    const { tenantId, stageId, clearExisting = false, resumeFromStage } = body;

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
      connectTimeout: 30000,
    });

    // Initialize generator
    const generator = new TenantDataGenerator(connection, tenantId);

    // Clear existing data only on first stage of a fresh run (not when resuming)
    // Only clear if clearExisting is true AND we're not resuming
    if (clearExisting && !resumeFromStage) {
      await generator.clearAllData();
    }

    // Execute specific stage
    const stage = STAGES.find(s => s.id === stageId);
    if (!stage) {
      return NextResponse.json({
        success: false,
        message: `Invalid stage ID: ${stageId}`,
      }, { status: 400 });
    }

    const progressKey = `${tenantId}_${stageId}`;
    let result: any = {};

    try {
      // Check if stage is already in progress (prevent concurrent execution)
      const existingProgress = progressStore.get(progressKey);
      if (existingProgress?.status === 'in_progress') {
        return NextResponse.json({
          success: false,
          stageId,
          stageName: stage.name,
          message: `Stage ${stage.name} is already in progress`,
        }, { status: 409 }); // 409 Conflict
      }

      // Update progress to in_progress
      progressStore.set(progressKey, {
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

      // Update progress to completed
      progressStore.set(progressKey, {
        stageId,
        status: 'completed',
        startTime: progressStore.get(progressKey)?.startTime,
        endTime: new Date().toISOString(),
        result,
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
      progressStore.set(progressKey, {
        stageId,
        status: 'failed',
        startTime: progressStore.get(progressKey)?.startTime,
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

// Helper functions for progress tracking
export function getProgress(tenantId: string, stageId: string) {
  const progressKey = `${tenantId}_${stageId}`;
  return progressStore.get(progressKey) || null;
}

export function clearProgress(tenantId: string) {
  const keysToDelete: string[] = [];
  for (const key of Array.from(progressStore.keys())) {
    if (key.startsWith(`${tenantId}_`)) {
      keysToDelete.push(key);
    }
  }
  keysToDelete.forEach(key => progressStore.delete(key));
}

