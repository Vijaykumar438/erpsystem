// Base Generator Class
// Provides common utilities for all data generators

import mysql from 'mysql2/promise';

export abstract class BaseGenerator {
  protected connection: mysql.Connection;
  protected tenantId: string;

  constructor(connection: mysql.Connection, tenantId: string) {
    this.connection = connection;
    this.tenantId = tenantId;
  }

  /**
   * Generate a random date within the last N months
   */
  protected randomDateInPast(monthsAgo: number = 6): Date {
    const now = new Date();
    const past = new Date();
    past.setMonth(now.getMonth() - monthsAgo);
    
    const randomTime = past.getTime() + Math.random() * (now.getTime() - past.getTime());
    return new Date(randomTime);
  }

  /**
   * Format date for MySQL DATETIME
   */
  protected formatDateTime(date: Date): string {
    return date.toISOString().slice(0, 19).replace('T', ' ');
  }

  /**
   * Format date for MySQL DATE
   */
  protected formatDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }

  /**
   * Get random element from array
   */
  protected randomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Get random number between min and max (inclusive)
   */
  protected randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Get random decimal between min and max
   */
  protected randomDecimal(min: number, max: number, decimals: number = 2): number {
    const value = Math.random() * (max - min) + min;
    return parseFloat(value.toFixed(decimals));
  }

  /**
   * Get random boolean
   */
  protected randomBoolean(): boolean {
    return Math.random() > 0.5;
  }

  /**
   * Generate ID with prefix and sequential number
   */
  protected generateId(prefix: string, count: number): string {
    return `${prefix}-${String(count).padStart(3, '0')}`;
  }

  /**
   * Get random user email from tenant users
   */
  protected async getRandomUserEmail(): Promise<string> {
    try {
      const [users]: any = await this.connection.execute(
        'SELECT email FROM users WHERE status = "active" ORDER BY RAND() LIMIT 1'
      );
      if (users && users.length > 0) {
        return users[0].email;
      }
    } catch (error) {
      console.warn('Could not fetch random user, using default');
    }
    return 'admin@tenant.com';
  }

  /**
   * Execute query and return result
   */
  protected async execute(query: string, params: any[] = []): Promise<any> {
    const [result]: any = await this.connection.execute(query, params);
    return result;
  }
}

