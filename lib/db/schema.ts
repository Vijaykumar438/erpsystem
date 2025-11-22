// Complete Database Schema - All tables in Neon Postgres
import { sql } from '@vercel/postgres';

export async function initializeAllTables() {
  try {
    // SAAS Tables
    await sql`
      CREATE TABLE IF NOT EXISTS tenants (
        tenant_id VARCHAR(50) PRIMARY KEY,
        tenant_name VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(150) NOT NULL UNIQUE,
        contact_person VARCHAR(100),
        phone VARCHAR(20),
        db_host VARCHAR(150),
        db_name VARCHAR(100),
        db_username VARCHAR(100),
        db_password VARCHAR(255),
        db_port INTEGER DEFAULT 3306,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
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

    // Tenant Data Tables (with tenant_id for isolation)
    // Products table removed - products are managed through BOM table

    await sql`
      CREATE TABLE IF NOT EXISTS inventory (
        id SERIAL PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        material_code VARCHAR(50) NOT NULL,
        material_description VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        available_qty INTEGER NOT NULL DEFAULT 0,
        reorder_level INTEGER NOT NULL,
        unit_of_measure VARCHAR(20) NOT NULL,
        supplier_name VARCHAR(100),
        lead_time_days INTEGER,
        cost_per_unit DECIMAL(10,2),
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_by VARCHAR(150),
        UNIQUE(tenant_id, material_code)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS bom (
        bom_id SERIAL PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        product_code VARCHAR(50) NOT NULL,
        material_code VARCHAR(50) NOT NULL,
        quantity_per_unit INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS customer_orders (
        customer_order_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        customer_name VARCHAR(100) NOT NULL,
        order_date TIMESTAMP NOT NULL,
        delivery_date TIMESTAMP NOT NULL,
        delivery_location VARCHAR(150) NOT NULL,
        product_code VARCHAR(50) NOT NULL,
        quantity INTEGER NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        payment_terms VARCHAR(255) NOT NULL,
        internal_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS sales_orders (
        sales_order_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        customer_order_id VARCHAR(50),
        product_code VARCHAR(50) NOT NULL,
        product_description VARCHAR(255),
        quantity INTEGER NOT NULL,
        manufacturing_plant VARCHAR(150) NOT NULL,
        due_date TIMESTAMP NOT NULL,
        transport_mode VARCHAR(50) NOT NULL,
        priority VARCHAR(20) DEFAULT 'normal',
        production_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        approved_by VARCHAR(100),
        approval_date TIMESTAMP,
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS production_orders (
        production_order_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        sales_order_id VARCHAR(50),
        product_code VARCHAR(50) NOT NULL,
        planned_qty INTEGER NOT NULL,
        produced_qty INTEGER DEFAULT 0,
        good_count INTEGER DEFAULT 0,
        reject_count INTEGER DEFAULT 0,
        start_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP NOT NULL,
        tact_time DECIMAL(6,2) NOT NULL,
        actual_cycle_time DECIMAL(6,2),
        -- production_line VARCHAR(50), -- REMOVED: Production lines are managed centrally from Station Mapping module
        priority VARCHAR(20) DEFAULT 'normal',
        notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS material_orders (
        material_order_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        production_order_id VARCHAR(50),
        material_code VARCHAR(50) NOT NULL,
        material_description VARCHAR(255),
        quantity_required INTEGER NOT NULL,
        quantity_issued INTEGER DEFAULT 0,
        issue_date TIMESTAMP,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS quality_inspections (
        quality_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        production_order_id VARCHAR(50),
        inspection_date TIMESTAMP NOT NULL,
        inspector VARCHAR(100) NOT NULL,
        inspected_qty INTEGER NOT NULL,
        passed INTEGER NOT NULL,
        failed INTEGER NOT NULL,
        pass_rate DECIMAL(5,2) NOT NULL,
        visual_defects INTEGER DEFAULT 0,
        dimension_issues INTEGER DEFAULT 0,
        weight_deviation INTEGER DEFAULT 0,
        cap_defects INTEGER DEFAULT 0,
        label_issues INTEGER DEFAULT 0,
        other_defects INTEGER DEFAULT 0,
        other_description TEXT,
        remarks TEXT,
        disposition VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'completed',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS oee (
        oee_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        production_order_id VARCHAR(50),
        calculation_date TIMESTAMP NOT NULL,
        planned_production_time INTEGER NOT NULL,
        downtime INTEGER NOT NULL,
        operating_time INTEGER NOT NULL,
        availability DECIMAL(6,2) NOT NULL,
        ideal_cycle_time DECIMAL(6,2) NOT NULL,
        actual_cycle_time DECIMAL(6,2) NOT NULL,
        performance DECIMAL(6,2) NOT NULL,
        good_units INTEGER NOT NULL,
        total_units INTEGER NOT NULL,
        quality DECIMAL(6,2) NOT NULL,
        oee_value DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS spc (
        spc_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        production_order_id VARCHAR(50),
        parameter_id VARCHAR(50) NOT NULL,
        parameter_name VARCHAR(100) NOT NULL,
        target_value DECIMAL(10,2) NOT NULL,
        ucl DECIMAL(10,2) NOT NULL,
        lcl DECIMAL(10,2) NOT NULL,
        recorded_value DECIMAL(10,2) NOT NULL,
        status VARCHAR(50) NOT NULL,
        measured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        measured_by VARCHAR(150)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS shipping_schedules (
        shipping_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        sales_order_id VARCHAR(50),
        dispatch_date TIMESTAMP NOT NULL,
        vehicle_number VARCHAR(50) NOT NULL,
        driver_name VARCHAR(100),
        driver_contact VARCHAR(20),
        quantity INTEGER NOT NULL,
        destination VARCHAR(200) NOT NULL,
        shipping_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'planned',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        dispatched_at TIMESTAMP,
        delivered_at TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS bottle_traceability (
        bottle_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        production_order_id VARCHAR(50),
        product_code VARCHAR(50) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        production_station VARCHAR(50),
        quality_status VARCHAR(50) DEFAULT 'pending',
        quality_inspection_id VARCHAR(50),
        shipping_status VARCHAR(50) DEFAULT 'pending',
        shipping_schedule_id VARCHAR(50),
        current_location VARCHAR(200),
        last_updated TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS maintenance (
        maintenance_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        equipment_name VARCHAR(100) NOT NULL,
        maintenance_type VARCHAR(50) NOT NULL,
        start_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP NOT NULL,
        estimated_duration INTEGER,
        description TEXT,
        assigned_technician VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'scheduled',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS sop_library (
        sop_id VARCHAR(50) PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        sop_code VARCHAR(50) NOT NULL,
        title VARCHAR(200) NOT NULL,
        category VARCHAR(50) NOT NULL,
        linked_entity VARCHAR(100),
        version VARCHAR(20) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        file_size INTEGER,
        description TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        uploaded_by VARCHAR(150) NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP,
        UNIQUE(tenant_id, sop_code)
      )
    `;

    await sql`
      CREATE TABLE IF NOT EXISTS delivery_locations (
        id SERIAL PRIMARY KEY,
        tenant_id VARCHAR(50) NOT NULL REFERENCES tenants(tenant_id),
        location TEXT NOT NULL,
        usage_count INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(tenant_id, location)
      )
    `;

    console.log('✅ All database tables initialized (SAAS + Tenant data)');
    return true;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

