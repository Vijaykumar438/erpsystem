// Material Generator
// Generates only the 3 predefined raw materials for the tenant

import { BaseGenerator } from './base-generator';
import { RAW_MATERIALS } from '@/lib/utils/raw-materials';

export class MaterialGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Only generate the 3 predefined raw materials
    const materials: Array<{
      materialCode: string;
      materialDescription: string;
      category: string;
      availableQty: number;
      reorderLevel: number;
      maxStockLevel: number;
      unitOfMeasure: string;
      supplierName: string;
      leadTimeDays: number;
      costPerUnit: number;
      lowStockFlag: boolean;
      shortageQty: number;
      suggestedOrderQty: number | null;
    }> = [];

    // Define the 3 predefined materials with curated quantities and cost
    const predefinedMaterials = [
      {
        code: RAW_MATERIALS.BALL_GREEN.code,
        description: RAW_MATERIALS.BALL_GREEN.description,
        category: 'Raw Material',
        reorderLevel: 1000,
        maxStockLevel: 8000,
        unitOfMeasure: 'pieces',
        supplierName: 'Green Polymer Components Pvt Ltd',
        leadTimeDays: 4,
        costPerUnit: 2.4,
        availableQty: 6200,
      },
      {
        code: RAW_MATERIALS.BALL_BLUE.code,
        description: RAW_MATERIALS.BALL_BLUE.description,
        category: 'Raw Material',
        reorderLevel: 1200,
        maxStockLevel: 8500,
        unitOfMeasure: 'pieces',
        supplierName: 'BlueSphere Inputs LLP',
        leadTimeDays: 5,
        costPerUnit: 2.55,
        availableQty: 5800,
      },
      {
        code: RAW_MATERIALS.BALL_ORANGE.code,
        description: RAW_MATERIALS.BALL_ORANGE.description,
        category: 'Raw Material',
        reorderLevel: 1100,
        maxStockLevel: 7800,
        unitOfMeasure: 'pieces',
        supplierName: 'SunGlow Polymers',
        leadTimeDays: 6,
        costPerUnit: 2.7,
        availableQty: 5400,
      },
    ];

    for (const material of predefinedMaterials) {
      const reorderLevel = material.reorderLevel;
      const maxStockLevel = material.maxStockLevel;
      const availableQty = material.availableQty;
      const lowStockFlag = availableQty <= reorderLevel;
      const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
      const suggestedOrderQty = maxStockLevel - availableQty;

      materials.push({
        materialCode: material.code,
        materialDescription: material.description,
        category: material.category,
        availableQty,
        reorderLevel,
        maxStockLevel,
        unitOfMeasure: material.unitOfMeasure,
        supplierName: material.supplierName,
        leadTimeDays: material.leadTimeDays,
        costPerUnit: material.costPerUnit,
        lowStockFlag,
        shortageQty,
        suggestedOrderQty: suggestedOrderQty > 0 ? suggestedOrderQty : null,
      });
    }

    let count = 0;
    for (const material of materials) {
      try {
        // Check if material exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM inventory WHERE material_code = ?',
          [material.materialCode]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO inventory (
              material_code, material_description, category, available_qty,
              reorder_level, max_stock_level, unit_of_measure, supplier_name,
              lead_time_days, cost_per_unit, low_stock_flag, shortage_qty,
              suggested_order_qty, updated_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              material.materialCode,
              material.materialDescription,
              material.category,
              material.availableQty,
              material.reorderLevel,
              material.maxStockLevel,
              material.unitOfMeasure,
              material.supplierName,
              material.leadTimeDays,
              material.costPerUnit,
              material.lowStockFlag,
              material.shortageQty,
              material.suggestedOrderQty,
              'system',
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create material ${material.materialCode}:`, error.message);
      }
    }

    return count;
  }
}

