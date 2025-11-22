// Material Generator
// Generates only the 5 predefined raw materials for the tenant

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';
import { RAW_MATERIALS } from '@/lib/utils/raw-materials';

export class MaterialGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Only generate the 5 predefined raw materials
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

    // Define the 5 predefined materials with random quantities
    const predefinedMaterials = [
      {
        code: RAW_MATERIALS.BOTTLE.code,
        description: RAW_MATERIALS.BOTTLE.description,
        category: 'Raw Material',
        reorderLevel: 2000,
        maxStockLevel: 20000,
        unitOfMeasure: 'pieces',
        supplierName: 'Bottle Suppliers Inc',
        leadTimeDays: 7,
        costPerUnit: 5.00,
      },
      {
        code: RAW_MATERIALS.BALL_GREEN.code,
        description: RAW_MATERIALS.BALL_GREEN.description,
        category: 'Raw Material',
        reorderLevel: 1000,
        maxStockLevel: 10000,
        unitOfMeasure: 'pieces',
        supplierName: 'Ball Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
      },
      {
        code: RAW_MATERIALS.BALL_BLUE.code,
        description: RAW_MATERIALS.BALL_BLUE.description,
        category: 'Raw Material',
        reorderLevel: 1000,
        maxStockLevel: 10000,
        unitOfMeasure: 'pieces',
        supplierName: 'Ball Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
      },
      {
        code: RAW_MATERIALS.BALL_ORANGE.code,
        description: RAW_MATERIALS.BALL_ORANGE.description,
        category: 'Raw Material',
        reorderLevel: 1000,
        maxStockLevel: 10000,
        unitOfMeasure: 'pieces',
        supplierName: 'Ball Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 2.50,
      },
      {
        code: RAW_MATERIALS.CAP.code,
        description: RAW_MATERIALS.CAP.description,
        category: 'Raw Material',
        reorderLevel: 2000,
        maxStockLevel: 20000,
        unitOfMeasure: 'pieces',
        supplierName: 'Cap Manufacturers Ltd',
        leadTimeDays: 5,
        costPerUnit: 1.50,
      },
    ];

    for (const material of predefinedMaterials) {
      const reorderLevel = material.reorderLevel;
      const maxStockLevel = material.maxStockLevel;
      const availableQty = this.randomInt(reorderLevel, maxStockLevel);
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
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM inventory WHERE material_code = ?',
          [material.materialCode]
        );

        if (existing.length === 0) {
          await this.connection.execute(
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

