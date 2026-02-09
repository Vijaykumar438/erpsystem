// SAAS-Level Database (Vercel Postgres)
// Stores: Tenants, Super Admin Users, Tenant Configurations

import { sql } from '@vercel/postgres';

// Lazy auto-migration: ensures mfa_pin columns exist on tenants and users tables.
// Runs once per cold start, cached in-memory to avoid repeated checks.
let _mfaPinMigrationDone = false;

async function ensureMfaPinColumns() {
  if (_mfaPinMigrationDone) return;
  try {
    const tenantCheck = await sql`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'tenants' AND column_name = 'mfa_pin'
    `;
    if (tenantCheck.rows.length === 0) {
      await sql`ALTER TABLE tenants ADD COLUMN mfa_pin VARCHAR(10) NOT NULL DEFAULT '123456'`;
      console.log('✅ Auto-migrated: added mfa_pin to tenants table');
    }

    const userCheck = await sql`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'users' AND column_name = 'mfa_pin'
    `;
    if (userCheck.rows.length === 0) {
      await sql`ALTER TABLE users ADD COLUMN mfa_pin VARCHAR(10)`;
      console.log('✅ Auto-migrated: added mfa_pin to users table');
    }

    _mfaPinMigrationDone = true;
  } catch (error: any) {
    console.error('MFA PIN auto-migration error:', error.message);
    // Don't throw — let the calling function proceed; queries may still work
    // if the column already exists or the error is transient
  }
}

