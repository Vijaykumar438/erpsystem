// BOM Generator
// Generates Bill of Materials relationships between products and materials
// Products are created through BOM entries (products table removed)

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';
import { MAX_BOM_MATERIALS, RAW_MATERIAL_CODES } from '@/lib/utils/raw-materials';

export class BOMGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get only the 5 allowed raw materials
    const [materials]: any = await this.connection.execute(
      `SELECT material_code, category, material_description
       FROM inventory 
       WHERE material_code IN ('BTL-EMPTY', 'BALL-GREEN', 'BALL-BLUE', 'BALL-ORANGE', 'CAP-STD')`
    );

    if (materials.length === 0) {
      console.warn('No materials found. Please generate materials first.');
      return 0;
    }

    // Get existing products from BOM (if any)
    const [existingProducts]: any = await this.connection.execute(
      `SELECT DISTINCT product_code, product_description 
       FROM bom 
       WHERE is_active = TRUE`
    );
    const existingProductCodes = new Set(existingProducts.map((p: any) => p.product_code));

    // Generate 8-12 products (products are created through BOM entries)
    const productCount = this.randomInt(8, 12);
    const colors = ['Orange', 'Blue', 'Green', 'Red', 'Yellow', 'Purple', 'Pink', 'Clear'];
    const sizes = ['250ML', '500ML', '750ML', '1000ML', '1500ML', '2000ML'];
    const types = ['Bottle', 'Container', 'Jar', 'Can'];

    // Estimate total BOM entries (products * average 3.5 materials per product)
    const estimatedTotalEntries = Math.floor(productCount * 3.5);
    
    let count = 0;
    let productIndex = existingProductCodes.size + 1;

    // Create products by creating BOM entries
    for (let i = 0; i < productCount; i++) {
      // Update progress for each product
      this.updateProgress({
        currentOperation: `Generating BOM for product ${i + 1} of ${productCount}...`,
        recordsGenerated: count,
        totalRecords: estimatedTotalEntries,
        progressPercentage: Math.round(((i * 3.5) / estimatedTotalEntries) * 100),
      });
      // Generate unique product code
      let productCode: string;
      do {
        const color = this.randomElement(colors);
        const size = this.randomElement(sizes);
        const type = this.randomElement(types);
        productCode = `${type.toUpperCase()}-${color.toUpperCase()}-${size}`;
      } while (existingProductCodes.has(productCode));

      existingProductCodes.add(productCode);
      const productDescription = `${this.randomElement(colors)} ${this.randomElement(types)} ${this.randomElement(sizes)}`;

      // For each product, add 2-5 materials (max 5 per product)
      // Ensure we use all 5 materials across products, but max 5 per product
      const materialCount = Math.min(this.randomInt(2, MAX_BOM_MATERIALS), materials.length, MAX_BOM_MATERIALS);
      const selectedMaterials = this.shuffleArray([...materials]).slice(0, materialCount);

      // Check existing BOM entries for this product to ensure we don't exceed max
      const [existingBOM]: any = await this.connection.execute(
        'SELECT material_code FROM bom WHERE product_code = ? AND is_active = TRUE',
        [productCode]
      );
      const existingMaterialCodes = new Set(existingBOM.map((b: any) => b.material_code));

      // Only add materials that don't already exist for this product
      const materialsToAdd = selectedMaterials.filter(m => !existingMaterialCodes.has(m.material_code));

      // Ensure we don't exceed max 5 materials per product
      const remainingSlots = MAX_BOM_MATERIALS - existingMaterialCodes.size;
      const finalMaterials = materialsToAdd.slice(0, remainingSlots);

      for (const material of finalMaterials) {
        try {
          // Quantity per unit - all materials are raw materials, use appropriate quantities
          let quantityPerUnit = 1;
          if (material.material_code === 'BTL-EMPTY') {
            quantityPerUnit = 1; // 1 bottle per product
          } else if (material.material_code === 'CAP-STD') {
            quantityPerUnit = 1; // 1 cap per product
          } else if (material.material_code.startsWith('BALL-')) {
            quantityPerUnit = this.randomInt(50, 200); // 50-200 balls per product
          } else {
            quantityPerUnit = this.randomInt(1, 5);
          }

          await this.connection.execute(
            `INSERT INTO bom (
              product_code, product_description, material_code, component_description,
              quantity_per_unit, is_active, effective_date, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              productCode,
              productDescription,
              material.material_code,
              material.material_description || material.material_code,
              quantityPerUnit,
              true,
              this.formatDate(this.randomDateInPast()), // Uses this.months from constructor
              await this.getRandomUserEmail(),
            ]
          );
          count++;
          
          // Update progress after each BOM entry
          this.updateProgress({
            currentOperation: `Generating BOM entry ${count} for product ${i + 1} of ${productCount}...`,
            recordsGenerated: count,
            totalRecords: estimatedTotalEntries,
            progressPercentage: Math.round((count / estimatedTotalEntries) * 100),
          });
        } catch (error: any) {
          // Check if it's a duplicate error (product_code + material_code)
          if (error.code === 'ER_DUP_ENTRY' || error.message?.includes('Duplicate')) {
            // Skip duplicate, continue
            continue;
          }
          console.warn(`Could not create BOM entry for ${productCode} - ${material.material_code}:`, error.message);
        }
      }
    }

    // Final progress update
    this.updateProgress({
      currentOperation: `Completed generating ${count} BOM entries`,
      recordsGenerated: count,
      totalRecords: count,
      progressPercentage: 100,
    });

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

