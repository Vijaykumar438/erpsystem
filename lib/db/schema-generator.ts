// Schema Generator for MySQL and SQL Server
// Generates CREATE TABLE statements for both database types

import { DatabaseType } from './db-types';

/**
 * Generate CREATE TABLE statement for customer_orders
 */
export function generateCustomerOrdersSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[customer_orders]') AND type in (N'U'))
      BEGIN
      CREATE TABLE customer_orders (
        customer_order_id NVARCHAR(50) PRIMARY KEY,
        customer_name NVARCHAR(100) NOT NULL,
        order_date DATETIME2 NOT NULL,
        delivery_date DATETIME2 NOT NULL,
        delivery_location NVARCHAR(150) NOT NULL,
        product_code NVARCHAR(50) NOT NULL,
        quantity INT NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        tax DECIMAL(10,2) NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        payment_terms NVARCHAR(255) NOT NULL,
        internal_notes NVARCHAR(MAX),
        status NVARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        last_updated DATETIME2 NULL
      )
      END
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for sales_orders
 */
export function generateSalesOrdersSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[sales_orders]') AND type in (N'U'))
      BEGIN
      CREATE TABLE sales_orders (
        sales_order_id NVARCHAR(50) PRIMARY KEY,
        customer_order_id NVARCHAR(50),
        product_code NVARCHAR(50) NOT NULL,
        product_description NVARCHAR(255),
        quantity INT NOT NULL,
        manufacturing_plant NVARCHAR(150) NOT NULL,
        due_date DATETIME2 NOT NULL,
        transport_mode NVARCHAR(50) NOT NULL,
        priority NVARCHAR(20) DEFAULT 'normal',
        production_notes NVARCHAR(MAX),
        status NVARCHAR(50) NOT NULL DEFAULT 'pending',
        approved_by NVARCHAR(100),
        approval_date DATETIME2,
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        last_updated DATETIME2 NULL
      )
      END
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for production_orders
 */
