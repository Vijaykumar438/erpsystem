// OEE Generator
// Generates OEE records linked to production orders

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class OEEGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders that are completed or in progress
    const [productionOrders]: any = await this.connection.execute(
      `SELECT production_order_id, planned_qty, produced_qty, good_count,
              start_date, end_date, tact_time, actual_cycle_time
       FROM production_orders
       WHERE status IN ('completed', 'in_progress')
       AND planned_qty > 0`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    // Scale count based on months: 6 months = 400-800, 12 months = 800-1600, 18 months = 1200-2400
    // Increased for load testing
    const baseMin = 400;
    const baseMax = 800;
    const multiplier = this.months / 6;
    const oeeCount = Math.min(
      this.randomInt(
        Math.floor(baseMin * multiplier),
        Math.floor(baseMax * multiplier)
      ),
      Math.floor(productionOrders.length * 1.2)
    );
    const selectedOrders = this.shuffleArray([...productionOrders]).slice(0, Math.floor(oeeCount));

    const shifts = ['A', 'B', 'C']; // Static shifts only (Vijay's feedback)

    let count = 0;
    for (let i = 0; i < selectedOrders.length; i++) {
      try {
        const po = selectedOrders[i];
        const oeeId = `OEE-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        
        const calculationDate = this.randomDateInPast(); // Uses this.months from constructor
        const shiftId = this.randomElement(shifts);
        
        // Calculate OEE components
        const plannedProductionTime = this.randomInt(480, 1440); // 8-24 hours in minutes
        const downtime = this.randomInt(30, 120); // 30-120 minutes
        const operatingTime = plannedProductionTime - downtime;
        const availability = (operatingTime / plannedProductionTime) * 100;

        const idealCycleTime = po.tact_time || 3.0;
        const actualCycleTime = po.actual_cycle_time || idealCycleTime * this.randomDecimal(1.0, 1.3);
        const performance = (idealCycleTime / actualCycleTime) * 100;

        const totalUnits = po.produced_qty || po.planned_qty;
        const goodUnits = po.good_count || Math.floor(totalUnits * this.randomDecimal(0.92, 0.98));
        const quality = (goodUnits / totalUnits) * 100;

        const oeeValue = (availability * performance * quality) / 10000;

        // Check if OEE record exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM oee WHERE oee_id = ?',
          [oeeId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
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

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

