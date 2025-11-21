# Architecture Overview - Complete E2E Application Flow

> **Holistic view of the entire Wondersys ERP system with maximum granularity**

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Multi-Tenant Architecture](#multi-tenant-architecture)
3. [Database Architecture](#database-architecture)
4. [Authentication Flow](#authentication-flow)
5. [Complete Order-to-Cash Flow](#complete-order-to-cash-flow)
6. [Production Workflow](#production-workflow)
7. [Data Flow Diagrams](#data-flow-diagrams)
8. [API Architecture](#api-architecture)
9. [Integration Points](#integration-points)
10. [State Management](#state-management)

---

## System Architecture

### High-Level System Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        UI[Next.js Frontend<br/>React + TypeScript]
        AUTH[Auth Store<br/>Zustand]
        TENANT[Tenant Store<br/>Zustand]
    end
    
    subgraph "API Layer"
        API[Next.js API Routes<br/>Route Handlers]
        MIDDLEWARE[Auth Middleware<br/>JWT Verification]
        PROTECT[API Protection<br/>Tenant Isolation]
    end
    
    subgraph "Database Layer"
        SAAS[(SAAS DB<br/>Neon PostgreSQL)]
        TENANT_DB[(Tenant DB<br/>MySQL)]
    end
    
    subgraph "External Systems"
        SCADA[SCADA System<br/>Real-time Data]
    end
    
    UI -->|HTTP Requests| API
    AUTH -->|Session Management| UI
    TENANT -->|Tenant Selection| UI
    
    API -->|Verify Token| MIDDLEWARE
    MIDDLEWARE -->|Check Access| PROTECT
    PROTECT -->|Route Query| SAAS
    PROTECT -->|Route Query| TENANT_DB
    
    SAAS -->|Tenant Config| PROTECT
    TENANT_DB -->|Operational Data| PROTECT
    
    SCADA -->|Write Data| TENANT_DB
    API -->|Read Data| SCADA
    
    style UI fill:#e1f5ff
    style API fill:#fff4e1
    style SAAS fill:#e8f5e9
    style TENANT_DB fill:#e8f5e9
    style SCADA fill:#fce4ec
```

### Technology Stack

```mermaid
graph LR
    subgraph "Frontend"
        NEXT[Next.js 14]
        REACT[React 18]
        TS[TypeScript]
        ANTD[Ant Design]
        ZUSTAND[Zustand]
        TAILWIND[Tailwind CSS]
    end
    
    subgraph "Backend"
        API_ROUTES[API Routes]
        JWT[JWT Auth]
        MIDDLEWARE[Middleware]
    end
    
    subgraph "Database"
        POSTGRES[Neon PostgreSQL<br/>SAAS Data<br/>&#40;Separate from tenants&#41;]
        MYSQL[MySQL<br/>Tenant Data<br/>&#40;SCADA Historian - One DB per Tenant&#41;]
    end
    
    NEXT --> REACT
    REACT --> TS
    REACT --> ANTD
    REACT --> ZUSTAND
    NEXT --> API_ROUTES
    API_ROUTES --> JWT
    API_ROUTES --> MIDDLEWARE
    MIDDLEWARE --> POSTGRES
    MIDDLEWARE --> MYSQL
```

---

## Multi-Tenant Architecture

### Tenant Isolation Strategy

**Key Points:**
- **SAAS Database (Neon PostgreSQL):** Separate database for SAAS-level data (tenants, users, tenant configurations)
- **Tenant Databases (MySQL):** Each tenant has **ONE MySQL database** (SCADA Historian database)
- This single MySQL database contains all tenant operational data (orders, inventory, production, SCADA data, etc.)
- Both ERP and SCADA systems perform CRUD operations on the same MySQL database per tenant
- Database credentials are configured in Tenant Management

```mermaid
graph TB
    subgraph "SAAS Database - Neon PostgreSQL<br/>&#40;Separate from tenants&#41;"
        TENANTS[tenants table]
        USERS[users table]
    end
    
    subgraph "Tenant 1 - MySQL<br/>&#40;SCADA Historian - Single DB&#41;"
        T1_ALL[All operational data:<br/>inventory, orders,<br/>production, scada_data, etc.]
    end
    
    subgraph "Tenant 2 - MySQL<br/>&#40;SCADA Historian - Single DB&#41;"
        T2_ALL[All operational data:<br/>inventory, orders,<br/>production, scada_data, etc.]
    end
    
    TENANTS -->|db_host, db_name,<br/>db_username, db_password| T1_ALL
    TENANTS -->|db_host, db_name,<br/>db_username, db_password| T2_ALL
    
    USERS -->|tenant_id| TENANTS
    
    style TENANTS fill:#e8f5e9
    style USERS fill:#e8f5e9
    style T1_ALL fill:#fff4e1
    style T2_ALL fill:#fff4e1
```

### Tenant Database Connection Flow

```mermaid
sequenceDiagram
    participant Client
    participant API
    participant Auth
    participant SAAS_DB
    participant Tenant_DB
    
    Client->>API: Request with JWT Token
    API->>Auth: Verify Token
    Auth->>Auth: Extract tenantId from JWT
    Auth->>SAAS_DB: Query tenant config
    SAAS_DB-->>Auth: Return db_host, db_name, credentials
    Auth->>Tenant_DB: Create MySQL connection
    Tenant_DB-->>Auth: Connection established
    Auth->>Tenant_DB: Execute query
    Tenant_DB-->>Auth: Return results
    Auth-->>API: Return data
    API-->>Client: JSON response
```

### Tenant Data Isolation Rules

```mermaid
graph LR
    subgraph "Access Control"
        SUPER[Super Admin<br/>Access All Tenants]
        TENANT_ADMIN[Tenant Admin<br/>Own Tenant Only]
        OPERATOR[Operator<br/>Own Tenant Only]
        VIEWER[Viewer<br/>Own Tenant Only]
    end
    
    SUPER -->|canAccessTenant<br/>Always True| ALL_TENANTS[All Tenant DBs]
    TENANT_ADMIN -->|canAccessTenant<br/>user.tenantId === tenantId| OWN_TENANT[Own Tenant DB]
    OPERATOR -->|canAccessTenant<br/>user.tenantId === tenantId| OWN_TENANT
    VIEWER -->|canAccessTenant<br/>user.tenantId === tenantId| OWN_TENANT
    
    style SUPER fill:#ffebee
    style TENANT_ADMIN fill:#e8f5e9
    style OPERATOR fill:#e8f5e9
    style VIEWER fill:#e8f5e9
```

---

## Database Architecture

> **For complete database schema documentation, see:**
> - **[Database Schema Documentation](./database-schema.md)** - Complete table specifications based on actual source code
> - **[Database ERD (PlantUML)](./database-erd.puml)** - Detailed Entity Relationship Diagram
> - **[Database UML Diagrams](./database-uml-diagrams.md)** - Feature-based UML class diagrams

### Entity Relationship Diagram (ERD)

**SAAS Database (Neon PostgreSQL):**

```mermaid
erDiagram
    TENANTS ||--o{ USERS : has
    
    TENANTS {
        string tenant_id PK
        string tenant_name UK
        string email UK
        string contact_person
        string phone
        string db_host
        string db_name
        string db_username
        string db_password
        int db_port
        string status
        timestamp created_at
        string created_by
        timestamp last_updated
    }
    
    USERS {
        string user_id PK
        string tenant_id FK
        string full_name
        string email UK
        string password
        string role
        string status
        timestamp created_at
        timestamp last_login
    }
```

**Tenant MySQL Database (SCADA Historian - All Operational Data):**

```mermaid
erDiagram
    CUSTOMER_ORDERS ||--o| SALES_ORDERS : generates
    SALES_ORDERS ||--o| PRODUCTION_ORDERS : generates
    PRODUCTION_ORDERS ||--o{ MATERIAL_ORDERS : requires
    PRODUCTION_ORDERS ||--o{ QUALITY_INSPECTIONS : produces
    PRODUCTION_ORDERS ||--o{ BOTTLE_TRACEABILITY : generates
    PRODUCTION_ORDERS ||--o{ OEE : calculates
    PRODUCTION_ORDERS ||--o{ SPC : monitors
    PRODUCTION_ORDERS ||--o{ OPERATIONS : tracks
    
    PRODUCTS ||--o{ BOM : defines
    PRODUCTS ||--o{ CUSTOMER_ORDERS : ordered_as
    PRODUCTS ||--o{ SALES_ORDERS : sold_as
    PRODUCTS ||--o{ PRODUCTION_ORDERS : produced_as
    
    BOM }o--|| INVENTORY : uses
    MATERIAL_ORDERS }o--|| INVENTORY : deducts_from
    
    SALES_ORDERS ||--o{ SHIPPING_SCHEDULES : ships
    SHIPPING_SCHEDULES ||--o{ BOTTLE_TRACEABILITY : tracks
    QUALITY_INSPECTIONS ||--o| BOTTLE_TRACEABILITY : inspects
    
    PRODUCTION_ORDERS ||--o{ SCADA_DATA : generates
    
    CUSTOMER_ORDERS {
        string customer_order_id PK
        string customer_name
        datetime order_date
        datetime delivery_date
        string delivery_location
        string product_code FK
        int quantity
        decimal price
        decimal tax
        decimal total
        string payment_terms
        text internal_notes
        string status
        string created_by
        timestamp created_at
        timestamp last_updated
    }
    
    SALES_ORDERS {
        string sales_order_id PK
        string customer_order_id FK
        string product_code FK
        string product_description
        int quantity
        string manufacturing_plant
        datetime due_date
        string transport_mode
        string priority
        text production_notes
        string status
        string approved_by
        datetime approval_date
        string created_by
        timestamp created_at
        timestamp last_updated
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
        string sales_order_id FK
        string product_code FK
        int planned_qty
        int produced_qty
        int good_count
        int reject_count
        datetime start_date
        datetime end_date
        decimal tact_time
        decimal actual_cycle_time
        string production_line
        string priority
        text notes
        string status
        string shift_id
        string operator_name
        string created_by
        timestamp created_at
        timestamp last_updated
    }
    
    MATERIAL_ORDERS {
        string material_order_id PK
        string production_order_id FK
        string material_code FK
        string material_name
        string material_description
        string unit_of_measure
        int quantity_required
        int quantity_issued
        boolean shortage_flag
        datetime issue_date
        string issued_by
        string status
        string created_by
        timestamp created_at
        timestamp last_updated
    }
    
    PRODUCTS {
        string product_code PK
        string product_name
        string description
        decimal standard_price
        string status
        timestamp created_at
        timestamp last_updated
    }
    
    INVENTORY {
        string material_code PK
        string material_description
        string category
        int available_qty
        int reorder_level
        int max_stock_level
        string unit_of_measure
        decimal consumption_rate
        boolean low_stock_flag
        int shortage_qty
        int suggested_order_qty
        string supplier_name
        int lead_time_days
        decimal cost_per_unit
        timestamp last_updated
        string updated_by
    }
    
    BOM {
        int bom_id PK
        string recipe_id UK
        string product_code FK
        string product_description
        string material_code FK
        string component_description
        int quantity_per_unit
        date effective_date
        date expiry_date
        boolean is_active
        string created_by
        int total_components
        timestamp created_at
    }
    
    QUALITY_INSPECTIONS {
        string quality_id PK
        string production_order_id FK
        string bottle_id FK
        datetime inspection_date
        string inspector
        int inspected_qty
        int passed
        int failed
        decimal pass_rate
        string cap_tightness
        int ball_count
        boolean ball_color_match
        string leak_test
        int visual_defects
        string visual_defects_text
        int dimension_issues
        int weight_deviation
        int cap_defects
        int label_issues
        int other_defects
        text other_description
        string inspection_result
        string rejection_reason
        boolean approved_for_shipping
        text remarks
        string disposition
        string status
        string created_by
        timestamp created_at
    }
    
    SHIPPING_SCHEDULES {
        string shipping_id PK
        string sales_order_id FK
        int customer_order_id
        string product_code
        datetime dispatch_date
        datetime expected_delivery_date
        string vehicle_number
        string driver_name
        string driver_contact
        int quantity
        string destination
        text bottle_ids_shipped
        text shipping_notes
        string status
        string created_by
        timestamp created_at
        datetime dispatched_at
        datetime delivered_at
    }
    
    OEE {
        string oee_id PK
        string production_order_id FK
        string shift_id
        datetime calculation_date
        int planned_production_time
        int downtime
        int operating_time
        decimal availability
        decimal ideal_cycle_time
        decimal actual_cycle_time
        decimal performance
        int good_units
        int total_units
        decimal quality
        decimal oee_value
        timestamp created_at
    }
    
    SPC {
        string spc_id PK
        string production_order_id FK
        string parameter_id
        string parameter_name
        decimal target_value
        decimal ucl
        decimal lcl
        decimal recorded_value
        boolean out_of_control
        string control_chart_type
        string status
        timestamp measured_at
        string measured_by
    }
    
    BOTTLE_TRACEABILITY {
        string bottle_id PK
        string production_order_id FK
        string product_code FK
        text materials_used
        date production_date
        string shift_id
        string operator_name
        string production_station
        string quality_status
        string quality_inspection_id FK
        string shipping_status
        string shipping_schedule_id FK
        date shipment_date
        string traceability_status
        string current_location
        timestamp created_at
        timestamp last_updated
    }
    
    MAINTENANCE {
        string maintenance_id PK
        string equipment_id
        string equipment_name
        string maintenance_type
        datetime planned_start_date
        datetime planned_end_date
        datetime actual_start_date
        datetime actual_end_date
        datetime start_date
        datetime end_date
        int estimated_duration
        text description
        string assigned_technician
        string status
        string created_by
        timestamp created_at
        datetime completed_at
    }
    
    SOP_LIBRARY {
        string sop_id PK
        string sop_code UK
        string title
        string category
        string linked_entity
        string version
        string file_name
        string file_path
        int file_size
        text description
        string status
        string uploaded_by
        timestamp uploaded_at
        timestamp last_updated
    }
    
    USERS {
        string user_id PK
        string full_name
        string email UK
        string password
        string role
        string status
        timestamp created_at
        datetime last_login
    }
    
    AUDIT_LOG {
        bigint audit_id PK
        string user_email
        string action
        string entity_type
        string entity_id
        text old_value
        text new_value
        string ip_address
        string user_agent
        timestamp timestamp
    }
    
    DELIVERY_LOCATIONS {
        int id PK
        string location UK
        int usage_count
        timestamp created_at
    }
    
    OPERATIONS {
        string operation_id PK
        string production_order_id FK
        string station_id
        string operator_name
        datetime start_time
        datetime end_time
        decimal planned_cycle_time
        decimal actual_cycle_time
        string status
        int downtime_minutes
        timestamp created_at
    }
    
    SCADA_DATA {
        string tag_name PK
        string production_order_id FK
        string station_id
        decimal tag_value
        datetime timestamp
        string data_type
    }
    
    DASHBOARD {
        string dashboard_id PK
        string user_id
        int total_orders
        int orders_in_progress
        int orders_completed
        int production_target
        int production_actual
        decimal rejection_rate
        int inventory_alerts
        decimal oee_live
        string shift_status
        datetime last_refresh
    }
```

### Database Schema Overview

```mermaid
graph TB
    subgraph "SAAS Database - Neon PostgreSQL"
        T1[tenants]
        U1[users]
    end
    
    subgraph "Tenant MySQL Database"
        subgraph "Master Data"
            P[products]
            I[inventory]
            B[bom]
            DL[delivery_locations]
        end
        
        subgraph "Orders"
            CO[customer_orders]
            SO[sales_orders]
            PO[production_orders]
            MO[material_orders]
        end
        
        subgraph "Production"
            OPS[operations]
            SCADA[scada_data]
        end
        
        subgraph "Quality"
            QI[quality_inspections]
            OEE[oee]
            SPC[spc]
        end
        
        subgraph "Logistics"
            SS[shipping_schedules]
            BT[bottle_traceability]
        end
        
        subgraph "Maintenance"
            M[maintenance]
            SOP[sop_library]
        end
    end
    
    T1 -->|tenant_id| U1
    T1 -->|tenant_id| P
    T1 -->|tenant_id| I
    T1 -->|tenant_id| CO
    T1 -->|tenant_id| SO
    T1 -->|tenant_id| PO
    T1 -->|tenant_id| MO
    T1 -->|tenant_id| QI
    T1 -->|tenant_id| BT
    
    CO -->|customer_order_id| SO
    SO -->|sales_order_id| PO
    PO -->|production_order_id| MO
    PO -->|production_order_id| QI
    PO -->|production_order_id| BT
    PO -->|production_order_id| OEE
    
    P -->|product_code| B
    B -->|material_code| I
    MO -->|material_code| I
```

---

## Authentication Flow

### Complete Authentication Sequence

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Login_API
    participant SAAS_DB
    participant OTP_API
    participant Auth_Store
    participant Dashboard
    
    User->>Frontend: Enter email & password
    Frontend->>Login_API: POST /api/auth/login
    Login_API->>SAAS_DB: Query user by email
    SAAS_DB-->>Login_API: User data + tenant_id
    
    alt User Not Found
        Login_API-->>Frontend: 401 Invalid credentials
    else User Inactive
        Login_API-->>Frontend: 403 Account locked
    else Password Mismatch
        Login_API-->>Frontend: 401 Invalid credentials
    else Success
        Login_API->>SAAS_DB: Get tenant info
        SAAS_DB-->>Login_API: Tenant name
        Login_API-->>Frontend: {success: true, requiresOtp: true, email, tenantName}
    end
    
    Frontend->>User: Show OTP input
    User->>Frontend: Enter OTP
    Frontend->>OTP_API: POST /api/auth/verify-otp
    OTP_API->>SAAS_DB: Verify OTP (demo: any OTP works)
    OTP_API->>OTP_API: Generate JWT token
    OTP_API->>OTP_API: Create session object
    OTP_API-->>Frontend: {success: true, session: {user, token, expiresAt}}
    
    Frontend->>Auth_Store: Store session (Zustand persist)
    Auth_Store->>Auth_Store: Save to localStorage
    Frontend->>Dashboard: Redirect to /dashboard
    Dashboard->>Auth_Store: checkSession()
    Auth_Store-->>Dashboard: Session valid
    Dashboard->>Dashboard: Render dashboard
```

### JWT Token Structure

```mermaid
graph LR
    subgraph "JWT Payload"
        USER_ID[userId: string]
        EMAIL[email: string]
        FULL_NAME[fullName: string]
        ROLE[role: UserRole]
        TENANT_ID[tenantId?: string]
        TENANT_NAME[tenantName?: string]
        EXP[exp: timestamp]
    end
    
    JWT_TOKEN[JWT Token<br/>Header.Payload.Signature] --> USER_ID
    JWT_TOKEN --> EMAIL
    JWT_TOKEN --> FULL_NAME
    JWT_TOKEN --> ROLE
    JWT_TOKEN --> TENANT_ID
    JWT_TOKEN --> TENANT_NAME
    JWT_TOKEN --> EXP
```

### Session State Management

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated: Initial State
    
    Unauthenticated --> LoginRequest: User submits credentials
    LoginRequest --> OTPRequired: Valid credentials
    LoginRequest --> Unauthenticated: Invalid credentials
    
    OTPRequired --> OTPVerification: User enters OTP
    OTPVerification --> Authenticated: Valid OTP
    OTPVerification --> OTPRequired: Invalid OTP
    
    Authenticated --> SessionValid: Token not expired
    Authenticated --> Unauthenticated: Token expired
    
    SessionValid --> Authenticated: Continue using app
    SessionValid --> Unauthenticated: Logout
    
    note right of Authenticated
        Session stored in:
        - Zustand store
        - localStorage
        - JWT in memory
    end note
```

---

## Complete Order-to-Cash Flow

### End-to-End Order Flow

```mermaid
flowchart TD
    START([Customer Places Order]) --> CO[Create Customer Order<br/>Status: draft]
    CO --> CO_SUBMIT{Submit Order?}
    CO_SUBMIT -->|Yes| CO_APPROVED[Customer Order<br/>Status: submitted]
    CO_SUBMIT -->|No| CO
    
    CO_APPROVED --> SO[Create Sales Order<br/>Status: pending]
    SO --> SO_APPROVE{Approve Sales Order?}
    SO_APPROVE -->|Yes| SO_RELEASED[Sales Order<br/>Status: released]
    SO_APPROVE -->|No| SO
    
    SO_RELEASED --> AUTO_PO[Auto-Create Production Order<br/>Status: draft]
    AUTO_PO --> AUTO_MO[Auto-Generate Material Orders<br/>from BOM]
    
    AUTO_MO --> CHECK_INV{Check Inventory<br/>Availability}
    CHECK_INV -->|Shortage| MO_SHORTAGE[Material Order<br/>Status: shortage]
    CHECK_INV -->|Available| MO_DRAFT[Material Order<br/>Status: draft]
    
    MO_DRAFT --> ISSUE_MAT{Issue Materials?}
    ISSUE_MAT -->|Yes| MO_ISSUED[Material Order<br/>Status: issued]
    MO_ISSUED --> DEDUCT_INV[Auto-Deduct Inventory<br/>available_qty -= quantity_issued]
    
    MO_SHORTAGE --> RESOLVE_SHORTAGE{Resolve Shortage?}
    RESOLVE_SHORTAGE -->|Yes| MO_DRAFT
    RESOLVE_SHORTAGE -->|No| BLOCK_PRODUCTION[Production Blocked]
    
    DEDUCT_INV --> START_PROD{Start Production?}
    START_PROD -->|Check Shortages| CHECK_SHORTAGE{Any Shortages?}
    CHECK_SHORTAGE -->|Yes| BLOCK_PRODUCTION
    CHECK_SHORTAGE -->|No| PO_IN_PROGRESS[Production Order<br/>Status: in_progress]
    
    PO_IN_PROGRESS --> GEN_BOTTLES[Generate Bottle IDs<br/>BOT-YYYYMMDD-SEQ]
    GEN_BOTTLES --> BT_CREATE[Create Traceability Records<br/>quality_status: pending<br/>shipping_status: pending]
    
    BT_CREATE --> QUALITY_INSP[Quality Inspection]
    QUALITY_INSP --> QUALITY_RESULT{Inspection Result?}
    QUALITY_RESULT -->|Pass| BT_PASSED[Update Bottle<br/>quality_status: passed]
    QUALITY_RESULT -->|Fail| BT_FAILED[Update Bottle<br/>quality_status: failed]
    
    BT_PASSED --> SHIP_CREATE[Create Shipping Schedule<br/>Status: planned]
    SHIP_CREATE --> SHIP_DISPATCH{Dispatch?}
    SHIP_DISPATCH -->|Yes| SHIP_IN_TRANSIT[Shipping<br/>Status: in_transit<br/>dispatched_at: NOW]
    
    SHIP_IN_TRANSIT --> SHIP_DELIVER{Delivered?}
    SHIP_DELIVER -->|Yes| SHIP_DELIVERED[Shipping<br/>Status: delivered<br/>delivered_at: NOW]
    
    SHIP_DELIVERED --> UPDATE_BT[Update Bottle<br/>shipping_status: delivered]
    UPDATE_BT --> END([Order Complete])
    
    style CO fill:#e1f5ff
    style SO fill:#e1f5ff
    style AUTO_PO fill:#fff4e1
    style MO_ISSUED fill:#fff4e1
    style PO_IN_PROGRESS fill:#fff4e1
    style BT_PASSED fill:#e8f5e9
    style SHIP_DELIVERED fill:#e8f5e9
    style MO_SHORTAGE fill:#ffebee
    style BLOCK_PRODUCTION fill:#ffebee
```

### Order Status State Transitions

```mermaid
stateDiagram-v2
    [*] --> CustomerOrderDraft: Create Order
    
    CustomerOrderDraft --> CustomerOrderSubmitted: Submit
    CustomerOrderDraft --> CustomerOrderCancelled: Cancel
    CustomerOrderSubmitted --> CustomerOrderCompleted: Complete
    CustomerOrderSubmitted --> CustomerOrderCancelled: Cancel
    
    CustomerOrderSubmitted --> SalesOrderPending: Create Sales Order
    
    SalesOrderPending --> SalesOrderApproved: Approve
    SalesOrderPending --> SalesOrderCancelled: Cancel
    SalesOrderApproved --> SalesOrderReleased: Release
    SalesOrderReleased --> SalesOrderCompleted: Complete
    SalesOrderReleased --> ProductionOrderDraft: Auto-Create
    
    ProductionOrderDraft --> ProductionOrderScheduled: Schedule
    ProductionOrderDraft --> ProductionOrderCancelled: Cancel
    ProductionOrderScheduled --> ProductionOrderInProgress: Start (if no shortages)
    ProductionOrderScheduled --> ProductionOrderBlocked: Block (if shortages)
    ProductionOrderBlocked --> ProductionOrderScheduled: Resolve Shortages
    ProductionOrderInProgress --> ProductionOrderQualityCheck: Complete Production
    ProductionOrderQualityCheck --> ProductionOrderCompleted: Quality Pass
    ProductionOrderQualityCheck --> ProductionOrderInProgress: Rework
    
    ProductionOrderCompleted --> ShippingPlanned: Create Shipping
    ShippingPlanned --> ShippingInTransit: Dispatch
    ShippingInTransit --> ShippingDelivered: Deliver
    ShippingDelivered --> [*]
```

### Data Flow: Customer Order → Sales Order → Production Order

```mermaid
sequenceDiagram
    participant User
    participant CO_API
    participant SO_API
    participant PO_API
    participant MO_API
    participant BOM_API
    participant INV_API
    participant Tenant_DB
    
    User->>CO_API: POST /api/orders/customer-orders
    CO_API->>Tenant_DB: INSERT customer_orders
    Tenant_DB-->>CO_API: Customer Order Created (CO-001)
    CO_API-->>User: {customerOrderId: "CO-001", status: "draft"}
    
    User->>SO_API: POST /api/orders/sales-orders<br/>{customerOrderId: "CO-001"}
    SO_API->>Tenant_DB: INSERT sales_orders
    Tenant_DB-->>SO_API: Sales Order Created (SO-001)
    SO_API-->>User: {salesOrderId: "SO-001", status: "pending"}
    
    User->>SO_API: PUT /api/orders/sales-orders/SO-001<br/>{status: "released"}
    SO_API->>Tenant_DB: UPDATE sales_orders SET status='released'
    SO_API->>PO_API: Auto-Create Production Order
    PO_API->>Tenant_DB: INSERT production_orders<br/>{productionOrderId: "PO-001"}
    PO_API->>BOM_API: GET BOM for product_code
    BOM_API->>Tenant_DB: SELECT * FROM bom WHERE product_code=?
    Tenant_DB-->>BOM_API: BOM items
    BOM_API-->>PO_API: BOM data
    
    PO_API->>INV_API: Check inventory for each material
    INV_API->>Tenant_DB: SELECT available_qty FROM inventory
    Tenant_DB-->>INV_API: Inventory levels
    INV_API-->>PO_API: Inventory data
    
    loop For each BOM item
        PO_API->>MO_API: Create Material Order
        MO_API->>Tenant_DB: INSERT material_orders<br/>{shortage_flag: calculated}
        Tenant_DB-->>MO_API: Material Order Created
    end
    
    PO_API-->>SO_API: Production Order + Material Orders Created
    SO_API-->>User: {productionOrder: {productionOrderId: "PO-001"}}
```

---

## Production Workflow

### Production Order Lifecycle

```mermaid
flowchart TD
    PO_CREATE[Production Order Created<br/>Status: draft] --> PO_SCHEDULE[Schedule Production<br/>Status: scheduled]
    
    PO_SCHEDULE --> CHECK_MO{Check Material Orders}
    CHECK_MO -->|Has Shortages| PO_BLOCKED[Production Blocked<br/>Status: blocked]
    CHECK_MO -->|No Shortages| PO_START[Start Production<br/>Status: in_progress]
    
    PO_BLOCKED --> RESOLVE_MO{Resolve Material Shortages}
    RESOLVE_MO -->|Materials Available| PO_START
    RESOLVE_MO -->|Still Shortage| PO_BLOCKED
    
    PO_START --> ISSUE_MATERIALS[Issue Materials<br/>Material Order: issued]
    ISSUE_MATERIALS --> DEDUCT_INV[Auto-Deduct Inventory]
    
    DEDUCT_INV --> PRODUCE[Produce Goods]
    PRODUCE --> UPDATE_PO[Update Production Order<br/>produced_qty, good_count, reject_count]
    
    UPDATE_PO --> GEN_BOTTLES[Generate Bottle IDs<br/>BOT-YYYYMMDD-SEQ]
    GEN_BOTTLES --> CREATE_TRACE[Create Traceability Records]
    
    CREATE_TRACE --> QUALITY_CHECK[Quality Inspection<br/>Status: quality_check]
    QUALITY_CHECK --> QUALITY_RESULT{Inspection Result}
    
    QUALITY_RESULT -->|Pass| PO_COMPLETE[Production Complete<br/>Status: completed]
    QUALITY_RESULT -->|Fail| REWORK{Needs Rework?}
    REWORK -->|Yes| PO_START
    REWORK -->|No| PO_COMPLETE
    
    PO_COMPLETE --> CALC_OEE[Calculate OEE]
    CALC_OEE --> END([End])
    
    style PO_CREATE fill:#e1f5ff
    style PO_START fill:#fff4e1
    style PO_BLOCKED fill:#ffebee
    style PO_COMPLETE fill:#e8f5e9
```

### Material Order Generation & Inventory Deduction

```mermaid
sequenceDiagram
    participant PO_API
    participant BOM_Query
    participant INV_Query
    participant MO_API
    participant INV_Update
    participant Tenant_DB
    
    PO_API->>BOM_Query: SELECT * FROM bom<br/>WHERE product_code = ?<br/>AND is_active = TRUE
    BOM_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>BOM_Query: BOM Items
    
    loop For each BOM item
        BOM_Query->>INV_Query: SELECT available_qty<br/>FROM inventory<br/>WHERE material_code = ?
        INV_Query->>Tenant_DB: Execute Query
        Tenant_DB-->>INV_Query: available_qty
        
        INV_Query->>PO_API: Calculate quantity_required<br/>= planned_qty × quantity_per_unit
        PO_API->>PO_API: Calculate shortage_flag<br/>= available_qty < quantity_required
        
        PO_API->>MO_API: INSERT material_orders<br/>{quantity_required, shortage_flag}
        MO_API->>Tenant_DB: INSERT
        Tenant_DB-->>MO_API: Material Order Created
    end
    
    Note over PO_API,MO_API: Material Orders Created
    
    User->>MO_API: PUT /api/production/material-orders/{id}<br/>{status: "issued", quantityIssued: 100}
    MO_API->>Tenant_DB: SELECT current quantity_issued
    Tenant_DB-->>MO_API: Previous quantity
    
    MO_API->>MO_API: Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty
    
    MO_API->>INV_Update: UPDATE inventory<br/>SET available_qty = available_qty - qtyDifference<br/>SET low_stock_flag = (available_qty <= reorder_level)<br/>SET shortage_qty = (if low_stock_flag)
    INV_Update->>Tenant_DB: Execute UPDATE
    Tenant_DB-->>INV_Update: Inventory Updated
    
    INV_Update->>MO_API: Inventory Deducted
    MO_API->>Tenant_DB: UPDATE material_orders<br/>SET status = 'issued', quantity_issued = ?
    Tenant_DB-->>MO_API: Material Order Updated
    MO_API-->>User: Success Response
```

### Production Blocking Logic

```mermaid
flowchart TD
    USER[User Attempts to Start Production] --> CHECK_STATUS{Status Change<br/>to 'in_progress'?}
    
    CHECK_STATUS -->|Yes| QUERY_MO[Query Material Orders<br/>WHERE production_order_id = ?<br/>AND shortage_flag = TRUE]
    CHECK_STATUS -->|No| ALLOW[Allow Status Change]
    
    QUERY_MO --> CHECK_SHORTAGE{Any Material Orders<br/>with shortage_flag = TRUE?}
    
    CHECK_SHORTAGE -->|Yes| BLOCK[Block Production<br/>Return 400 Error<br/>PRODUCTION_BLOCKED]
    CHECK_SHORTAGE -->|No| ALLOW
    
    BLOCK --> RETURN_ERROR["Return Error Response<br/>&#123;<br/>  success: false,<br/>  error: 'PRODUCTION_BLOCKED',<br/>  shortMaterials: [...]<br/>&#125;"]
    
    ALLOW --> UPDATE_PO[UPDATE production_orders<br/>SET status = 'in_progress']
    UPDATE_PO --> SUCCESS[Return Success]
    
    style BLOCK fill:#ffebee
    style RETURN_ERROR fill:#ffebee
    style ALLOW fill:#e8f5e9
    style SUCCESS fill:#e8f5e9
```

### Bottle ID Generation Flow

```mermaid
sequenceDiagram
    participant User
    participant BOTTLE_API
    participant PO_Query
    participant MO_Query
    participant BT_Insert
    participant Tenant_DB
    
    User->>BOTTLE_API: POST /api/production/generate-bottle-ids<br/>{productionOrderId, quantity}
    
    BOTTLE_API->>PO_Query: SELECT product_code, shift_id,<br/>operator_name FROM production_orders
    PO_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>PO_Query: Production Order Data
    
    BOTTLE_API->>MO_Query: SELECT material_order_id<br/>FROM material_orders<br/>WHERE production_order_id = ?
    MO_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>MO_Query: Material Order IDs
    
    MO_Query->>BOTTLE_API: materialsUsed = JSON.stringify([MO-001, MO-002, ...])
    
    BOTTLE_API->>BOTTLE_API: Generate Date String<br/>YYYYMMDD
    BOTTLE_API->>Tenant_DB: SELECT COUNT(*) FROM bottle_traceability<br/>WHERE bottle_id LIKE 'BOT-YYYYMMDD-%'
    Tenant_DB-->>BOTTLE_API: Existing Count
    
    BOTTLE_API->>BOTTLE_API: Calculate startSeq = count + 1
    
    loop For each bottle (quantity times)
        BOTTLE_API->>BOTTLE_API: Generate bottleId<br/>= 'BOT-' + YYYYMMDD + '-' + SEQ
        BOTTLE_API->>BT_Insert: INSERT bottle_traceability<br/>{<br/>  bottle_id,<br/>  production_order_id,<br/>  product_code,<br/>  materials_used,<br/>  quality_status: 'pending',<br/>  shipping_status: 'pending',<br/>  traceability_status: 'in_production'<br/>}
        BT_Insert->>Tenant_DB: Execute INSERT
        Tenant_DB-->>BT_Insert: Record Created
    end
    
    BT_Insert-->>BOTTLE_API: All Bottles Created
    BOTTLE_API-->>User: {success: true, bottleIds: [...], data: [...]}
```

---

## Data Flow Diagrams

### Complete Data Flow: Order Creation to Shipping

```mermaid
flowchart LR
    subgraph "Input"
        CO_IN[Customer Order Data]
    end
    
    subgraph "Processing"
        CO_PROC[Customer Order API]
        SO_PROC[Sales Order API]
        PO_PROC[Production Order API]
        MO_PROC[Material Order API]
        BOM_PROC[BOM Query]
        INV_PROC[Inventory Update]
        QUALITY_PROC[Quality API]
        SHIP_PROC[Shipping API]
    end
    
    subgraph "Database"
        CO_DB[(customer_orders)]
        SO_DB[(sales_orders)]
        PO_DB[(production_orders)]
        MO_DB[(material_orders)]
        BOM_DB[(bom)]
        INV_DB[(inventory)]
        BT_DB[(bottle_traceability)]
        QI_DB[(quality_inspections)]
        SS_DB[(shipping_schedules)]
    end
    
    subgraph "Output"
        SHIP_OUT[Shipped Products]
    end
    
    CO_IN --> CO_PROC
    CO_PROC --> CO_DB
    CO_DB --> SO_PROC
    SO_PROC --> SO_DB
    SO_DB --> PO_PROC
    PO_PROC --> PO_DB
    PO_PROC --> BOM_PROC
    BOM_PROC --> BOM_DB
    BOM_DB --> MO_PROC
    MO_PROC --> MO_DB
    MO_PROC --> INV_PROC
    INV_PROC --> INV_DB
    PO_DB --> QUALITY_PROC
    QUALITY_PROC --> QI_DB
    QUALITY_PROC --> BT_DB
    BT_DB --> SHIP_PROC
    SHIP_PROC --> SS_DB
    SS_DB --> SHIP_OUT
    
    style CO_IN fill:#e1f5ff
    style SHIP_OUT fill:#e8f5e9
```

### Inventory Deduction Data Flow

```mermaid
sequenceDiagram
    participant User
    participant MO_API
    participant INV_Select
    participant INV_Update
    participant MO_Update
    participant Tenant_DB
    
    User->>MO_API: PUT /api/production/material-orders/{id}<br/>{status: "issued", quantityIssued: 100}
    
    MO_API->>Tenant_DB: SELECT material_code, quantity_issued, status<br/>FROM material_orders WHERE material_order_id = ?
    Tenant_DB-->>MO_API: Current Material Order
    
    MO_API->>MO_API: Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty
    
    alt qtyDifference > 0 AND status = "issued"
        MO_API->>INV_Select: SELECT available_qty, reorder_level,<br/>max_stock_level FROM inventory<br/>WHERE material_code = ?
        INV_Select->>Tenant_DB: Execute Query
        Tenant_DB-->>INV_Select: Inventory Data
        
        INV_Select->>MO_API: Calculate newAvailableQty<br/>= available_qty - qtyDifference
        
        MO_API->>MO_API: Calculate low_stock_flag<br/>= newAvailableQty <= reorder_level
        MO_API->>MO_API: Calculate shortage_qty<br/>= if low_stock_flag then (reorder_level - newAvailableQty) else 0
        MO_API->>MO_API: Calculate suggested_order_qty<br/>= if max_stock_level then (max_stock_level - newAvailableQty) else null
        
        MO_API->>INV_Update: UPDATE inventory<br/>SET available_qty = newAvailableQty,<br/>low_stock_flag = ?,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = NOW(),<br/>updated_by = user.email<br/>WHERE material_code = ?
        INV_Update->>Tenant_DB: Execute UPDATE
        Tenant_DB-->>INV_Update: Inventory Updated
    end
    
    MO_API->>MO_Update: UPDATE material_orders<br/>SET quantity_issued = ?,<br/>issue_date = NOW(),<br/>issued_by = user.email,<br/>status = 'issued',<br/>last_updated = NOW()<br/>WHERE material_order_id = ?
    MO_Update->>Tenant_DB: Execute UPDATE
    Tenant_DB-->>MO_Update: Material Order Updated
    
    MO_Update-->>MO_API: Success
    MO_API-->>User: {success: true, data: updatedMaterialOrder}
```

---

## API Architecture

### API Request Flow

```mermaid
sequenceDiagram
    participant Client
    participant NextJS_API
    participant Auth_Middleware
    participant Tenant_Resolver
    participant DB_Connection
    participant Tenant_DB
    participant Response_Mapper
    
    Client->>NextJS_API: HTTP Request<br/>Authorization: Bearer <token>
    
    NextJS_API->>Auth_Middleware: authenticate(request)
    Auth_Middleware->>Auth_Middleware: Extract token from header
    Auth_Middleware->>Auth_Middleware: verifyToken(token)
    
    alt Token Invalid
        Auth_Middleware-->>Client: 401 Unauthorized
    else Token Valid
        Auth_Middleware->>Auth_Middleware: Extract user payload<br/>{userId, email, role, tenantId}
        
        NextJS_API->>Tenant_Resolver: getTenantDbConfig(tenantId)
        Tenant_Resolver->>Tenant_Resolver: Query SAAS DB for tenant config
        Tenant_Resolver-->>NextJS_API: {dbHost, dbName, dbUsername, dbPassword}
        
        NextJS_API->>DB_Connection: Create MySQL connection
        DB_Connection->>Tenant_DB: Connect using credentials
        Tenant_DB-->>DB_Connection: Connection established
        
        NextJS_API->>Tenant_DB: Execute query
        Tenant_DB-->>NextJS_API: Raw results (snake_case)
        
        NextJS_API->>Response_Mapper: mapResponse(data)
        Response_Mapper->>Response_Mapper: Convert snake_case to camelCase
        Response_Mapper-->>NextJS_API: Mapped data
        
        NextJS_API-->>Client: JSON Response<br/>{success: true, data: [...]}
    end
```

### API Endpoint Structure

```mermaid
graph TB
    subgraph "Authentication"
        AUTH_LOGIN["/api/auth/login"]
        AUTH_OTP["/api/auth/verify-otp"]
    end
    
    subgraph "Orders"
        CO_GET["/api/orders/customer-orders"]
        CO_POST["/api/orders/customer-orders"]
        CO_ID["/api/orders/customer-orders/[id]"]
        SO_GET["/api/orders/sales-orders"]
        SO_POST["/api/orders/sales-orders"]
        SO_ID["/api/orders/sales-orders/[id]"]
        SHIP_GET["/api/orders/shipping"]
        SHIP_POST["/api/orders/shipping"]
        SHIP_ID["/api/orders/shipping/[id]"]
    end
    
    subgraph "Production"
        PO_GET["/api/production/orders"]
        PO_POST["/api/production/orders"]
        PO_ID["/api/production/orders/[id]"]
        MO_GET["/api/production/material-orders"]
        MO_POST["/api/production/material-orders"]
        MO_ID["/api/production/material-orders/[id]"]
        BOTTLE_POST["/api/production/generate-bottle-ids"]
    end
    
    subgraph "Inventory"
        INV_GET["/api/inventory"]
        INV_POST["/api/inventory"]
        INV_ID["/api/inventory/[id]"]
        PROD_GET["/api/products"]
        PROD_POST["/api/products"]
        PROD_ID["/api/products/[id]"]
    end
    
    subgraph "Quality"
        QUALITY_GET["/api/quality/inspections"]
        QUALITY_POST["/api/quality/inspections"]
        OEE_GET["/api/quality/oee"]
        SPC_GET["/api/quality/spc"]
    end
    
    subgraph "Traceability"
        TRACE_GET["/api/traceability"]
    end
    
    subgraph "Dashboard"
        DASH_GET["/api/dashboard/data"]
    end
    
    style AUTH_LOGIN fill:#ffebee
    style AUTH_OTP fill:#ffebee
```

---

## Integration Points

### SCADA Integration

**Architecture Overview:**
- Each tenant has **ONE MySQL database** (SCADA Historian database)
- This single database is configured in Tenant Management
- Both **ERP** and **SCADA** perform CRUD operations on the **same MySQL database** per tenant
- The SCADA system writes production data directly to this database
- The ERP system reads from the same database for monitoring and OEE calculations

```mermaid
graph TB
    subgraph "SCADA System"
        SCADA_WRITE[SCADA writes directly<br/>to MySQL database<br/>&#40;SCADA Historian&#41;]
    end
    
    subgraph "ERP System"
        SCADA_API["/api/scada/data<br/>GET only"]
        SCADA_READ[Read SCADA data<br/>for monitoring]
    end
    
    subgraph "Tenant MySQL Database<br/>&#40;SCADA Historian - Single DB per Tenant&#41;"
        SCADA_TABLE[(scada_data table)]
        ERP_TABLES[(ERP tables:<br/>orders, inventory,<br/>production, etc.)]
    end
    
    SCADA_WRITE -->|INSERT/UPDATE| SCADA_TABLE
    SCADA_API -->|SELECT| SCADA_TABLE
    SCADA_TABLE -->|Return data| SCADA_READ
    SCADA_READ -->|Display| SCADA_API
    
    style SCADA_WRITE fill:#fce4ec
    style SCADA_API fill:#e1f5ff
    style SCADA_TABLE fill:#e8f5e9
    style ERP_TABLES fill:#e8f5e9
```

### SCADA Data Flow

```mermaid
sequenceDiagram
    participant SCADA_System
    participant Tenant_DB
    participant ERP_API
    participant Frontend
    
    Note over SCADA_System,Tenant_DB: SCADA writes directly to database
    SCADA_System->>Tenant_DB: INSERT INTO scada_data<br/>{tagName, tagValue, timestamp,<br/>production_order_id, station_id}
    
    Note over ERP_API,Frontend: ERP reads SCADA data
    Frontend->>ERP_API: GET /api/scada/data<br/>?productionOrderId=PO-001<br/>&stationId=STATION-1
    ERP_API->>Tenant_DB: SELECT * FROM scada_data<br/>WHERE production_order_id = ?<br/>AND station_id = ?<br/>ORDER BY timestamp DESC<br/>LIMIT 1000
    Tenant_DB-->>ERP_API: SCADA Data
    ERP_API-->>Frontend: {success: true, data: [...], count: N}
```

---

## State Management

### Zustand Store Architecture

```mermaid
graph TB
    subgraph "Auth Store"
        AUTH_SESSION["session: Session &#124; null"]
        AUTH_IS_AUTH[isAuthenticated: boolean]
        AUTH_LOADING[isLoading: boolean]
        AUTH_LOGIN[login function]
        AUTH_OTP[verifyOtp function]
        AUTH_LOGOUT[logout function]
        AUTH_CHECK[checkSession function]
    end
    
    subgraph "Tenant Store"
        TENANT_ID["selectedTenantId: string &#124; null"]
        TENANT_LIST["tenantList: Tenant&#91;&#93;"]
        TENANT_SET[setTenant function]
    end
    
    subgraph "Tutorial Store"
        TUTORIAL_ACTIVE["activeTutorial: string &#124; null"]
        TUTORIAL_COMPLETE["completedTutorials: string&#91;&#93;"]
        TUTORIAL_START[startTutorial function]
        TUTORIAL_END[endTutorial function]
    end
    
    subgraph "LocalStorage Persistence"
        AUTH_STORAGE[wondersys-auth-storage]
        TENANT_STORAGE[wondersys-tenant-storage]
        TUTORIAL_STORAGE[wondersys-tutorial-storage]
    end
    
    AUTH_SESSION --> AUTH_STORAGE
    AUTH_IS_AUTH --> AUTH_STORAGE
    TENANT_ID --> TENANT_STORAGE
    TUTORIAL_ACTIVE --> TUTORIAL_STORAGE
    
    style AUTH_STORAGE fill:#e8f5e9
    style TENANT_STORAGE fill:#e8f5e9
    style TUTORIAL_STORAGE fill:#e8f5e9
```

---

## Key Business Rules

### Auto-Creation Rules

```mermaid
graph LR
    SO_RELEASED[Sales Order<br/>Status: released] -->|Auto-Trigger| PO_CREATE[Create Production Order]
    PO_CREATE -->|Auto-Trigger| MO_CREATE[Create Material Orders<br/>from BOM]
    MO_CREATE -->|Auto-Calculate| SHORTAGE_CHECK[Check Shortage Flag]
    
    style SO_RELEASED fill:#e1f5ff
    style PO_CREATE fill:#fff4e1
    style MO_CREATE fill:#fff4e1
    style SHORTAGE_CHECK fill:#ffebee
```

### Inventory Deduction Rules

```mermaid
graph TD
    MO_ISSUED[Material Order<br/>Status: issued] -->|Auto-Trigger| CALC_DIFF[Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty]
    CALC_DIFF -->|If > 0| DEDUCT[UPDATE inventory<br/>available_qty -= qtyDifference]
    DEDUCT -->|Auto-Calculate| LOW_STOCK[Calculate low_stock_flag<br/>= available_qty <= reorder_level]
    LOW_STOCK -->|Auto-Calculate| SHORTAGE["Calculate shortage_qty<br/>= if low_stock then &#40;reorder_level - available_qty&#41;"]
    
    style MO_ISSUED fill:#fff4e1
    style DEDUCT fill:#ffebee
    style LOW_STOCK fill:#ffebee
```

### Production Blocking Rules

```mermaid
graph TD
    START_PROD[Attempt to Start Production<br/>Status: in_progress] -->|Check| QUERY_SHORTAGE[Query Material Orders<br/>WHERE shortage_flag = TRUE]
    QUERY_SHORTAGE -->|Found| BLOCK[Block Production<br/>Return 400 Error]
    QUERY_SHORTAGE -->|Not Found| ALLOW[Allow Production<br/>Update Status]
    
    style START_PROD fill:#fff4e1
    style BLOCK fill:#ffebee
    style ALLOW fill:#e8f5e9
```

---

## Error Handling Flow

### API Error Handling

```mermaid
flowchart TD
    REQUEST[API Request] --> AUTH_CHECK{Authenticated?}
    AUTH_CHECK -->|No| ERROR_401[401 Unauthorized]
    AUTH_CHECK -->|Yes| TENANT_CHECK{Can Access Tenant?}
    TENANT_CHECK -->|No| ERROR_403[403 Forbidden]
    TENANT_CHECK -->|Yes| DB_CHECK{Database Configured?}
    DB_CHECK -->|No| ERROR_500[500 Database Not Configured]
    DB_CHECK -->|Yes| EXECUTE[Execute Query]
    EXECUTE -->|Success| SUCCESS[200 Success Response]
    EXECUTE -->|Error| ERROR_500_DB[500 Database Error]
    
    style ERROR_401 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style ERROR_500 fill:#ffebee
    style ERROR_500_DB fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

---


