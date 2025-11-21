# Database UML Diagrams

> **Feature-based UML class diagrams based on actual source code - 100% factual**


---

## Table of Contents

1. [SAAS Database Diagrams](#saas-database-diagrams)
2. [Orders Module Diagrams](#orders-module-diagrams)
3. [Production Module Diagrams](#production-module-diagrams)
4. [Inventory Module Diagrams](#inventory-module-diagrams)
5. [Quality Module Diagrams](#quality-module-diagrams)
6. [Traceability Diagram](#traceability-diagram)
7. [Maintenance Diagram](#maintenance-diagram)
8. [SOP Library Diagram](#sop-library-diagram)
9. [Supporting Tables Diagrams](#supporting-tables-diagrams)

---

## SAAS Database Diagrams

### SAAS Database - Multi-Tenant Architecture

```mermaid
erDiagram
    TENANTS ||--o{ USERS_SAAS : "has"
    
    TENANTS {
        VARCHAR tenant_id PK
        VARCHAR tenant_name UK "NOT NULL"
        VARCHAR email UK "NOT NULL"
        VARCHAR contact_person
        VARCHAR phone
        VARCHAR db_host
        VARCHAR db_name
        VARCHAR db_username
        VARCHAR db_password
        INTEGER db_port "DEFAULT 3306"
        VARCHAR status "NOT NULL, DEFAULT 'active'"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        VARCHAR created_by
        TIMESTAMP last_updated
    }
    
    USERS_SAAS {
        VARCHAR user_id PK
        VARCHAR tenant_id FK "REFERENCES tenants"
        VARCHAR full_name "NOT NULL"
        VARCHAR email UK "NOT NULL"
        VARCHAR password "NOT NULL"
        VARCHAR role "NOT NULL"
        VARCHAR status "NOT NULL, DEFAULT 'active'"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_login
    }
```

---

## Orders Module Diagrams

### Orders Module - Complete Flow

```mermaid
erDiagram
    CUSTOMER_ORDERS ||--o{ SALES_ORDERS : "generates"
    SALES_ORDERS ||--o{ SHIPPING_SCHEDULES : "fulfills"
    CUSTOMER_ORDERS ||--o{ SHIPPING_SCHEDULES : "links"
    
    CUSTOMER_ORDERS {
        VARCHAR customer_order_id PK
        VARCHAR customer_name "NOT NULL"
        DATETIME order_date "NOT NULL"
        DATETIME delivery_date "NOT NULL"
        VARCHAR delivery_location "NOT NULL"
        VARCHAR product_code "NOT NULL"
        INT quantity "NOT NULL"
        DECIMAL price "NOT NULL"
        DECIMAL tax "NOT NULL"
        DECIMAL total "NOT NULL"
        VARCHAR payment_terms "NOT NULL"
        TEXT internal_notes
        VARCHAR status "NOT NULL, DEFAULT 'draft'"
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
    
    SALES_ORDERS {
        VARCHAR sales_order_id PK
        VARCHAR customer_order_id
        VARCHAR product_code "NOT NULL"
        VARCHAR product_description
        INT quantity "NOT NULL"
        VARCHAR manufacturing_plant "NOT NULL"
        DATETIME due_date "NOT NULL"
        VARCHAR transport_mode "NOT NULL"
        VARCHAR priority "DEFAULT 'normal'"
        TEXT production_notes
        VARCHAR status "NOT NULL, DEFAULT 'pending'"
        VARCHAR approved_by
        DATETIME approval_date
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
    
    SHIPPING_SCHEDULES {
        VARCHAR shipping_id PK
        VARCHAR sales_order_id
        INT customer_order_id
        VARCHAR product_code
        DATETIME dispatch_date "NOT NULL"
        DATETIME expected_delivery_date
        VARCHAR vehicle_number "NOT NULL"
        VARCHAR driver_name
        VARCHAR driver_contact
        INT quantity "NOT NULL"
        VARCHAR destination "NOT NULL"
        TEXT bottle_ids_shipped
        TEXT shipping_notes
        VARCHAR status "NOT NULL, DEFAULT 'planned'"
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        DATETIME dispatched_at
        DATETIME delivered_at
    }
```

---

## Production Module Diagrams

### Production Module - Complete Flow

```mermaid
erDiagram
    SALES_ORDERS ||--o{ PRODUCTION_ORDERS : "creates"
    PRODUCTION_ORDERS ||--o{ MATERIAL_ORDERS : "requires"
    PRODUCTION_ORDERS ||--o{ OPERATIONS : "executes"
    
    PRODUCTION_ORDERS {
        VARCHAR production_order_id PK
        VARCHAR sales_order_id
        VARCHAR product_code "NOT NULL"
        INT planned_qty "NOT NULL"
        INT produced_qty "DEFAULT 0"
        INT good_count "DEFAULT 0"
        INT reject_count "DEFAULT 0"
        DATETIME start_date "NOT NULL"
        DATETIME end_date "NOT NULL"
        DECIMAL tact_time "NOT NULL"
        DECIMAL actual_cycle_time
        VARCHAR production_line
        VARCHAR priority "DEFAULT 'normal'"
        TEXT notes
        VARCHAR status "NOT NULL, DEFAULT 'draft'"
        VARCHAR shift_id
        VARCHAR operator_name
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
    
    MATERIAL_ORDERS {
        VARCHAR material_order_id PK
        VARCHAR production_order_id
        VARCHAR material_code "NOT NULL"
        VARCHAR material_name
        VARCHAR material_description
        VARCHAR unit_of_measure
        INT quantity_required "NOT NULL"
        INT quantity_issued "DEFAULT 0"
        BOOLEAN shortage_flag "DEFAULT FALSE"
        DATETIME issue_date
        VARCHAR issued_by
        VARCHAR status "NOT NULL, DEFAULT 'draft'"
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
    
    OPERATIONS {
        VARCHAR operation_id PK
        VARCHAR production_order_id
        VARCHAR station_id
        VARCHAR operator_name
        DATETIME start_time
        DATETIME end_time
        DECIMAL planned_cycle_time
        DECIMAL actual_cycle_time
        VARCHAR status
        INT downtime_minutes
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
```

---

## Inventory Module Diagrams

### Inventory Module - Complete Structure

```mermaid
erDiagram
    PRODUCTS ||--o{ BOM : "defines"
    INVENTORY ||--o{ MATERIAL_ORDERS : "issues"
    BOM ||--o{ MATERIAL_ORDERS : "calculates"
    
    PRODUCTS {
        VARCHAR product_code PK
        VARCHAR product_name "NOT NULL"
        VARCHAR description
        DECIMAL standard_price
        VARCHAR status "NOT NULL, DEFAULT 'active'"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
    
    INVENTORY {
        VARCHAR material_code PK
        VARCHAR material_description "NOT NULL"
        VARCHAR category "NOT NULL"
        INT available_qty "NOT NULL, DEFAULT 0"
        INT reorder_level "NOT NULL"
        INT max_stock_level
        VARCHAR unit_of_measure "NOT NULL"
        DECIMAL consumption_rate
        BOOLEAN low_stock_flag "DEFAULT FALSE"
        INT shortage_qty "DEFAULT 0"
        INT suggested_order_qty
        VARCHAR supplier_name
        INT lead_time_days
        DECIMAL cost_per_unit
        TIMESTAMP last_updated
        VARCHAR updated_by
    }
    
    BOM {
        INT bom_id PK "AUTO_INCREMENT"
        VARCHAR recipe_id UK
        VARCHAR product_code "NOT NULL"
        VARCHAR product_description
        VARCHAR material_code "NOT NULL"
        VARCHAR component_description
        INT quantity_per_unit "NOT NULL"
        DATE effective_date
        DATE expiry_date
        BOOLEAN is_active "DEFAULT TRUE"
        VARCHAR created_by
        INT total_components
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
```

---

## Quality Module Diagrams

### Quality Module - Complete Structure

```mermaid
erDiagram
    PRODUCTION_ORDERS ||--o{ QUALITY_INSPECTIONS : "undergoes"
    PRODUCTION_ORDERS ||--o{ OEE : "calculates"
    PRODUCTION_ORDERS ||--o{ SPC : "monitors"
    
    QUALITY_INSPECTIONS {
        VARCHAR quality_id PK
        VARCHAR production_order_id
        VARCHAR bottle_id
        DATETIME inspection_date "NOT NULL"
        VARCHAR inspector "NOT NULL"
        INT inspected_qty "NOT NULL"
        INT passed "NOT NULL"
        INT failed "NOT NULL"
        DECIMAL pass_rate "NOT NULL"
        VARCHAR cap_tightness
        INT ball_count
        BOOLEAN ball_color_match
        VARCHAR leak_test
        INT visual_defects "DEFAULT 0"
        VARCHAR visual_defects_text
        INT dimension_issues "DEFAULT 0"
        INT weight_deviation "DEFAULT 0"
        INT cap_defects "DEFAULT 0"
        INT label_issues "DEFAULT 0"
        INT other_defects "DEFAULT 0"
        TEXT other_description
        VARCHAR inspection_result
        VARCHAR rejection_reason
        BOOLEAN approved_for_shipping "DEFAULT FALSE"
        TEXT remarks
        VARCHAR disposition "NOT NULL"
        VARCHAR status "NOT NULL, DEFAULT 'completed'"
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
    
    OEE {
        VARCHAR oee_id PK
        VARCHAR production_order_id
        VARCHAR shift_id
        DATETIME calculation_date "NOT NULL"
        INT planned_production_time "NOT NULL"
        INT downtime "NOT NULL"
        INT operating_time "NOT NULL"
        DECIMAL availability "NOT NULL"
        DECIMAL ideal_cycle_time "NOT NULL"
        DECIMAL actual_cycle_time "NOT NULL"
        DECIMAL performance "NOT NULL"
        INT good_units "NOT NULL"
        INT total_units "NOT NULL"
        DECIMAL quality "NOT NULL"
        DECIMAL oee_value "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
    
    SPC {
        VARCHAR spc_id PK
        VARCHAR production_order_id
        VARCHAR parameter_id "NOT NULL"
        VARCHAR parameter_name "NOT NULL"
        DECIMAL target_value "NOT NULL"
        DECIMAL ucl "NOT NULL"
        DECIMAL lcl "NOT NULL"
        DECIMAL recorded_value "NOT NULL"
        BOOLEAN out_of_control "DEFAULT FALSE"
        VARCHAR control_chart_type
        VARCHAR status "NOT NULL"
        TIMESTAMP measured_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        VARCHAR measured_by
    }
```

---

## Traceability Diagram

### Traceability - Complete Lifecycle

```mermaid
erDiagram
    PRODUCTION_ORDERS ||--o{ BOTTLE_TRACEABILITY : "tracks"
    QUALITY_INSPECTIONS ||--o{ BOTTLE_TRACEABILITY : "validates"
    SHIPPING_SCHEDULES ||--o{ BOTTLE_TRACEABILITY : "ships"
    
    BOTTLE_TRACEABILITY {
        VARCHAR bottle_id PK
        VARCHAR production_order_id
        VARCHAR product_code "NOT NULL"
        TEXT materials_used
        DATE production_date
        VARCHAR shift_id
        VARCHAR operator_name
        VARCHAR production_station
        VARCHAR quality_status "DEFAULT 'pending'"
        VARCHAR quality_inspection_id
        VARCHAR shipping_status "DEFAULT 'pending'"
        VARCHAR shipping_schedule_id
        DATE shipment_date
        VARCHAR traceability_status
        VARCHAR current_location
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
```

---

## Maintenance Diagram

### Maintenance - Complete Structure

```mermaid
erDiagram
    MAINTENANCE {
        VARCHAR maintenance_id PK
        VARCHAR equipment_id
        VARCHAR equipment_name "NOT NULL"
        VARCHAR maintenance_type "NOT NULL"
        DATETIME planned_start_date
        DATETIME planned_end_date
        DATETIME actual_start_date
        DATETIME actual_end_date
        DATETIME start_date "NOT NULL"
        DATETIME end_date "NOT NULL"
        INT estimated_duration
        TEXT description
        VARCHAR assigned_technician
        VARCHAR status "NOT NULL, DEFAULT 'scheduled'"
        VARCHAR created_by "NOT NULL"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        DATETIME completed_at
    }
```

---

## SOP Library Diagram

### SOP Library - Complete Structure

```mermaid
erDiagram
    SOP_LIBRARY {
        VARCHAR sop_id PK
        VARCHAR sop_code UK "NOT NULL"
        VARCHAR title "NOT NULL"
        VARCHAR category "NOT NULL"
        VARCHAR linked_entity
        VARCHAR version "NOT NULL"
        VARCHAR file_name "NOT NULL"
        VARCHAR file_path "NOT NULL"
        INT file_size
        TEXT description
        VARCHAR status "NOT NULL, DEFAULT 'active'"
        VARCHAR uploaded_by "NOT NULL"
        TIMESTAMP uploaded_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP last_updated
    }
```

---

## Supporting Tables Diagrams

### Supporting Tables - Complete Structure

```mermaid
erDiagram
    USERS_TENANT ||--o{ DASHBOARD : "views"
    PRODUCTION_ORDERS ||--o{ SCADA_DATA : "logs"
    
    USERS_TENANT {
        VARCHAR user_id PK
        VARCHAR full_name "NOT NULL"
        VARCHAR email UK "NOT NULL"
        VARCHAR password "NOT NULL"
        VARCHAR role "NOT NULL"
        VARCHAR status "NOT NULL, DEFAULT 'active'"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
        DATETIME last_login
    }
    
    AUDIT_LOG {
        BIGINT audit_id PK "AUTO_INCREMENT"
        VARCHAR user_email "NOT NULL"
        VARCHAR action "NOT NULL"
        VARCHAR entity_type "NOT NULL"
        VARCHAR entity_id
        TEXT old_value
        TEXT new_value
        VARCHAR ip_address
        VARCHAR user_agent
        TIMESTAMP timestamp "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
    
    DELIVERY_LOCATIONS {
        INT id PK "AUTO_INCREMENT"
        VARCHAR location UK "NOT NULL"
        INT usage_count "DEFAULT 1"
        TIMESTAMP created_at "NOT NULL, DEFAULT CURRENT_TIMESTAMP"
    }
    
    SCADA_DATA {
        VARCHAR tag_name PK
        VARCHAR production_order_id
        VARCHAR station_id
        DECIMAL tag_value
        DATETIME timestamp
        VARCHAR data_type
    }
    
    DASHBOARD {
        VARCHAR dashboard_id PK
        VARCHAR user_id
        INT total_orders
        INT orders_in_progress
        INT orders_completed
        INT production_target
        INT production_actual
        DECIMAL rejection_rate
        INT inventory_alerts
        DECIMAL oee_live
        VARCHAR shift_status
        DATETIME last_refresh
    }
```

---

## Complete System Relationship Diagram

### Complete System - All Relationships

```mermaid
erDiagram
    TENANTS ||--o{ USERS_SAAS : "has"
    CUSTOMER_ORDERS ||--o{ SALES_ORDERS : "generates"
    SALES_ORDERS ||--o{ PRODUCTION_ORDERS : "creates"
    SALES_ORDERS ||--o{ SHIPPING_SCHEDULES : "fulfills"
    PRODUCTION_ORDERS ||--o{ MATERIAL_ORDERS : "requires"
    PRODUCTION_ORDERS ||--o{ OPERATIONS : "executes"
    PRODUCTION_ORDERS ||--o{ QUALITY_INSPECTIONS : "undergoes"
    PRODUCTION_ORDERS ||--o{ OEE : "calculates"
    PRODUCTION_ORDERS ||--o{ SPC : "monitors"
    PRODUCTION_ORDERS ||--o{ BOTTLE_TRACEABILITY : "tracks"
    PRODUCTION_ORDERS ||--o{ SCADA_DATA : "logs"
    PRODUCTS ||--o{ BOM : "defines"
    INVENTORY ||--o{ MATERIAL_ORDERS : "issues"
    QUALITY_INSPECTIONS ||--o{ BOTTLE_TRACEABILITY : "validates"
    SHIPPING_SCHEDULES ||--o{ BOTTLE_TRACEABILITY : "ships"
    USERS_TENANT ||--o{ DASHBOARD : "views"
```

**Note:** This diagram shows relationships only. For complete entity definitions, see [Database Schema Documentation](./database-schema.md).

---

**End of UML Diagrams Documentation**

