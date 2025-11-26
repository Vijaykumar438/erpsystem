// Material Order Generator
// Generates material orders linked to production orders (auto-generated from BOM)

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class MaterialOrderGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders
    const [productionOrders]: any = await this.connection.execute(
      'SELECT production_order_id, product_code, planned_qty FROM production_orders'
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    let count = 0;
    const totalPOs = productionOrders.length;
    let processedPOs = 0;
    const estimatedMaterialOrdersPerPO = 5; // Average 5 materials per product
    const totalEstimated = totalPOs * estimatedMaterialOrdersPerPO;

    // For each production order, generate material orders from BOM
    for (const po of productionOrders) {
      processedPOs++;
      // Update progress periodically
      if (processedPOs % 10 === 0 || processedPOs === totalPOs) {
        this.updateProgress({
          currentOperation: `Processing production order ${processedPOs} of ${totalPOs}...`,
          recordsGenerated: count,
          totalRecords: totalEstimated,
          progressPercentage: Math.round((processedPOs / totalPOs) * 100),
        });
      }
      
      try {
        // Get BOM items for this product
        const [bomItems]: any = await this.connection.execute(
          `SELECT bom.material_code, bom.quantity_per_unit,
                  inv.material_description, inv.unit_of_measure, inv.available_qty
           FROM bom
           LEFT JOIN inventory inv ON bom.material_code = inv.material_code
           WHERE bom.product_code = ? AND bom.is_active = TRUE
           AND (bom.effective_date IS NULL OR bom.effective_date <= CURDATE())
           AND (bom.expiry_date IS NULL OR bom.expiry_date >= CURDATE())`,
          [po.product_code]
        );

        for (const bomItem of bomItems) {
          const quantityRequired = Math.ceil(bomItem.quantity_per_unit * po.planned_qty);
          const availableQty = bomItem.available_qty || 0;
          const shortageFlag = availableQty < quantityRequired;

          // Determine status based on shortage and production order status
          let status = 'draft';
          if (shortageFlag) {
            status = 'shortage';
          } else {
            // Check production order status
            const [poStatus]: any = await this.connection.execute(
              'SELECT status FROM production_orders WHERE production_order_id = ?',
              [po.production_order_id]
            );
            if (poStatus[0]?.status === 'in_progress' || poStatus[0]?.status === 'completed') {
              status = 'issued';
            }
          }

          const materialOrderId = `MO-${po.production_order_id}-${bomItem.material_code}`;
          const quantityIssued = status === 'issued' ? quantityRequired : 0;
          const issueDate = status === 'issued' ? this.randomDateInPast() : null; // Uses this.months from constructor
          const issuedBy = status === 'issued' ? await this.getRandomUserEmail() : null;

          // Check if material order exists
          const [existing]: any = await this.connection.execute(
            'SELECT * FROM material_orders WHERE material_order_id = ?',
            [materialOrderId]
          );

          if (existing.length === 0) {
            await this.connection.execute(
              `INSERT INTO material_orders (
                material_order_id, production_order_id, material_code,
                material_name, material_description, unit_of_measure,
                quantity_required, quantity_issued, shortage_flag,
                issue_date, issued_by, status, created_by
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                materialOrderId,
                po.production_order_id,
                bomItem.material_code,
                bomItem.material_description,
                bomItem.material_description,
                bomItem.unit_of_measure || 'pcs',
                quantityRequired,
                quantityIssued,
                shortageFlag,
                issueDate ? this.formatDateTime(issueDate) : null,
                issuedBy,
                status,
                await this.getRandomUserEmail(),
              ]
            );
            count++;
          }
        }
      } catch (error: any) {
        console.warn(`Could not create material orders for ${po.production_order_id}:`, error.message);
      }
    }

    return count;
  }
}

