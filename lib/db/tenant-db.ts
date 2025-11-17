// Tenant-Level Database Connector
// Connects to tenant-specific MySQL/PostgreSQL databases

import mysql from 'mysql2/promise';

interface TenantConfig {
  dbHost: string;
  dbName: string;
  dbUsername: string;
  dbPassword: string;
  dbPort?: number;
}

// Connection pool cache
const connectionPools: Record<string, mysql.Pool> = {};

export function getTenantDb(config: TenantConfig) {
  const poolKey = `${config.dbHost}:${config.dbPort || 3306}:${config.dbName}`;

  // Reuse existing pool if available
  if (connectionPools[poolKey]) {
    return connectionPools[poolKey];
  }

  // Create new connection pool
  const pool = mysql.createPool({
    host: config.dbHost,
    port: config.dbPort || 3306,
    user: config.dbUsername,
    password: config.dbPassword,
    database: config.dbName,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    connectTimeout: 20000, // 20 seconds
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  });

  connectionPools[poolKey] = pool;
  return pool;
}

// Initialize tenant database schema
export async function initTenantDatabase(config: TenantConfig) {
  const db = getTenantDb(config);

  try {
    // Create all tenant tables
    await db.execute(`
      CREATE TABLE IF NOT EXISTS customer_orders (
        customer_order_id VARCHAR(50) PRIMARY KEY,
        customer_name VARCHAR(100) NOT NULL,
        order_date DATETIME NOT NULL,
        delivery_date DATETIME NOT NULL,
        delivery_location VARCHAR(150) NOT NULL,
        product_code VARCHAR(50) NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        payment_terms VARCHAR(255) NOT NULL,
        internal_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS sales_orders (
        sales_order_id VARCHAR(50) PRIMARY KEY,
        customer_order_id VARCHAR(50),
        product_code VARCHAR(50) NOT NULL,
        product_description VARCHAR(255),
        quantity INT NOT NULL,
        manufacturing_plant VARCHAR(150) NOT NULL,
        due_date DATETIME NOT NULL,
        transport_mode VARCHAR(50) NOT NULL,
        priority VARCHAR(20) DEFAULT 'normal',
        production_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        approved_by VARCHAR(100),
        approval_date DATETIME,
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS production_orders (
        production_order_id VARCHAR(50) PRIMARY KEY,
        sales_order_id VARCHAR(50),
        product_code VARCHAR(50) NOT NULL,
        planned_qty INT NOT NULL,
        produced_qty INT DEFAULT 0,
        good_count INT DEFAULT 0,
        reject_count INT DEFAULT 0,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        tact_time DECIMAL(6,2) NOT NULL,
        actual_cycle_time DECIMAL(6,2),
        production_line VARCHAR(50),
        priority VARCHAR(20) DEFAULT 'normal',
        notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        shift_id VARCHAR(50),
        operator_name VARCHAR(100),
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS inventory (
        material_code VARCHAR(50) PRIMARY KEY,
        material_description VARCHAR(255) NOT NULL,
        category VARCHAR(50) NOT NULL,
        available_qty INT NOT NULL DEFAULT 0,
        reorder_level INT NOT NULL,
        max_stock_level INT,
        unit_of_measure VARCHAR(20) NOT NULL,
        consumption_rate DECIMAL(10,2),
        low_stock_flag BOOLEAN DEFAULT FALSE,
        shortage_qty INT DEFAULT 0,
        suggested_order_qty INT,
        supplier_name VARCHAR(100),
        lead_time_days INT,
        cost_per_unit DECIMAL(10,2),
        last_updated TIMESTAMP NULL,
        updated_by VARCHAR(150)
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS products (
        product_code VARCHAR(50) PRIMARY KEY,
        product_name VARCHAR(100) NOT NULL,
        description VARCHAR(500),
        standard_price DECIMAL(10,2),
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS bom (
        bom_id INT AUTO_INCREMENT PRIMARY KEY,
        recipe_id VARCHAR(50) UNIQUE,
        product_code VARCHAR(50) NOT NULL,
        product_description VARCHAR(255),
        material_code VARCHAR(50) NOT NULL,
        component_description VARCHAR(255),
        quantity_per_unit INT NOT NULL,
        effective_date DATE,
        expiry_date DATE NULL,
        is_active BOOLEAN DEFAULT TRUE,
        created_by VARCHAR(100),
        total_components INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS material_orders (
        material_order_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        material_code VARCHAR(50) NOT NULL,
        material_name VARCHAR(255),
        material_description VARCHAR(255),
        unit_of_measure VARCHAR(20),
        quantity_required INT NOT NULL,
        quantity_issued INT DEFAULT 0,
        shortage_flag BOOLEAN DEFAULT FALSE,
        issue_date DATETIME,
        issued_by VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS quality_inspections (
        quality_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        bottle_id VARCHAR(50),
        inspection_date DATETIME NOT NULL,
        inspector VARCHAR(100) NOT NULL,
        inspected_qty INT NOT NULL,
        passed INT NOT NULL,
        failed INT NOT NULL,
        pass_rate DECIMAL(5,2) NOT NULL,
        cap_tightness VARCHAR(50),
        ball_count INT,
        ball_color_match BOOLEAN,
        leak_test VARCHAR(50),
        visual_defects INT DEFAULT 0,
        visual_defects_text VARCHAR(255),
        dimension_issues INT DEFAULT 0,
        weight_deviation INT DEFAULT 0,
        cap_defects INT DEFAULT 0,
        label_issues INT DEFAULT 0,
        other_defects INT DEFAULT 0,
        other_description TEXT,
        inspection_result VARCHAR(50),
        rejection_reason VARCHAR(255),
        approved_for_shipping BOOLEAN DEFAULT FALSE,
        remarks TEXT,
        disposition VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'completed',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS shipping_schedules (
        shipping_id VARCHAR(50) PRIMARY KEY,
        sales_order_id VARCHAR(50),
        customer_order_id INT,
        product_code VARCHAR(50),
        dispatch_date DATETIME NOT NULL,
        expected_delivery_date DATETIME,
        vehicle_number VARCHAR(50) NOT NULL,
        driver_name VARCHAR(100),
        driver_contact VARCHAR(20),
        quantity INT NOT NULL,
        destination VARCHAR(200) NOT NULL,
        bottle_ids_shipped TEXT,
        shipping_notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'planned',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        dispatched_at DATETIME,
        delivered_at DATETIME
      )
    `);

    // OEE (Overall Equipment Effectiveness)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS oee (
        oee_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        shift_id VARCHAR(50),
        calculation_date DATETIME NOT NULL,
        planned_production_time INT NOT NULL,
        downtime INT NOT NULL,
        operating_time INT NOT NULL,
        availability DECIMAL(6,2) NOT NULL,
        ideal_cycle_time DECIMAL(6,2) NOT NULL,
        actual_cycle_time DECIMAL(6,2) NOT NULL,
        performance DECIMAL(6,2) NOT NULL,
        good_units INT NOT NULL,
        total_units INT NOT NULL,
        quality DECIMAL(6,2) NOT NULL,
        oee_value DECIMAL(10,2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // SPC (Statistical Process Control)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS spc (
        spc_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        parameter_id VARCHAR(50) NOT NULL,
        parameter_name VARCHAR(100) NOT NULL,
        target_value DECIMAL(10,2) NOT NULL,
        ucl DECIMAL(10,2) NOT NULL,
        lcl DECIMAL(10,2) NOT NULL,
        recorded_value DECIMAL(10,2) NOT NULL,
        out_of_control BOOLEAN DEFAULT FALSE,
        control_chart_type VARCHAR(50),
        status VARCHAR(50) NOT NULL,
        measured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        measured_by VARCHAR(150)
      )
    `);

    // Bottle Traceability
    await db.execute(`
      CREATE TABLE IF NOT EXISTS bottle_traceability (
        bottle_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        product_code VARCHAR(50) NOT NULL,
        materials_used TEXT,
        production_date DATE,
        shift_id VARCHAR(50),
        operator_name VARCHAR(100),
        production_station VARCHAR(50),
        quality_status VARCHAR(50) DEFAULT 'pending',
        quality_inspection_id VARCHAR(50),
        shipping_status VARCHAR(50) DEFAULT 'pending',
        shipping_schedule_id VARCHAR(50),
        shipment_date DATE,
        traceability_status VARCHAR(50),
        current_location VARCHAR(200),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    // Maintenance
    await db.execute(`
      CREATE TABLE IF NOT EXISTS maintenance (
        maintenance_id VARCHAR(50) PRIMARY KEY,
        equipment_id VARCHAR(50),
        equipment_name VARCHAR(100) NOT NULL,
        maintenance_type VARCHAR(50) NOT NULL,
        planned_start_date DATETIME,
        planned_end_date DATETIME,
        actual_start_date DATETIME,
        actual_end_date DATETIME,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        estimated_duration INT,
        description TEXT,
        assigned_technician VARCHAR(100),
        status VARCHAR(50) NOT NULL DEFAULT 'scheduled',
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at DATETIME
      )
    `);

    // SOP Library
    await db.execute(`
      CREATE TABLE IF NOT EXISTS sop_library (
        sop_id VARCHAR(50) PRIMARY KEY,
        sop_code VARCHAR(50) NOT NULL UNIQUE,
        title VARCHAR(200) NOT NULL,
        category VARCHAR(50) NOT NULL,
        linked_entity VARCHAR(100),
        version VARCHAR(20) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        file_path VARCHAR(500) NOT NULL,
        file_size INT,
        description TEXT,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        uploaded_by VARCHAR(150) NOT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `);

    // Tenant-level Users (operators, viewers)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        user_id VARCHAR(50) PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_login DATETIME
      )
    `);

    // Audit Log (tenant-specific)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS audit_log (
        audit_id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_email VARCHAR(150) NOT NULL,
        action VARCHAR(100) NOT NULL,
        entity_type VARCHAR(50) NOT NULL,
        entity_id VARCHAR(50),
        old_value TEXT,
        new_value TEXT,
        ip_address VARCHAR(50),
        user_agent VARCHAR(500),
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Delivery Locations (tenant-specific)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS delivery_locations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        location VARCHAR(200) NOT NULL UNIQUE,
        usage_count INT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Operations (Production Operations Tracking)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS operations (
        operation_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        station_id VARCHAR(50),
        operator_name VARCHAR(100),
        start_time DATETIME,
        end_time DATETIME,
        planned_cycle_time DECIMAL(6,2),
        actual_cycle_time DECIMAL(6,2),
        status VARCHAR(50),
        downtime_minutes INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // SCADA Data (Real-time production data from SCADA system)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS scada_data (
        tag_name VARCHAR(100) PRIMARY KEY,
        production_order_id VARCHAR(50),
        station_id VARCHAR(50),
        tag_value DECIMAL(10,3),
        timestamp DATETIME,
        data_type VARCHAR(50)
      )
    `);

    // Dashboard (KPI and dashboard configuration storage)
    await db.execute(`
      CREATE TABLE IF NOT EXISTS dashboard (
        dashboard_id VARCHAR(50) PRIMARY KEY,
        user_id VARCHAR(50),
        total_orders INT,
        orders_in_progress INT,
        orders_completed INT,
        production_target INT,
        production_actual INT,
        rejection_rate DECIMAL(5,2),
        inventory_alerts INT,
        oee_live DECIMAL(5,2),
        shift_status VARCHAR(50),
        last_refresh DATETIME
      )
    `);

    console.log('✅ Tenant database schema initialized - ALL 20 tables created');
    return true;
  } catch (error) {
    console.error('Failed to initialize tenant database:', error);
    throw error;
  }
}

// Helper to execute queries on tenant DB
export async function queryTenantDb(config: TenantConfig, query: string, params: any[] = []) {
  const db = getTenantDb(config);
  try {
    const [rows] = await db.execute(query, params);
    return rows;
  } catch (error) {
    console.error('Query tenant DB error:', error);
    throw error;
  }
}

