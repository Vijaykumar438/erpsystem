// Base Generator Class
// Provides common utilities for all data generators

import mysql from 'mysql2/promise';

export type ProgressCallback = (progress: {
  currentOperation?: string;
  recordsGenerated?: number;
  totalRecords?: number;
  progressPercentage?: number;
}) => void;

export abstract class BaseGenerator {
  protected connection: mysql.Connection;
  protected tenantId: string;
  protected months: number; // Data range in months (6, 12, or 18)
  protected progressCallback?: ProgressCallback;

  constructor(connection: mysql.Connection, tenantId: string, months: number = 6, progressCallback?: ProgressCallback) {
    this.connection = connection;
    this.tenantId = tenantId;
    this.months = months;
    this.progressCallback = progressCallback;
  }

  /**
   * Update progress if callback is available
   */
  protected updateProgress(progress: {
    currentOperation?: string;
    recordsGenerated?: number;
    totalRecords?: number;
    progressPercentage?: number;
  }): void {
    if (this.progressCallback) {
      this.progressCallback(progress);
    }
  }

  /**
   * Generate a random date within the last N months
   * Uses the months parameter from constructor by default
   */
  protected randomDateInPast(monthsAgo?: number): Date {
    let monthsToUse = monthsAgo ?? this.months;
    // Ensure monthsToUse is valid (positive number)
    if (!monthsToUse || monthsToUse <= 0 || isNaN(monthsToUse)) {
      console.warn(`Invalid months value: ${monthsToUse}, defaulting to 6`);
      monthsToUse = 6;
    }
    const now = new Date();
    const past = new Date();
    past.setMonth(now.getMonth() - monthsToUse);
    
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
   * Get random user email from SAAS users (tenant-specific)
   * Note: Users are stored in SAAS database, not tenant database
   */
  protected async getRandomUserEmail(): Promise<string> {
    try {
      // Import here to avoid circular dependency
      const { saasDb } = await import('@/lib/db/saas-db');
      const users = await saasDb.getUsers(this.tenantId);
      const activeUsers = users.filter((u: any) => u.status === 'active');
      if (activeUsers.length > 0) {
        const randomUser = activeUsers[Math.floor(Math.random() * activeUsers.length)];
        return randomUser.email;
      }
    } catch (error) {
      console.warn('Could not fetch random user from SAAS database, using default');
    }
    return `admin@tenant${this.tenantId}.com`;
  }

  /**
   * Execute query and return result
   */
  protected async execute(query: string, params: any[] = []): Promise<any> {
    const [result]: any = await this.connection.execute(query, params);
    return result;
  }
}

