// SPC Generator
// Generates Statistical Process Control records

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class SPCGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders
    const [productionOrders]: any = await this.connection.execute(
      'SELECT production_order_id FROM production_orders WHERE status IN ("completed", "in_progress")'
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    // Generate SPC records (multiple per production order)
    // Scale count based on months: 6 months = 1000-2000, 12 months = 2000-4000, 18 months = 3000-6000
    // Increased for load testing
    const baseMin = 1000;
    const baseMax = 2000;
    const multiplier = this.months / 6;
    const spcCount = this.randomInt(
      Math.floor(baseMin * multiplier),
      Math.floor(baseMax * multiplier)
    );
    
    const parameters = [
      { id: 'WEIGHT', name: 'Bottle Weight', target: 500, ucl: 520, lcl: 480 },
      { id: 'HEIGHT', name: 'Bottle Height', target: 200, ucl: 205, lcl: 195 },
      { id: 'DIAMETER', name: 'Bottle Diameter', target: 60, ucl: 62, lcl: 58 },
      { id: 'CAP_TORQUE', name: 'Cap Torque', target: 15, ucl: 18, lcl: 12 },
      { id: 'FILL_LEVEL', name: 'Fill Level', target: 100, ucl: 102, lcl: 98 },
      { id: 'PRESSURE', name: 'Internal Pressure', target: 2.5, ucl: 3.0, lcl: 2.0 },
    ];

    let count = 0;
    for (let i = 1; i <= spcCount; i++) {
      try {
        const po = this.randomElement(productionOrders) as any;
        const param = this.randomElement(parameters);
        const spcId = `SPC-${this.tenantId}-${String(i).padStart(5, '0')}`;
        
        // Generate recorded value (usually within control limits, sometimes out)
        let recordedValue = this.randomDecimal(param.lcl, param.ucl);
        const outOfControl = Math.random() < 0.1; // 10% out of control
        if (outOfControl) {
          // Sometimes above UCL, sometimes below LCL
          if (Math.random() > 0.5) {
            recordedValue = param.ucl + this.randomDecimal(1, 5);
          } else {
            recordedValue = param.lcl - this.randomDecimal(1, 5);
          }
        }

        const status = outOfControl ? 'out_of_control' : (Math.abs(recordedValue - param.target) > (param.ucl - param.lcl) * 0.3 ? 'warning' : 'ok');
        const measuredAt = this.randomDateInPast(); // Uses this.months from constructor
        const measuredBy = await this.getRandomUserEmail();

        // Check if SPC record exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM spc WHERE spc_id = ?',
          [spcId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
            `INSERT INTO spc (
              spc_id, production_order_id, parameter_id, parameter_name,
              target_value, ucl, lcl, recorded_value, out_of_control,
              control_chart_type, status, measured_at, measured_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              spcId,
              po.production_order_id,
              param.id,
              param.name,
              param.target,
              param.ucl,
              param.lcl,
              recordedValue,
              outOfControl,
              'X-Bar',
              status,
              this.formatDateTime(measuredAt),
              measuredBy,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create SPC record ${i}:`, error.message);
      }
    }

    return count;
  }
}

