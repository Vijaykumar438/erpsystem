# Sales Orders

> **Sales order management with auto-production order creation and approval workflow**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Auto-Production Order Creation](#auto-production-order-creation)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)
6. [Complete Flow Diagrams](#complete-flow-diagrams)
7. [Business Rules](#business-rules)

---

## Overview

Sales Orders are created from Customer Orders and trigger Production Orders when released. They serve as the bridge between customer demand and production planning.

### ⚠️ Important Changes

**Approval Fields Required**: `approved_by` and `approval_date` are now **MANDATORY** before status can be changed to 'released'.

**Approval Role Restriction**: Only users with 'Approver' or 'Admin' role can approve orders.

**Stock Validation**: Before an order can be released, the system automatically checks inventory availability of all 5 raw materials (BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD).

### Order Lifecycle

```mermaid
flowchart TD
    CO[Customer Order<br/>Status: submitted] --> CREATE[Create Sales Order<br/>Status: pending]
    
    CREATE --> APPROVE{Approve Order?}
    APPROVE -->|Yes| APPROVED[Status: approved]
    APPROVE -->|No| CREATE
    
    APPROVED --> RELEASE{Release Order?}
    RELEASE -->|Yes| RELEASED[Status: released]
    RELEASE -->|No| APPROVED
    
    RELEASED --> AUTO_PO[Auto-Create Production Order<br/>+ Material Orders]
    AUTO_PO --> COMPLETE[Status: completed]
    
    CREATE --> CANCEL[Status: cancelled]
    APPROVED --> CANCEL
    
    style CREATE fill:#e1f5ff
    style APPROVED fill:#fff4e1
    style RELEASED fill:#52c41a
    style AUTO_PO fill:#faad14
    style COMPLETE fill:#e8f5e9
    style CANCEL fill:#ffebee
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Pending: Create from Customer Order
    
    Pending --> Approved: Approve Order
    Pending --> Cancelled: Cancel Order
    Pending --> Pending: Update Order
    
    Approved --> Released: Release Order
    Approved --> Cancelled: Cancel Order
    Approved --> Approved: Update Order
    
    Released --> AutoCreatePO: Auto-Trigger
    AutoCreatePO --> Completed: Production Complete
    Released --> Completed: Mark Complete
    
    Cancelled --> [*]: Order Closed
    Completed --> [*]: Order Closed
    
    note right of Released
        Auto-creates:
        - Production Order
        - Material Orders (from BOM)
        Sets approved_by and approval_date
    end note
```

### Status Values

| Status | Description | Can Edit | Auto-Actions | Next Actions |
|--------|-------------|----------|--------------|--------------|
| `pending` | Order created, awaiting approval | ✅ Yes | None | Approve, Cancel |
| `approved` | Order approved, ready for release | ✅ Yes | None | Release, Cancel |
| `released` | Order released to production | ✅ Yes | **Requires approved_by and approval_date**<br/>**Validates stock for 5 raw materials**<br/>**Auto-create Production Order**<br/>**Auto-create Material Orders** | Complete |
| `completed` | Order fulfilled | ❌ No | None | View only |
| `cancelled` | Order cancelled | ❌ No | None | View only |

---

## Auto-Production Order Creation

### Complete Auto-Creation Flow

```mermaid
sequenceDiagram
    participant User
    participant SO_API
    participant PO_API
    participant BOM_Query
    participant INV_Query
    participant MO_API
    participant Tenant_DB
    
    User->>SO_API: PUT /api/orders/sales-orders/SO-001<br/>{status: "released"}
    
    SO_API->>Tenant_DB: UPDATE sales_orders<br/>SET status = 'released',<br/>approved_by = user.email,<br/>approval_date = NOW()<br/>WHERE sales_order_id = 'SO-001'
    
    SO_API->>Tenant_DB: SELECT status, product_code,<br/>quantity, due_date FROM sales_orders<br/>WHERE sales_order_id = 'SO-001'
    Tenant_DB-->>SO_API: Sales Order Data
    
    Note over SO_API,PO_API: Auto-Create Production Order
    SO_API->>Tenant_DB: SELECT COUNT(*) FROM production_orders
    Tenant_DB-->>SO_API: Count = 10
    
    SO_API->>SO_API: Generate productionOrderId<br/>= 'PO-' + padStart(11, 3, '0')<br/>= 'PO-011'
    
    SO_API->>PO_API: INSERT INTO production_orders<br/>(production_order_id, sales_order_id,<br/>product_code, planned_qty, start_date,<br/>end_date, tact_time, status, created_by)<br/>VALUES ('PO-011', 'SO-001', product_code,<br/>quantity, NOW(), due_date, 0, 'draft', user.email)
    
    PO_API->>Tenant_DB: Execute INSERT
    Tenant_DB-->>PO_API: Production Order Created
    
    Note over PO_API,MO_API: Auto-Generate Material Orders
    PO_API->>BOM_Query: SELECT bom.material_code,<br/>bom.quantity_per_unit,<br/>bom.component_description,<br/>inv.material_description,<br/>inv.unit_of_measure,<br/>inv.available_qty<br/>FROM bom<br/>LEFT JOIN inventory inv<br/>ON bom.material_code = inv.material_code<br/>WHERE bom.product_code = ?<br/>AND bom.is_active = TRUE<br/>AND (bom.effective_date IS NULL<br/>OR bom.effective_date <= CURDATE())<br/>AND (bom.expiry_date IS NULL<br/>OR bom.expiry_date >= CURDATE())
    
    BOM_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>BOM_Query: BOM Items
    
    loop For each BOM item
        BOM_Query->>PO_API: Calculate quantityRequired<br/>= Math.ceil(quantity_per_unit × salesOrder.quantity)
        BOM_Query->>PO_API: Get availableQty<br/>= bomItem.available_qty || 0
        PO_API->>PO_API: Calculate shortageFlag<br/>= availableQty < quantityRequired
        
        PO_API->>MO_API: Generate materialOrderId<br/>= 'MO-' + productionOrderId + '-' + material_code<br/>= 'MO-PO-011-MAT-001'
        
        MO_API->>Tenant_DB: INSERT INTO material_orders<br/>(material_order_id, production_order_id,<br/>material_code, material_name,<br/>material_description, unit_of_measure,<br/>quantity_required, quantity_issued,<br/>shortage_flag, status, created_by)<br/>VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
        
        Tenant_DB-->>MO_API: Material Order Created
    end
    
    MO_API-->>PO_API: Material Orders Created
    PO_API-->>SO_API: Production Order + Material Orders Created
    SO_API-->>User: {<br/>  success: true,<br/>  data: updatedSalesOrder,<br/>  productionOrder: {<br/>    productionOrderId: "PO-011",<br/>    materialOrdersCreated: 5<br/>  },<br/>  message: "Sales order released and production order created..."<br/>}
```

### Auto-Creation Trigger Logic

```mermaid
flowchart TD
    UPDATE_SO[Update Sales Order Status] --> CHECK_STATUS{Status Change<br/>to 'released'?}
    
    CHECK_STATUS -->|No| NORMAL_UPDATE[Normal Update<br/>No auto-creation]
    CHECK_STATUS -->|Yes| CHECK_CURRENT{Current Status<br/>!= 'released'?}
    
    CHECK_CURRENT -->|Already released| NORMAL_UPDATE
    CHECK_CURRENT -->|Not released| AUTO_CREATE[Auto-Create Production Order]
    
    AUTO_CREATE --> SET_APPROVAL["Set approved_by = user.email<br/>Set approval_date = NOW&#40;&#41;"]
    SET_APPROVAL --> GEN_PO_ID[Generate Production Order ID<br/>PO-XXX]
    
    GEN_PO_ID --> CREATE_PO[INSERT production_orders<br/>Status: draft]
    CREATE_PO --> GET_BOM[Get BOM for product_code<br/>Active recipes only]
    
    GET_BOM --> LOOP_MO[For each BOM item]
    LOOP_MO --> CALC_QTY[Calculate quantityRequired<br/>= quantity_per_unit × salesOrder.quantity]
    CALC_QTY --> CHECK_INV[Check inventory available_qty]
    CHECK_INV --> CALC_SHORTAGE[Calculate shortageFlag<br/>= availableQty < quantityRequired]
    
    CALC_SHORTAGE --> CREATE_MO[INSERT material_orders<br/>Status: shortage if flag, else draft]
    CREATE_MO --> MORE_ITEMS{More BOM items?}
    
    MORE_ITEMS -->|Yes| LOOP_MO
    MORE_ITEMS -->|No| RETURN_SUCCESS[Return success with<br/>productionOrder info]
    
    style AUTO_CREATE fill:#faad14
    style CREATE_PO fill:#fff4e1
    style CREATE_MO fill:#fff4e1
    style RETURN_SUCCESS fill:#e8f5e9
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    SALES_ORDERS {
        string sales_order_id PK
        string tenant_id FK
        string customer_order_id FK
        string product_code FK
        string product_description
        int quantity
        string manufacturing_plant
        timestamp due_date
        string transport_mode
        string priority
        text production_notes
        string status
        string approved_by
        timestamp approval_date
        string created_by
        timestamp created_at
        timestamp last_updated
    }
    
    CUSTOMER_ORDERS {
        string customer_order_id PK
        string customer_name
        string product_code FK
        int quantity
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
        string sales_order_id FK
        string product_code FK
        int planned_qty
    }
    
    SALES_ORDERS }o--|| CUSTOMER_ORDERS : created_from
    SALES_ORDERS ||--o| PRODUCTION_ORDERS : generates
```

### TypeScript Interface

```typescript
interface SalesOrder {
  salesOrderId: string;            // Format: SO-001, SO-002, ...
  tenantId: string;
  customerOrderId: string;
  productCode: string;
  productDescription?: string;
  quantity: number;
  manufacturingPlant: string;
  dueDate: string;                 // ISO date string
  transportMode: string;
  priority: 'low' | 'normal' | 'high';
  productionNotes?: string;
  status: 'pending' | 'approved' | 'released' | 'completed' | 'cancelled';
  approvedBy?: string;             // User email (auto-set on release)
  approvalDate?: string;           // ISO date string (auto-set on release)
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
| GET | `/api/orders/sales-orders` | List all sales orders | ✅ Yes |
| GET | `/api/orders/sales-orders/[id]` | Get single sales order | ✅ Yes |
| POST | `/api/orders/sales-orders` | Create new sales order | ✅ Yes |
| PUT | `/api/orders/sales-orders/[id]` | Update sales order | ✅ Yes |
| DELETE | `/api/orders/sales-orders/[id]` | Delete sales order | ✅ Yes |

### Request/Response Examples

#### POST Create Sales Order
```http
POST /api/orders/sales-orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "customerOrderId": "CO-001",
  "productCode": "PROD-001",
  "productDescription": "Product Name",
  "quantity": 1000,
  "manufacturingPlant": "Plant 1",
  "dueDate": "2025-02-01",
  "transportMode": "Road",
  "priority": "high",
  "productionNotes": "Rush order",
  "status": "pending",
  "createdBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "salesOrderId": "SO-001",
    "status": "pending",
    ...
  },
  "message": "Sales order created successfully"
}
```

#### PUT Update Sales Order (Release)
```http
PUT /api/orders/sales-orders/SO-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "released"
}
```

**Response (with auto-created Production Order):**
```json
{
  "success": true,
  "data": {
    "salesOrderId": "SO-001",
    "status": "released",
    "approvedBy": "user@example.com",
    "approvalDate": "2025-01-17T10:00:00Z",
    ...
  },
  "productionOrder": {
    "productionOrderId": "PO-011",
    "materialOrdersCreated": 5
  },
  "message": "Sales order released and production order created with 5 material order(s)"
}
```

---

## Complete Flow Diagrams

### Sales Order Creation Flow

```mermaid
flowchart LR
    subgraph "Input"
        CO[Customer Order<br/>Status: submitted]
    end
    
    subgraph "Processing"
        CREATE_SO[Create Sales Order]
        VALIDATE[Validate Data]
        GEN_ID[Generate SO ID]
    end
    
    subgraph "Database"
        SO_TABLE[(sales_orders)]
    end
    
    subgraph "Output"
        SO_RESPONSE[Sales Order<br/>Status: pending]
    end
    
    CO --> CREATE_SO
    CREATE_SO --> VALIDATE
    VALIDATE --> GEN_ID
    GEN_ID --> SO_TABLE
    SO_TABLE --> SO_RESPONSE
    
    style CO fill:#e1f5ff
    style SO_RESPONSE fill:#fff4e1
