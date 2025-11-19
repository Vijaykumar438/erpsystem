// Product Generator
// Generates products for the tenant

import mysql from 'mysql2/promise';
import { BaseGenerator } from './base-generator';

export class ProductGenerator extends BaseGenerator {
  async generate(): Promise<number> {
    // Generate 8-12 products per tenant
    const productCount = this.randomInt(8, 12);
    const products: Array<{
      productCode: string;
      productName: string;
      description: string;
      standardPrice: number;
      status: string;
    }> = [];

    const colors = ['Orange', 'Blue', 'Green', 'Red', 'Yellow', 'Purple', 'Pink', 'Clear'];
    const sizes = ['250ML', '500ML', '750ML', '1000ML', '1500ML', '2000ML'];
    const types = ['Bottle', 'Container', 'Jar', 'Can'];

    for (let i = 1; i <= productCount; i++) {
      const color = this.randomElement(colors);
      const size = this.randomElement(sizes);
      const type = this.randomElement(types);
      const productCode = `PROD-${this.tenantId}-${String(i).padStart(3, '0')}`;
      const productName = `${color} ${type} ${size}`;
      const description = `Premium ${color.toLowerCase()} colored ${type.toLowerCase()}, ${size} capacity`;
      const standardPrice = this.randomDecimal(100, 350, 2);

      products.push({
        productCode,
        productName,
        description,
        standardPrice,
        status: 'active',
      });
    }

    let count = 0;
    for (const product of products) {
      try {
        // Check if product exists
        const [existing]: any = await this.connection.execute(
          'SELECT * FROM products WHERE product_code = ?',
          [product.productCode]
        );

        if (existing.length === 0) {
          await this.connection.execute(
            `INSERT INTO products (product_code, product_name, description, standard_price, status)
             VALUES (?, ?, ?, ?, ?)`,
            [
              product.productCode,
              product.productName,
              product.description,
              product.standardPrice,
              product.status,
            ]
          );
          count++;
        }
      } catch (error: any) {
        console.warn(`Could not create product ${product.productCode}:`, error.message);
      }
    }

    return count;
  }
}

