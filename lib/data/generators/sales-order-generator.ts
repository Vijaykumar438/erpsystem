// Sales Order Generator
// Generates sales orders linked to customer orders

import { BaseGenerator } from './base-generator';
import { getSampleProductProfile } from './sample-data-catalog';

export class SalesOrderGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get customer orders that are far enough in the workflow to become sales orders
    const [customerOrders]: any = await this.executeQuery(
      `SELECT customer_order_id, product_code, quantity, delivery_date, status
       FROM customer_orders
       WHERE status IN ('approved', 'in_production', 'completed')
       ORDER BY order_date`
    );

    if (customerOrders.length === 0) {
      return 0;
    }

    const selectedCustomerOrders = customerOrders;

    let count = 0;
    const totalOrders = selectedCustomerOrders.length;
    const updateInterval = Math.max(1, Math.floor(totalOrders / 100)); // Update every 1%
    
    for (let i = 0; i < selectedCustomerOrders.length; i++) {
      // Update progress periodically
      if (i % updateInterval === 0 || i === totalOrders - 1) {
        this.updateProgress({
          currentOperation: `Generating sales order ${i + 1} of ${totalOrders}...`,
          recordsGenerated: count,
          totalRecords: totalOrders,
          progressPercentage: Math.round(((i + 1) / totalOrders) * 100),
        });
      }
      
      try {
        const co = selectedCustomerOrders[i];
        const salesOrderId = `SO-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        const productProfile = getSampleProductProfile(co.product_code);
        
        // Get product description from BOM (products table removed)
        let productDescription = co.product_code;
        try {
          const [bomItem]: any = await this.executeQuery(
            'SELECT product_description FROM bom WHERE product_code = ? OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY',
            [co.product_code]
          );
          if (bomItem && bomItem.length > 0 && bomItem[0].product_description) {
            productDescription = bomItem[0].product_description;
          }
        } catch (error) {
          // Use product code if not found in BOM
          productDescription = co.product_code;
        }

        const dueDate = new Date(co.delivery_date);
        const status = this.deriveSalesOrderStatus(co.status, i);
        const manufacturingPlant = productProfile.plant;
        const transportMode = productProfile.transportMode;
        const priority = productProfile.priority;
        const productionNotes = `Auto-generated from customer order ${co.customer_order_id}`;
        
        let approvedBy = null;
        let approvalDate = null;
        if (status === 'released' || status === 'in_production' || status === 'completed') {
          approvedBy = await this.getRandomUserEmail();
          approvalDate = this.formatDateTime(new Date(dueDate.getTime() - 7 * 24 * 60 * 60 * 1000));
        }

        const userEmail = await this.getRandomUserEmail();

        // Check if sales order exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM sales_orders WHERE sales_order_id = ?',
          [salesOrderId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO sales_orders (
              sales_order_id, customer_order_id, product_code, product_description,
              quantity, manufacturing_plant, due_date, transport_mode, priority,
              production_notes, status, approved_by, approval_date, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              salesOrderId,
              co.customer_order_id,
              co.product_code,
              productDescription,
              co.quantity,
              manufacturingPlant,
              this.formatDateTime(dueDate),
              transportMode,
              priority,
              productionNotes,
              status,
              approvedBy,
              approvalDate,
              userEmail,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create sales order ${i + 1}:`, error.message);
      }
    }

    return count;
  }

  private deriveSalesOrderStatus(customerOrderStatus: string, index: number): string {
    if (customerOrderStatus === 'completed') {
      return 'completed';
    }

    if (customerOrderStatus === 'in_production') {
      return index % 2 === 0 ? 'in_production' : 'released';
    }

    return index % 3 === 0 ? 'released' : 'approved';
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private selectByWeight<T extends { weight: number; status: string }>(items: T[]): string {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    let random = Math.random() * totalWeight;
    for (const item of items) {
      random -= item.weight;
      if (random <= 0) {
        return item.status;
      }
    }
    return items[0].status;
  }
}

