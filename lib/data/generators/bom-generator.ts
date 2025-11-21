// BOM Generator
// Generates Bill of Materials relationships between products and materials

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class BOMGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get all products and materials
    const [products]: any = await this.connection.execute('SELECT product_code FROM products');
    const [materials]: any = await this.connection.execute('SELECT material_code, category FROM inventory');

    if (products.length === 0 || materials.length === 0) {
      return 0;
    }

    let count = 0;
    let bomId = 1;

    // Create BOM for each product (2-4 materials per product)
    for (const product of products) {
      const materialCount = this.randomInt(2, 4);
      const selectedMaterials = this.shuffleArray([...materials]).slice(0, materialCount);

      for (const material of selectedMaterials) {
        try {
          // Check if BOM entry exists
          const [existing]: any = await this.connection.execute(
            'SELECT * FROM bom WHERE product_code = ? AND material_code = ?',
            [product.product_code, material.material_code]
          );

          if (existing.length === 0) {
            // Quantity per unit depends on material category
            let quantityPerUnit = 1;
            if (material.category === 'Raw Material') {
              quantityPerUnit = this.randomInt(50, 200); // grams per unit
            } else if (material.category === 'Component') {
              quantityPerUnit = this.randomInt(1, 3); // caps, handles, etc.
            } else if (material.category === 'Packaging') {
              quantityPerUnit = this.randomInt(1, 2);
            } else if (material.category === 'Label') {
              quantityPerUnit = 1;
            } else {
              quantityPerUnit = this.randomInt(1, 5);
            }

            await this.connection.execute(
              `INSERT INTO bom (
                product_code, material_code, quantity_per_unit,
                is_active, effective_date, created_by
              ) VALUES (?, ?, ?, ?, ?, ?)`,
              [
                product.product_code,
                material.material_code,
                quantityPerUnit,
                true,
                this.formatDate(this.randomDateInPast()), // Uses this.months from constructor
                await this.getRandomUserEmail(),
              ]
            );
            count++;
            bomId++;
          }
        } catch (error: any) {
          console.warn(`Could not create BOM entry:`, error.message);
        }
      }
    }

    return count;
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

