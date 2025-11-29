// Main Tenant Data Generator
// Orchestrates generation of all data for a tenant

import { DatabaseConnection } from '@/lib/db/tenant-db';
import { ProductGenerator } from './product-generator';
import { MaterialGenerator } from './material-generator';
import { BOMGenerator } from './bom-generator';
import { CustomerOrderGenerator } from './customer-order-generator';
import { SalesOrderGenerator } from './sales-order-generator';
import { ProductionOrderGenerator } from './production-order-generator';
import { MaterialOrderGenerator } from './material-order-generator';
import { QualityGenerator } from './quality-generator';
import { ShippingGenerator } from './shipping-generator';
import { OEEGenerator } from './oee-generator';
import { SPCGenerator } from './spc-generator';
import { OperationsGenerator } from './operations-generator';
import { MaintenanceGenerator } from './maintenance-generator';
import { SOPGenerator } from './sop-generator';
import { TraceabilityGenerator } from './traceability-generator';
import { UserGenerator } from './user-generator';
import { saasDb } from '@/lib/db/saas-db';

export interface GenerationResult {
  products: number;
  materials: number;
  bom: number;
  customerOrders: number;
  salesOrders: number;
  productionOrders: number;
  materialOrders: number;
  qualityInspections: number;
  shippingSchedules: number;
  oeeRecords: number;
  spcRecords: number;
  operations: number;
  maintenance: number;
  sops: number;
  traceability: number;
  users: number;
  total: number;
}

export class TenantDataGenerator {
  private connection: DatabaseConnection;
  private tenantId: string;
  public generators: {
    products: ProductGenerator;
    materials: MaterialGenerator;
    bom: BOMGenerator;
    customerOrders: CustomerOrderGenerator;
    salesOrders: SalesOrderGenerator;
    productionOrders: ProductionOrderGenerator;
    materialOrders: MaterialOrderGenerator;
    quality: QualityGenerator;
    shipping: ShippingGenerator;
    oee: OEEGenerator;
    spc: SPCGenerator;
    operations: OperationsGenerator;
    maintenance: MaintenanceGenerator;
    sops: SOPGenerator;
    traceability: TraceabilityGenerator;
    users: UserGenerator; // Note: UserGenerator now uses SAAS database, not tenant connection
  };

  private progressCallback?: (stageId: string, progress: any) => void;

  constructor(connection: DatabaseConnection, tenantId: string, months: number = 6, progressCallback?: (stageId: string, progress: any) => void) {
    this.connection = connection;
    this.tenantId = tenantId;
    this.progressCallback = progressCallback;

    // Create stage-specific progress callbacks
    const createStageProgressCallback = (stageId: string) => {
      return (progress: any) => {
        if (this.progressCallback) {
          this.progressCallback(stageId, progress);
        }
      };
    };

    // Initialize all generators with months parameter and progress callbacks
    // Note: ProductGenerator is no longer used (products table removed)
    this.generators = {
      products: new ProductGenerator(connection, tenantId, months, createStageProgressCallback('products_materials')),
      materials: new MaterialGenerator(connection, tenantId, months, createStageProgressCallback('products_materials')),
      bom: new BOMGenerator(connection, tenantId, months, createStageProgressCallback('bom')),
      customerOrders: new CustomerOrderGenerator(connection, tenantId, months, createStageProgressCallback('customer_orders')),
      salesOrders: new SalesOrderGenerator(connection, tenantId, months, createStageProgressCallback('sales_orders')),
      productionOrders: new ProductionOrderGenerator(connection, tenantId, months, createStageProgressCallback('production_orders')),
      materialOrders: new MaterialOrderGenerator(connection, tenantId, months, createStageProgressCallback('material_orders')),
      quality: new QualityGenerator(connection, tenantId, months, createStageProgressCallback('quality_inspections')),
      shipping: new ShippingGenerator(connection, tenantId, months, createStageProgressCallback('shipping_schedules')),
      oee: new OEEGenerator(connection, tenantId, months, createStageProgressCallback('oee_records')),
      spc: new SPCGenerator(connection, tenantId, months, createStageProgressCallback('spc_records')),
      operations: new OperationsGenerator(connection, tenantId, months, createStageProgressCallback('operations')),
      maintenance: new MaintenanceGenerator(connection, tenantId, months, createStageProgressCallback('maintenance')),
      sops: new SOPGenerator(connection, tenantId, months, createStageProgressCallback('sops')),
      traceability: new TraceabilityGenerator(connection, tenantId, months, createStageProgressCallback('traceability')),
      users: new UserGenerator(tenantId), // UserGenerator doesn't need tenant DB connection
    };
  }

