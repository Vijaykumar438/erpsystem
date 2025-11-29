// Database Helper - Routes queries to correct database
import { sql } from '@vercel/postgres';
import { getTenantDb, queryTenantDb } from './tenant-db';
import { TenantConfig, detectDatabaseType, getDefaultPort } from './db-types';

export type { TenantConfig };

// Get tenant database configuration from SAAS DB
export async function getTenantDbConfig(tenantId: string): Promise<TenantConfig> {
  const result = await sql`
    SELECT db_host, db_name, db_username, db_password, db_port 
    FROM tenants 
    WHERE tenant_id = ${tenantId}
  `;
  
  if (result.rows.length === 0) {
    throw new Error('Tenant not found');
  }

  const tenant = result.rows[0];
  const dbPort = tenant.db_port || getDefaultPort(detectDatabaseType(tenant.db_port));
  return {
    dbHost: tenant.db_host,
    dbName: tenant.db_name,
    dbUsername: tenant.db_username,
    dbPassword: tenant.db_password,
    dbPort,
  };
}

// Execute query on tenant's database
export async function queryTenant(tenantId: string, query: string, params: any[] = []) {
  const config = await getTenantDbConfig(tenantId);
  return await queryTenantDb(config, query, params);
}

