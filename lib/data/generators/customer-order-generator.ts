// Customer Order Generator
// Generates customer orders over specified months (6, 12, or 18)

import { BaseGenerator } from './base-generator';
import {
  SAMPLE_CUSTOMERS,
  getSampleProductProfile,
  roundCurrency,
} from './sample-data-catalog';
import { COLUMN_TYPE_MAPPINGS, REQUIRED_TABLES_SCHEMA } from '@/lib/utils/required-schema';

export class CustomerOrderGenerator extends BaseGenerator {
  private productCodes: string[] = [];

  async generate(): Promise<number> {
    await this.ensureCustomerOrdersSchema();

    // Get products and BOM-derived prices from BOM and inventory
    const [bomItems]: any = await this.executeQuery(
      `SELECT b.product_code, MAX(b.product_description) AS product_description,
              SUM(COALESCE(b.quantity_per_unit, 0) * COALESCE(i.cost_per_unit, 0)) AS standard_price
       FROM bom b
       LEFT JOIN inventory i ON i.material_code = b.material_code
       WHERE b.is_active = 1
       AND (b.effective_date IS NULL OR b.effective_date <= CAST(GETDATE() AS DATE))
       AND (b.expiry_date IS NULL OR b.expiry_date >= CAST(GETDATE() AS DATE))
       GROUP BY b.product_code`
    );
    this.productCodes = bomItems.map((b: any) => b.product_code);
    const productPrices: Record<string, number> = {};
    bomItems.forEach((b: any) => {
      const productProfile = getSampleProductProfile(b.product_code);
      const derivedPrice = Number(b.standard_price || 0);
      productPrices[b.product_code] = roundCurrency(derivedPrice > 0 ? derivedPrice : productProfile.fallbackUnitPrice);
    });

    if (this.productCodes.length === 0) {
      return 0;
    }

    const baseMin = 24;
    const baseMax = 48;
    const multiplier = this.months / 6;
    const minCount = Math.max(1, Math.floor(baseMin * multiplier));
    const maxCount = Math.max(minCount, Math.floor(baseMax * multiplier));
    const orderCount = this.randomInt(minCount, maxCount);
    const statusDistribution = [
      { status: 'completed', weight: 30 },
      { status: 'in_production', weight: 25 },
      { status: 'approved', weight: 20 },
      { status: 'submitted', weight: 15 },
      { status: 'draft', weight: 7 },
      { status: 'cancelled', weight: 3 },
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

        const customerProfile = SAMPLE_CUSTOMERS[(i - 1) % SAMPLE_CUSTOMERS.length];
        const preferredProducts = customerProfile.preferredProducts.filter((productCode) => this.productCodes.includes(productCode));
        const selectableProducts = preferredProducts.length > 0 ? preferredProducts : this.productCodes;
        const productCode = selectableProducts[(i - 1) % selectableProducts.length];
        const productProfile = getSampleProductProfile(productCode);
        const quantityOptions = productProfile.orderQuantities;
        const quantity = quantityOptions[(i - 1) % quantityOptions.length];
        const price = productPrices[productCode] || 100;
        const total = roundCurrency(price * quantity);

        // Select status based on distribution
        const status = this.selectByWeight(statusDistribution);

        const customerOrderId = `CO-${this.tenantId}-${String(i).padStart(5, '0')}`;
        const customerName = customerProfile.name;
        const deliveryLocation = customerProfile.deliveryLocations[(i - 1) % customerProfile.deliveryLocations.length];
        const paymentTerms = customerProfile.paymentTerms;
        const internalNotes = status === 'draft'
          ? `Awaiting commercial confirmation for ${productCode}`
          : `Sample demand plan for ${productCode}`;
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
              0,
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

  private async ensureCustomerOrdersSchema(): Promise<void> {
    const tableName = 'customer_orders';
    const expectedColumns = REQUIRED_TABLES_SCHEMA[tableName] || [];
    const typeMap = COLUMN_TYPE_MAPPINGS[tableName] || {};

    let columnRows: any[];
    if (this.connection.dbType === 'mssql') {
      columnRows = await this.connection.query(
        `SELECT COLUMN_NAME
         FROM INFORMATION_SCHEMA.COLUMNS
         WHERE TABLE_NAME = ?`,
        [tableName]
      );
    } else {
      columnRows = await this.connection.query(
        `SELECT COLUMN_NAME
         FROM information_schema.COLUMNS
         WHERE TABLE_NAME = ?`,
        [tableName]
      );
    }

    const existingColumns = new Set(
      (columnRows || []).map((row: any) => String(row.COLUMN_NAME || row.column_name).toLowerCase())
    );

    const quote = this.connection.dbType === 'mssql'
      ? (name: string) => `[${name}]`
      : (name: string) => `"${name}"`;

    for (const columnName of expectedColumns) {
      if (existingColumns.has(columnName.toLowerCase())) {
        continue;
      }

      let columnType = typeMap[columnName] || 'VARCHAR(255)';
      if (this.connection.dbType === 'mssql') {
        if (columnType === 'BOOLEAN') columnType = 'BIT';
        if (columnType === 'TIMESTAMP') columnType = 'DATETIME2';
        if (columnType === 'TEXT') columnType = 'NVARCHAR(MAX)';
      }

      const defaultClause = columnName === 'created_at'
        ? (this.connection.dbType === 'mssql' ? ' DEFAULT GETDATE()' : ' DEFAULT CURRENT_TIMESTAMP')
        : '';

      await this.connection.query(
        `ALTER TABLE ${quote(tableName)} ADD ${quote(columnName)} ${columnType} NULL${defaultClause}`
      );
    }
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

