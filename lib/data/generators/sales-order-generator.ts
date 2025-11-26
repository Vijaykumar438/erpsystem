// Sales Order Generator
// Generates sales orders linked to customer orders

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class SalesOrderGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get customer orders with status 'submitted' or 'completed'
    const [customerOrders]: any = await this.connection.execute(
      `SELECT customer_order_id, product_code, quantity, delivery_date
       FROM customer_orders
       WHERE status IN ('submitted', 'completed')
       ORDER BY order_date`
    );

    if (customerOrders.length === 0) {
      return 0;
    }

    // Scale order count based on months: 6 months = 800-1500, 12 months = 1600-3000, 18 months = 2400-4500
    // Increased for load testing
    const baseMin = 800;
    const baseMax = 1500;
    const multiplier = this.months / 6;
    const salesOrderCount = Math.min(
      this.randomInt(
        Math.floor(baseMin * multiplier),
        Math.floor(baseMax * multiplier)
      ),
      customerOrders.length
    );
    const selectedCustomerOrders = this.shuffleArray([...customerOrders]).slice(0, salesOrderCount);

    const statusDistribution = [
      { status: 'completed', weight: 55 },
      { status: 'released', weight: 20 },
      { status: 'approved', weight: 15 },
      { status: 'pending', weight: 5 },
      { status: 'cancelled', weight: 5 },
    ];

    const plants = ['Plant A', 'Plant B', 'Main Plant', 'North Plant', 'South Plant'];
    const transportModes = ['Road', 'Rail', 'Air', 'Sea'];
    const priorities = ['low', 'normal', 'high'];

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
        
        // Get product description from BOM (products table removed)
        let productDescription = co.product_code;
        try {
          const [bomItem]: any = await this.connection.execute(
            'SELECT product_description FROM bom WHERE product_code = ? LIMIT 1',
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
        const status = this.selectByWeight(statusDistribution);
        const manufacturingPlant = this.randomElement(plants);
        const transportMode = this.randomElement(transportModes);
        const priority = this.randomElement(priorities);
        const productionNotes = this.randomBoolean() ? `Production notes for ${co.customer_order_id}` : null;
        
        let approvedBy = null;
        let approvalDate = null;
        if (status === 'released' || status === 'completed') {
          approvedBy = await this.getRandomUserEmail();
          approvalDate = this.formatDateTime(this.randomDateInPast()); // Uses this.months from constructor
        }

        const userEmail = await this.getRandomUserEmail();

        // Check if sales order exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM sales_orders WHERE sales_order_id = ?',
          [salesOrderId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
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

