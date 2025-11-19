// Material Generator
// Generates materials/inventory for the tenant

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class MaterialGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Generate 15-20 materials per tenant
    const materialCount = this.randomInt(15, 20);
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

    const categories = ['Raw Material', 'Component', 'Packaging', 'Label', 'Cap', 'Ink'];
    const units = ['kg', 'pcs', 'liters', 'meters', 'boxes'];
    const suppliers = [
      'Plastic Suppliers Inc',
      'Cap Manufacturers Ltd',
      'Label Printers Co',
      'Color Solutions Inc',
      'Packaging Solutions',
      'Material Supply Co',
    ];

    for (let i = 1; i <= materialCount; i++) {
      const category = this.randomElement(categories);
      const unit = this.randomElement(units);
      const supplier = this.randomElement(suppliers);
      const materialCode = `MAT-${this.tenantId}-${String(i).padStart(3, '0')}`;
      
      let description = '';
      if (category === 'Raw Material') {
        const types = ['PET Resin', 'HDPE Resin', 'PP Resin', 'PVC Resin'];
        description = `${this.randomElement(types)} Grade ${this.randomElement(['A', 'B', 'Premium'])}`;
      } else if (category === 'Component') {
        const types = ['Screw Cap', 'Flip Cap', 'Spout', 'Handle'];
        const sizes = ['28mm', '32mm', '38mm', '48mm'];
        description = `${this.randomElement(types)} ${this.randomElement(sizes)}`;
      } else if (category === 'Packaging') {
        description = `Packaging ${this.randomElement(['Box', 'Carton', 'Wrapper'])}`;
      } else if (category === 'Label') {
        description = `Product Label ${this.randomElement(['500ml', '1000ml', '2000ml'])}`;
      } else if (category === 'Cap') {
        description = `Cap ${this.randomElement(['Type A', 'Type B', 'Type C'])}`;
      } else {
        const colors = ['Orange', 'Blue', 'Green', 'Red', 'Yellow'];
        description = `${this.randomElement(colors)} Color Ink`;
      }

      const reorderLevel = this.randomInt(100, 2000);
      const maxStockLevel = reorderLevel * this.randomInt(3, 5);
      const availableQty = this.randomInt(0, maxStockLevel);
      const lowStockFlag = availableQty <= reorderLevel;
      const shortageQty = availableQty < reorderLevel ? (reorderLevel - availableQty) : 0;
      const suggestedOrderQty = maxStockLevel - availableQty;

      let costPerUnit = 0;
      if (category === 'Raw Material') {
        costPerUnit = this.randomDecimal(50, 150, 2);
      } else if (category === 'Component') {
        costPerUnit = this.randomDecimal(1, 10, 2);
      } else if (category === 'Packaging') {
        costPerUnit = this.randomDecimal(5, 25, 2);
      } else if (category === 'Label') {
        costPerUnit = this.randomDecimal(0.5, 3, 2);
      } else if (category === 'Cap') {
        costPerUnit = this.randomDecimal(2, 8, 2);
      } else {
        costPerUnit = this.randomDecimal(200, 600, 2);
      }

      materials.push({
        materialCode,
        materialDescription: description,
        category,
        availableQty,
        reorderLevel,
        maxStockLevel,
        unitOfMeasure: unit,
        supplierName: supplier,
        leadTimeDays: this.randomInt(3, 14),
        costPerUnit,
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