export async function initSaasDatabase() {
  try {
    // Create sequence for tenant IDs
    await sql`CREATE SEQUENCE IF NOT EXISTS tenant_id_seq START 1`;
    
    // Create sequence for user IDs  
    await sql`CREATE SEQUENCE IF NOT EXISTS user_id_seq START 1`;

    // Create Tenants table (using trigger for auto-generated IDs)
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
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        created_by VARCHAR(150),
        last_updated TIMESTAMP
      )
    `;

    // Add logo_url column to existing tenants table if it doesn't exist
    // PostgreSQL doesn't support IF NOT EXISTS for ALTER TABLE, so we check first
    try {
      const columnExists = await sql`
        SELECT column_name 
        FROM information_schema.columns 
        WHERE table_name = 'tenants' 
        AND column_name = 'logo_url'
      `;
      
      if (columnExists.rows.length === 0) {
        await sql`ALTER TABLE tenants ADD COLUMN logo_url VARCHAR(500)`;
        console.log('✅ Added logo_url column to tenants table');
      } else {
        console.log('✅ logo_url column already exists');
      }
    } catch (error: any) {
      console.error('Error adding logo_url column:', error.message);
      // Don't throw - column might already exist or table might not exist yet
    }

    // Add mfa_pin column to existing tenants table if it doesn't exist
    try {
      const mfaPinExists = await sql`
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'tenants'
        AND column_name = 'mfa_pin'
      `;

      if (mfaPinExists.rows.length === 0) {
        await sql`ALTER TABLE tenants ADD COLUMN mfa_pin VARCHAR(10) NOT NULL DEFAULT '123456'`;
        console.log('✅ Added mfa_pin column to tenants table');
      }
    } catch (error: any) {
      console.error('Error adding mfa_pin column to tenants:', error.message);
    }

    // Add mfa_pin column to existing users table if it doesn't exist
    try {
      const userMfaPinExists = await sql`
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'users'
        AND column_name = 'mfa_pin'
      `;

      if (userMfaPinExists.rows.length === 0) {
        await sql`ALTER TABLE users ADD COLUMN mfa_pin VARCHAR(10)`;
        console.log('✅ Added mfa_pin column to users table');
      }
    } catch (error: any) {
      console.error('Error adding mfa_pin column to users:', error.message);
    }

    // Create function to generate tenant ID
    await sql`
      CREATE OR REPLACE FUNCTION generate_tenant_id()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.tenant_id IS NULL OR NEW.tenant_id = '' THEN
          NEW.tenant_id := 'TNT-' || LPAD(nextval('tenant_id_seq')::text, 3, '0');
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;

    // Drop trigger if exists (separate statement)
    await sql`DROP TRIGGER IF EXISTS tenant_id_trigger ON tenants`;
    
    // Create trigger for tenant ID generation
    await sql`
      CREATE TRIGGER tenant_id_trigger
      BEFORE INSERT ON tenants
      FOR EACH ROW
      EXECUTE FUNCTION generate_tenant_id()
    `;

    // Create Users table with CASCADE delete to handle tenant deletion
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
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_login TIMESTAMP
      )
    `;
    
    // If table already exists, alter the foreign key constraint to add CASCADE
    // This handles existing databases that were created before CASCADE was added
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

    // Create function to generate user ID
    await sql`
      CREATE OR REPLACE FUNCTION generate_user_id()
      RETURNS TRIGGER AS $$
      BEGIN
        IF NEW.user_id IS NULL OR NEW.user_id = '' THEN
          NEW.user_id := 'USR-' || LPAD(nextval('user_id_seq')::text, 3, '0');
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `;

    // Drop trigger if exists (separate statement)
    await sql`DROP TRIGGER IF EXISTS user_id_trigger ON users`;
    
    // Create trigger for user ID generation
    await sql`
      CREATE TRIGGER user_id_trigger
      BEFORE INSERT ON users
      FOR EACH ROW
      EXECUTE FUNCTION generate_user_id()
    `;

    console.log('✅ SAAS database tables initialized');
    return true;
  } catch (error: any) {
    console.error('Failed to initialize SAAS database:', error);
    console.error('Error details:', error.message, error.stack);
    throw error; // Re-throw to see actual error
  }
}

// Tenant operations
export const saasDb = {
  // Get all tenants
  getTenants: async () => {
    await ensureMfaPinColumns();
    const result = await sql`SELECT * FROM tenants ORDER BY created_at DESC`;
    return result.rows;
  },

  // Get tenant by ID
  getTenant: async (tenantId: string) => {
    await ensureMfaPinColumns();
    const result = await sql`SELECT * FROM tenants WHERE tenant_id = ${tenantId}`;
    return result.rows[0];
  },

  // Create tenant (ID auto-generated by database trigger)
  createTenant: async (tenant: any) => {
    // Don't include tenant_id - let the trigger generate it automatically
    const result = await sql`
      INSERT INTO tenants (
        tenant_name, email, contact_person, phone, mfa_pin,
        db_host, db_name, db_username, db_password, db_port,
        status, logo_url, created_by
      ) VALUES (
        ${tenant.tenantName}, ${tenant.email},
        ${tenant.contactPerson}, ${tenant.phone}, ${tenant.mfaPin || '123456'}, ${tenant.dbHost},
        ${tenant.dbName}, ${tenant.dbUsername}, ${tenant.dbPassword},
        ${tenant.dbPort || 1433}, ${tenant.status}, ${tenant.logoUrl || null}, ${tenant.createdBy}
      )
      RETURNING *
    `;
    return result.rows[0];
  },

  // Update tenant
  updateTenant: async (tenantId: string, updates: any) => {
    // Get current tenant to preserve values that aren't being updated
    const current = await saasDb.getTenant(tenantId);
    if (!current) {
      throw new Error('Tenant not found');
    }
    
    const result = await sql`
      UPDATE tenants SET
        tenant_name = ${updates.tenantName ?? current.tenant_name},
        email = ${updates.email ?? current.email},
        contact_person = ${updates.contactPerson ?? current.contact_person},
        phone = ${updates.phone ?? current.phone},
        mfa_pin = ${updates.mfaPin ?? current.mfa_pin},
        db_host = ${updates.dbHost ?? current.db_host},
        db_name = ${updates.dbName ?? current.db_name},
        db_username = ${updates.dbUsername ?? current.db_username},
        db_password = ${updates.dbPassword ?? current.db_password},
        db_port = ${updates.dbPort ?? current.db_port},
        status = ${updates.status ?? current.status},
        logo_url = ${updates.logoUrl !== undefined ? updates.logoUrl : current.logo_url},
        last_updated = CURRENT_TIMESTAMP
      WHERE tenant_id = ${tenantId}
      RETURNING *
    `;
    return result.rows[0];
  },

  // Delete tenant (deletes all associated users first to avoid foreign key constraint violation)
  deleteTenant: async (tenantId: string) => {
    // First, delete all users associated with this tenant
    await sql`DELETE FROM users WHERE tenant_id = ${tenantId}`;
    // Then delete the tenant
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

  getUserById: async (userId: string) => {
    const result = await sql`SELECT * FROM users WHERE user_id = ${userId}`;
    return result.rows[0];
  },

  createUser: async (user: any) => {
    // Don't include user_id - let the trigger generate it automatically
    const result = await sql`
      INSERT INTO users (
        tenant_id, full_name, email, password, role, mfa_pin, status
      ) VALUES (
        ${user.tenantId}, ${user.fullName},
        ${user.email}, ${user.password}, ${user.role}, ${user.mfaPin ?? null}, ${user.status}
      )
      RETURNING *
    `;
    return result.rows[0];
  },

  updateUser: async (userId: string, updates: any) => {
    // Use COALESCE to only update fields that are provided
    const result = await sql`
      UPDATE users SET
        full_name = COALESCE(${updates.fullName ?? null}, full_name),
        role = COALESCE(${updates.role ?? null}, role),
        status = COALESCE(${updates.status ?? null}, status),
        password = COALESCE(${updates.password ?? null}, password),
        mfa_pin = COALESCE(${updates.mfaPin ?? null}, mfa_pin)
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

