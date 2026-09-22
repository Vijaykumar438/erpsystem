// Production Order Generator
// Generates production orders linked to sales orders

import { BaseGenerator } from './base-generator';
import { SAMPLE_OPERATORS, getSampleProductProfile } from './sample-data-catalog';

export class ProductionOrderGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get sales orders that should have production activity
    const [salesOrders]: any = await this.executeQuery(
      `SELECT sales_order_id, product_code, quantity, due_date, status
       FROM sales_orders
       WHERE status IN ('approved', 'released', 'in_production', 'completed')
       ORDER BY created_at`
    );

    if (salesOrders.length === 0) {
      return 0;
    }

    const selectedSalesOrders = salesOrders;

    const shifts = ['A', 'B', 'C']; // Static shifts only
    let hasAssignedInProgress = false;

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
        const productProfile = getSampleProductProfile(so.product_code);
        
        const plannedQty = so.quantity;
        const status = this.deriveProductionStatus(so.status, hasAssignedInProgress);
        if (status === 'in_progress') {
          hasAssignedInProgress = true;
        }
        
        // Calculate dates
        const dueDate = new Date(so.due_date);
        const startDate = new Date(dueDate);
        startDate.setDate(startDate.getDate() - 5);
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 3);

        // Production quantities based on status
        let producedQty = 0;
        let goodCount = 0;
        let rejectCount = 0;
        
        if (status === 'completed' || status === 'quality_check') {
          producedQty = plannedQty;
          goodCount = Math.floor(producedQty * this.randomDecimal(0.96, 0.99));
          rejectCount = producedQty - goodCount;
        } else if (status === 'in_progress') {
          producedQty = Math.floor(plannedQty * this.randomDecimal(0.45, 0.8));
          goodCount = Math.floor(producedQty * this.randomDecimal(0.94, 0.97));
          rejectCount = producedQty - goodCount;
        }

        const tactTime = productProfile.tactTime;
        const actualCycleTime = status === 'completed' || status === 'quality_check' || status === 'in_progress'
          ? this.randomDecimal(tactTime * 0.95, tactTime * 1.1, 2)
          : null;

        // production_line removed
        const priority = productProfile.priority;
        const notes = `Built for sales order ${so.sales_order_id}`;
        const operatorName = status === 'in_progress' || status === 'completed' || status === 'quality_check'
          ? SAMPLE_OPERATORS[i % SAMPLE_OPERATORS.length]
          : null;
        const shiftId = status === 'in_progress' || status === 'completed' || status === 'quality_check'
          ? this.randomElement(shifts)
          : null;

        const userEmail = await this.getRandomUserEmail();

        // Check if production order exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM production_orders WHERE production_order_id = ?',
          [productionOrderId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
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
              status === 'scheduled' || status === 'draft' ? null : this.formatDateTime(endDate),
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

  private deriveProductionStatus(salesOrderStatus: string, hasAssignedInProgress: boolean): string {
    if (salesOrderStatus === 'completed') {
      return 'completed';
    }

    if (salesOrderStatus === 'in_production') {
      return hasAssignedInProgress ? 'quality_check' : 'in_progress';
    }

    if (salesOrderStatus === 'released') {
      return hasAssignedInProgress ? 'scheduled' : 'in_progress';
    }

    return 'draft';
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