export function generateProductionOrdersSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[production_orders]') AND type in (N'U'))
      BEGIN
      CREATE TABLE production_orders (
        production_order_id NVARCHAR(50) PRIMARY KEY,
        sales_order_id NVARCHAR(50),
        product_code NVARCHAR(50) NOT NULL,
        planned_qty INT NOT NULL,
        produced_qty INT DEFAULT 0,
        good_count INT DEFAULT 0,
        reject_count INT DEFAULT 0,
        start_date DATETIME2 NOT NULL,
        end_date DATETIME2 NOT NULL,
        tact_time DECIMAL(6,2) NOT NULL,
        actual_cycle_time DECIMAL(6,2),
        priority NVARCHAR(20) DEFAULT 'normal',
        notes NVARCHAR(MAX),
        status NVARCHAR(50) NOT NULL DEFAULT 'draft',
        shift_id NVARCHAR(50),
        operator_name NVARCHAR(100),
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        last_updated DATETIME2 NULL
      )
      END
    `;
  } else {
    return `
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
        priority VARCHAR(20) DEFAULT 'normal',
        notes TEXT,
        status VARCHAR(50) NOT NULL DEFAULT 'draft',
        shift_id VARCHAR(50),
        operator_name VARCHAR(100),
        created_by VARCHAR(150) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_updated TIMESTAMP NULL
      )
    `;
  }
}

/**
 * Generate CREATE TABLE statement for inventory
 */
export function generateInventorySchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[inventory]') AND type in (N'U'))
      BEGIN
      CREATE TABLE inventory (
        material_code NVARCHAR(50) PRIMARY KEY,
        material_description NVARCHAR(255) NOT NULL,
        category NVARCHAR(50) NOT NULL,
        available_qty INT NOT NULL DEFAULT 0,
        reorder_level INT NOT NULL,
        max_stock_level INT,
        unit_of_measure NVARCHAR(20) NOT NULL,
        consumption_rate DECIMAL(10,2),
        low_stock_flag BIT DEFAULT 0,
        shortage_qty INT DEFAULT 0,
        suggested_order_qty INT,
        supplier_name NVARCHAR(100),
        lead_time_days INT,
        cost_per_unit DECIMAL(10,2),
        last_updated DATETIME2 NULL,
        updated_by NVARCHAR(150)
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for bom
 */
export function generateBomSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[bom]') AND type in (N'U'))
      BEGIN
      CREATE TABLE bom (
        bom_id INT IDENTITY(1,1) PRIMARY KEY,
        recipe_id NVARCHAR(50),
        product_code NVARCHAR(50) NOT NULL,
        product_description NVARCHAR(255),
        material_code NVARCHAR(50) NOT NULL,
        component_description NVARCHAR(255),
        quantity_per_unit INT NOT NULL,
        effective_date DATE,
        expiry_date DATE NULL,
        is_active BIT DEFAULT 1,
        created_by NVARCHAR(100),
        total_components INT,
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `;
  } else {
    return `
      CREATE TABLE IF NOT EXISTS bom (
        bom_id INT AUTO_INCREMENT PRIMARY KEY,
        recipe_id VARCHAR(50),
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for material_orders
 */
export function generateMaterialOrdersSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[material_orders]') AND type in (N'U'))
      BEGIN
      CREATE TABLE material_orders (
        material_order_id NVARCHAR(50) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        material_code NVARCHAR(50) NOT NULL,
        material_name NVARCHAR(255),
        material_description NVARCHAR(255),
        unit_of_measure NVARCHAR(20),
        quantity_required INT NOT NULL,
        quantity_issued INT DEFAULT 0,
        shortage_flag BIT DEFAULT 0,
        issue_date DATETIME2,
        issued_by NVARCHAR(100),
        status NVARCHAR(50) NOT NULL DEFAULT 'draft',
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        last_updated DATETIME2 NULL
      )
      END
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for quality_inspections
 */
export function generateQualityInspectionsSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[quality_inspections]') AND type in (N'U'))
      BEGIN
      CREATE TABLE quality_inspections (
        quality_id NVARCHAR(50) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        bottle_id NVARCHAR(50),
        inspection_date DATETIME2 NOT NULL,
        inspector NVARCHAR(100) NOT NULL,
        inspected_qty INT NOT NULL,
        passed INT NOT NULL,
        failed INT NOT NULL,
        pass_rate DECIMAL(5,2) NOT NULL,
        cap_tightness NVARCHAR(50),
        ball_count INT,
        ball_color_match BIT,
        leak_test NVARCHAR(50),
        visual_defects INT DEFAULT 0,
        visual_defects_text NVARCHAR(255),
        dimension_issues INT DEFAULT 0,
        weight_deviation INT DEFAULT 0,
        cap_defects INT DEFAULT 0,
        label_issues INT DEFAULT 0,
        other_defects INT DEFAULT 0,
        other_description NVARCHAR(MAX),
        inspection_result NVARCHAR(50),
        rejection_reason NVARCHAR(255),
        approved_for_shipping BIT DEFAULT 0,
        remarks NVARCHAR(MAX),
        disposition NVARCHAR(50) NOT NULL,
        status NVARCHAR(50) NOT NULL DEFAULT 'completed',
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for shipping_schedules
 */
export function generateShippingSchedulesSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[shipping_schedules]') AND type in (N'U'))
      BEGIN
      CREATE TABLE shipping_schedules (
        shipping_id NVARCHAR(50) PRIMARY KEY,
        sales_order_id NVARCHAR(50),
        customer_order_id INT,
        product_code NVARCHAR(50),
        dispatch_date DATETIME2 NOT NULL,
        expected_delivery_date DATETIME2,
        vehicle_number NVARCHAR(50) NOT NULL,
        driver_name NVARCHAR(100),
        driver_contact NVARCHAR(20),
        quantity INT NOT NULL,
        destination NVARCHAR(200) NOT NULL,
        bottle_ids_shipped NVARCHAR(MAX),
        shipping_notes NVARCHAR(MAX),
        status NVARCHAR(50) NOT NULL DEFAULT 'planned',
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        dispatched_at DATETIME2,
        delivered_at DATETIME2
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for oee
 */
export function generateOeeSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[oee]') AND type in (N'U'))
      BEGIN
      CREATE TABLE oee (
        oee_id NVARCHAR(50) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        shift_id NVARCHAR(50),
        calculation_date DATETIME2 NOT NULL,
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
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for spc
 */
export function generateSpcSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[spc]') AND type in (N'U'))
      BEGIN
      CREATE TABLE spc (
        spc_id NVARCHAR(50) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        parameter_id NVARCHAR(50) NOT NULL,
        parameter_name NVARCHAR(100) NOT NULL,
        target_value DECIMAL(10,2) NOT NULL,
        ucl DECIMAL(10,2) NOT NULL,
        lcl DECIMAL(10,2) NOT NULL,
        recorded_value DECIMAL(10,2) NOT NULL,
        out_of_control BIT DEFAULT 0,
        control_chart_type NVARCHAR(50),
        status NVARCHAR(50) NOT NULL,
        measured_at DATETIME2 DEFAULT GETDATE(),
        measured_by NVARCHAR(150)
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for bottle_traceability
 */
export function generateBottleTraceabilitySchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[bottle_traceability]') AND type in (N'U'))
      BEGIN
      CREATE TABLE bottle_traceability (
        bottle_id NVARCHAR(50) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        product_code NVARCHAR(50) NOT NULL,
        materials_used NVARCHAR(MAX),
        production_date DATE,
        shift_id NVARCHAR(50),
        operator_name NVARCHAR(100),
        production_station NVARCHAR(50),
        quality_status NVARCHAR(50) DEFAULT 'pending',
        quality_inspection_id NVARCHAR(50),
        shipping_status NVARCHAR(50) DEFAULT 'pending',
        shipping_schedule_id NVARCHAR(50),
        shipment_date DATE,
        traceability_status NVARCHAR(50),
        current_location NVARCHAR(200),
        created_at DATETIME2 DEFAULT GETDATE(),
        last_updated DATETIME2 NULL
      )
      END
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for maintenance
 */
export function generateMaintenanceSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[maintenance]') AND type in (N'U'))
      BEGIN
      CREATE TABLE maintenance (
        maintenance_id NVARCHAR(50) PRIMARY KEY,
        equipment_id NVARCHAR(50),
        equipment_name NVARCHAR(100) NOT NULL,
        maintenance_type NVARCHAR(50) NOT NULL,
        planned_start_date DATETIME2,
        planned_end_date DATETIME2,
        actual_start_date DATETIME2,
        actual_end_date DATETIME2,
        start_date DATETIME2 NOT NULL,
        end_date DATETIME2 NOT NULL,
        estimated_duration INT,
        description NVARCHAR(MAX),
        assigned_technician NVARCHAR(100),
        status NVARCHAR(50) NOT NULL DEFAULT 'scheduled',
        created_by NVARCHAR(150) NOT NULL,
        created_at DATETIME2 DEFAULT GETDATE(),
        completed_at DATETIME2
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for sop_library
 */
export function generateSopLibrarySchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[sop_library]') AND type in (N'U'))
      BEGIN
      CREATE TABLE sop_library (
        sop_id NVARCHAR(50) PRIMARY KEY,
        sop_code NVARCHAR(50) NOT NULL UNIQUE,
        title NVARCHAR(200) NOT NULL,
        category NVARCHAR(50) NOT NULL,
        linked_entity NVARCHAR(100),
        version NVARCHAR(20) NOT NULL,
        file_name NVARCHAR(255) NOT NULL,
        file_path NVARCHAR(500) NOT NULL,
        file_size INT,
        description NVARCHAR(MAX),
        status NVARCHAR(20) NOT NULL DEFAULT 'active',
        uploaded_by NVARCHAR(150) NOT NULL,
        uploaded_at DATETIME2 DEFAULT GETDATE(),
        last_updated DATETIME2 NULL
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for audit_log
 */
export function generateAuditLogSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[audit_log]') AND type in (N'U'))
      BEGIN
      CREATE TABLE audit_log (
        audit_id BIGINT IDENTITY(1,1) PRIMARY KEY,
        user_email NVARCHAR(150) NOT NULL,
        action NVARCHAR(100) NOT NULL,
        entity_type NVARCHAR(50) NOT NULL,
        entity_id NVARCHAR(50),
        old_value NVARCHAR(MAX),
        new_value NVARCHAR(MAX),
        ip_address NVARCHAR(50),
        user_agent NVARCHAR(500),
        timestamp DATETIME2 DEFAULT GETDATE()
      )
    `;
  } else {
    return `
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
    `;
  }
}

