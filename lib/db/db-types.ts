// Database Type Detection and Utilities
// Supports SQL Server 2022 only

export type DatabaseType = 'mssql';

export interface TenantConfig {
  dbHost: string;
  dbName: string;
  dbUsername: string;
  dbPassword: string;
  dbPort?: number;
}

/**
 * Detect database type - always returns MS SQL
 */
export function detectDatabaseType(port?: number): DatabaseType {
  return 'mssql';
}

/**
 * Get default port for database type - always returns 1433 for MS SQL
 */
export function getDefaultPort(dbType: DatabaseType): number {
  return 1433;
}

