# Production Orders

> **Production order lifecycle with material shortage blocking and Q-number traceability generation**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Production Blocking Logic](#production-blocking-logic)
4. [Material Order Auto-Generation](#material-order-auto-generation)
5. [Traceability ID Generation](#traceability-id-generation)
6. [Data Model](#data-model)
7. [API Endpoints](#api-endpoints)
8. [Flow Diagrams](#flow-diagrams)
9. [Business Rules](#business-rules)

---

## Overview

Production Orders manage the manufacturing process, from scheduling to completion, with automatic material order generation and controlled production start gates. This workflow enforces the real operational rule that a production order must be planned in batches of no more than 6 bottles, and materials must be fully issued before the order can progress to production.

### Current Business Rules

- Maximum planned quantity per production order: 6 bottles.
- A sales order may be split across multiple production orders only when the total quantity remains within the sales order limit and each individual production order remains at or below 6 bottles.
- Production cannot start while any required material order is still pending or partially issued.
- Operation start is also blocked until material issue is complete for the linked production order.
- Once the production order is approved for shipping through quality inspection, the shipping record can be created for that sales order.

### Production Lifecycle

```mermaid
flowchart TD
    SO[Sales Order<br/>Status: released] --> AUTO_CREATE[Auto-Create Production Order<br/>Status: draft]
    
    AUTO_CREATE --> AUTO_MO[Auto-Generate Material Orders<br/>from BOM]
    AUTO_MO --> CHECK_SHORTAGE{Check Material Shortages<br/>shortage_flag = 1?}
    
    CHECK_SHORTAGE -->|Has Shortages| BLOCKED[Production Blocked<br/>Cannot start]
    CHECK_SHORTAGE -->|No Shortages| SCHEDULED[Status: scheduled]
    
    BLOCKED --> RESOLVE{Resolve Shortages?}
    RESOLVE -->|Yes| SCHEDULED
    RESOLVE -->|No| BLOCKED
    
    SCHEDULED --> START{Start Production?<br/>Status: in_progress}
    START -->|Check Shortages| CHECK_AGAIN{Any shortage_flag = 1?}
    CHECK_AGAIN -->|Yes| ERROR_400[400 Production Blocked<br/>Material shortage detected]
    CHECK_AGAIN -->|No| IN_PROGRESS[Status: in_progress]
    
    IN_PROGRESS --> PRODUCE[Produce Goods<br/>Update produced_qty, good_count, reject_count]
    PRODUCE --> GEN_BOTTLES[Generate Traceability IDs<br/>Q1, Q2, Qn]
    GEN_BOTTLES --> QUALITY[Quality Check<br/>Status: quality_check]
    
    QUALITY --> QUALITY_RESULT{Inspection Result?}
    QUALITY_RESULT -->|Pass| COMPLETED[Status: completed]
    QUALITY_RESULT -->|Fail| REWORK{Needs Rework?}
    REWORK -->|Yes| IN_PROGRESS
    REWORK -->|No| COMPLETED
    
    style AUTO_CREATE fill:#e1f5ff
    style BLOCKED fill:#ffebee
    style ERROR_400 fill:#ffebee
    style IN_PROGRESS fill:#fff4e1
    style COMPLETED fill:#e8f5e9
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Draft: Auto-Create from Sales Order
    
    Draft --> Scheduled: Schedule Production
    Draft --> Cancelled: Cancel Order
    Draft --> Draft: Update Details
    
    Scheduled --> InProgress: Start Production<br/>(Check shortages first)
    Scheduled --> Blocked: Material Shortages Detected
    Scheduled --> Cancelled: Cancel Order
    
    Blocked --> Scheduled: Resolve Shortages
    Blocked --> Blocked: Still Has Shortages
    
    InProgress --> QualityCheck: Production Complete
    InProgress --> InProgress: Update Production Data
    
    QualityCheck --> Completed: Quality Pass
    QualityCheck --> InProgress: Rework Required
    
    Completed --> [*]: Order Closed
    Cancelled --> [*]: Order Closed
    
    note right of Scheduled
        Before starting:
        Check all Material Orders
        WHERE shortage_flag = 1
        (BIT type)
    end note
```

### Status Values

| Status | Description | Can Edit | Production Blocking | Next Actions |
|--------|-------------|----------|---------------------|--------------|
| `draft` | Production order created | ✅ Yes | No | Schedule, Cancel |
| `scheduled` | Production scheduled | ✅ Yes | **Blocked if materials are not issued** | Start Production, Cancel |
| `in_progress` | Production in progress | ✅ Yes | **Blocked if shortages** | Update production data, Complete |
| `quality_check` | Awaiting quality inspection | ✅ Yes | No | Pass/Fail, Rework |
| `completed` | Production completed | ❌ No | No | View only |
| `cancelled` | Production cancelled | ❌ No | No | View only |

### Production Order Quantity Limit

```mermaid
flowchart LR
    A[Create Production Order] --> B{Planned Qty <= 6?}
    B -->|No| C[Reject Request<br/>A single production order cannot exceed 6 bottles]
    B -->|Yes| D[Allow Order Creation]
    D --> E[Material orders generated from BOM]
    E --> F[Production can start only after material issue completion]
```

---

## Production Blocking Logic

### Shortage Detection

Production is **blocked** when attempting to start (status change to `in_progress`) if any Material Orders have `shortage_flag = 1` (BIT type).

**Blocking Query:**
```sql
SELECT material_order_id, material_code, shortage_flag, 
       quantity_required, quantity_issued
FROM material_orders 
WHERE production_order_id = ? 
  AND shortage_flag = 1  -- BIT type: 1 = true, 0 = false
```

**Error Response:**
```json
{
  "success": false,
  "message": "Cannot start production: Material shortage detected",
  "error": "PRODUCTION_BLOCKED",
  "shortMaterials": [
    {
      "materialCode": "BTL-EMPTY",
      "materialOrderId": "MO-PO-011-BTL-EMPTY",
      "shortageQty": 500
    }
  ],
  "status": 400
}
```

### Blocking Flow

```mermaid
flowchart TD
    START[Attempt to Start Production<br/>Status: in_progress] --> CHECK_STATUS{Current Status<br/>!= 'in_progress'?}
    
    CHECK_STATUS -->|Already in progress| ALLOW[Allow Update]
    CHECK_STATUS -->|Not in progress| QUERY_SHORTAGE[Query Material Orders<br/>WHERE production_order_id = ?<br/>AND shortage_flag = 1<br/>&#40;BIT type&#41;]
    
    QUERY_SHORTAGE --> HAS_SHORTAGE{Found Shortages?}
    
    HAS_SHORTAGE -->|Yes| BLOCK[Block Production<br/>Return 400 Error<br/>PRODUCTION_BLOCKED]
    HAS_SHORTAGE -->|No| ALLOW_START[Allow Production<br/>Update Status to in_progress]
    
    style BLOCK fill:#ffebee
    style ALLOW_START fill:#e8f5e9
```

---

## Material Order Auto-Generation

When a Production Order is created (manually or from Sales Order), Material Orders are automatically generated from the BOM.

### Auto-Generation Flow

```mermaid
sequenceDiagram
    participant PO_API
    participant Tenant_DB
    participant BOM_Query
    participant INV_Query
    participant MO_API
    
    PO_API->>Tenant_DB: INSERT production_orders<br/>(production_order_id, sales_order_id, ...)
    Tenant_DB-->>PO_API: Production Order Created
    
    Note over PO_API,MO_API: Auto-Generate Material Orders
    PO_API->>BOM_Query: SELECT bom.material_code,<br/>bom.quantity_per_unit,<br/>bom.component_description,<br/>inv.material_description,<br/>inv.unit_of_measure,<br/>inv.available_qty<br/>FROM bom<br/>LEFT JOIN inventory inv<br/>ON bom.material_code = inv.material_code<br/>WHERE bom.product_code = ?<br/>AND bom.is_active = 1<br/>&#40;BIT type&#41;<br/>AND (bom.effective_date IS NULL<br/>OR bom.effective_date <= GETDATE())<br/>AND (bom.expiry_date IS NULL<br/>OR bom.expiry_date >= GETDATE())
    
    BOM_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>BOM_Query: BOM Items
    
    loop For each BOM item
        BOM_Query->>PO_API: Calculate quantityRequired<br/>= Math.ceil(quantity_per_unit × plannedQty)
        BOM_Query->>PO_API: Get availableQty<br/>= bomItem.available_qty || 0
        PO_API->>PO_API: Calculate shortageFlag<br/>= availableQty < quantityRequired<br/>&#40;BIT: 0 or 1&#41;
        
        PO_API->>MO_API: Generate materialOrderId<br/>= 'MO-' + productionOrderId + '-' + material_code<br/>= 'MO-PO-011-BTL-EMPTY'
        
        MO_API->>Tenant_DB: INSERT INTO material_orders<br/>(material_order_id, production_order_id,<br/>material_code, material_name,<br/>material_description, unit_of_measure,<br/>quantity_required, quantity_issued,<br/>shortage_flag, status, created_by)<br/>VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
        
        Tenant_DB-->>MO_API: Material Order Created
    end
    
    MO_API-->>PO_API: Material Orders Created
```

### Material Order ID Format

```
MO-{productionOrderId}-{materialCode}
```

**Examples:**
- `MO-PO-011-BTL-EMPTY`
- `MO-PO-011-BALL-GREEN`
- `MO-PO-011-BALL-BLUE`
- `MO-PO-011-BALL-ORANGE`
- `MO-PO-011-CAP-STD`

---

## Traceability ID Generation

Traceability IDs are generated using the Q-number format: `Q1`, `Q2`, `Q3`, ... and are validated as uppercase values with no leading zeros.

### Generation Flow

```mermaid
sequenceDiagram
    participant User
    participant BOTTLE_API
    participant Tenant_DB
    
    User->>BOTTLE_API: POST /api/production/generate-bottle-ids<br/>{productionOrderId, quantity}
    
    BOTTLE_API->>Tenant_DB: SELECT product_code, shift_id,<br/>operator_name FROM production_orders<br/>WHERE production_order_id = ?
    Tenant_DB-->>BOTTLE_API: Production Order Data
    
    BOTTLE_API->>Tenant_DB: SELECT material_order_id<br/>FROM material_orders<br/>WHERE production_order_id = ?
    Tenant_DB-->>BOTTLE_API: Material Order IDs
    
    BOTTLE_API->>BOTTLE_API: Generate materialsUsed<br/>= JSON.stringify(materialOrderIds)
    
    BOTTLE_API->>BOTTLE_API: Get today's date<br/>dateStr = YYYYMMDD<br/>&#40;e.g., 20250117&#41;
    
    BOTTLE_API->>Tenant_DB: SELECT MAX(CAST(REPLACE(bottle_id, 'Q', '') AS INT)) as max_seq<br/>FROM bottle_traceability<br/>WHERE bottle_id LIKE 'Q%'
    Tenant_DB-->>BOTTLE_API: Existing max sequence = 5
    
    BOTTLE_API->>BOTTLE_API: startSeq = max_seq + 1 = 6
    
    loop For each quantity
        BOTTLE_API->>BOTTLE_API: bottleId = 'Q' + (startSeq + i)<br/>= 'Q6', 'Q7', ...
        
        BOTTLE_API->>Tenant_DB: INSERT INTO bottle_traceability<br/>(bottle_id, production_order_id,<br/>product_code, materials_used,<br/>production_date, shift_id, operator_name,<br/>quality_status, shipping_status,<br/>traceability_status)<br/>VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', 'pending', 'in_production')
        
        Tenant_DB-->>BOTTLE_API: Traceability Record Created
    end
    
    BOTTLE_API-->>User: {<br/>  success: true,<br/>  message: "Generated {quantity} traceability IDs successfully",<br/>  data: [...bottles],<br/>  bottleIds: [...]<br/>}
```

### Traceability ID Format

```
Qn
```

**Examples:**
- `Q1`
- `Q2`
- `Q56`

**Components:**
- **Q:** Required uppercase prefix
- **n:** Sequential positive integer (1, 2, 3, ...)
- No leading zero values are allowed

---

## Data Model

### Database Schema

**Table:** `production_orders` (SQL Server 2022)

| Column Name | Data Type | Constraints | Default | Description |
|------------|-----------|------------|---------|-------------|
| production_order_id | NVARCHAR(50) | PRIMARY KEY | - | Unique production order identifier (PO-001, PO-002, ...) |
| sales_order_id | NVARCHAR(50) | NULL | - | Reference to sales order |
| product_code | NVARCHAR(50) | NOT NULL | - | Product code |
| planned_qty | INT | NOT NULL | - | Planned production quantity |
| produced_qty | INT | NULL | 0 | Actual produced quantity |
| good_count | INT | NULL | 0 | Good units count |
| reject_count | INT | NULL | 0 | Rejected units count |
| start_date | DATETIME2 | NOT NULL | - | Production start date |
| end_date | DATETIME2 | NOT NULL | - | Production end date |
| tact_time | DECIMAL(6,2) | NOT NULL | - | Standard cycle time in minutes (decimal, e.g., 1.5 = 1 min 30 sec) |
| actual_cycle_time | DECIMAL(6,2) | NULL | - | Actual cycle time in minutes (decimal) |
| priority | NVARCHAR(20) | NULL | 'normal' | Production priority |
| notes | NVARCHAR(MAX) | NULL | - | Production notes |
| status | NVARCHAR(50) | NOT NULL | 'draft' | Production order status |
| shift_id | NVARCHAR(50) | NULL | - | Shift identifier |
| operator_name | NVARCHAR(100) | NULL | - | Operator name |
| created_by | NVARCHAR(150) | NOT NULL | - | Creator user identifier |
| created_at | DATETIME2 | NOT NULL | GETDATE() | Creation timestamp |
| last_updated | DATETIME2 | NULL | - | Last update timestamp |

### TypeScript Interface

```typescript
interface ProductionOrder {
  productionOrderId: string;       // Format: PO-001, PO-002, ...
  salesOrderId?: string;
  productCode: string;
  plannedQty: number;
  producedQty?: number;
  goodCount?: number;
  rejectCount?: number;
  startDate: string;                // ISO date string
  endDate: string;                  // ISO date string
  tactTime: number;                 // Minutes (decimal, e.g., 1.5 = 1 min 30 sec)
  actualCycleTime?: number;         // Minutes (decimal)
  priority: 'low' | 'normal' | 'high';
  notes?: string;
  status: 'draft' | 'scheduled' | 'in_progress' | 'quality_check' | 'completed' | 'cancelled';
  shiftId?: string;
  operatorName?: string;
  createdBy: string;                // User email
  createdAt: string;
  lastUpdated?: string;
}
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/production/orders` | List all production orders | ✅ Yes |
| GET | `/api/production/orders/[id]` | Get single production order | ✅ Yes |
| POST | `/api/production/orders` | Create new production order | ✅ Yes |
| PUT | `/api/production/orders/[id]` | Update production order | ✅ Yes |
| DELETE | `/api/production/orders/[id]` | Delete production order | ✅ Yes |
| POST | `/api/production/generate-bottle-ids` | Generate bottle IDs | ✅ Yes |

### Request/Response Examples

#### POST Create Production Order
```http
POST /api/production/orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "salesOrderId": "SO-001",
  "productCode": "PROD-001",
  "plannedQty": 1000,
  "startDate": "2025-01-20",
  "endDate": "2025-01-25",
  "tactTime": 1.5,
  "priority": "high",
  "status": "draft",
  "createdBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "productionOrderId": "PO-011",
    "status": "draft",
    ...
  },
  "message": "Production order created successfully"
}
```

**Note:** Material Orders are automatically generated from BOM when Production Order is created.

#### PUT Update Production Order (Start Production)
```http
PUT /api/production/orders/PO-011
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "in_progress"
}
```

**Response (if blocked):**
```json
{
  "success": false,
  "message": "Cannot start production: Material shortage detected",
  "error": "PRODUCTION_BLOCKED",
  "shortMaterials": [
    {
      "materialCode": "BTL-EMPTY",
      "materialOrderId": "MO-PO-011-BTL-EMPTY",
      "shortageQty": 500
    }
  ],
  "status": 400
}
```

**Response (if allowed):**
```json
{
  "success": true,
  "data": {
    "productionOrderId": "PO-011",
    "status": "in_progress",
    ...
  },
  "message": "Production order updated successfully"
}
```

#### POST Generate Bottle IDs
```http
POST /api/production/generate-bottle-ids
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "productionOrderId": "PO-011",
  "quantity": 100
}
```

**Response:**
```json
{
  "success": true,
  "message": "Generated 100 BottleIDs successfully",
  "data": [
    {
      "bottleId": "BOT-20250117-0001",
      "productionOrderId": "PO-011",
      "productCode": "PROD-001",
      "qualityStatus": "pending",
      "shippingStatus": "pending",
      "traceabilityStatus": "in_production",
      ...
    },
    ...
  ],
  "bottleIds": [
    "BOT-20250117-0001",
    "BOT-20250117-0002",
    ...
  ]
}
```

---

## Flow Diagrams

### Production Order Creation Flow

```mermaid
flowchart TD
    CREATE[Create Production Order] --> GEN_ID[Generate PO ID<br/>PO-XXX]
    GEN_ID --> INSERT[INSERT production_orders<br/>Status: draft]
    INSERT --> GET_BOM[Get BOM for product_code<br/>is_active = 1]
    GET_BOM --> CREATE_MO[Create Material Orders<br/>Calculate shortage_flag]
    CREATE_MO --> RETURN[Return Production Order]
    
    style INSERT fill:#e8f5e9
```

### Production Start Flow

```mermaid
flowchart TD
    START[Start Production<br/>Status: in_progress] --> CHECK_CURRENT{Current Status<br/>!= 'in_progress'?}
    
    CHECK_CURRENT -->|Already in progress| ALLOW_UPDATE[Allow Update]
    CHECK_CURRENT -->|Not in progress| QUERY_SHORTAGE[Query Material Orders<br/>WHERE shortage_flag = 1<br/>&#40;BIT type&#41;]
    
    QUERY_SHORTAGE --> HAS_SHORTAGE{Found Shortages?}
    
    HAS_SHORTAGE -->|Yes| BLOCK[Block Production<br/>400 PRODUCTION_BLOCKED]
    HAS_SHORTAGE -->|No| UPDATE_STATUS[Update Status<br/>to in_progress]
    
    UPDATE_STATUS --> RETURN[Return Success]
    
    style BLOCK fill:#ffebee
    style UPDATE_STATUS fill:#e8f5e9
```

---

## Business Rules

### Production Blocking Rules

```mermaid
graph TB
    subgraph "Before Starting Production"
        CHECK_SHORTAGE[Check Material Orders<br/>WHERE shortage_flag = 1<br/>&#40;BIT type&#41;]
        CHECK_SHORTAGE -->|Found| BLOCK[Block Production<br/>Return 400 Error]
        CHECK_SHORTAGE -->|Not Found| ALLOW[Allow Production<br/>Update Status]
    end
    
    style BLOCK fill:#ffebee
    style ALLOW fill:#e8f5e9
```

### Material Order Generation Rules

- Material Orders are automatically generated from BOM when Production Order is created
- `shortage_flag` is calculated: `availableQty < quantityRequired` (BIT: 0 or 1)
- Material Order ID format: `MO-{productionOrderId}-{materialCode}`
- Status is set to `'shortage'` if `shortage_flag = 1`, else `'draft'`

### Bottle ID Generation Rules

- Format: `BOT-YYYYMMDD-SEQ`
- Sequence number is unique per day (resets daily)
- Sequence starts from existing count + 1 for the day
- Automatically links to Production Order, includes material orders in `materials_used`

---

## Error Handling

### Error Scenarios

```mermaid
flowchart TD
    REQUEST[Update Production Order] --> AUTH{Authenticated?}
    AUTH -->|No| ERROR_401[401 Unauthorized]
    AUTH -->|Yes| CHECK_STATUS{Status = 'in_progress'?}
    
    CHECK_STATUS -->|Yes| CHECK_SHORTAGE{Any shortage_flag = 1?}
    CHECK_STATUS -->|No| UPDATE[Update Order]
    
    CHECK_SHORTAGE -->|Yes| ERROR_400[400 PRODUCTION_BLOCKED]
    CHECK_SHORTAGE -->|No| UPDATE
    
    UPDATE -->|Success| SUCCESS[200 Success]
    
    style ERROR_401 fill:#ffebee
    style ERROR_400 fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

---

**End of Production Orders Documentation**
