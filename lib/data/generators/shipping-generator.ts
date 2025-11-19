// Shipping Schedule Generator
// Generates shipping schedules linked to sales orders

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class ShippingGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Get sales orders that are completed or released
    const [salesOrders]: any = await this.connection.execute(
      `SELECT sales_order_id, customer_order_id, product_code, quantity, due_date
       FROM sales_orders
       WHERE status IN ('completed', 'released')
       ORDER BY created_at`
    );

    if (salesOrders.length === 0) {
      return 0;
    }

    // Generate 35-50 shipping schedules
    const shippingCount = Math.min(this.randomInt(35, 50), salesOrders.length);
    const selectedOrders = this.shuffleArray([...salesOrders]).slice(0, shippingCount);

    const statusDistribution = [
      { status: 'delivered', weight: 60 },
      { status: 'in_transit', weight: 25 },
      { status: 'planned', weight: 10 },
      { status: 'pod_received', weight: 5 },
    ];

    const vehicleNumbers = ['MH-01-AB-1234', 'DL-02-CD-5678', 'KA-03-EF-9012', 'TN-04-GH-3456', 'GJ-05-IJ-7890'];
    const drivers = ['Rajesh Kumar', 'Amit Singh', 'Vikram Patel', 'Suresh Reddy', 'Anil Sharma'];
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune'];

    let count = 0;
    for (let i = 0; i < selectedOrders.length; i++) {
      try {
        const so = selectedOrders[i];
        const shippingId = `SHIP-${this.tenantId}-${String(i + 1).padStart(3, '0')}`;
        
        const status = this.selectByWeight(statusDistribution);
        const dispatchDate = this.randomDateInPast(2);
        const expectedDeliveryDate = new Date(dispatchDate);
        expectedDeliveryDate.setDate(expectedDeliveryDate.getDate() + this.randomInt(1, 5));
        
        const vehicleNumber = this.randomElement(vehicleNumbers);
        const driverName = this.randomElement(drivers);
        const driverContact = `+91-${this.randomInt(9000000000, 9999999999)}`;
        const quantity = so.quantity;
        const destination = `${this.randomInt(1, 999)} ${this.randomElement(['Street', 'Road', 'Avenue'])}, ${this.randomElement(cities)}`;
        const shippingNotes = this.randomBoolean() ? `Shipping notes for ${so.sales_order_id}` : null;
        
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
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM shipping_schedules WHERE shipping_id = ?',
          [shippingId]
        );

        if (existing.length === 0) {
          await this.connection.execute(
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

