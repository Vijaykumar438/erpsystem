// Material Order Generator
// Generates material orders linked to production orders (auto-generated from BOM)

import { BaseGenerator } from './base-generator';

export class MaterialOrderGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders
    const [productionOrders]: any = await this.executeQuery(
      `SELECT production_order_id, product_code, planned_qty, produced_qty,
              status, start_date
       FROM production_orders`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    let count = 0;
    const totalPOs = productionOrders.length;
    let processedPOs = 0;
    const estimatedMaterialOrdersPerPO = 1;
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
        const [bomItems]: any = await this.executeQuery(
          `SELECT bom.material_code, bom.quantity_per_unit,
                  inv.material_description, inv.unit_of_measure, inv.available_qty
           FROM bom
           LEFT JOIN inventory inv ON bom.material_code = inv.material_code
           WHERE bom.product_code = ? AND bom.is_active = 1
           AND (bom.effective_date IS NULL OR bom.effective_date <= CAST(GETDATE() AS DATE))
           AND (bom.expiry_date IS NULL OR bom.expiry_date >= CAST(GETDATE() AS DATE))`,
          [po.product_code]
        );

        for (const bomItem of bomItems) {
          const quantityRequired = Math.ceil(bomItem.quantity_per_unit * po.planned_qty);
          const availableQty = bomItem.available_qty || 0;
          const shortageFlag = availableQty < quantityRequired;
          const issuedQtyBase = po.status === 'completed'
            ? po.planned_qty
            : po.status === 'in_progress'
              ? (po.produced_qty || Math.floor(po.planned_qty * 0.6))
              : 0;
          const quantityIssued = Math.min(
            quantityRequired,
            Math.ceil((bomItem.quantity_per_unit || 0) * issuedQtyBase)
          );

          // Determine status based on shortage and production order status
          let status = 'draft';
          if (shortageFlag && po.status !== 'completed') {
            status = 'shortage';
          } else if (po.status === 'in_progress' || po.status === 'completed') {
            status = 'issued';
          }

          const materialOrderId = `MO-${po.production_order_id}-${bomItem.material_code}`;
          const issueDate = status === 'issued'
            ? (po.start_date ? new Date(po.start_date) : this.randomDateInPast())
            : null;
          const issuedBy = status === 'issued' ? await this.getRandomUserEmail() : null;

          // Check if material order exists
          const [existing]: any = await this.executeQuery(
            'SELECT * FROM material_orders WHERE material_order_id = ?',
            [materialOrderId]
          );

          if (existing.length === 0) {
            await this.executeQuery(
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
                status === 'issued' ? quantityIssued : 0,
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