/**
 * Generate CREATE TABLE statement for delivery_locations
 */
export function generateDeliveryLocationsSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[delivery_locations]') AND type in (N'U'))
      BEGIN
      CREATE TABLE delivery_locations (
        id INT IDENTITY(1,1) PRIMARY KEY,
        location NVARCHAR(200) NOT NULL UNIQUE,
        usage_count INT DEFAULT 1,
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `;
  } else {
    return `
      CREATE TABLE IF NOT EXISTS delivery_locations (
        id INT AUTO_INCREMENT PRIMARY KEY,
        location VARCHAR(200) NOT NULL UNIQUE,
        usage_count INT DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
  }
}

/**
 * Generate CREATE TABLE statement for operations
 */
export function generateOperationsSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[operations]') AND type in (N'U'))
      BEGIN
      CREATE TABLE operations (
        operation_id NVARCHAR(50) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        operator_name NVARCHAR(100),
        start_time DATETIME2,
        end_time DATETIME2,
        planned_cycle_time DECIMAL(6,2),
        actual_cycle_time DECIMAL(6,2),
        status NVARCHAR(50),
        downtime_minutes INT,
        created_at DATETIME2 DEFAULT GETDATE()
      )
    `;
  } else {
    return `
      CREATE TABLE IF NOT EXISTS operations (
        operation_id VARCHAR(50) PRIMARY KEY,
        production_order_id VARCHAR(50),
        operator_name VARCHAR(100),
        start_time DATETIME,
        end_time DATETIME,
        planned_cycle_time DECIMAL(6,2),
        actual_cycle_time DECIMAL(6,2),
        status VARCHAR(50),
        downtime_minutes INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
  }
}

/**
 * Generate CREATE TABLE statement for scada_data
 */
export function generateScadaDataSchema(dbType: DatabaseType): string {
  if (dbType === 'mssql') {
    return `
      IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[scada_data]') AND type in (N'U'))
      BEGIN
      CREATE TABLE scada_data (
        tag_name NVARCHAR(100) PRIMARY KEY,
        production_order_id NVARCHAR(50),
        station_id NVARCHAR(50),
        tag_value DECIMAL(10,3),
        timestamp DATETIME2,
        data_type NVARCHAR(50)
      )
    `;
  } else {
    return `
      CREATE TABLE IF NOT EXISTS scada_data (
        tag_name VARCHAR(100) PRIMARY KEY,
        production_order_id VARCHAR(50),
        station_id VARCHAR(50),
        tag_value DECIMAL(10,3),
        timestamp DATETIME,
        data_type VARCHAR(50)
      )
    `;
  }
}

