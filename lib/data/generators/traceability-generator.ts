// Traceability Generator
// Generates bottle traceability records

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class TraceabilityGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders with good_count > 0
    const [productionOrders]: any = await this.connection.execute(
      `SELECT production_order_id, product_code, good_count
       FROM production_orders
       WHERE status IN ('completed', 'quality_check')
       AND good_count > 0`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    // Generate 500-800 bottle records (multiple per production order)
    const totalBottles = this.randomInt(500, 800);
    let bottlesGenerated = 0;
    let bottleCounter = 1;

    const stations = ['Station 1', 'Station 2', 'Station 3', 'Molding', 'Assembly'];
    const operators = ['Operator 1', 'Operator 2', 'Operator 3', 'John Doe', 'Jane Smith'];
    const shifts = ['Shift A', 'Shift B', 'Day Shift', 'Night Shift'];

    for (const po of productionOrders) {
      if (bottlesGenerated >= totalBottles) break;

      // Generate bottles for this production order (up to good_count)
      const bottlesForPO = Math.min(
        this.randomInt(10, Math.min(po.good_count, 100)),
        totalBottles - bottlesGenerated
      );

      // Get quality inspection for this PO
      const [quality]: any = await this.connection.execute(
        'SELECT quality_id FROM quality_inspections WHERE production_order_id = ? LIMIT 1',
        [po.production_order_id]
      );
      const qualityInspectionId = quality[0]?.quality_id || null;

      // Get shipping schedule for this PO's sales order
      let shippingScheduleId = null;
      try {
        const [salesOrder]: any = await this.connection.execute(
          'SELECT sales_order_id FROM production_orders WHERE production_order_id = ?',
          [po.production_order_id]
        );
        if (salesOrder.length > 0 && salesOrder[0].sales_order_id) {
          const [shipping]: any = await this.connection.execute(
            'SELECT shipping_id FROM shipping_schedules WHERE sales_order_id = ? LIMIT 1',
            [salesOrder[0].sales_order_id]
          );
          if (shipping && shipping.length > 0) {
            shippingScheduleId = shipping[0].shipping_id;
          }
        }
      } catch (error) {
        // Ignore if shipping not found
      }

      for (let i = 0; i < bottlesForPO; i++) {
        try {
          const bottleId = `BTL-${this.tenantId}-${String(bottleCounter).padStart(6, '0')}`;
          bottleCounter++;

          const productionDate = this.randomDateInPast(3);
          const shiftId = this.randomElement(shifts);
          const operatorName = this.randomElement(operators);
          const productionStation = this.randomElement(stations);

          // Quality status based on inspection
          let qualityStatus = 'pending';
          if (qualityInspectionId) {
            qualityStatus = this.randomElement(['passed', 'failed', 'pending']);
          }

          // Shipping status
          let shippingStatus = 'pending';
          let shipmentDate = null;
          if (shippingScheduleId) {
            shippingStatus = this.randomElement(['pending', 'shipped', 'delivered']);
            if (shippingStatus !== 'pending') {
              shipmentDate = this.randomDateInPast(2);
            }
          }

          const traceabilityStatus = shippingStatus === 'delivered' ? 'delivered' : 'in_production';
          const currentLocation = shippingStatus === 'delivered' 
            ? 'Customer Location'
            : shippingStatus === 'shipped'
            ? 'In Transit'
            : 'Warehouse';

          // Check if bottle exists
          const [existing]: any = await this.connection.execute(
            'SELECT * FROM bottle_traceability WHERE bottle_id = ?',
            [bottleId]
          );

          if (existing.length === 0) {
            await this.connection.execute(
              `INSERT INTO bottle_traceability (
                bottle_id, production_order_id, product_code, production_date,
                shift_id, operator_name, production_station, quality_status,
                quality_inspection_id, shipping_status, shipping_schedule_id,
                shipment_date, traceability_status, current_location
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                bottleId,
                po.production_order_id,
                po.product_code,
                this.formatDate(productionDate),
                shiftId,
                operatorName,
                productionStation,
                qualityStatus,
                qualityInspectionId,
                shippingStatus,
                shippingScheduleId,
                shipmentDate ? this.formatDate(shipmentDate) : null,
                traceabilityStatus,
                currentLocation,
              ]
            );
            bottlesGenerated++;
          }
        } catch (error: any) {
          console.warn(`Could not create bottle ${bottleCounter}:`, error.message);
        }
      }
    }

    return bottlesGenerated;
  }
}

