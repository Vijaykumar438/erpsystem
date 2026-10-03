# Shipping

> **Shipping schedule management with dispatch tracking and delivery management**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Auto-Timestamp Management](#auto-timestamp-management)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)
6. [Flow Diagrams](#flow-diagrams)
7. [Business Rules](#business-rules)

---

## Overview

Shipping Schedules track product shipments from production to customer delivery, linking Sales Orders to physical shipments and Bottle IDs. The operational rule is that a sales order is associated with exactly one active shipping record and therefore one traceability/shipping ID sequence.

### Current Business Rules

- One active shipping record per sales order.
- One shipping ID / traceability ID is allowed for each sales order.
- Shipping can be created only after inspection approval for the linked sales order.
- Traceability IDs follow the Q-number schema, such as `Q1`, `Q2`, `Q56`.
- Duplicate shipping creation for the same sales order is blocked even if the order still has remaining quantity.

### Shipping Lifecycle

```mermaid
flowchart TD
    SO[Sales Order<br/>Status: completed] --> CREATE[Create Shipping Schedule<br/>Status: planned]
    
    CREATE --> DISPATCH{Dispatch Now?}
    DISPATCH -->|Yes| IN_TRANSIT[Status: in_transit<br/>dispatched_at: GETDATE()]
    DISPATCH -->|No| PLANNED[Status: planned]
    
    PLANNED --> MANUAL_DISPATCH{Manual Dispatch?}
    MANUAL_DISPATCH -->|Yes| IN_TRANSIT
    
    IN_TRANSIT --> DELIVERED[Status: delivered<br/>delivered_at: GETDATE()]
    
    style CREATE fill:#e1f5ff
    style IN_TRANSIT fill:#fff4e1
    style DELIVERED fill:#e8f5e9
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Planned: Create Shipping Schedule
    
    Planned --> InTransit: Dispatch<br/>(Auto-set dispatched_at)
    Planned --> Planned: Update Details
    
    InTransit --> Delivered: Mark Delivered<br/>(Auto-set delivered_at)
    InTransit --> InTransit: Update Location
    
    Delivered --> [*]: Shipment Complete
    
    note right of InTransit
        Auto-sets:
        - dispatched_at = new Date().toISOString()
          .slice(0, 19).replace('T', ' ')
        (JavaScript-generated timestamp)
    end note
    
    note right of Delivered
        Auto-sets:
        - delivered_at = new Date().toISOString()
          .slice(0, 19).replace('T', ' ')
        (JavaScript-generated timestamp)
    end note
```

### Status Values

| Status | Description | Auto-Actions | Timestamps |
|--------|-------------|--------------|------------|
| `planned` | Shipment planned, not dispatched | None | None |
| `in_transit` | Shipment dispatched | **Auto-set `dispatched_at` (JavaScript-generated timestamp)** | `dispatched_at` |
| `delivered` | Shipment delivered | **Auto-set `delivered_at` (JavaScript-generated timestamp)** | `dispatched_at`, `delivered_at` |
| `cancelled` | Shipment cancelled before dispatch | None | None |

### Single Shipment Rule

```mermaid
flowchart LR
    A[Select Sales Order] --> B{Shipping already exists for this sales order?}
    B -->|Yes| C[Reject creation<br/>Only one active shipping record is allowed]
    B -->|No| D[Proceed with shipping creation]
    D --> E[Approved inspection required]
    E --> F[Create shipping schedule and traceability link]
```

---

## Auto-Timestamp Management

### Dispatch Timestamp Flow

```mermaid
sequenceDiagram
    participant User
    participant SHIP_API
    participant Tenant_DB
    
    User->>SHIP_API: PUT /api/orders/shipping/SHIP-001<br/>{status: "in_transit"}
    
    SHIP_API->>Tenant_DB: SELECT status FROM shipping_schedules<br/>WHERE shipping_id = 'SHIP-001'
    Tenant_DB-->>SHIP_API: Current status = 'planned'
    
    SHIP_API->>SHIP_API: Check: newStatus === 'in_transit'<br/>AND currentStatus !== 'in_transit'
    SHIP_API->>SHIP_API: Set dispatchedAt = new Date().toISOString()<br/>.slice(0, 19).replace('T', ' ')<br/>(if not provided)
    
    SHIP_API->>Tenant_DB: UPDATE shipping_schedules<br/>SET status = 'in_transit',<br/>dispatched_at = ?<br/>WHERE shipping_id = 'SHIP-001'
    
    Tenant_DB-->>SHIP_API: Update successful
    SHIP_API-->>User: {success: true, data: {...}}
```

### Delivery Timestamp Flow

```mermaid
sequenceDiagram
    participant User
    participant SHIP_API
    participant Tenant_DB
    
    User->>SHIP_API: PUT /api/orders/shipping/SHIP-001<br/>{status: "delivered"}
    
    SHIP_API->>Tenant_DB: SELECT status FROM shipping_schedules<br/>WHERE shipping_id = 'SHIP-001'
    Tenant_DB-->>SHIP_API: Current status = 'in_transit'
    
    SHIP_API->>SHIP_API: Check: newStatus === 'delivered'<br/>AND currentStatus !== 'delivered'
    SHIP_API->>SHIP_API: Set deliveredAt = new Date().toISOString()<br/>.slice(0, 19).replace('T', ' ')<br/>(if not provided)
    
    SHIP_API->>Tenant_DB: UPDATE shipping_schedules<br/>SET status = 'delivered',<br/>delivered_at = ?<br/>WHERE shipping_id = 'SHIP-001'
    
    Tenant_DB-->>SHIP_API: Update successful
    SHIP_API-->>User: {success: true, data: {...}}
```

---

## Data Model

### Database Schema

**Table:** `shipping_schedules` (SQL Server 2022)

| Column Name | Data Type | Constraints | Default | Description |
|------------|-----------|------------|---------|-------------|
| shipping_id | NVARCHAR(50) | PRIMARY KEY | - | Unique shipping identifier |
| sales_order_id | NVARCHAR(50) | NULL | - | Reference to sales order |
| customer_order_id | INT | NULL | - | Reference to customer order (INT type) |
| product_code | NVARCHAR(50) | NULL | - | Product code |
| dispatch_date | DATETIME2 | NOT NULL | - | Dispatch date, auto-derived from the latest production end date for the selected sales order |
| expected_delivery_date | DATETIME2 | NULL | - | Expected delivery date |
| vehicle_number | NVARCHAR(50) | NOT NULL | - | Vehicle number |
| driver_name | NVARCHAR(100) | NULL | - | Driver name |
| driver_contact | NVARCHAR(20) | NULL | - | Driver contact |
| quantity | INT | NOT NULL | - | Shipping quantity |
| destination | NVARCHAR(200) | NOT NULL | - | Destination address |
| bottle_ids_shipped | NVARCHAR(MAX) | NULL | - | List of bottle IDs shipped (JSON string or comma-separated) |
| shipping_notes | NVARCHAR(MAX) | NULL | - | Shipping notes |
| status | NVARCHAR(50) | NOT NULL | 'planned' | Shipping status |
| created_by | NVARCHAR(150) | NOT NULL | - | Creator user identifier |
| created_at | DATETIME2 | NOT NULL | GETDATE() | Creation timestamp |
| dispatched_at | DATETIME2 | NULL | - | Actual dispatch timestamp (auto-set) |
| delivered_at | DATETIME2 | NULL | - | Actual delivery timestamp (auto-set) |

**Note:** `customer_order_id` is INT type (different from NVARCHAR in customer_orders table).

### TypeScript Interface

```typescript
interface ShippingSchedule {
  shippingId: string;
  salesOrderId: string;
  customerOrderId?: string;
  productCode?: string;
  dispatchDate: string;            // ISO date string
  expectedDeliveryDate?: string;   // ISO date string
  vehicleNumber: string;
  driverName?: string;
  driverContact?: string;
  quantity: number;
  destination: string;
  bottleIdsShipped?: string;      // JSON string or comma-separated
  shippingNotes?: string;
  status: 'planned' | 'in_transit' | 'delivered';
  createdBy: string;               // User email
  createdAt: string;
  dispatchedAt?: string;           // ISO date string (auto-set)
  deliveredAt?: string;            // ISO date string (auto-set)
}
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/orders/shipping` | List all shipping schedules | ✅ Yes |
| GET | `/api/orders/shipping/[id]` | Get single shipping schedule | ✅ Yes |
| POST | `/api/orders/shipping` | Create new shipping schedule | ✅ Yes |
| PUT | `/api/orders/shipping/[id]` | Update shipping schedule | ✅ Yes |
| DELETE | `/api/orders/shipping/[id]` | Delete shipping schedule | ✅ Yes |

### Request/Response Examples

#### POST Create Shipping
```http
POST /api/orders/shipping
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "salesOrderId": "SO-001",
  "customerOrderId": "CO-001",
  "productCode": "PROD-001",
  "dispatchDate": "2025-01-20",
  "expectedDeliveryDate": "2025-01-22",
  "vehicleNumber": "TN-01-AB-1234",
  "driverName": "John Driver",
  "driverContact": "+91-1234567890",
  "quantity": 1000,
  "destination": "123 Main St, City",
  "bottleIdsShipped": "[\"BOT-20250117-0001\", \"BOT-20250117-0002\"]",
  "shippingNotes": "Handle with care",
  "createdBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "shippingId": "SHIP-1234567890",
    "status": "planned",
    ...
  },
  "message": "Shipping schedule created successfully"
}
```

#### PUT Update Shipping (Dispatch)
```http
PUT /api/orders/shipping/SHIP-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "in_transit"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "shippingId": "SHIP-001",
    "status": "in_transit",
    "dispatchedAt": "2025-01-17T10:00:00Z",
    ...
  },
  "message": "Shipment updated successfully"
}
```

#### PUT Update Shipping (Deliver)
```http
PUT /api/orders/shipping/SHIP-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "delivered"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "shippingId": "SHIP-001",
    "status": "delivered",
    "dispatchedAt": "2025-01-17T10:00:00Z",
    "deliveredAt": "2025-01-19T14:30:00Z",
    ...
  },
  "message": "Shipment updated successfully"
}
```

---

## Flow Diagrams

### Shipping Creation Flow

```mermaid
flowchart TD
    CREATE[Create Shipping Request] --> VALIDATE[Validate Input]
    VALIDATE --> GEN_ID[Generate Shipping ID<br/>Format: SHIP-{timestamp}]
    GEN_ID --> INSERT[INSERT shipping_schedules<br/>Status: planned<br/>dispatch_date: required]
    INSERT --> RETURN[Return Shipping Schedule]
    
    style INSERT fill:#e8f5e9
```

### Status Update Flow

```mermaid
flowchart TD
    UPDATE[Update Shipping Status] --> GET_CURRENT[Get Current Status<br/>FROM shipping_schedules]
    GET_CURRENT --> CHECK_NEW{newStatus}
    
    CHECK_NEW -->|'in_transit'| CHECK_CURRENT1{currentStatus != 'in_transit'?}
    CHECK_NEW -->|'delivered'| CHECK_CURRENT2{currentStatus != 'delivered'?}
    CHECK_NEW -->|Other| NORMAL_UPDATE[Normal Update]
    
    CHECK_CURRENT1 -->|Yes| AUTO_DISPATCH["Set dispatched_at = GETDATE&#40;&#41;<br/>&#40;if not provided&#41;"]
    CHECK_CURRENT1 -->|No| NORMAL_UPDATE
    
    CHECK_CURRENT2 -->|Yes| AUTO_DELIVER["Set delivered_at = GETDATE&#40;&#41;<br/>&#40;if not provided&#41;"]
    CHECK_CURRENT2 -->|No| NORMAL_UPDATE
    
    AUTO_DISPATCH --> UPDATE_DB[UPDATE shipping_schedules<br/>SET status = ?, dispatched_at = ?]
    AUTO_DELIVER --> UPDATE_DB[UPDATE shipping_schedules<br/>SET status = ?, delivered_at = ?]
    NORMAL_UPDATE --> UPDATE_DB[UPDATE shipping_schedules<br/>SET ...]
    
    UPDATE_DB --> RETURN[Return Updated Shipping]
    
    style AUTO_DISPATCH fill:#fff4e1
    style AUTO_DELIVER fill:#e8f5e9
```

### Dynamic Update Query Building

```mermaid
flowchart TD
    START[Update Request Body] --> CHECK_FIELDS{Check each field}
    
    CHECK_FIELDS -->|status provided| ADD_STATUS[Add 'status = ?']
    CHECK_FIELDS -->|vehicleNumber provided| ADD_VEHICLE[Add 'vehicle_number = ?']
    CHECK_FIELDS -->|driverName provided| ADD_DRIVER[Add 'driver_name = ?']
    CHECK_FIELDS -->|driverContact provided| ADD_CONTACT[Add 'driver_contact = ?']
    CHECK_FIELDS -->|expectedDeliveryDate provided| ADD_EXPECTED[Add 'expected_delivery_date = ?']
    CHECK_FIELDS -->|bottleIdsShipped provided| ADD_BOTTLES[Add 'bottle_ids_shipped = ?']
    CHECK_FIELDS -->|dispatchedAt provided| ADD_DISPATCHED[Add 'dispatched_at = ?']
    CHECK_FIELDS -->|deliveredAt provided| ADD_DELIVERED[Add 'delivered_at = ?']
    
    ADD_STATUS --> CHECK_STATUS_AUTO{status = 'in_transit'<br/>AND current != 'in_transit'?}
    ADD_STATUS --> CHECK_DELIVERED_AUTO{status = 'delivered'<br/>AND current != 'delivered'?}
    
    CHECK_STATUS_AUTO -->|Yes| AUTO_DISPATCH_TIME[Auto-set dispatched_at<br/>= GETDATE()]
    CHECK_DELIVERED_AUTO -->|Yes| AUTO_DELIVERED_TIME[Auto-set delivered_at<br/>= GETDATE()]
    
    AUTO_DISPATCH_TIME --> BUILD_QUERY
    AUTO_DELIVERED_TIME --> BUILD_QUERY
    ADD_VEHICLE --> BUILD_QUERY
    ADD_DRIVER --> BUILD_QUERY
    ADD_CONTACT --> BUILD_QUERY
    ADD_EXPECTED --> BUILD_QUERY
    ADD_BOTTLES --> BUILD_QUERY
    ADD_DISPATCHED --> BUILD_QUERY
    ADD_DELIVERED --> BUILD_QUERY
    
    BUILD_QUERY[Build SQL query<br/>UPDATE shipping_schedules<br/>SET field1 = ?, field2 = ?, ...<br/>WHERE shipping_id = ?] --> EXECUTE[Execute with values array]
    
    style BUILD_QUERY fill:#e8f5e9
    style AUTO_DISPATCH_TIME fill:#fff4e1
    style AUTO_DELIVERED_TIME fill:#e8f5e9
```

---

## Business Rules

### Timestamp Auto-Setting Rules

```mermaid
graph TB
    subgraph "On Status Change to 'in_transit'"
        CHECK_DISPATCH{currentStatus != 'in_transit'?}
        CHECK_DISPATCH -->|Yes| AUTO_DISPATCH["Set dispatched_at = GETDATE&#40;&#41;<br/>&#40;if not provided in request&#41;"]
        CHECK_DISPATCH -->|No| SKIP_DISPATCH[Skip auto-set]
    end
    
    subgraph "On Status Change to 'delivered'"
        CHECK_DELIVER{currentStatus != 'delivered'?}
        CHECK_DELIVER -->|Yes| AUTO_DELIVER["Set delivered_at = GETDATE&#40;&#41;<br/>&#40;if not provided in request&#41;"]
        CHECK_DELIVER -->|No| SKIP_DELIVER[Skip auto-set]
    end
    
    style AUTO_DISPATCH fill:#fff4e1
    style AUTO_DELIVER fill:#e8f5e9
```

### Status Transition Rules

```mermaid
flowchart TD
    CURRENT{Current Status} --> PLANNED_RULES{Is Planned?}
    CURRENT --> IN_TRANSIT_RULES{Is In Transit?}
    CURRENT --> DELIVERED_RULES{Is Delivered?}
    
    PLANNED_RULES -->|Can transition to| ALLOW_DISPATCH[in_transit<br/>&#40;Auto-set dispatched_at&#41;]
    PLANNED_RULES -->|Can edit| ALLOW_EDIT[Edit fields]
    
    IN_TRANSIT_RULES -->|Can transition to| ALLOW_DELIVER[delivered<br/>&#40;Auto-set delivered_at&#41;]
    IN_TRANSIT_RULES -->|Can edit| ALLOW_EDIT2[Edit fields]
    
    DELIVERED_RULES -->|Cannot change| BLOCK_CHANGE[Block all changes]
    
    style ALLOW_DISPATCH fill:#fff4e1
    style ALLOW_DELIVER fill:#e8f5e9
    style BLOCK_CHANGE fill:#ffebee
```

### Shipping ID Generation

Shipping IDs are generated using timestamp-based format:
```
SHIP-{timestamp}
```

**Example:** `SHIP-1234567890`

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
  "message": "Shipment not found"
}
```

#### 400 Bad Request
```json
{
  "success": false,
  "message": "No fields to update"
}
```

---

## Integration with Bottle Traceability

When shipping status changes to `delivered`, the system should update related bottle traceability records:

```mermaid
sequenceDiagram
    participant SHIP_API
    participant Shipping_Table
    participant Bottle_Table
    
    SHIP_API->>Shipping_Table: UPDATE shipping_schedules<br/>SET status = 'delivered',<br/>delivered_at = GETDATE()
    
    Note over SHIP_API,Bottle_Table: Update bottle traceability
    SHIP_API->>Bottle_Table: UPDATE bottle_traceability<br/>SET shipping_status = 'delivered'<br/>WHERE shipping_schedule_id = ?
    
    Bottle_Table-->>SHIP_API: Bottles updated
```

**Note:** This integration is handled at the application level, not automatically by the database.

---

**End of Shipping Documentation**