```

### Sales Order Release Flow

```mermaid
flowchart TD
    RELEASE[Release Sales Order] --> UPDATE_SO["UPDATE sales_orders<br/>SET status = 'released',<br/>approved_by = user.email,<br/>approval_date = NOW&#40;&#41;"]
    
    UPDATE_SO --> CHECK_TRIGGER{Status changed<br/>to 'released'?}
    CHECK_TRIGGER -->|Yes| AUTO_PO[Auto-Create Production Order]
    CHECK_TRIGGER -->|No| RETURN[Return Updated SO]
    
    AUTO_PO --> GEN_PO_ID[Generate PO ID]
    GEN_PO_ID --> CREATE_PO[INSERT production_orders]
    CREATE_PO --> GET_BOM[Get BOM Items]
    GET_BOM --> CREATE_MO[Create Material Orders]
    CREATE_MO --> RETURN_SUCCESS[Return SO + PO Info]
    
    style AUTO_PO fill:#faad14
    style CREATE_PO fill:#fff4e1
    style CREATE_MO fill:#fff4e1
    style RETURN_SUCCESS fill:#e8f5e9
```

---

## Business Rules

### Auto-Approval Rules

```mermaid
graph TB
    subgraph "On Status Change to 'released'"
        AUTO_APPROVED_BY[Set approved_by = user.email<br/>if not provided]
        AUTO_APPROVAL_DATE["Set approval_date = NOW&#40;&#41;<br/>if not provided"]
    end
    
    subgraph "Auto-Creation Rules"
        TRIGGER[Trigger: status = 'released'<br/>AND current_status != 'released']
        CREATE_PO[Create Production Order<br/>Status: draft]
        CREATE_MO[Create Material Orders<br/>from BOM]
        CHECK_SHORTAGE[Check inventory<br/>Set shortage_flag]
    end
    
    TRIGGER --> AUTO_APPROVED_BY
    TRIGGER --> AUTO_APPROVAL_DATE
    TRIGGER --> CREATE_PO
    CREATE_PO --> CREATE_MO
    CREATE_MO --> CHECK_SHORTAGE
    
    style TRIGGER fill:#faad14
    style CREATE_PO fill:#fff4e1
    style CREATE_MO fill:#fff4e1
