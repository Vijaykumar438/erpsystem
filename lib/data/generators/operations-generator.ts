// Operations Generator
// Generates production operations records

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class OperationsGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders
    // production_line removed - production lines are managed centrally from Station Mapping module
    const [productionOrders]: any = await this.connection.execute(
      `SELECT production_order_id, tact_time, actual_cycle_time
       FROM production_orders
       WHERE status IN ('completed', 'in_progress')`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    // Scale count based on months: 6 months = 500-1000, 12 months = 1000-2000, 18 months = 1500-3000
    // Increased for load testing
    const baseMin = 500;
    const baseMax = 1000;
    const multiplier = this.months / 6;
    const operationCount = Math.min(
      this.randomInt(
        Math.floor(baseMin * multiplier),
        Math.floor(baseMax * multiplier)
      ),
      productionOrders.length
    );
    const selectedOrders = this.shuffleArray([...productionOrders]).slice(0, operationCount);

    // station_id removed - production flows through all 6 fixed stations sequentially
    const operators = ['Operator 1', 'Operator 2', 'Operator 3', 'John Doe', 'Jane Smith'];
    const statuses = ['completed', 'in_progress', 'pending'];

    let count = 0;
    for (let i = 0; i < selectedOrders.length; i++) {
      try {
        const po = selectedOrders[i];
        const operationId = `OP-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        
        // station_id removed
        const operatorName = this.randomElement(operators);
        const startTime = this.randomDateInPast(); // Uses this.months from constructor
        const endTime = new Date(startTime);
        endTime.setMinutes(endTime.getMinutes() + this.randomInt(30, 480));
        
        const plannedCycleTime = po.tact_time || 3.0;
        const actualCycleTime = po.actual_cycle_time || plannedCycleTime * this.randomDecimal(0.9, 1.2);
        const status = this.randomElement(statuses);
        const downtimeMinutes = status === 'completed' ? this.randomInt(0, 30) : this.randomInt(0, 60);

        // Check if operation exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM operations WHERE operation_id = ?',
          [operationId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
            `INSERT INTO operations (
              operation_id, production_order_id, operator_name,
              start_time, end_time, planned_cycle_time, actual_cycle_time,
              status, downtime_minutes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              operationId,
              po.production_order_id,
              operatorName,
              this.formatDateTime(startTime),
              this.formatDateTime(endTime),
              plannedCycleTime,
              actualCycleTime,
              status,
              downtimeMinutes,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create operation ${i + 1}:`, error.message);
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