  /**
   * Clear all existing data from tenant database
   */
  async clearAllData(): Promise<void> {
    const tables = [
      'audit_log',
      'bottle_traceability',
      'spc',
      'oee',
      'operations',
      'quality_inspections',
      'shipping_schedules',
      'material_orders',
      'production_orders',
      'sales_orders',
      'customer_orders',
      'bom',
      'inventory',
      // 'products', // Products table removed
      'maintenance',
      'sop_library',
      'delivery_locations',
      // Note: dashboard table removed - KPIs calculated on-the-fly
      'scada_data',
    ];

    for (const table of tables) {
      try {
        await this.connection.query(`DELETE FROM ${table}`);
      } catch (error: any) {
        console.warn(`Could not clear table ${table}:`, error.message);
      }
    }
  }

  /**
   * Generate all data for the tenant
   */
  async generateAllData(): Promise<GenerationResult> {
    const result: GenerationResult = {
      products: 0,
      materials: 0,
      bom: 0,
      customerOrders: 0,
      salesOrders: 0,
      productionOrders: 0,
      materialOrders: 0,
      qualityInspections: 0,
      shippingSchedules: 0,
      oeeRecords: 0,
      spcRecords: 0,
      operations: 0,
      maintenance: 0,
      sops: 0,
      traceability: 0,
      users: 0,
      total: 0,
    };

    try {
      // Step 1: Generate users first (needed for audit logs)
      console.log('Generating users...');
      result.users = await this.generators.users.generate();

      // Step 2: Generate master data
      // Products table removed - products are managed through BOM
      console.log('Skipping products generation (products table removed)...');
      result.products = 0;

      console.log('Generating materials (5 predefined raw materials only)...');
      result.materials = await this.generators.materials.generate();

      console.log('Generating BOM...');
      result.bom = await this.generators.bom.generate();

      // Step 3: Generate orders (in sequence to maintain relationships)
      console.log('Generating customer orders...');
      result.customerOrders = await this.generators.customerOrders.generate();

      console.log('Generating sales orders...');
      result.salesOrders = await this.generators.salesOrders.generate();

      console.log('Generating production orders...');
      result.productionOrders = await this.generators.productionOrders.generate();

      console.log('Generating material orders...');
      result.materialOrders = await this.generators.materialOrders.generate();

      // Step 4: Generate production-related data
      console.log('Generating quality inspections...');
      result.qualityInspections = await this.generators.quality.generate();

      console.log('Generating shipping schedules...');
      result.shippingSchedules = await this.generators.shipping.generate();

      console.log('Generating OEE records...');
      result.oeeRecords = await this.generators.oee.generate();

      console.log('Generating SPC records...');
      result.spcRecords = await this.generators.spc.generate();

      console.log('Generating operations...');
      result.operations = await this.generators.operations.generate();

      console.log('Generating traceability...');
      result.traceability = await this.generators.traceability.generate();

      // Step 5: Generate other data
      console.log('Generating maintenance...');
      result.maintenance = await this.generators.maintenance.generate();

      console.log('Generating SOPs...');
      result.sops = await this.generators.sops.generate();

      // Calculate total
      result.total = Object.values(result).reduce((sum, val) => sum + (typeof val === 'number' ? val : 0), 0);

      console.log('Data generation completed:', result);
      return result;
    } catch (error: any) {
      console.error('Error generating data:', error);
      throw error;
    }
  }
}

