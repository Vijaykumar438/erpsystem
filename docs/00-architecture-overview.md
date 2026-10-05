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
        TENANT_DB[(Tenant DB<br/>SQL Server)]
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
        MSSQL[SQL Server 2022<br/>Tenant Data<br/>&#40;One DB per Tenant&#41;]
    end
    
    NEXT --> REACT
    REACT --> TS
    REACT --> ANTD
    REACT --> ZUSTAND
    NEXT --> API_ROUTES
    API_ROUTES --> JWT
    API_ROUTES --> MIDDLEWARE
    MIDDLEWARE --> POSTGRES
    MIDDLEWARE --> MSSQL
```

---

## Multi-Tenant Architecture

### Tenant Isolation Strategy

**Key Points:**
- **SAAS Database (Neon PostgreSQL):** Separate database for SAAS-level data (tenants, users, tenant configurations)
- **Tenant Databases (SQL Server 2022):** Each tenant has **ONE SQL Server database**
- This single SQL Server database contains all tenant operational data (orders, inventory, production, SCADA data, etc.)
- Both ERP and SCADA systems perform CRUD operations on the same SQL Server database per tenant
- Database credentials are configured in Tenant Management
- Default port: **1433** (SQL Server standard port)

```mermaid
graph TB
    subgraph "SAAS Database - Neon PostgreSQL<br/>&#40;Separate from tenants&#41;"
        TENANTS[tenants table]
        USERS[users table]
    end
    
    subgraph "Tenant 1 - SQL Server 2022<br/>&#40;Single DB per Tenant&#41;"
        T1_ALL[All operational data:<br/>inventory, orders,<br/>production, scada_data, etc.]
    end
    
    subgraph "Tenant 2 - SQL Server 2022<br/>&#40;Single DB per Tenant&#41;"
        T2_ALL[All operational data:<br/>inventory, orders,<br/>production, scada_data, etc.]
    end
    
    TENANTS -->|db_host, db_name,<br/>db_username, db_password,<br/>db_port: 1433| T1_ALL
    TENANTS -->|db_host, db_name,<br/>db_username, db_password,<br/>db_port: 1433| T2_ALL
    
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
    SAAS_DB-->>Auth: Return db_host, db_name, credentials, db_port: 1433
    Auth->>Tenant_DB: Create SQL Server connection<br/>(mssql package)
    Tenant_DB-->>Auth: Connection established
    Auth->>Tenant_DB: Execute query (SQL Server syntax)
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
        string logo_url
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

**Tenant SQL Server Database (All Operational Data):**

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
    
    BOM ||--o{ CUSTOMER_ORDERS : defines_product
    BOM ||--o{ SALES_ORDERS : defines_product
    BOM ||--o{ PRODUCTION_ORDERS : defines_product
    
    BOM }o--|| INVENTORY : uses
    MATERIAL_ORDERS }o--|| INVENTORY : deducts_from
    
    SALES_ORDERS ||--o{ SHIPPING_SCHEDULES : ships
    SHIPPING_SCHEDULES ||--o{ BOTTLE_TRACEABILITY : tracks
    QUALITY_INSPECTIONS ||--o| BOTTLE_TRACEABILITY : inspects
    
    PRODUCTION_ORDERS ||--o{ SCADA_DATA : generates
```

### Database Schema Overview

```mermaid
graph TB
    subgraph "SAAS Database - Neon PostgreSQL"
        T1[tenants]
        U1[users]
    end
    
    subgraph "Tenant SQL Server Database"
        subgraph "Master Data"
            P[BOM - Products]
            I[inventory]
            B[bom]
            DL[delivery_locations]
            ST[stations]
            SH[shifts]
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
        
        subgraph "Supporting"
            AL[audit_log]
        end
    end
    
    T1 -->|tenant_id| U1
    T1 -->|db_host, db_name,<br/>db_username, db_password| CO
    T1 -->|db_host, db_name,<br/>db_username, db_password| SO
    T1 -->|db_host, db_name,<br/>db_username, db_password| PO
    
    CO -->|customer_order_id| SO
    SO -->|sales_order_id| PO
    PO -->|production_order_id| MO
    PO -->|production_order_id| QI
    PO -->|production_order_id| BT
    PO -->|production_order_id| OEE
    
    B -->|product_code| CO
    B -->|product_code| SO
    B -->|product_code| PO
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
    User->>Frontend: Enter OTP (demo: 123456)
    Frontend->>OTP_API: POST /api/auth/verify-otp
    OTP_API->>SAAS_DB: Verify OTP (demo: always accept 123456)
    OTP_API->>OTP_API: Generate JWT token<br/>(8 hour expiry)
    OTP_API->>OTP_API: Create session object
    OTP_API-->>Frontend: {success: true, session: {user, token, expiresAt}}
    
    Frontend->>Auth_Store: Store session (Zustand persist)
    Auth_Store->>Auth_Store: Save to localStorage<br/>(wondersys-auth-storage)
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
        ROLE[role: string]
        TENANT_ID[tenantId?: string]
        TENANT_NAME[tenantName?: string]
    end
    
    JWT_TOKEN[JWT Token<br/>Header.Payload.Signature<br/>Expiry: 8 hours] --> USER_ID
    JWT_TOKEN --> EMAIL
    JWT_TOKEN --> ROLE
    JWT_TOKEN --> TENANT_ID
    JWT_TOKEN --> TENANT_NAME
```

### Session State Management

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated: Initial State
    
    Unauthenticated --> LoginRequest: User submits credentials
    LoginRequest --> OTPRequired: Valid credentials
    LoginRequest --> Unauthenticated: Invalid credentials
    
    OTPRequired --> OTPVerification: User enters OTP
    OTPVerification --> Authenticated: Valid OTP (123456)
    OTPVerification --> OTPRequired: Invalid OTP
    
    Authenticated --> SessionValid: Token not expired
    Authenticated --> Unauthenticated: Token expired
    
    SessionValid --> Authenticated: Continue using app
    SessionValid --> Unauthenticated: Logout
    
    note right of Authenticated
        Session stored in:
        - Zustand store
        - localStorage (wondersys-auth-storage)
        - JWT in memory
        Expiry: 8 hours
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
    CHECK_INV -->|Shortage| MO_SHORTAGE[Material Order<br/>Status: draft<br/>shortage_flag: 1]
    CHECK_INV -->|Available| MO_DRAFT[Material Order<br/>Status: draft<br/>shortage_flag: 0]
    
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
    
    PO_IN_PROGRESS --> GEN_BOTTLES[Generate Traceability IDs<br/>Q1, Q2, Qn]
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

---

## Production Workflow

### Production Order Lifecycle

```mermaid
flowchart TD
    PO_CREATE[Production Order Created<br/>Status: draft] --> PO_SCHEDULE[Schedule Production<br/>Status: scheduled]
    
    PO_SCHEDULE --> CHECK_MO{Check Material Orders}
    CHECK_MO -->|Has Shortages<br/>shortage_flag = 1| PO_BLOCKED[Production Blocked<br/>Status: blocked]
    CHECK_MO -->|No Shortages<br/>shortage_flag = 0| PO_START[Start Production<br/>Status: in_progress]
    
    PO_BLOCKED --> RESOLVE_MO{Resolve Material Shortages}
    RESOLVE_MO -->|Materials Available| PO_START
    RESOLVE_MO -->|Still Shortage| PO_BLOCKED
    
    PO_START --> ISSUE_MATERIALS[Issue Materials<br/>Material Order: issued]
    ISSUE_MATERIALS --> DEDUCT_INV[Auto-Deduct Inventory<br/>available_qty -= quantity_issued]
    
    DEDUCT_INV --> PRODUCE[Produce Goods]
    PRODUCE --> UPDATE_PO[Update Production Order<br/>produced_qty, good_count, reject_count]
    
    UPDATE_PO --> GEN_BOTTLES[Generate Traceability IDs<br/>Q1, Q2, Qn]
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
        Tenant_Resolver-->>NextJS_API: {dbHost, dbName, dbUsername, dbPassword, dbPort: 1433}
        
        NextJS_API->>DB_Connection: Create SQL Server connection<br/>(mssql package)
        DB_Connection->>Tenant_DB: Connect using credentials
        Tenant_DB-->>DB_Connection: Connection established
        
        NextJS_API->>Tenant_DB: Execute query (SQL Server syntax)<br/>Parameters: @param0, @param1, ...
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
        OPS_GET["/api/production/operations"]
        OPS_ID["/api/production/operations/[id]"]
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
    
    subgraph "BOM"
        BOM_GET["/api/bom"]
        BOM_POST["/api/bom"]
        BOM_ID["/api/bom/[id]"]
    end
    
    subgraph "Maintenance"
        MNT_GET["/api/maintenance"]
        MNT_POST["/api/maintenance"]
        MNT_ID["/api/maintenance/[id]"]
    end
    
    subgraph "SOP"
        SOP_GET["/api/sop"]
        SOP_POST["/api/sop"]
        SOP_ID["/api/sop/[id]"]
    end
    
    subgraph "Super Admin"
        TENANT_GET["/api/super-admin/tenants"]
        TENANT_POST["/api/super-admin/tenants"]
        TENANT_ID["/api/super-admin/tenants/[id]"]
    end
    
    style AUTH_LOGIN fill:#ffebee
    style AUTH_OTP fill:#ffebee
```

---

## Integration Points

### SCADA Integration

**Architecture Overview:**
- Each tenant has **ONE SQL Server database**
- This single database is configured in Tenant Management
- Both **ERP** and **SCADA** perform CRUD operations on the **same SQL Server database** per tenant
- The SCADA system writes production data directly to this database
- The ERP system reads from the same database for monitoring and OEE calculations

```mermaid
graph TB
    subgraph "SCADA System"
        SCADA_WRITE[SCADA writes directly<br/>to SQL Server database]
    end
    
    subgraph "ERP System"
        SCADA_API["/api/scada/data<br/>GET only"]
        SCADA_READ[Read SCADA data<br/>for monitoring]
    end
    
    subgraph "Tenant SQL Server Database<br/>&#40;Single DB per Tenant&#41;"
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

---

## State Management

### Zustand Store Architecture

```mermaid
graph TB
    subgraph "Auth Store"
        AUTH_SESSION["session: Session | null"]
        AUTH_IS_AUTH[isAuthenticated: boolean]
        AUTH_LOADING[isLoading: boolean]
        AUTH_LOGIN[login function]
        AUTH_OTP[verifyOtp function]
        AUTH_LOGOUT[logout function]
        AUTH_CHECK[checkSession function]
    end
    
    subgraph "Tenant Store"
        TENANT_ID["selectedTenantId: string | null"]
        TENANT_SET[setSelectedTenantId function]
    end
    
    subgraph "Tutorial Store"
        TUTORIAL_ACTIVE["activeTutorial: string | null"]
        TUTORIAL_COMPLETE["completedTutorials: string[]"]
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
    MO_CREATE -->|Auto-Calculate| SHORTAGE_CHECK[Check Shortage Flag<br/>BIT: 0 or 1]
    
    style SO_RELEASED fill:#e1f5ff
    style PO_CREATE fill:#fff4e1
    style MO_CREATE fill:#fff4e1
    style SHORTAGE_CHECK fill:#ffebee
```

### Production Blocking Rules

```mermaid
graph TD
    START_PROD[Attempt to Start Production<br/>Status: in_progress] -->|Check| QUERY_SHORTAGE[Query Material Orders<br/>WHERE shortage_flag = 1<br/>&#40;BIT type&#41;]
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
    DB_CHECK -->|Yes| EXECUTE[Execute Query<br/>SQL Server]
    EXECUTE -->|Success| SUCCESS[200 Success Response]
    EXECUTE -->|Error| ERROR_500_DB[500 Database Error]
    
    style ERROR_401 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style ERROR_500 fill:#ffebee
    style ERROR_500_DB fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

---

## Database Connection Details

### SQL Server Connection Configuration

- **Package:** `mssql` (version 12.1.1)
- **Default Port:** 1433
- **Connection Options:**
  - `encrypt: true` - Use encryption
  - `trustServerCertificate: true` - For local/dev environments
  - `enableArithAbort: true`
  - `connectTimeout: 20000` - 20 seconds
- **Connection Pool:**
  - `max: 5` - Maximum connections
  - `min: 0` - Minimum connections
  - `idleTimeoutMillis: 30000` - 30 seconds

### Parameter Binding

SQL Server uses named parameters (`@param0`, `@param1`, etc.) instead of positional placeholders (`?`). The query translator automatically converts `?` placeholders to SQL Server named parameters.

### Data Type Mappings

- **Boolean:** `BIT` type (0 or 1, not true/false)
- **String:** `NVARCHAR` (Unicode support)
- **Date/Time:** `DATETIME2` (higher precision than DATETIME)
- **Integer:** `INT`
- **Decimal:** `DECIMAL(precision, scale)`
- **Auto-increment:** `IDENTITY(1,1)` (not AUTO_INCREMENT)

---

**End of Architecture Overview**