```

### Status Transition Rules

```mermaid
flowchart TD
    CURRENT{Current Status} --> PENDING_RULES{Is Pending?}
    CURRENT --> APPROVED_RULES{Is Approved?}
    CURRENT --> RELEASED_RULES{Is Released?}
    
    PENDING_RULES -->|Can transition to| ALLOW_APPROVE[approved]
    PENDING_RULES -->|Can transition to| ALLOW_CANCEL[cancelled]
    PENDING_RULES -->|Can edit| ALLOW_EDIT[Edit fields]
    
    APPROVED_RULES -->|Can transition to| ALLOW_RELEASE[released]
    APPROVED_RULES -->|Can transition to| ALLOW_CANCEL2[cancelled]
    APPROVED_RULES -->|Can edit| ALLOW_EDIT2[Edit fields]
    
    RELEASED_RULES -->|Auto-creates| AUTO_PO[Production Order]
    RELEASED_RULES -->|Can transition to| ALLOW_COMPLETE[completed]
    RELEASED_RULES -->|Cannot cancel| BLOCK_CANCEL[Block cancellation]
    
    style ALLOW_RELEASE fill:#52c41a
    style AUTO_PO fill:#faad14
    style BLOCK_CANCEL fill:#ffebee
```

### Material Order Generation Rules

```mermaid
flowchart TD
    GET_BOM[Get BOM for product_code] --> FILTER_ACTIVE[Filter: is_active = TRUE]
    FILTER_ACTIVE --> FILTER_DATES["Filter: effective_date <= CURDATE&#40;&#41;<br/>AND expiry_date >= CURDATE&#40;&#41;"]
    
    FILTER_DATES --> LOOP[For each BOM item]
    LOOP --> CALC_QTY["Calculate quantityRequired<br/>= Math.ceil&#40;quantity_per_unit × salesOrder.quantity&#41;"]
    
    CALC_QTY --> GET_INV[Get inventory available_qty]
    GET_INV --> CHECK_SHORTAGE{availableQty < quantityRequired?}
    
    CHECK_SHORTAGE -->|Yes| SET_SHORTAGE[Set shortage_flag = TRUE<br/>Set status = 'shortage']
    CHECK_SHORTAGE -->|No| SET_DRAFT[Set shortage_flag = FALSE<br/>Set status = 'draft']
    
    SET_SHORTAGE --> CREATE_MO[INSERT material_orders]
    SET_DRAFT --> CREATE_MO
    
    CREATE_MO --> MORE{More items?}
    MORE -->|Yes| LOOP
    MORE -->|No| DONE[All Material Orders Created]
    
    style SET_SHORTAGE fill:#ffebee
    style SET_DRAFT fill:#e8f5e9
    style DONE fill:#e8f5e9
