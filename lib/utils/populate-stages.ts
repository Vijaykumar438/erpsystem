// Stage definitions for staged data population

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
    description: 'Generate customer orders', // Will be dynamically updated with months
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
    estimatedCount: { min: 30, max: 45 },
  },
  {
    id: 'spc_records',
    name: 'SPC Records',
    description: 'Generate Statistical Process Control records',
    estimatedTime: 4,
    estimatedCount: { min: 25, max: 40 },
  },
  {
    id: 'operations',
    name: 'Operations',
    description: 'Generate production operations records',
    estimatedTime: 6,
    estimatedCount: { min: 40, max: 60 },
  },
  {
    id: 'traceability',
    name: 'Traceability',
    description: 'Generate bottle traceability records',
    estimatedTime: 7,
    estimatedCount: { min: 50, max: 70 },
  },
  {
    id: 'maintenance',
    name: 'Maintenance',
    description: 'Generate maintenance records',
    estimatedTime: 4,
    estimatedCount: { min: 20, max: 30 },
  },
  {
    id: 'sops',
    name: 'SOPs',
    description: 'Generate Standard Operating Procedures',
    estimatedTime: 3,
    estimatedCount: { min: 10, max: 15 },
  },
];

/**
 * Get stage description with dynamic months parameter
 * For stages that generate time-based data, include months in description
 */
export function getStageDescription(stageId: StageId, months: number = 6): string {
  const stage = STAGES.find(s => s.id === stageId);
  if (!stage) return '';

  // Stages that generate time-based data should show months
  const timeBasedStages: StageId[] = [
    'customer_orders',
    'sales_orders',
    'production_orders',
    'material_orders',
    'quality_inspections',
    'shipping_schedules',
    'oee_records',
    'spc_records',
    'operations',
    'traceability',
    'maintenance',
  ];

  if (timeBasedStages.includes(stageId)) {
    // For time-based stages, update description with months
    const baseDescription = stage.description.replace(/\s*\(\d+\s+months?\s+of\s+data\)/i, '').trim();
    return `${baseDescription} (${months} months of data)`;
  }

  return stage.description;
}

