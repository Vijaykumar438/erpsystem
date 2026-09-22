// OEE Generator
// Generates OEE records linked to production orders

import { BaseGenerator } from './base-generator';

export class OEEGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    const [productionRows]: any = await this.executeQuery(
      `SELECT po.production_order_id, po.planned_qty, po.produced_qty, po.good_count,
              po.start_date, po.end_date, po.tact_time, po.actual_cycle_time,
              po.shift_id, po.status,
              op.downtime_minutes, op.actual_cycle_time AS operation_actual_cycle_time
       FROM production_orders po
       LEFT JOIN operations op ON op.production_order_id = po.production_order_id
       WHERE po.status IN ('completed', 'in_progress', 'quality_check')
       AND po.planned_qty > 0`
    );

    const productionOrders = productionRows.reduce((acc: any[], row: any) => {
      const existing = acc.find((item: any) => item.production_order_id === row.production_order_id);
      if (!existing) {
        acc.push({
          ...row,
          downtimeMinutes: row.downtime_minutes || 0,
          operationActualCycleTime: row.operation_actual_cycle_time || row.actual_cycle_time,
        });
      } else {
        existing.downtimeMinutes += row.downtime_minutes || 0;
      }
      return acc;
    }, []);

    if (productionOrders.length === 0) {
      return 0;
    }

    const shifts = ['A', 'B', 'C']; // Static shifts only (Vijay's feedback)

    let count = 0;
    for (let i = 0; i < productionOrders.length; i++) {
      try {
        const po = productionOrders[i];
        const oeeId = `OEE-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        
        const calculationDate = po.end_date
          ? new Date(po.end_date)
          : po.start_date
            ? new Date(po.start_date)
            : this.randomDateInPast();
        const shiftId = po.shift_id || this.randomElement(shifts);
        
        const startTime = po.start_date ? new Date(po.start_date) : new Date(calculationDate.getTime() - 8 * 60 * 60 * 1000);
        const endTime = po.end_date ? new Date(po.end_date) : calculationDate;
        const elapsedMinutes = Math.max(60, Math.round((endTime.getTime() - startTime.getTime()) / 60000));
        const plannedProductionTime = Math.max(elapsedMinutes, Math.ceil((po.planned_qty || 0) * (po.tact_time || 3)));
        const downtime = Math.min(plannedProductionTime - 1, Math.max(0, Math.round(po.downtimeMinutes || 0)));
        const operatingTime = Math.max(1, plannedProductionTime - downtime);
        const availability = (operatingTime / plannedProductionTime) * 100;

        const idealCycleTime = po.tact_time || 3.0;
        const actualCycleTime = po.operationActualCycleTime || po.actual_cycle_time || idealCycleTime;
        const performance = Math.min(100, (idealCycleTime / Math.max(actualCycleTime, 0.1)) * 100);

        const totalUnits = po.produced_qty || po.planned_qty;
        const goodUnits = po.good_count || totalUnits;
        const quality = totalUnits > 0 ? (goodUnits / totalUnits) * 100 : 0;

        const oeeValue = (availability * performance * quality) / 10000;

        // Check if OEE record exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM oee WHERE oee_id = ?',
          [oeeId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO oee (
              oee_id, production_order_id, shift_id, calculation_date,
              planned_production_time, downtime, operating_time, availability,
              ideal_cycle_time, actual_cycle_time, performance,
              good_units, total_units, quality, oee_value
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              oeeId,
              po.production_order_id,
              shiftId,
              this.formatDateTime(calculationDate),
              plannedProductionTime,
              downtime,
              operatingTime,
              availability,
              idealCycleTime,
              actualCycleTime,
              performance,
              goodUnits,
              totalUnits,
              quality,
              oeeValue,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create OEE record ${i + 1}:`, error.message);
      }
    }

    return count;
  }
}

