// SAAS Database Schema - Neon PostgreSQL
// Only contains: tenants and users tables
// All tenant operational data is stored in separate MS SQL Server 2022 databases per tenant
import { sql } from '@vercel/postgres';

/**
 * Initialize SAAS database tables (Neon PostgreSQL)
 * Only creates: tenants and users tables
 * 
 * NOTE: Tenant operational data tables (inventory, bom, customer_orders, etc.)
 * are NOT stored in the SAAS database. They are stored in each tenant's
 * separate MS SQL Server 2022 database. See lib/db/tenant-db.ts and
 * lib/db/schema-generator.ts for tenant database schema initialization.
 */
export async function initializeAllTables() {
  try {
    // SAAS Tables Only - Neon PostgreSQL
    // These tables store tenant configurations and user accounts
    await sql`
      CREATE TABLE IF NOT EXISTS tenants (
        tenant_id VARCHAR(50) PRIMARY KEY,
        tenant_name VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(150) NOT NULL UNIQUE,
        contact_person VARCHAR(100),
        phone VARCHAR(20),
        mfa_pin VARCHAR(10) NOT NULL DEFAULT '123456',
        db_host VARCHAR(150),
        db_name VARCHAR(100),
        db_username VARCHAR(100),
        db_password VARCHAR(255),
        db_port INTEGER DEFAULT 1433,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        logo_url VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_by VARCHAR(150),
        last_updated TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS users (
        user_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) REFERENCES tenants(tenant_id) ON DELETE CASCADE ON UPDATE CASCADE,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        mfa_pin VARCHAR(10),
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
      )
    `;
    
    // If table already exists, alter the foreign key constraint to add CASCADE
    try {
      await sql`
        ALTER TABLE users 
        DROP CONSTRAINT IF EXISTS users_tenant_id_fkey
      `;
      await sql`
        ALTER TABLE users 
        ADD CONSTRAINT users_tenant_id_fkey 
        FOREIGN KEY (tenant_id) 
        REFERENCES tenants(tenant_id) 
        ON DELETE CASCADE 
        ON UPDATE CASCADE
      `;
    } catch (error: any) {
      // Constraint might not exist or might already have CASCADE - ignore error
      console.log('Note: Could not alter foreign key constraint (may already be correct):', error.message);
    }

    console.log('✅ SAAS database tables initialized (tenants and users only)');
    return true;
  } catch (error) {
    console.error('Failed to initialize SAAS database:', error);
    throw error;
  }
}
