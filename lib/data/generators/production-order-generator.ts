// Production Order Generator
// Generates production orders linked to sales orders

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class ProductionOrderGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get sales orders with status 'released' or 'completed'
    const [salesOrders]: any = await this.connection.execute(
      `SELECT sales_order_id, product_code, quantity, due_date
       FROM sales_orders
       WHERE status IN ('released', 'completed')
       ORDER BY created_at`
    );

    if (salesOrders.length === 0) {
      return 0;
    }

    // Scale order count based on months: 6 months = 600-1200, 12 months = 1200-2400, 18 months = 1800-3600
    // Increased for load testing
    const baseMin = 600;
    const baseMax = 1200;
    const multiplier = this.months / 6;
    const productionOrderCount = Math.min(
      this.randomInt(
        Math.floor(baseMin * multiplier),
        Math.floor(baseMax * multiplier)
      ),
      salesOrders.length
    );
    const selectedSalesOrders = this.shuffleArray([...salesOrders]).slice(0, productionOrderCount);

    const statusDistribution = [
      { status: 'completed', weight: 50 },
      { status: 'in_progress', weight: 20 },
      { status: 'scheduled', weight: 15 },
      { status: 'draft', weight: 10 },
      { status: 'blocked', weight: 3 },
      { status: 'cancelled', weight: 2 },
    ];

    // production_line removed - production lines are managed centrally from Station Mapping module
    const priorities = ['low', 'normal', 'high'];
    const operators = ['Operator 1', 'Operator 2', 'Operator 3', 'John Doe', 'Jane Smith'];
    const shifts = ['A', 'B', 'C']; // Static shifts only

    let count = 0;
    const totalOrders = selectedSalesOrders.length;
    const updateInterval = Math.max(1, Math.floor(totalOrders / 100)); // Update every 1%
    
    for (let i = 0; i < selectedSalesOrders.length; i++) {
      // Update progress periodically
      if (i % updateInterval === 0 || i === totalOrders - 1) {
        this.updateProgress({
          currentOperation: `Generating production order ${i + 1} of ${totalOrders}...`,
          recordsGenerated: count,
          totalRecords: totalOrders,
          progressPercentage: Math.round(((i + 1) / totalOrders) * 100),
        });
      }
      
      try {
        const so = selectedSalesOrders[i];
        const productionOrderId = `PO-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        
        const plannedQty = so.quantity;
        const status = this.selectByWeight(statusDistribution);
        
        // Calculate dates
        const dueDate = new Date(so.due_date);
        const startDate = this.randomDateInPast(); // Uses this.months from constructor
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + this.randomInt(1, 7));

        // Production quantities based on status
        let producedQty = 0;
        let goodCount = 0;
        let rejectCount = 0;
        
        if (status === 'completed') {
          producedQty = plannedQty;
          goodCount = Math.floor(producedQty * this.randomDecimal(0.92, 0.98));
          rejectCount = producedQty - goodCount;
        } else if (status === 'in_progress') {
          producedQty = Math.floor(plannedQty * this.randomDecimal(0.3, 0.8));
          goodCount = Math.floor(producedQty * this.randomDecimal(0.90, 0.95));
          rejectCount = producedQty - goodCount;
        }

        const tactTime = this.randomDecimal(2.5, 5.0, 2);
        const actualCycleTime = status === 'completed' || status === 'in_progress'
          ? this.randomDecimal(tactTime * 0.9, tactTime * 1.2, 2)
          : null;

        // production_line removed
        const priority = this.randomElement(priorities);
        const notes = this.randomBoolean() ? `Production notes for ${so.sales_order_id}` : null;
        const operatorName = status === 'in_progress' || status === 'completed'
          ? this.randomElement(operators)
          : null;
        const shiftId = status === 'in_progress' || status === 'completed'
          ? this.randomElement(shifts)
          : null;

        const userEmail = await this.getRandomUserEmail();

        // Check if production order exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM production_orders WHERE production_order_id = ?',
          [productionOrderId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
            `INSERT INTO production_orders (
              production_order_id, sales_order_id, product_code, planned_qty,
              produced_qty, good_count, reject_count, start_date, end_date,
              tact_time, actual_cycle_time, priority, notes,
              status, shift_id, operator_name, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              productionOrderId,
              so.sales_order_id,
              so.product_code,
              plannedQty,
              producedQty,
              goodCount,
              rejectCount,
              this.formatDateTime(startDate),
              this.formatDateTime(endDate),
              tactTime,
              actualCycleTime,
              priority,
              notes,
              status,
              shiftId,
              operatorName,
              userEmail,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create production order ${i + 1}:`, error.message);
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

