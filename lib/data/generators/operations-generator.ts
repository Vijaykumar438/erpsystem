// Operations Generator
// Generates production operations records

import { BaseGenerator } from './base-generator';
import { SAMPLE_OPERATORS } from './sample-data-catalog';

export class OperationsGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders
    // production_line removed - production lines are managed centrally from Station Mapping module
    const [productionOrders]: any = await this.executeQuery(
      `SELECT production_order_id, tact_time, actual_cycle_time, status, start_date, end_date, operator_name
       FROM production_orders
       WHERE status IN ('completed', 'quality_check', 'in_progress', 'scheduled', 'draft')`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    const selectedOrders = productionOrders;

    let count = 0;
    let hasAssignedInProgress = false;
    for (let i = 0; i < selectedOrders.length; i++) {
      try {
        const po = selectedOrders[i];
        const operationId = `OP-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        
        // station_id removed
        const operatorName = po.operator_name || SAMPLE_OPERATORS[i % SAMPLE_OPERATORS.length];
        const startTime = po.start_date ? new Date(po.start_date) : this.randomDateInPast();
        const plannedCycleTime = po.tact_time || 3.0;
        const actualCycleTime = po.actual_cycle_time || plannedCycleTime;
        const durationMinutes = Math.max(plannedCycleTime, actualCycleTime);
        const endTime = po.end_date
          ? new Date(po.end_date)
          : new Date(startTime.getTime() + durationMinutes * 60 * 1000);
        
        const status = this.deriveOperationStatus(po.status, hasAssignedInProgress);
        if (status === 'in_progress') {
          hasAssignedInProgress = true;
        }
        const downtimeMinutes = Math.max(0, Math.round(actualCycleTime - plannedCycleTime));

        // Check if operation exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM operations WHERE operation_id = ?',
          [operationId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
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

  private deriveOperationStatus(productionStatus: string, hasAssignedInProgress: boolean): string {
    if (productionStatus === 'completed' || productionStatus === 'quality_check') {
      return 'completed';
    }

    if (productionStatus === 'in_progress') {
      return hasAssignedInProgress ? 'pending' : 'in_progress';
    }

    return 'pending';
  }
}

