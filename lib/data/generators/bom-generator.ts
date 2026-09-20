// BOM Generator
// Generates Bill of Materials relationships between products and materials
// Products are created through BOM entries (products table removed)
// Creates exactly 3 products, one for each of the 3 predefined raw materials:
// - Ball-Green (uses BALL-GREEN)
// - Ball-Blue (uses BALL-BLUE)
// - Ball-Orange (uses BALL-ORANGE)

import { BaseGenerator } from './base-generator';
import { RAW_MATERIALS } from '@/lib/utils/raw-materials';

export class BOMGenerator extends BaseGenerator {
  async generate(): Promise<number> {
     // Get only the allowed raw materials
    const [materials]: any = await this.executeQuery(
      `SELECT material_code, category, material_description
       FROM inventory 
       WHERE material_code IN ('BALL-GREEN', 'BALL-BLUE', 'BALL-ORANGE')
       ORDER BY material_code`
    );

    if (materials.length === 0) {
      console.warn('No materials found. Please generate materials first.');
      return 0;
    }

    if (materials.length !== 3) {
      console.warn(`Expected 3 materials, found ${materials.length}. Please seed all 3 raw materials first.`);
      return 0;
    }

    // Define the 3 products - one for each raw material
    const products = [
      {
        productCode: 'Ball-Green',
        productDescription: 'Ball-Green',
        materialCode: 'BALL-GREEN',
        materialDescription: 'Ball-Green',
      },
      {
        productCode: 'Ball-Blue',
        productDescription: 'Ball-Blue',
        materialCode: 'BALL-BLUE',
        materialDescription: 'Ball-Blue',
      },
      {
        productCode: 'Ball-Orange',
        productDescription: 'Ball-Orange',
        materialCode: 'BALL-ORANGE',
        materialDescription: 'Ball-Orange',
      },
    ];

    let count = 0;
    const totalProducts = products.length;

    // Create BOM entries for each product
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      
      // Update progress for each product
      this.updateProgress({
        currentOperation: `Generating BOM for product ${i + 1} of ${totalProducts}: ${product.productCode}...`,
        recordsGenerated: count,
        totalRecords: totalProducts,
        progressPercentage: Math.round(((i + 1) / totalProducts) * 100),
      });

      // Find the corresponding material
      const material = materials.find((m: any) => m.material_code === product.materialCode);
      if (!material) {
        console.warn(`Material ${product.materialCode} not found for product ${product.productCode}`);
        continue;
      }

      // Check if BOM entry already exists
      const [existingBOM]: any = await this.executeQuery(
        'SELECT * FROM bom WHERE product_code = ? AND material_code = ? AND is_active = 1',
        [product.productCode, product.materialCode]
      );

      if (existingBOM.length > 0) {
        // BOM entry already exists, skip
        continue;
      }

      try {
        // Quantity per unit - each product uses 1 unit of its material
        const quantityPerUnit = 1;

        await this.executeQuery(
          `INSERT INTO bom (
            product_code, product_description, material_code, component_description,
            quantity_per_unit, is_active, effective_date, created_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            product.productCode,
            product.productDescription,
            material.material_code,
            material.material_description || material.material_code,
            quantityPerUnit,
            1, // MS SQL Server: 1 for true, 0 for false
            this.formatDate(this.randomDateInPast()), // Uses this.months from constructor
            await this.getRandomUserEmail(),
          ]
        );
        count++;
      } catch (error: any) {
        // Check if it's a duplicate error (MS SQL Server error code 2627 for primary key violation)
        if (error.code === 2627 || error.number === 2627 || error.message?.includes('Duplicate') || error.message?.includes('duplicate key') || error.message?.includes('violation of PRIMARY KEY constraint')) {
          // Skip duplicate, continue
          continue;
        }
        console.warn(`Could not create BOM entry for ${product.productCode} - ${product.materialCode}:`, error.message);
      }
    }

    // Final progress update
    this.updateProgress({
      currentOperation: `Completed generating ${count} BOM entries for 3 products`,
      recordsGenerated: count,
      totalRecords: count,
      progressPercentage: 100,
    });

    return count;
  }
}

