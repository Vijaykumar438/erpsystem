// Database Helper - Routes queries to correct database
import { sql } from '@vercel/postgres';
import { getTenantDb, queryTenantDb } from './tenant-db';

// Get tenant database configuration from SAAS DB
export async function getTenantDbConfig(tenantId: string) {
  const result = await sql`
    SELECT db_host, db_name, db_username, db_password, db_port 
    FROM tenants 
    WHERE tenant_id = ${tenantId}
  `;
  
  if (result.rows.length === 0) {
    throw new Error('Tenant not found');
  }

  const tenant = result.rows[0];
  return {
    dbHost: tenant.db_host,
    dbName: tenant.db_name,
    dbUsername: tenant.db_username,
    dbPassword: tenant.db_password,
    dbPort: tenant.db_port || 3306,
  };
}

// Execute query on tenant's database
export async function queryTenant(tenantId: string, query: string, params: any[] = []) {
  const config = await getTenantDbConfig(tenantId);
  return await queryTenantDb(config, query, params);
}

