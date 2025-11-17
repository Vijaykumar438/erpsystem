// SAAS-Level Database (Vercel Postgres)
// Stores: Tenants, Super Admin Users, Tenant Configurations

import { sql } from '@vercel/postgres';

export async function initSaasDatabase() {
  try {
    // Create Tenants table
    await sql`
      CREATE TABLE IF NOT EXISTS tenants (
        tenant_id VARCHAR(50) PRIMARY KEY,
        tenant_name VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(150) NOT NULL UNIQUE,
        contact_person VARCHAR(100),
        phone VARCHAR(20),
        db_host VARCHAR(150) NOT NULL,
        db_name VARCHAR(100) NOT NULL,
        db_username VARCHAR(100) NOT NULL,
        db_password VARCHAR(255) NOT NULL,
        db_port INTEGER DEFAULT 3306,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_by VARCHAR(150),
        last_updated TIMESTAMP
      )
    `;

    // Create Users table (only SAAS-level users: super_admin and tenant_admins)
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        user_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) REFERENCES tenants(tenant_id),
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
      )
    `;


    console.log('✅ SAAS database tables initialized');
    return true;
  } catch (error) {
    console.error('Failed to initialize SAAS database:', error);
    return false;
  }
}

// Tenant operations
export const saasDb = {
  // Get all tenants
  getTenants: async () => {
    const result = await sql`SELECT * FROM tenants ORDER BY created_at DESC`;
    return result.rows;
  },

  // Get tenant by ID
  getTenant: async (tenantId: string) => {
    const result = await sql`SELECT * FROM tenants WHERE tenant_id = ${tenantId}`;
    return result.rows[0];
  },

  // Create tenant
  createTenant: async (tenant: any) => {
    const result = await sql`
      INSERT INTO tenants (
        tenant_id, tenant_name, email, contact_person, phone,
        db_host, db_name, db_username, db_password, db_port,
        status, created_by
      ) VALUES (
        ${tenant.tenantId}, ${tenant.tenantName}, ${tenant.email},
        ${tenant.contactPerson}, ${tenant.phone}, ${tenant.dbHost},
        ${tenant.dbName}, ${tenant.dbUsername}, ${tenant.dbPassword},
        ${tenant.dbPort || 3306}, ${tenant.status}, ${tenant.createdBy}
      )
      RETURNING *
    `;
    return result.rows[0];
  },

  // Update tenant
  updateTenant: async (tenantId: string, updates: any) => {
    const result = await sql`
      UPDATE tenants SET
        tenant_name = COALESCE(${updates.tenantName}, tenant_name),
        email = COALESCE(${updates.email}, email),
        contact_person = COALESCE(${updates.contactPerson}, contact_person),
        phone = COALESCE(${updates.phone}, phone),
        db_host = COALESCE(${updates.dbHost}, db_host),
        db_name = COALESCE(${updates.dbName}, db_name),
        db_username = COALESCE(${updates.dbUsername}, db_username),
        db_password = COALESCE(${updates.dbPassword}, db_password),
        db_port = COALESCE(${updates.dbPort}, db_port),
        status = COALESCE(${updates.status}, status),
        last_updated = CURRENT_TIMESTAMP
      WHERE tenant_id = ${tenantId}
      RETURNING *
    `;
    return result.rows[0];
  },

  // Delete tenant
  deleteTenant: async (tenantId: string) => {
    await sql`DELETE FROM tenants WHERE tenant_id = ${tenantId}`;
    return true;
  },

  // User operations
  getUsers: async (tenantId?: string) => {
    if (tenantId) {
      const result = await sql`
        SELECT * FROM users 
        WHERE tenant_id = ${tenantId} OR tenant_id IS NULL
        ORDER BY created_at DESC
      `;
      return result.rows;
    }
    const result = await sql`SELECT * FROM users ORDER BY created_at DESC`;
    return result.rows;
  },

  getUserByEmail: async (email: string) => {
    const result = await sql`SELECT * FROM users WHERE email = ${email}`;
    return result.rows[0];
  },

  createUser: async (user: any) => {
    const result = await sql`
      INSERT INTO users (
        user_id, tenant_id, full_name, email, password, role, status
      ) VALUES (
        ${user.userId}, ${user.tenantId}, ${user.fullName},
        ${user.email}, ${user.password}, ${user.role}, ${user.status}
      )
      RETURNING *
    `;
    return result.rows[0];
  },

  updateUser: async (userId: string, updates: any) => {
    const result = await sql`
      UPDATE users SET
        full_name = COALESCE(${updates.fullName}, full_name),
        role = COALESCE(${updates.role}, role),
        status = COALESCE(${updates.status}, status)
      WHERE user_id = ${userId}
      RETURNING *
    `;
    return result.rows[0];
  },

  deleteUser: async (userId: string) => {
    await sql`DELETE FROM users WHERE user_id = ${userId}`;
    return true;
  },
};

