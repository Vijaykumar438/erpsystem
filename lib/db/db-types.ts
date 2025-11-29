// Database Type Detection and Utilities
// Supports MySQL and SQL Server 2022

export type DatabaseType = 'mysql' | 'mssql';

export interface TenantConfig {
  dbHost: string;
  dbName: string;
  dbUsername: string;
  dbPassword: string;
  dbPort?: number;
}

/**
 * Detect database type based on port number
 * 1433 = SQL Server, 3306 = MySQL (default)
 */
export function detectDatabaseType(port?: number): DatabaseType {
  if (port === 1433) {
    return 'mssql';
  }
  return 'mysql'; // Default to MySQL for backward compatibility
}

/**
 * Get default port for database type
 */
export function getDefaultPort(dbType: DatabaseType): number {
  return dbType === 'mssql' ? 1433 : 3306;
}

