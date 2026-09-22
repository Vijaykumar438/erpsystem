// SPC Generator
// Generates Statistical Process Control records

import { BaseGenerator } from './base-generator';

export class SPCGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders
    const [productionOrders]: any = await this.executeQuery(
      `SELECT production_order_id, product_code, actual_cycle_time, tact_time,
              good_count, produced_qty, start_date, end_date, status
       FROM production_orders
       WHERE status IN ('completed', 'in_progress', 'quality_check')`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    const parameters = [
      { id: 'BALL_DIAMETER', name: 'Ball Diameter', target: 60, ucl: 61.5, lcl: 58.5, chart: 'X-Bar' },
      { id: 'BALL_WEIGHT', name: 'Ball Weight', target: 22, ucl: 23, lcl: 21, chart: 'X-Bar' },
      { id: 'COLOR_MATCH', name: 'Color Match Score', target: 100, ucl: 100, lcl: 97, chart: 'Individuals' },
      { id: 'SURFACE_FINISH', name: 'Surface Finish Score', target: 98.5, ucl: 100, lcl: 96.5, chart: 'Individuals' },
    ];

    let count = 0;
    for (let orderIndex = 0; orderIndex < productionOrders.length; orderIndex++) {
      const po = productionOrders[orderIndex] as any;
      for (let parameterIndex = 0; parameterIndex < parameters.length; parameterIndex++) {
        try {
          const param = parameters[parameterIndex];
          const sequence = count + 1;
          const spcId = `SPC-${this.tenantId}-${String(sequence).padStart(5, '0')}`;
          const measuredBy = await this.getRandomUserEmail();
          const measuredAt = this.getMeasuredAt(po, parameterIndex);
          const { recordedValue, outOfControl, status } = this.getRecordedValue(po, param, orderIndex, parameterIndex);

          // Check if SPC record exists
          const [existing]: any = await this.executeQuery(
            'SELECT * FROM spc WHERE spc_id = ?',
            [spcId]
          );

          if (existing.length === 0) {
            await this.executeQuery(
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
                param.chart,
                status,
                this.formatDateTime(measuredAt),
                measuredBy,
              ]
            );
            count++;
          }
        } catch (error: any) {
          console.warn(`Could not create SPC record ${count + 1}:`, error.message);
        }
      }
    }

    return count;
  }

  private getMeasuredAt(po: any, parameterIndex: number): Date {
    const base = po.end_date
      ? new Date(po.end_date)
      : po.start_date
        ? new Date(po.start_date)
        : this.randomDateInPast();

    base.setMinutes(base.getMinutes() + parameterIndex * 10);
    return base;
  }

  private getRecordedValue(po: any, param: any, orderIndex: number, parameterIndex: number) {
    const processCapability = po.status === 'completed' ? 0.18 : 0.32;
    const variance = (param.ucl - param.lcl) * processCapability;
    let recordedValue = param.target;

    if (param.id === 'BALL_DIAMETER') {
      recordedValue = this.randomDecimal(param.target - variance, param.target + variance, 2);
    } else if (param.id === 'BALL_WEIGHT') {
      recordedValue = this.randomDecimal(param.target - variance, param.target + variance, 2);
    } else if (param.id === 'COLOR_MATCH') {
      recordedValue = this.randomDecimal(98, 100, 1);
    } else if (param.id === 'SURFACE_FINISH') {
      recordedValue = this.randomDecimal(97, 100, 1);
    }

    const shouldWarn = (orderIndex + parameterIndex) % 6 === 0 && po.status !== 'completed';
    const shouldBreakControl = (orderIndex + parameterIndex) % 17 === 0;

    if (shouldBreakControl) {
      recordedValue = this.randomBoolean()
        ? this.randomDecimal(param.ucl + 0.1, param.ucl + 0.8, 2)
        : this.randomDecimal(param.lcl - 0.8, param.lcl - 0.1, 2);
    } else if (shouldWarn) {
      recordedValue = this.randomBoolean()
        ? this.randomDecimal(param.target + variance, param.ucl, 2)
        : this.randomDecimal(param.lcl, param.target - variance, 2);
    }

    const outOfControl = recordedValue > param.ucl || recordedValue < param.lcl;
    const warningBand = (param.ucl - param.lcl) * 0.25;
    const status = outOfControl
      ? 'out_of_control'
      : Math.abs(recordedValue - param.target) >= warningBand
        ? 'warning'
        : 'ok';

    return { recordedValue, outOfControl, status };
  }
}

