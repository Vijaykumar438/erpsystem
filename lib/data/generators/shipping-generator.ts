// Shipping Schedule Generator
// Generates shipping schedules linked to sales orders

import { BaseGenerator } from './base-generator';
import { SAMPLE_LOGISTICS } from './sample-data-catalog';

export class ShippingGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    const [salesOrderRows]: any = await this.executeQuery(
      `SELECT so.sales_order_id, so.customer_order_id, so.product_code, so.quantity, so.due_date,
              so.status AS sales_status, co.delivery_location, qi.approved_for_shipping
       FROM sales_orders so
       INNER JOIN customer_orders co ON co.customer_order_id = so.customer_order_id
       INNER JOIN production_orders po ON po.sales_order_id = so.sales_order_id
       INNER JOIN quality_inspections qi ON qi.production_order_id = po.production_order_id
       ORDER BY so.created_at`
    );

    const salesOrders = salesOrderRows.filter((row: any) => Boolean(row.approved_for_shipping));

    if (salesOrders.length === 0) {
      return 0;
    }

    const selectedOrders = salesOrders;

    let count = 0;
    for (let i = 0; i < selectedOrders.length; i++) {
      try {
        const so = selectedOrders[i];
        const shippingId = `SHIP-${this.tenantId}-${String(i + 1).padStart(5, '0')}`;
        const logistics = SAMPLE_LOGISTICS[i % SAMPLE_LOGISTICS.length];
        
        const status = this.deriveShippingStatus(so.sales_status, i);
        const dueDate = new Date(so.due_date);
        const dispatchDate = new Date(dueDate);
        dispatchDate.setDate(dispatchDate.getDate() - 2);
        const expectedDeliveryDate = new Date(dispatchDate);
        expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + 2);
        
        const vehicleNumber = logistics.vehicleNumber;
        const driverName = logistics.driverName;
        const driverContact = logistics.driverContact;
        const quantity = so.quantity;
        const destination = so.delivery_location;
        const shippingNotes = status === 'planned'
          ? `Awaiting dispatch slot for ${so.sales_order_id}`
          : `Dispatch planned for ${so.sales_order_id}`;
        
        let dispatchedAt = null;
        let deliveredAt = null;
        if (status === 'in_transit' || status === 'delivered' || status === 'pod_received') {
          dispatchedAt = dispatchDate;
        }
        if (status === 'delivered' || status === 'pod_received') {
          deliveredAt = new Date(dispatchDate);
          deliveredAt.setDate(deliveredAt.getDate() + this.randomInt(1, 3));
        }

        const userEmail = await this.getRandomUserEmail();

        // Check if shipping schedule exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM shipping_schedules WHERE shipping_id = ?',
          [shippingId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO shipping_schedules (
              shipping_id, sales_order_id, customer_order_id, product_code,
              dispatch_date, expected_delivery_date, vehicle_number, driver_name,
              driver_contact, quantity, destination, shipping_notes, status,
              created_by, dispatched_at, delivered_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              shippingId,
              so.sales_order_id,
              so.customer_order_id,
              so.product_code,
              this.formatDateTime(dispatchDate),
              this.formatDateTime(expectedDeliveryDate),
              vehicleNumber,
              driverName,
              driverContact,
              quantity,
              destination,
              shippingNotes,
              status,
              userEmail,
              dispatchedAt ? this.formatDateTime(dispatchedAt) : null,
              deliveredAt ? this.formatDateTime(deliveredAt) : null,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create shipping schedule ${i + 1}:`, error.message);
      }
    }

    return count;
  }

  private deriveShippingStatus(salesStatus: string, index: number): string {
    if (salesStatus === 'completed') {
      return index % 4 === 0 ? 'pod_received' : 'delivered';
    }

    return index % 2 === 0 ? 'in_transit' : 'planned';
  }
  }
}

