// Customer Order Generator
// Generates customer orders over specified months (6, 12, or 18)

import { BaseGenerator } from './base-generator';

export class CustomerOrderGenerator extends BaseGenerator {
  private customerNames: string[] = [];
  private productCodes: string[] = [];
  private deliveryLocations: string[] = [];

  async generate(): Promise<number> {
    // Get products from BOM table (products table removed)
    const [bomItems]: any = await this.executeQuery(
      `SELECT DISTINCT product_code, product_description 
       FROM bom 
       WHERE is_active = 1
       AND (effective_date IS NULL OR effective_date <= CAST(GETDATE() AS DATE))
       AND (expiry_date IS NULL OR expiry_date >= CAST(GETDATE() AS DATE))`
    );
    this.productCodes = bomItems.map((b: any) => b.product_code);
    const productPrices: Record<string, number> = {};
    // Use default price since price not stored in BOM
    bomItems.forEach((b: any) => {
      productPrices[b.product_code] = 100; // Default price
    });

    if (this.productCodes.length === 0) {
      return 0;
    }

    // Generate unique customer names
    const customerPrefixes = ['ABC', 'XYZ', 'Global', 'Premium', 'Elite', 'Prime', 'Super', 'Mega'];
    const customerSuffixes = ['Corp', 'Industries', 'Ltd', 'Inc', 'Group', 'Solutions', 'Enterprises'];
    for (let i = 1; i <= 15; i++) {
      const prefix = this.randomElement(customerPrefixes);
      const suffix = this.randomElement(customerSuffixes);
      this.customerNames.push(`${prefix} ${suffix} ${i}`);
    }

    // Generate delivery locations
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad', 'Pune', 'Ahmedabad'];
    const states = ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'West Bengal', 'Gujarat', 'Telangana'];
    for (let i = 0; i < 20; i++) {
      const city = this.randomElement(cities);
      const state = this.randomElement(states);
      const address = `${this.randomInt(1, 999)} ${this.randomElement(['Street', 'Road', 'Avenue', 'Lane'])}`;
      this.deliveryLocations.push(`${address}, ${city}, ${state} ${this.randomInt(100000, 999999)}`);
    }

    // Scale order count based on months: 6 months = 1000-2000, 12 months = 2000-4000, 18 months = 3000-6000
    // Increased for load testing
    const baseMin = 1000;
    const baseMax = 2000;
    const multiplier = this.months / 6;
    const minCount = Math.max(1, Math.floor(baseMin * multiplier)); // Ensure at least 1
    const maxCount = Math.max(minCount, Math.floor(baseMax * multiplier)); // Ensure max >= min
    const orderCount = this.randomInt(minCount, maxCount);
    const statusDistribution = [
      { status: 'completed', weight: 60 },
      { status: 'submitted', weight: 25 },
      { status: 'draft', weight: 10 },
      { status: 'cancelled', weight: 5 },
    ];

    let count = 0;
    const updateInterval = Math.max(1, Math.floor(orderCount / 100)); // Update every 1% or at least every record
    
    for (let i = 1; i <= orderCount; i++) {
      // Update progress periodically
      if (i % updateInterval === 0 || i === orderCount) {
        this.updateProgress({
          currentOperation: `Generating customer order ${i} of ${orderCount}...`,
          recordsGenerated: count,
          totalRecords: orderCount,
          progressPercentage: Math.round((i / orderCount) * 100),
        });
      }
      
      try {
        const orderDate = this.randomDateInPast(); // Uses this.months from constructor
        const deliveryDate = new Date(orderDate);
        deliveryDate.setDate(deliveryDate.getDate() + this.randomInt(7, 30));

        const productCode = this.randomElement(this.productCodes);
        const quantity = this.randomInt(100, 5000);
        const price = productPrices[productCode] || 100;
        const subtotal = price * quantity;
        const tax = subtotal * 0.18; // 18% GST
        const total = subtotal + tax;

        // Select status based on distribution
        const status = this.selectByWeight(statusDistribution);

        const customerOrderId = `CO-${this.tenantId}-${String(i).padStart(5, '0')}`;
        const customerName = this.randomElement(this.customerNames);
        const deliveryLocation = this.randomElement(this.deliveryLocations);
        const paymentTerms = this.randomElement([
          'Net 30',
          'Net 45',
          'Net 60',
          'COD',
          'Advance 50%, Balance on Delivery',
        ]);
        const internalNotes = this.randomBoolean() ? `Order notes for ${customerName}` : null;
        const userEmail = await this.getRandomUserEmail();

        // Check if order exists
        const [existing]: any = await this.executeQuery(
          'SELECT * FROM customer_orders WHERE customer_order_id = ?',
          [customerOrderId]
        );

        if (existing.length === 0) {
          await this.executeQuery(
            `INSERT INTO customer_orders (
              customer_order_id, customer_name, order_date, delivery_date,
              delivery_location, product_code, quantity, price, tax, total,
              payment_terms, internal_notes, status, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              customerOrderId,
              customerName,
              this.formatDateTime(orderDate),
              this.formatDateTime(deliveryDate),
              deliveryLocation,
              productCode,
              quantity,
              price,
              tax,
              total,
              paymentTerms,
              internalNotes,
              status,
              userEmail,
            ]
          );

          // Add delivery location if not exists (MS SQL Server MERGE statement)
          try {
            await this.executeQuery(
              `MERGE delivery_locations AS target
               USING (SELECT ? AS location) AS source
               ON target.location = source.location
               WHEN MATCHED THEN
                 UPDATE SET usage_count = usage_count + 1
               WHEN NOT MATCHED THEN
                 INSERT (location, usage_count) VALUES (?, 1);`,
              [deliveryLocation, deliveryLocation]
            );
          } catch (error) {
            // Ignore duplicate location errors
          }

          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create customer order ${i}:`, error.message);
      }
    }

    return count;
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

