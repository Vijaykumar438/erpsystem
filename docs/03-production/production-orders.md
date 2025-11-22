# Production Orders

> **Production order lifecycle with material shortage blocking and bottle ID generation**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Production Blocking Logic](#production-blocking-logic)
4. [Material Order Auto-Generation](#material-order-auto-generation)
5. [Data Model](#data-model)
6. [API Endpoints](#api-endpoints)
7. [Flow Diagrams](#flow-diagrams)

---

## Overview

Production Orders manage the manufacturing process, from scheduling to completion, with automatic material order generation and production blocking when materials are insufficient.

### ⚠️ Important Changes

**Production Line Removed**: The `production_line` column has been removed. Production lines are now managed centrally from the Station Mapping module.

**TACT Time in Minutes**: `tact_time` is now stored in minutes (not seconds). Use DECIMAL(6,2) format (e.g., 1.5 = 1 min 30 sec).

**Shift Restriction**: `shift_id` must be one of: 'A', 'B', 'C' (static shifts).

### Production Lifecycle

```mermaid
flowchart TD
    SO[Sales Order<br/>Status: released] --> AUTO_CREATE[Auto-Create Production Order<br/>Status: draft]
    
    AUTO_CREATE --> AUTO_MO[Auto-Generate Material Orders<br/>from BOM]
    AUTO_MO --> CHECK_SHORTAGE{Check Material Shortages}
    
    CHECK_SHORTAGE -->|Has Shortages| BLOCKED[Status: blocked<br/>Cannot start production]
    CHECK_SHORTAGE -->|No Shortages| SCHEDULED[Status: scheduled]
    
    BLOCKED --> RESOLVE{Resolve Shortages?}
    RESOLVE -->|Yes| SCHEDULED
    RESOLVE -->|No| BLOCKED
    
    SCHEDULED --> START{Start Production?}
    START -->|Check Shortages| CHECK_AGAIN{Any Shortages?}
    CHECK_AGAIN -->|Yes| BLOCKED
    CHECK_AGAIN -->|No| IN_PROGRESS[Status: in_progress]
    
    IN_PROGRESS --> PRODUCE[Produce Goods<br/>Update produced_qty, good_count, reject_count]
    PRODUCE --> GEN_BOTTLES[Generate Bottle IDs]
    GEN_BOTTLES --> QUALITY[Quality Check<br/>Status: quality_check]
    
    QUALITY --> QUALITY_RESULT{Inspection Result?}
    QUALITY_RESULT -->|Pass| COMPLETED[Status: completed]
    QUALITY_RESULT -->|Fail| REWORK{Needs Rework?}
    REWORK -->|Yes| IN_PROGRESS
    REWORK -->|No| COMPLETED
    
    style AUTO_CREATE fill:#e1f5ff
    style BLOCKED fill:#ffebee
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
        for shortage_flag = TRUE
    end note
    
    note right of Blocked
        Cannot start production
        until all shortages resolved
    end note
```

### Status Values

| Status | Description | Can Start Production | Material Check |
|--------|-------------|---------------------|----------------|
| `draft` | Order created, not scheduled | ❌ No | Not checked |
| `scheduled` | Order scheduled, ready to start | ✅ Yes (if no shortages) | Checked on start |
| `blocked` | Production blocked due to shortages | ❌ No | Shortages exist |
| `in_progress` | Production in progress | N/A | Already passed |
| `quality_check` | Production complete, awaiting quality | N/A | N/A |
| `completed` | Production completed | N/A | N/A |
| `cancelled` | Order cancelled | ❌ No | N/A |

---

## Production Blocking Logic

### Complete Blocking Flow

```mermaid
sequenceDiagram
    participant User
    participant PO_API
    participant MO_Query
    participant Tenant_DB
    
    User->>PO_API: PUT /api/production/orders/PO-001<br/>{status: "in_progress"}
    
    PO_API->>PO_API: Check: newStatus === 'in_progress'<br/>AND currentStatus !== 'in_progress'
    
    PO_API->>MO_Query: SELECT material_order_id, material_code,<br/>shortage_flag, quantity_required,<br/>quantity_issued<br/>FROM material_orders<br/>WHERE production_order_id = 'PO-001'<br/>AND shortage_flag = TRUE
    
    MO_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>MO_Query: Material Orders with shortages
    
    alt Material Orders with shortage_flag = TRUE found
        MO_Query->>PO_API: Return shortMaterials array
        PO_API->>PO_API: Build error response<br/>{<br/>  success: false,<br/>  message: "Cannot start production: Material shortage detected",<br/>  error: "PRODUCTION_BLOCKED",<br/>  shortMaterials: [...]<br/>}
        PO_API-->>User: 400 Bad Request<br/>Production Blocked
    else No shortages found
        MO_Query-->>PO_API: Empty array
        PO_API->>Tenant_DB: UPDATE production_orders<br/>SET status = 'in_progress',<br/>last_updated = NOW()<br/>WHERE production_order_id = 'PO-001'
        Tenant_DB-->>PO_API: Update successful
        PO_API-->>User: 200 Success<br/>Production Started
    end
```

### Blocking Decision Tree

```mermaid
flowchart TD
    START[Attempt to Start Production<br/>Status: in_progress] --> CHECK_STATUS{Status Change<br/>to 'in_progress'?}
    
    CHECK_STATUS -->|No| ALLOW[Allow Status Change]
    CHECK_STATUS -->|Yes| QUERY_MO[Query Material Orders<br/>WHERE production_order_id = ?<br/>AND shortage_flag = TRUE]
    
    QUERY_MO --> CHECK_SHORTAGE{Any Material Orders<br/>with shortage_flag = TRUE?}
    
    CHECK_SHORTAGE -->|Yes| BLOCK[Block Production<br/>Return 400 Error<br/>PRODUCTION_BLOCKED]
    CHECK_SHORTAGE -->|No| ALLOW
    
    BLOCK --> RETURN_ERROR["Return Error Response<br/>&#123;<br/>  success: false,<br/>  error: 'PRODUCTION_BLOCKED',<br/>  message: 'Cannot start production: Material shortage detected',<br/>  shortMaterials: [<br/>    &#123;materialCode, materialOrderId, shortageQty&#125;<br/>  ]<br/>&#125;"]
    
    ALLOW --> UPDATE_PO[UPDATE production_orders<br/>SET status = 'in_progress'<br/>WHERE production_order_id = ?]
    UPDATE_PO --> SUCCESS[Return Success Response]
    
    style BLOCK fill:#ffebee
    style RETURN_ERROR fill:#ffebee
    style ALLOW fill:#e8f5e9
    style SUCCESS fill:#e8f5e9
```

---

## Material Order Auto-Generation

### Auto-Generation Flow

```mermaid
sequenceDiagram
    participant PO_API
    participant BOM_Query
    participant INV_Query
    participant MO_API
    participant Tenant_DB
    
    Note over PO_API: Production Order Created
    PO_API->>BOM_Query: SELECT bom.material_code,<br/>bom.quantity_per_unit,<br/>bom.component_description,<br/>inv.material_description,<br/>inv.unit_of_measure,<br/>inv.available_qty<br/>FROM bom<br/>LEFT JOIN inventory inv<br/>ON bom.material_code = inv.material_code<br/>WHERE bom.product_code = ?<br/>AND bom.is_active = TRUE<br/>AND (bom.effective_date IS NULL<br/>OR bom.effective_date <= CURDATE())<br/>AND (bom.expiry_date IS NULL<br/>OR bom.expiry_date >= CURDATE())
    
    BOM_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>BOM_Query: BOM Items
    
    loop For each BOM item
        BOM_Query->>PO_API: Calculate quantityRequired<br/>= Math.ceil(quantity_per_unit × plannedQty)
        BOM_Query->>PO_API: Get availableQty<br/>= bomItem.available_qty || 0
        
        PO_API->>PO_API: Calculate shortageFlag<br/>= availableQty < quantityRequired
        
        PO_API->>MO_API: Generate materialOrderId<br/>= 'MO-' + productionOrderId + '-' + material_code<br/>= 'MO-PO-001-MAT-001'
        
        MO_API->>Tenant_DB: INSERT INTO material_orders<br/>(material_order_id, production_order_id,<br/>material_code, material_name,<br/>material_description, unit_of_measure,<br/>quantity_required, quantity_issued,<br/>shortage_flag, status, created_by)<br/>VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
        
        alt shortageFlag = TRUE
            MO_API->>Tenant_DB: status = 'shortage'
        else shortageFlag = FALSE
            MO_API->>Tenant_DB: status = 'draft'
        end
        
        Tenant_DB-->>MO_API: Material Order Created
    end
    
    MO_API-->>PO_API: All Material Orders Created
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    PRODUCTION_ORDERS {
        string production_order_id PK
        string tenant_id FK
        string sales_order_id FK
        string product_code FK
        int planned_qty
        int produced_qty
        int good_count
        int reject_count
        timestamp start_date
        timestamp end_date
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
    
    SALES_ORDERS {
        string sales_order_id PK
        string product_code FK
        int quantity
    }
    
    MATERIAL_ORDERS {
        string material_order_id PK
        string production_order_id FK
        boolean shortage_flag
    }
    
    PRODUCTION_ORDERS }o--|| SALES_ORDERS : created_from
    PRODUCTION_ORDERS ||--o{ MATERIAL_ORDERS : requires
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

### Request/Response Examples

#### PUT Update Production Order (Start Production)
```http
PUT /api/production/orders/PO-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "in_progress"
}
```

**Response (Success - No Shortages):**
```json
{
  "success": true,
  "data": {
    "productionOrderId": "PO-001",
    "status": "in_progress",
    ...
  },
  "message": "Production order updated successfully"
}
```

**Response (Error - Has Shortages):**
```json
{
  "success": false,
  "message": "Cannot start production: Material shortage detected",
  "error": "PRODUCTION_BLOCKED",
  "shortMaterials": [
    {
      "materialCode": "MAT-001",
      "materialOrderId": "MO-PO-001-MAT-001",
      "shortageQty": 500
    }
  ]
}
```

---

## Flow Diagrams

### Production Order Creation Flow

```mermaid
flowchart LR
    subgraph "Input"
        SO[Sales Order<br/>Status: released]
    end
    
    subgraph "Processing"
        CREATE_PO[Create Production Order]
        GET_BOM[Get BOM Items]
        CREATE_MO[Create Material Orders]
        CHECK_SHORTAGE[Check Shortages]
    end
    
    subgraph "Database"
        PO_TABLE[(production_orders)]
        MO_TABLE[(material_orders)]
    end
    
    subgraph "Output"
        PO_RESPONSE[Production Order<br/>+ Material Orders]
    end
    
    SO --> CREATE_PO
    CREATE_PO --> GET_BOM
    GET_BOM --> CREATE_MO
    CREATE_MO --> CHECK_SHORTAGE
    CHECK_SHORTAGE --> PO_TABLE
    CHECK_SHORTAGE --> MO_TABLE
    PO_TABLE --> PO_RESPONSE
    MO_TABLE --> PO_RESPONSE
    
    style SO fill:#e1f5ff
    style PO_RESPONSE fill:#fff4e1
```

### Production Start Validation Flow

```mermaid
flowchart TD
    START[Start Production Request] --> CHECK{Status = 'in_progress'?}
    CHECK -->|No| ALLOW[Allow Update]
    CHECK -->|Yes| QUERY[Query Material Orders<br/>WHERE shortage_flag = TRUE]
    
    QUERY --> HAS_SHORTAGE{Has Shortages?}
    HAS_SHORTAGE -->|Yes| BLOCK[Block Production<br/>Return 400 Error]
    HAS_SHORTAGE -->|No| ALLOW
    
    ALLOW --> UPDATE[UPDATE production_orders<br/>SET status = 'in_progress']
    UPDATE --> SUCCESS[Return Success]
    
    BLOCK --> ERROR[Return Error<br/>with shortMaterials list]
    
    style BLOCK fill:#ffebee
    style ERROR fill:#ffebee
    style ALLOW fill:#e8f5e9
    style SUCCESS fill:#e8f5e9
```

---


