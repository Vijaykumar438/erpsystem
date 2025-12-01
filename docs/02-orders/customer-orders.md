# Customer Orders

> **Complete customer order management: creation, status transitions, and data flow**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Data Model](#data-model)
4. [API Endpoints](#api-endpoints)
5. [Create Order Flow](#create-order-flow)
6. [Update Order Flow](#update-order-flow)
7. [Data Flow Diagrams](#data-flow-diagrams)
8. [Business Rules](#business-rules)

---

## Overview

Customer Orders are the entry point of the order-to-cash process. They represent customer purchase requests and flow into Sales Orders for production planning.

### Order Lifecycle

```mermaid
flowchart TD
    CREATE[Create Customer Order<br/>Status: draft] --> EDIT[Edit Order Details]
    EDIT --> SUBMIT{Submit Order?}
    SUBMIT -->|Yes| SUBMITTED[Status: submitted]
    SUBMIT -->|No| EDIT
    
    SUBMITTED --> COMPLETE[Status: completed]
    SUBMITTED --> CANCEL[Status: cancelled]
    
    CREATE --> CANCEL
    
    COMPLETE --> END([Order Complete])
    CANCEL --> END
    
    style CREATE fill:#e1f5ff
    style SUBMITTED fill:#fff4e1
    style COMPLETE fill:#e8f5e9
    style CANCEL fill:#ffebee
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Draft: Create Order
    
    Draft --> Submitted: Submit Order
    Draft --> Cancelled: Cancel Order
    Draft --> Draft: Edit Order
    
    Submitted --> Completed: Mark Complete
    Submitted --> Cancelled: Cancel Order
    Submitted --> Submitted: Update Order
    
    Completed --> [*]: Order Closed
    Cancelled --> [*]: Order Closed
    
    note right of Draft
        Order can be edited
        No production impact
    end note
    
    note right of Submitted
        Order is active
        Can create Sales Order
    end note
```

### Status Values

| Status | Description | Can Edit | Can Cancel | Next Actions |
|--------|-------------|----------|------------|--------------|
| `draft` | Order created but not submitted | ✅ Yes | ✅ Yes | Submit, Cancel |
| `submitted` | Order submitted and active | ✅ Yes | ✅ Yes | Create Sales Order, Complete, Cancel |
| `completed` | Order fulfilled | ❌ No | ❌ No | View only |
| `cancelled` | Order cancelled | ❌ No | ❌ No | View only |

---

## Data Model

### Database Schema

**Table:** `customer_orders` (SQL Server 2022)

| Column Name | Data Type | Constraints | Default | Description |
|------------|-----------|------------|---------|-------------|
| customer_order_id | NVARCHAR(50) | PRIMARY KEY | - | Unique order identifier (CO-001, CO-002, ...) |
| customer_name | NVARCHAR(100) | NOT NULL | - | Customer name |
| order_date | DATETIME2 | NOT NULL | - | Order placement date |
| delivery_date | DATETIME2 | NOT NULL | - | Requested delivery date |
| delivery_location | NVARCHAR(150) | NOT NULL | - | Delivery location |
| product_code | NVARCHAR(50) | NOT NULL | - | Product code (from BOM) |
| quantity | INT | NOT NULL | - | Order quantity |
| price | DECIMAL(10,2) | NOT NULL | - | Unit price |
| tax | DECIMAL(10,2) | NOT NULL | - | Tax amount |
| total | DECIMAL(10,2) | NOT NULL | - | Total amount (price + tax) |
| payment_terms | NVARCHAR(255) | NOT NULL | - | Payment terms |
| internal_notes | NVARCHAR(MAX) | NULL | - | Internal notes |
| status | NVARCHAR(50) | NOT NULL | 'draft' | Order status |
| created_by | NVARCHAR(150) | NOT NULL | - | Creator user identifier |
| created_at | DATETIME2 | NOT NULL | GETDATE() | Creation timestamp |
| last_updated | DATETIME2 | NULL | - | Last update timestamp |

**Note:** Tenant isolation is achieved by separate databases per tenant. No `tenant_id` column in tenant database tables.

### TypeScript Interface

```typescript
interface CustomerOrder {
  customerOrderId: string;        // Format: CO-001, CO-002, ...
  customerName: string;
  orderDate: string;               // ISO date string
  deliveryDate: string;            // ISO date string
  deliveryLocation: string;
  productCode: string;             // Product code from BOM
  quantity: number;
  price: number;
  tax: number;
  total: number;                   // price + tax
  paymentTerms: string;
  internalNotes?: string;
  status: 'draft' | 'submitted' | 'completed' | 'cancelled';
  createdBy: string;               // User email
  createdAt: string;
  lastUpdated?: string;
}
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/orders/customer-orders` | List all customer orders | ✅ Yes |
| GET | `/api/orders/customer-orders/[id]` | Get single customer order | ✅ Yes |
| POST | `/api/orders/customer-orders` | Create new customer order | ✅ Yes |
| PUT | `/api/orders/customer-orders/[id]` | Update customer order | ✅ Yes |
| DELETE | `/api/orders/customer-orders/[id]` | Delete customer order | ✅ Yes |

### Request/Response Examples

#### GET All Orders
```http
GET /api/orders/customer-orders?tenantId=TNT-001
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "customerOrderId": "CO-001",
      "customerName": "ABC Corporation",
      "orderDate": "2025-01-17T10:00:00Z",
      "deliveryDate": "2025-01-25T10:00:00Z",
      "deliveryLocation": "123 Main St, City",
      "productCode": "PROD-001",
      "quantity": 1000,
      "price": 50000.00,
      "tax": 5000.00,
      "total": 55000.00,
      "paymentTerms": "Net 30",
      "status": "submitted",
      "createdBy": "user@example.com",
      "createdAt": "2025-01-17T10:00:00Z"
    }
  ],
  "source": "mssql"
}
```

#### POST Create Order
```http
POST /api/orders/customer-orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "customerName": "ABC Corporation",
  "orderDate": "2025-01-17",
  "deliveryDate": "2025-01-25",
  "deliveryLocation": "123 Main St, City",
  "productCode": "PROD-001",
  "quantity": 1000,
  "price": 50000.00,
  "tax": 5000.00,
  "total": 55000.00,
  "paymentTerms": "Net 30",
  "internalNotes": "Rush order",
  "createdBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "customerOrderId": "CO-001",
    "status": "draft",
    ...
  },
  "message": "Order created successfully"
}
```

#### PUT Update Order
```http
PUT /api/orders/customer-orders/CO-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "submitted",
  "quantity": 1200,
  "total": 66000.00
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "customerOrderId": "CO-001",
    "status": "submitted",
    "quantity": 1200,
    ...
  },
  "message": "Order updated successfully"
}
```

---

## Create Order Flow

### Complete Creation Sequence

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant CO_API
    participant Auth
    participant SAAS_DB
    participant Tenant_DB
    participant Response_Mapper
    participant Audit_Log
    
    User->>Frontend: Fill order form<br/>{customerName, productCode, quantity, ...}
    Frontend->>CO_API: POST /api/orders/customer-orders<br/>{tenantId, ...orderData}
    
    CO_API->>Auth: authenticate(request)
    Auth-->>CO_API: User payload
    
    CO_API->>CO_API: Validate tenantId
    CO_API->>CO_API: canAccessTenant(user, tenantId)
    
    CO_API->>SAAS_DB: Get tenant DB config<br/>SELECT db_host, db_name, ... FROM tenants
    SAAS_DB-->>CO_API: DB connection config<br/>{dbHost, dbName, dbUsername, dbPassword, dbPort: 1433}
    
    CO_API->>Tenant_DB: Create SQL Server connection<br/>(mssql package)
    Tenant_DB-->>CO_API: Connection established
    
    CO_API->>Tenant_DB: SELECT COUNT(*) as count<br/>FROM customer_orders
    Tenant_DB-->>CO_API: Existing count = 5
    
    CO_API->>CO_API: Generate orderId = 'CO-' + padStart(count + 1, 3, '0')<br/>= 'CO-006'
    
    CO_API->>Tenant_DB: INSERT INTO customer_orders<br/>(customer_order_id, customer_name,<br/>order_date, delivery_date, delivery_location,<br/>product_code, quantity, price, tax, total,<br/>payment_terms, internal_notes, status, created_by)<br/>VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    
    Tenant_DB-->>CO_API: Order inserted
    
    CO_API->>Tenant_DB: SELECT * FROM customer_orders<br/>WHERE customer_order_id = 'CO-006'
    Tenant_DB-->>CO_API: Order record (snake_case)
    
    CO_API->>Response_Mapper: mapCustomerOrderResponse(order)
    Response_Mapper->>Response_Mapper: Convert snake_case to camelCase<br/>customer_order_id → customerOrderId<br/>order_date → orderDate<br/>delivery_date → deliveryDate<br/>...
    Response_Mapper-->>CO_API: Mapped order (camelCase)
    
    CO_API->>Audit_Log: logAuditEvent({<br/>  action: 'CREATE',<br/>  entityType: 'CustomerOrder',<br/>  entityId: 'CO-006',<br/>  newValue: {...}<br/>})
    Audit_Log->>Tenant_DB: INSERT INTO audit_log
    Tenant_DB-->>Audit_Log: Audit logged
    
    CO_API-->>Frontend: {success: true, data: {...}, message: "Order created successfully"}
    Frontend->>User: Display success message<br/>Show order details
```

### Order ID Generation

```mermaid
flowchart TD
    START[Create Order Request] --> COUNT["Query COUNT&#40;&#42;&#41; as count<br/>FROM customer_orders"]
    COUNT --> GET_COUNT[Get existing count<br/>e.g., count = 5]
    GET_COUNT --> CALC[Calculate new ID<br/>count + 1 = 6]
    CALC --> PAD["Pad with zeros<br/>padStart&#40;6, 3, '0'&#41; = '006'"]
    PAD --> FORMAT[Format ID<br/>'CO-' + '006' = 'CO-006']
    FORMAT --> USE[Use as customer_order_id]
    
    style FORMAT fill:#e8f5e9
```

---

## Update Order Flow

### Update Sequence

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant CO_API
    participant Tenant_DB
    participant Response_Mapper
    participant Audit_Log
    
    User->>Frontend: Edit order details<br/>{status: 'submitted', quantity: 1200}
    Frontend->>CO_API: PUT /api/orders/customer-orders/CO-001<br/>{tenantId, status, quantity, ...}
    
    CO_API->>CO_API: Authenticate & validate
    CO_API->>Tenant_DB: SELECT * FROM customer_orders<br/>WHERE customer_order_id = 'CO-001'
    Tenant_DB-->>CO_API: Current order (for audit log)
    
    CO_API->>CO_API: Build dynamic UPDATE query
    CO_API->>CO_API: Build update fields array<br/>['status = ?', 'quantity = ?', 'last_updated = GETDATE()']
    CO_API->>CO_API: Build values array<br/>['submitted', 1200, 'CO-001']
    
    CO_API->>Tenant_DB: UPDATE customer_orders<br/>SET status = ?, quantity = ?, last_updated = GETDATE()<br/>WHERE customer_order_id = ?
    
    Tenant_DB-->>CO_API: Update successful
    
    CO_API->>Tenant_DB: SELECT * FROM customer_orders<br/>WHERE customer_order_id = 'CO-001'
    Tenant_DB-->>CO_API: Updated order record
    
    CO_API->>Response_Mapper: mapCustomerOrderResponse(order)
    Response_Mapper-->>CO_API: Mapped order
    
    CO_API->>Audit_Log: logAuditEvent({<br/>  action: 'UPDATE',<br/>  entityType: 'CustomerOrder',<br/>  entityId: 'CO-001',<br/>  oldValue: {...},<br/>  newValue: {...}<br/>})
    Audit_Log->>Tenant_DB: INSERT INTO audit_log
    Tenant_DB-->>Audit_Log: Audit logged
    
    CO_API-->>Frontend: {success: true, data: {...}, message: "Order updated successfully"}
    Frontend->>User: Display updated order
```

### Dynamic Update Query Building

```mermaid
flowchart TD
    START[Update Request Body] --> CHECK_FIELDS{Check each field}
    
    CHECK_FIELDS -->|customerName provided| ADD_NAME[Add 'customer_name = ?'<br/>Add value to array]
    CHECK_FIELDS -->|deliveryLocation provided| ADD_LOC[Add 'delivery_location = ?'<br/>Add value to array]
    CHECK_FIELDS -->|productCode provided| ADD_PROD[Add 'product_code = ?'<br/>Add value to array]
    CHECK_FIELDS -->|quantity provided| ADD_QTY[Add 'quantity = ?'<br/>Add value to array]
    CHECK_FIELDS -->|price provided| ADD_PRICE[Add 'price = ?'<br/>Add value to array]
    CHECK_FIELDS -->|tax !== undefined| ADD_TAX[Add 'tax = ?'<br/>Add value to array]
    CHECK_FIELDS -->|total provided| ADD_TOTAL[Add 'total = ?'<br/>Add value to array]
    CHECK_FIELDS -->|paymentTerms provided| ADD_TERMS[Add 'payment_terms = ?'<br/>Add value to array]
    CHECK_FIELDS -->|internalNotes !== undefined| ADD_NOTES[Add 'internal_notes = ?'<br/>Add value to array]
    CHECK_FIELDS -->|status provided| ADD_STATUS[Add 'status = ?'<br/>Add value to array]
    
    ADD_NAME --> ALWAYS_UPDATE
    ADD_LOC --> ALWAYS_UPDATE
    ADD_PROD --> ALWAYS_UPDATE
    ADD_QTY --> ALWAYS_UPDATE
    ADD_PRICE --> ALWAYS_UPDATE
    ADD_TAX --> ALWAYS_UPDATE
    ADD_TOTAL --> ALWAYS_UPDATE
    ADD_TERMS --> ALWAYS_UPDATE
    ADD_NOTES --> ALWAYS_UPDATE
    ADD_STATUS --> ALWAYS_UPDATE
    
    ALWAYS_UPDATE["Always add 'last_updated = GETDATE&#40;&#41;'<br/>&#40;SQL Server function&#41;"] --> BUILD_QUERY[Build SQL query<br/>UPDATE customer_orders<br/>SET field1 = ?, field2 = ?, ...<br/>WHERE customer_order_id = ?]
    BUILD_QUERY --> EXECUTE[Execute with values array<br/>&#40;Parameters: @param0, @param1, ...&#41;]
    
    style BUILD_QUERY fill:#e8f5e9
```

---

## Data Flow Diagrams

### Order Creation Data Flow

```mermaid
flowchart LR
    subgraph "Input"
        USER_INPUT[User Input<br/>Form Data]
    end
    
    subgraph "Processing"
        VALIDATE[Validate Input]
        GEN_ID[Generate Order ID<br/>CO-XXX]
        INSERT[INSERT into DB<br/>SQL Server]
    end
    
    subgraph "Database"
        CO_TABLE[(customer_orders<br/>SQL Server)]
    end
    
    subgraph "Output"
        ORDER_RESPONSE[Order Response<br/>camelCase]
        AUDIT_LOG[(audit_log)]
    end
    
    USER_INPUT --> VALIDATE
    VALIDATE --> GEN_ID
    GEN_ID --> INSERT
    INSERT --> CO_TABLE
    CO_TABLE --> ORDER_RESPONSE
    INSERT --> AUDIT_LOG
    
    style USER_INPUT fill:#e1f5ff
    style ORDER_RESPONSE fill:#e8f5e9
```

### Order to Sales Order Flow

```mermaid
sequenceDiagram
    participant CO as Customer Order
    participant SO_API as Sales Order API
    participant SO_DB as Sales Orders Table
    
    Note over CO: Status: submitted
    CO->>SO_API: Create Sales Order<br/>{customerOrderId: "CO-001"}
    SO_API->>SO_DB: INSERT sales_orders<br/>{customer_order_id: "CO-001", ...}
    SO_DB-->>SO_API: Sales Order Created
    SO_API-->>CO: Sales Order ID
```

---

## Business Rules

### Order Creation Rules

```mermaid
graph TB
    subgraph "Validation Rules"
        VALIDATE_TENANT[Tenant ID required]
        VALIDATE_CUSTOMER[Customer name required]
        VALIDATE_PRODUCT[Product code required]
        VALIDATE_QUANTITY[Quantity > 0]
        VALIDATE_DATES[Delivery date >= Order date]
    end
    
    subgraph "Auto-Generated Fields"
        AUTO_ID[Order ID: CO-XXX<br/>Format: CO-001, CO-002, ...]
        AUTO_STATUS[Status: draft]
        AUTO_CREATED["created_at: GETDATE&#40;&#41;<br/>&#40;SQL Server function&#41;"]
    end
    
    subgraph "Calculated Fields"
        CALC_TOTAL[total = price + tax<br/>if not provided]
    end
    
    VALIDATE_TENANT --> CREATE
    VALIDATE_CUSTOMER --> CREATE
    VALIDATE_PRODUCT --> CREATE
    VALIDATE_QUANTITY --> CREATE
    VALIDATE_DATES --> CREATE
    
    CREATE[Create Order] --> AUTO_ID
    CREATE --> AUTO_STATUS
    CREATE --> AUTO_CREATED
    CREATE --> CALC_TOTAL
    
    style CREATE fill:#e8f5e9
```

### Status Transition Rules

```mermaid
flowchart TD
    CURRENT_STATUS{Current Status} --> DRAFT_RULES{Is Draft?}
    CURRENT_STATUS --> SUBMITTED_RULES{Is Submitted?}
    CURRENT_STATUS --> COMPLETED_RULES{Is Completed?}
    CURRENT_STATUS --> CANCELLED_RULES{Is Cancelled?}
    
    DRAFT_RULES -->|Can transition to| ALLOW_SUBMIT[submitted]
    DRAFT_RULES -->|Can transition to| ALLOW_CANCEL[cancelled]
    DRAFT_RULES -->|Can edit| ALLOW_EDIT[Edit fields]
    
    SUBMITTED_RULES -->|Can transition to| ALLOW_COMPLETE[completed]
    SUBMITTED_RULES -->|Can transition to| ALLOW_CANCEL2[cancelled]
    SUBMITTED_RULES -->|Can edit| ALLOW_EDIT2[Edit fields]
    
    COMPLETED_RULES -->|Cannot change| BLOCK_CHANGE[Block all changes]
    CANCELLED_RULES -->|Cannot change| BLOCK_CHANGE2[Block all changes]
    
    style ALLOW_SUBMIT fill:#e8f5e9
    style ALLOW_COMPLETE fill:#e8f5e9
    style BLOCK_CHANGE fill:#ffebee
    style BLOCK_CHANGE2 fill:#ffebee
```

### Order Deletion Rules

```mermaid
flowchart TD
    DELETE_REQUEST[Delete Order Request] --> CHECK_STATUS{Check Order Status}
    
    CHECK_STATUS -->|draft| ALLOW_DELETE[Allow Deletion]
    CHECK_STATUS -->|submitted| CHECK_SALES{Has Sales Order?}
    CHECK_STATUS -->|completed| BLOCK_DELETE[Block Deletion<br/>Order already completed]
    CHECK_STATUS -->|cancelled| ALLOW_DELETE2[Allow Deletion]
    
    CHECK_SALES -->|No| ALLOW_DELETE3[Allow Deletion]
    CHECK_SALES -->|Yes| WARN_DELETE[Warn: Sales Order exists<br/>Delete anyway?]
    
    ALLOW_DELETE --> EXECUTE_DELETE[DELETE FROM customer_orders<br/>WHERE customer_order_id = ?]
    ALLOW_DELETE2 --> EXECUTE_DELETE
    ALLOW_DELETE3 --> EXECUTE_DELETE
    WARN_DELETE -->|Confirm| EXECUTE_DELETE
    WARN_DELETE -->|Cancel| CANCEL_DELETE[Cancel Deletion]
    
    EXECUTE_DELETE --> AUDIT_LOG[Log audit event<br/>action: 'DELETE']
    
    style ALLOW_DELETE fill:#e8f5e9
    style BLOCK_DELETE fill:#ffebee
```

---

## Error Handling

### Error Scenarios

```mermaid
flowchart TD
    REQUEST[API Request] --> AUTH{Authenticated?}
    AUTH -->|No| ERROR_401[401 Unauthorized]
    AUTH -->|Yes| TENANT{Valid Tenant?}
    
    TENANT -->|No| ERROR_400[400 Tenant ID required]
    TENANT -->|Yes| ACCESS{Can Access Tenant?}
    
    ACCESS -->|No| ERROR_403[403 Forbidden]
    ACCESS -->|Yes| VALIDATE{Valid Request?}
    
    VALIDATE -->|Missing fields| ERROR_400_VAL[400 Validation Error]
    VALIDATE -->|Valid| DB_CHECK{DB Configured?}
    
    DB_CHECK -->|No| ERROR_500[500 Database not configured]
    DB_CHECK -->|Yes| EXECUTE[Execute Query<br/>SQL Server]
    
    EXECUTE -->|Success| SUCCESS[200 Success]
    EXECUTE -->|Error| ERROR_500_DB[500 Database Error]
    
    style ERROR_401 fill:#ffebee
    style ERROR_400 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style ERROR_500 fill:#ffebee
    style ERROR_500_DB fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

### Error Response Examples

#### 404 Not Found
```json
{
  "success": false,
  "message": "Order not found"
}
```

#### 400 Bad Request
```json
{
  "success": false,
  "message": "Tenant ID is required"
}
```

---

## Audit Logging

All customer order operations (CREATE, UPDATE, DELETE) are automatically logged to the `audit_log` table with:
- User email
- Action type (CREATE, UPDATE, DELETE)
- Entity type (CustomerOrder)
- Entity ID (customer_order_id)
- Old value (for UPDATE/DELETE)
- New value (for CREATE/UPDATE)
- IP address and user agent

---

**End of Customer Orders Documentation**
