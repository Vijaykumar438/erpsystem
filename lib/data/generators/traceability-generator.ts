// Traceability Generator
// Generates bottle traceability records

import { BaseGenerator } from './base-generator';

export class TraceabilityGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get production orders with good_count > 0
    const [productionOrders]: any = await this.executeQuery(
      `SELECT production_order_id, product_code, good_count
       FROM production_orders
       WHERE status IN ('completed', 'quality_check')
       AND good_count > 0`
    );

    if (productionOrders.length === 0) {
      return 0;
    }

    // Scale count based on months: 6 months = 5000-10000, 12 months = 10000-20000, 18 months = 15000-30000
    // Increased for load testing
    const baseMin = 5000;
    const baseMax = 10000;
    const multiplier = this.months / 6;
    const minCount = Math.max(1, Math.floor(baseMin * multiplier));
    const maxCount = Math.max(minCount, Math.floor(baseMax * multiplier));
    const totalBottles = this.randomInt(
      minCount,
      maxCount
    );
    let bottlesGenerated = 0;
    let bottleCounter = 1;

    const stations = ['Station 1', 'Station 2', 'Station 3', 'Molding', 'Assembly'];
    const operators = ['Operator 1', 'Operator 2', 'Operator 3', 'John Doe', 'Jane Smith'];
    const shifts = ['A', 'B', 'C']; // Static shifts only (Vijay's feedback)

    for (const po of productionOrders) {
      if (bottlesGenerated >= totalBottles) break;

      // Generate bottles for this production order (up to good_count)
      const bottlesForPO = Math.min(
        this.randomInt(10, Math.min(po.good_count, 100)),
        totalBottles - bottlesGenerated
      );

      // Get quality inspection for this PO
      const [quality]: any = await this.executeQuery(
        'SELECT quality_id FROM quality_inspections WHERE production_order_id = ? OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY',
        [po.production_order_id]
      );
      const qualityInspectionId = quality[0]?.quality_id || null;

      // Get shipping schedule for this PO's sales order
      let shippingScheduleId = null;
      try {
        const [salesOrder]: any = await this.executeQuery(
          'SELECT sales_order_id FROM production_orders WHERE production_order_id = ?',
          [po.production_order_id]
        );
        if (salesOrder.length > 0 && salesOrder[0].sales_order_id) {
          const [shipping]: any = await this.executeQuery(
            'SELECT shipping_id FROM shipping_schedules WHERE sales_order_id = ? OFFSET 0 ROWS FETCH NEXT 1 ROWS ONLY',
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
        // Update progress periodically (every 100 bottles or at end)
        if (bottlesGenerated % 100 === 0 || bottlesGenerated === totalBottles - 1) {
          this.updateProgress({
            currentOperation: `Generating bottle ${bottlesGenerated + 1} of ${totalBottles}...`,
            recordsGenerated: bottlesGenerated,
            totalRecords: totalBottles,
            progressPercentage: Math.round((bottlesGenerated / totalBottles) * 100),
          });
        }
        
        try {
          const bottleId = `BTL-${this.tenantId}-${String(bottleCounter).padStart(6, '0')}`;
          bottleCounter++;

          const productionDate = this.randomDateInPast(); // Uses this.months from constructor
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
              shipmentDate = this.randomDateInPast(); // Uses this.months from constructor
            }
          }

          const traceabilityStatus = shippingStatus === 'delivered' ? 'delivered' : 'in_production';
          const currentLocation = shippingStatus === 'delivered' 
            ? 'Customer Location'
            : shippingStatus === 'shipped'
            ? 'In Transit'
            : 'Warehouse';

          // Check if bottle exists
          const [existing]: any = await this.executeQuery(
            'SELECT * FROM bottle_traceability WHERE bottle_id = ?',
            [bottleId]
          );

          if (existing.length === 0) {
            await this.executeQuery(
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