```

---

## Error Handling

### Error Scenarios

```mermaid
flowchart TD
    REQUEST[Update Sales Order] --> AUTH{Authenticated?}
    AUTH -->|No| ERROR_401[401 Unauthorized]
    AUTH -->|Yes| VALIDATE{Valid Request?}
    
    VALIDATE -->|Missing tenantId| ERROR_400[400 Tenant ID required]
    VALIDATE -->|Valid| ACCESS{Can Access Tenant?}
    
    ACCESS -->|No| ERROR_403[403 Forbidden]
    ACCESS -->|Yes| FIND_ORDER{Order Exists?}
    
    FIND_ORDER -->|No| ERROR_404[404 Order not found]
    FIND_ORDER -->|Yes| UPDATE[Update Order]
    
    UPDATE -->|Success| CHECK_AUTO{Status = 'released'?}
    CHECK_AUTO -->|Yes| AUTO_CREATE[Auto-Create PO]
    CHECK_AUTO -->|No| SUCCESS[200 Success]
    
    AUTO_CREATE -->|Success| SUCCESS_WITH_PO[200 Success + PO Info]
    AUTO_CREATE -->|Error| LOG_ERROR[Log error, continue]
    LOG_ERROR --> SUCCESS
    
    style ERROR_401 fill:#ffebee
    style ERROR_400 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style ERROR_404 fill:#ffebee
    style SUCCESS fill:#e8f5e9
    style SUCCESS_WITH_PO fill:#e8f5e9
```

---


