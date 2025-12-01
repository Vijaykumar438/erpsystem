# Sales Orders

> **Sales order management with auto-production order creation, stock validation, and approval workflow**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Auto-Production Order Creation](#auto-production-order-creation)
4. [Stock Validation](#stock-validation)
5. [Data Model](#data-model)
6. [API Endpoints](#api-endpoints)
7. [Complete Flow Diagrams](#complete-flow-diagrams)
8. [Business Rules](#business-rules)

---

## Overview

Sales Orders are created from Customer Orders and trigger Production Orders when released. They serve as the bridge between customer demand and production planning.

### Key Features

- **Approval Required:** `approved_by` and `approval_date` are **MANDATORY** before status can be changed to 'released'
- **Stock Validation:** Before release, system automatically validates inventory availability for all 5 raw materials
- **BOM Validation:** Ensures all 5 raw materials (BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD) are present in BOM
- **Auto-Creation:** Automatically creates Production Order and Material Orders when status changes to 'released'

### Order Lifecycle

```mermaid
flowchart TD
    CO[Customer Order<br/>Status: submitted] --> CREATE[Create Sales Order<br/>Status: pending]
    
    CREATE --> APPROVE{Approve Order?}
    APPROVE -->|Yes| APPROVED[Status: approved<br/>approved_by, approval_date set]
    APPROVE -->|No| CREATE
    
    APPROVED --> RELEASE{Release Order?}
    RELEASE -->|Yes| VALIDATE_STOCK[Validate Stock<br/>All 5 materials available?]
    VALIDATE_STOCK -->|Insufficient| ERROR_STOCK[400 Insufficient Stock<br/>Cannot release]
    VALIDATE_STOCK -->|Sufficient| RELEASED[Status: released]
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
    style ERROR_STOCK fill:#ffebee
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
    
    Approved --> Released: Release Order<br/>(Requires approved_by, approval_date)
    Approved --> Cancelled: Cancel Order
    Approved --> Approved: Update Order
    
    Released --> AutoCreatePO: Auto-Trigger<br/>(Validates stock, creates PO + MO)
    AutoCreatePO --> Completed: Production Complete
    Released --> Completed: Mark Complete
    
    Cancelled --> [*]: Order Closed
    Completed --> [*]: Order Closed
    
    note right of Released
        Auto-creates:
        - Production Order
        - Material Orders (from BOM)
        Validates:
        - All 5 raw materials in BOM
        - Stock availability
    end note
```

### Status Values

| Status | Description | Can Edit | Auto-Actions | Next Actions |
|--------|-------------|----------|--------------|--------------|
| `pending` | Order created, awaiting approval | ✅ Yes | None | Approve, Cancel |
| `approved` | Order approved, ready for release | ✅ Yes | None | Release, Cancel |
| `released` | Order released to production | ✅ Yes | **Requires approved_by and approval_date**<br/>**Validates BOM completeness**<br/>**Validates stock for 5 raw materials**<br/>**Auto-create Production Order**<br/>**Auto-create Material Orders** | Complete |
| `completed` | Order fulfilled | ❌ No | None | View only |
| `cancelled` | Order cancelled | ❌ No | None | View only |

---

## Auto-Production Order Creation

### Complete Auto-Creation Flow

```mermaid
sequenceDiagram
    participant User
    participant SO_API
    participant Tenant_DB
    participant BOM_Query
    participant INV_Query
    participant PO_API
    participant MO_API
    
    User->>SO_API: PUT /api/orders/sales-orders/SO-001<br/>{status: "released",<br/>approvedBy: "user@example.com",<br/>approvalDate: "2025-01-17"}
    
    SO_API->>Tenant_DB: SELECT status, product_code,<br/>quantity, due_date FROM sales_orders<br/>WHERE sales_order_id = 'SO-001'
    Tenant_DB-->>SO_API: Sales Order Data
    
    SO_API->>SO_API: Validate: approvedBy and approvalDate<br/>required when status = 'released'
    
    SO_API->>Tenant_DB: UPDATE sales_orders<br/>SET status = 'released',<br/>approved_by = ?,<br/>approval_date = ?,<br/>last_updated = GETDATE()<br/>WHERE sales_order_id = 'SO-001'
    
    Note over SO_API,MO_API: Auto-Create Production Order
    SO_API->>Tenant_DB: SELECT COUNT(*) as count<br/>FROM production_orders
    Tenant_DB-->>SO_API: Count = 10
    
    SO_API->>SO_API: Generate productionOrderId<br/>= 'PO-' + padStart(11, 3, '0')<br/>= 'PO-011'
    
    SO_API->>Tenant_DB: INSERT INTO production_orders<br/>(production_order_id, sales_order_id,<br/>product_code, planned_qty, start_date,<br/>end_date, tact_time, status, created_by)<br/>VALUES ('PO-011', 'SO-001', product_code,<br/>quantity, GETDATE(), due_date, 0, 'draft', user.email)
    
    Tenant_DB-->>SO_API: Production Order Created
    
    Note over SO_API,MO_API: Validate BOM and Stock
    SO_API->>BOM_Query: SELECT bom.material_code,<br/>bom.quantity_per_unit,<br/>bom.component_description,<br/>inv.material_description,<br/>inv.unit_of_measure,<br/>inv.available_qty<br/>FROM bom<br/>LEFT JOIN inventory inv<br/>ON bom.material_code = inv.material_code<br/>WHERE bom.product_code = ?<br/>AND bom.is_active = 1<br/>&#40;BIT type&#41;<br/>AND (bom.effective_date IS NULL<br/>OR bom.effective_date <= GETDATE())<br/>AND (bom.expiry_date IS NULL<br/>OR bom.expiry_date >= GETDATE())
    
    BOM_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>BOM_Query: BOM Items
    
    SO_API->>SO_API: Check BOM completeness<br/>All 5 raw materials present?
    SO_API->>SO_API: Validate stock availability<br/>For each material
    
    alt BOM Incomplete
        SO_API-->>User: 400 BOM incomplete<br/>Missing materials: [...]
    else Insufficient Stock
        SO_API-->>User: 400 Insufficient stock<br/>stockIssues: [...]
    else Stock Available
        loop For each BOM item
            BOM_Query->>SO_API: Calculate quantityRequired<br/>= Math.ceil(quantity_per_unit × salesOrder.quantity)<br/>&#40;Note: Uses Math.ceil for material orders,<br/>but stock validation uses exact multiplication&#41;
            BOM_Query->>SO_API: Get availableQty<br/>= bomItem.available_qty || 0
            SO_API->>SO_API: Calculate shortageFlag<br/>= availableQty < quantityRequired<br/>&#40;BIT: 0 or 1&#41;
            
            SO_API->>MO_API: Generate materialOrderId<br/>= 'MO-' + productionOrderId + '-' + material_code<br/>= 'MO-PO-011-BTL-EMPTY'
            
            MO_API->>Tenant_DB: INSERT INTO material_orders<br/>(material_order_id, production_order_id,<br/>material_code, material_name,<br/>material_description, unit_of_measure,<br/>quantity_required, quantity_issued,<br/>shortage_flag, status, created_by)<br/>VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?)
            
            Tenant_DB-->>MO_API: Material Order Created
        end
        
        MO_API-->>SO_API: Material Orders Created
        SO_API-->>User: {<br/>  success: true,<br/>  data: updatedSalesOrder,<br/>  productionOrder: {<br/>    productionOrderId: "PO-011",<br/>    materialOrdersCreated: 5,<br/>    materialOrders: [...]<br/>  },<br/>  message: "Sales order released..."<br/>}
    end
```

### Stock Validation Flow

```mermaid
flowchart TD
    RELEASE[Release Sales Order] --> GET_BOM[Get BOM for product_code<br/>Filter: is_active = 1<br/>&#40;BIT type&#41;]
    
    GET_BOM --> CHECK_BOM_COMPLETE{All 5 raw materials<br/>in BOM?}
    CHECK_BOM_COMPLETE -->|No| ERROR_BOM[400 BOM Incomplete<br/>Missing materials: [...]]
    CHECK_BOM_COMPLETE -->|Yes| LOOP_MATERIALS[For each BOM item]
    
    LOOP_MATERIALS --> CALC_REQUIRED[Calculate requiredQty<br/>= quantity_per_unit × orderQuantity<br/>&#40;Exact calculation, no Math.ceil&#41;]
    CALC_REQUIRED --> GET_AVAILABLE[Get availableQty<br/>FROM inventory]
    GET_AVAILABLE --> CHECK_STOCK{availableQty >= requiredQty?}
    
    CHECK_STOCK -->|No| ADD_SHORTAGE[Add to stockIssues array<br/>{materialCode, required, available, shortage}]
    CHECK_STOCK -->|Yes| NEXT_MATERIAL{More materials?}
    
    ADD_SHORTAGE --> NEXT_MATERIAL
    NEXT_MATERIAL -->|Yes| LOOP_MATERIALS
    NEXT_MATERIAL -->|No| CHECK_ISSUES{Any stock issues?}
    
    CHECK_ISSUES -->|Yes| ERROR_STOCK[400 Insufficient Stock<br/>stockIssues: [...]]
    CHECK_ISSUES -->|No| ALLOW_RELEASE[Allow Release<br/>Create Production Order]
    
    style ERROR_BOM fill:#ffebee
    style ERROR_STOCK fill:#ffebee
    style ALLOW_RELEASE fill:#e8f5e9
```

### Auto-Creation Trigger Logic

```mermaid
flowchart TD
    UPDATE_SO[Update Sales Order Status] --> CHECK_STATUS{Status Change<br/>to 'released'?}
    
    CHECK_STATUS -->|No| NORMAL_UPDATE[Normal Update<br/>No auto-creation]
    CHECK_STATUS -->|Yes| CHECK_CURRENT{Current Status<br/>!= 'released'?}
    
    CHECK_CURRENT -->|Already released| NORMAL_UPDATE
    CHECK_CURRENT -->|Not released| VALIDATE_APPROVAL{approvedBy and<br/>approvalDate provided?}
    
    VALIDATE_APPROVAL -->|No| ERROR_400[400 Approval Required]
    VALIDATE_APPROVAL -->|Yes| VALIDATE_BOM[Validate BOM<br/>All 5 materials present]
    
    VALIDATE_BOM -->|Incomplete| ERROR_BOM[400 BOM Incomplete]
    VALIDATE_BOM -->|Complete| VALIDATE_STOCK[Validate Stock<br/>All materials available]
    
    VALIDATE_STOCK -->|Insufficient| ERROR_STOCK[400 Insufficient Stock]
    VALIDATE_STOCK -->|Sufficient| AUTO_CREATE[Auto-Create Production Order]
    
    AUTO_CREATE --> SET_APPROVAL["Set approved_by = user.email<br/>Set approval_date = NOW&#40;&#41;"]
    SET_APPROVAL --> GEN_PO_ID[Generate Production Order ID<br/>PO-XXX]
    
    GEN_PO_ID --> CREATE_PO[INSERT production_orders<br/>Status: draft]
    CREATE_PO --> GET_BOM[Get BOM for product_code<br/>Active recipes only]
    
    GET_BOM --> LOOP_MO[For each BOM item]
    LOOP_MO --> CALC_QTY[Calculate quantityRequired<br/>= Math.ceil(quantity_per_unit × salesOrder.quantity)]
    CALC_QTY --> CHECK_INV[Check inventory available_qty]
    CHECK_INV --> CALC_SHORTAGE[Calculate shortageFlag<br/>= availableQty < quantityRequired<br/>&#40;BIT: 0 or 1&#41;]
    
    CALC_SHORTAGE --> CREATE_MO[INSERT material_orders<br/>Status: 'shortage' if flag=1, else 'draft']
    CREATE_MO --> MORE_ITEMS{More BOM items?}
    
    MORE_ITEMS -->|Yes| LOOP_MO
    MORE_ITEMS -->|No| RETURN_SUCCESS[Return success with<br/>productionOrder info]
    
    style AUTO_CREATE fill:#faad14
    style CREATE_PO fill:#fff4e1
    style CREATE_MO fill:#fff4e1
    style RETURN_SUCCESS fill:#e8f5e9
    style ERROR_400 fill:#ffebee
    style ERROR_BOM fill:#ffebee
    style ERROR_STOCK fill:#ffebee
```

---

## Stock Validation

### BOM Completeness Check

The system validates that all 5 predefined raw materials are present in the BOM:

1. **BTL-EMPTY** (Bottle)
2. **BALL-GREEN** (Green Ball)
3. **BALL-BLUE** (Blue Ball)
4. **BALL-ORANGE** (Orange Ball)
5. **CAP-STD** (Cap)

**Validation Query:**
```sql
SELECT bom.material_code
FROM bom
WHERE bom.product_code = ?
  AND bom.is_active = 1  -- BIT type
  AND (bom.effective_date IS NULL OR bom.effective_date <= GETDATE())
  AND (bom.expiry_date IS NULL OR bom.expiry_date >= GETDATE())
```

**Error Response if Incomplete:**
```json
{
  "success": false,
  "message": "BOM is incomplete. Missing materials: BALL-BLUE, CAP-STD. All 5 raw materials must be present in BOM.",
  "status": 400
}
```

### Stock Availability Check

For each material in the BOM, the system calculates:
- **Required Quantity (Stock Validation):** `quantity_per_unit × orderQuantity` (exact calculation, no Math.ceil)
- **Required Quantity (Material Order):** `Math.ceil(quantity_per_unit × salesOrder.quantity)` (uses Math.ceil)
- **Available Quantity:** From `inventory.available_qty`
- **Shortage:** `requiredQty - availableQty` (if available < required)

**Note:** Stock validation uses exact multiplication, but material orders are created with Math.ceil. This means material orders may request slightly more than what was validated.

**Error Response if Insufficient Stock:**
```json
{
  "success": false,
  "message": "Insufficient stock for one or more raw materials. Cannot release order.",
  "error": "INSUFFICIENT_STOCK",
  "stockIssues": [
    {
      "materialCode": "BTL-EMPTY",
      "materialDescription": "Empty Bottle",
      "required": 1000,
      "available": 500,
      "shortage": 500
    }
  ],
  "status": 400
}
```

---

## Data Model

### Database Schema

**Table:** `sales_orders` (SQL Server 2022)

| Column Name | Data Type | Constraints | Default | Description |
|------------|-----------|------------|---------|-------------|
| sales_order_id | NVARCHAR(50) | PRIMARY KEY | - | Unique sales order identifier (SO-001, SO-002, ...) |
| customer_order_id | NVARCHAR(50) | NULL | - | Reference to customer order |
| product_code | NVARCHAR(50) | NOT NULL | - | Product code (from BOM) |
| product_description | NVARCHAR(255) | NULL | - | Product description |
| quantity | INT | NOT NULL | - | Order quantity |
| manufacturing_plant | NVARCHAR(150) | NOT NULL | - | Manufacturing plant |
| due_date | DATETIME2 | NOT NULL | - | Production due date |
| transport_mode | NVARCHAR(50) | NOT NULL | - | Transport mode |
| priority | NVARCHAR(20) | NULL | 'normal' | Order priority |
| production_notes | NVARCHAR(MAX) | NULL | - | Production notes |
| status | NVARCHAR(50) | NOT NULL | 'pending' | Order status |
| approved_by | NVARCHAR(100) | NULL | - | Approver name (required for release) |
| approval_date | DATETIME2 | NULL | - | Approval date (required for release) |
| created_by | NVARCHAR(150) | NOT NULL | - | Creator user identifier |
| created_at | DATETIME2 | NOT NULL | GETDATE() | Creation timestamp |
| last_updated | DATETIME2 | NULL | - | Last update timestamp |

### TypeScript Interface

```typescript
interface SalesOrder {
  salesOrderId: string;            // Format: SO-001, SO-002, ...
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
  approvedBy?: string;             // User email (required for release)
  approvalDate?: string;           // ISO date string (required for release)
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
  "status": "released",
  "approvedBy": "user@example.com",
  "approvalDate": "2025-01-17T10:00:00Z"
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
    "materialOrdersCreated": 5,
    "materialOrders": [
      {
        "materialOrderId": "MO-PO-011-BTL-EMPTY",
        "materialCode": "BTL-EMPTY",
        "quantityRequired": 1000,
        "shortageFlag": false
      },
      ...
    ]
  },
  "message": "Sales order released and production order created with 5 material order(s)"
}
```

**Error Response (Insufficient Stock):**
```json
{
  "success": false,
  "message": "Insufficient stock for one or more raw materials. Cannot release order.",
  "error": "INSUFFICIENT_STOCK",
  "stockIssues": [
    {
      "materialCode": "BTL-EMPTY",
      "materialDescription": "Empty Bottle",
      "required": 1000,
      "available": 500,
      "shortage": 500
    }
  ]
}
```

**Error Response (BOM Incomplete):**
```json
{
  "success": false,
  "message": "BOM is incomplete. Missing materials: BALL-BLUE, CAP-STD. All 5 raw materials must be present in BOM."
}
```

**Error Response (Approval Required):**
```json
{
  "success": false,
  "message": "Approved By is required before releasing order"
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
        GEN_ID[Generate SO ID<br/>SO-XXX]
    end
    
    subgraph "Database"
        SO_TABLE[(sales_orders<br/>SQL Server)]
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
    RELEASE[Release Sales Order] --> VALIDATE_APPROVAL{approvedBy and<br/>approvalDate provided?}
    
    VALIDATE_APPROVAL -->|No| ERROR_APPROVAL[400 Approval Required]
    VALIDATE_APPROVAL -->|Yes| UPDATE_SO["UPDATE sales_orders<br/>SET status = 'released',<br/>approved_by = ?,<br/>approval_date = ?,<br/>last_updated = GETDATE&#40;&#41;"]
    
    UPDATE_SO --> VALIDATE_BOM[Validate BOM<br/>All 5 materials present]
    VALIDATE_BOM -->|Incomplete| ERROR_BOM[400 BOM Incomplete]
    VALIDATE_BOM -->|Complete| VALIDATE_STOCK[Validate Stock<br/>All materials available]
    
    VALIDATE_STOCK -->|Insufficient| ERROR_STOCK[400 Insufficient Stock]
    VALIDATE_STOCK -->|Sufficient| AUTO_PO[Auto-Create Production Order]
    
    AUTO_PO --> GEN_PO_ID[Generate PO ID<br/>PO-XXX]
    GEN_PO_ID --> CREATE_PO[INSERT production_orders<br/>Status: draft]
    CREATE_PO --> GET_BOM[Get BOM Items<br/>is_active = 1]
    GET_BOM --> CREATE_MO[Create Material Orders<br/>Calculate shortage_flag]
    CREATE_MO --> RETURN_SUCCESS[Return SO + PO Info]
    
    style AUTO_PO fill:#faad14
    style CREATE_PO fill:#fff4e1
    style CREATE_MO fill:#fff4e1
    style RETURN_SUCCESS fill:#e8f5e9
    style ERROR_APPROVAL fill:#ffebee
    style ERROR_BOM fill:#ffebee
    style ERROR_STOCK fill:#ffebee
```

---

## Business Rules

### Release Validation Rules

```mermaid
graph TB
    subgraph "Release Requirements"
        REQ_APPROVED_BY[approved_by required]
        REQ_APPROVAL_DATE[approval_date required]
        REQ_BOM_COMPLETE[All 5 raw materials in BOM]
        REQ_STOCK_AVAILABLE[Stock available for all materials]
    end
    
    subgraph "Auto-Creation Rules"
        TRIGGER[Trigger: status = 'released'<br/>AND current_status != 'released']
        CREATE_PO[Create Production Order<br/>Status: draft]
        CREATE_MO[Create Material Orders<br/>from BOM]
        CHECK_SHORTAGE[Check inventory<br/>Set shortage_flag &#40;BIT: 0 or 1&#41;]
    end
    
    TRIGGER --> REQ_APPROVED_BY
    TRIGGER --> REQ_APPROVAL_DATE
    TRIGGER --> REQ_BOM_COMPLETE
    TRIGGER --> REQ_STOCK_AVAILABLE
    TRIGGER --> CREATE_PO
    CREATE_PO --> CREATE_MO
    CREATE_MO --> CHECK_SHORTAGE
    
    style TRIGGER fill:#faad14
    style CREATE_PO fill:#fff4e1
    style CREATE_MO fill:#fff4e1
```

### Material Order Generation Rules

```mermaid
flowchart TD
    GET_BOM[Get BOM for product_code] --> FILTER_ACTIVE[Filter: is_active = 1<br/>&#40;BIT type&#41;]
    FILTER_ACTIVE --> FILTER_DATES["Filter: effective_date <= GETDATE&#40;&#41;<br/>AND expiry_date >= GETDATE&#40;&#41;"]
    
    FILTER_DATES --> CHECK_COMPLETE{All 5 raw materials<br/>present?}
    CHECK_COMPLETE -->|No| ERROR_BOM[400 BOM Incomplete]
    CHECK_COMPLETE -->|Yes| LOOP[For each BOM item]
    
    LOOP --> CALC_QTY["Calculate quantityRequired<br/>= Math.ceil&#40;quantity_per_unit × salesOrder.quantity&#41;"]
    
    CALC_QTY --> GET_INV[Get inventory available_qty]
    GET_INV --> CHECK_SHORTAGE{availableQty < quantityRequired?}
    
    CHECK_SHORTAGE -->|Yes| SET_SHORTAGE[Set shortage_flag = 1<br/>&#40;BIT type&#41;<br/>Set status = 'shortage']
    CHECK_SHORTAGE -->|No| SET_DRAFT[Set shortage_flag = 0<br/>&#40;BIT type&#41;<br/>Set status = 'draft']
    
    SET_SHORTAGE --> CREATE_MO[INSERT material_orders<br/>Material Order ID:<br/>MO-{PO_ID}-{material_code}]
    SET_DRAFT --> CREATE_MO
    
    CREATE_MO --> MORE{More items?}
    MORE -->|Yes| LOOP
    MORE -->|No| DONE[All Material Orders Created]
    
    style SET_SHORTAGE fill:#ffebee
    style SET_DRAFT fill:#e8f5e9
    style DONE fill:#e8f5e9
    style ERROR_BOM fill:#ffebee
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
    
    APPROVED_RULES -->|Can transition to| ALLOW_RELEASE[released<br/>&#40;Requires approval&#41;]
    APPROVED_RULES -->|Can transition to| ALLOW_CANCEL2[cancelled]
    APPROVED_RULES -->|Can edit| ALLOW_EDIT2[Edit fields]
    
    RELEASED_RULES -->|Auto-creates| AUTO_PO[Production Order]
    RELEASED_RULES -->|Can transition to| ALLOW_COMPLETE[completed]
    RELEASED_RULES -->|Cannot cancel| BLOCK_CANCEL[Block cancellation]
    
    style ALLOW_RELEASE fill:#52c41a
    style AUTO_PO fill:#faad14
    style BLOCK_CANCEL fill:#ffebee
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
    FIND_ORDER -->|Yes| CHECK_RELEASE{Status = 'released'?}
    
    CHECK_RELEASE -->|Yes| VALIDATE_APPROVAL{approvedBy and<br/>approvalDate provided?}
    CHECK_RELEASE -->|No| UPDATE[Update Order]
    
    VALIDATE_APPROVAL -->|No| ERROR_APPROVAL[400 Approval Required]
    VALIDATE_APPROVAL -->|Yes| VALIDATE_BOM_CHECK{BOM Complete?}
    
    VALIDATE_BOM_CHECK -->|No| ERROR_BOM[400 BOM Incomplete]
    VALIDATE_BOM_CHECK -->|Yes| VALIDATE_STOCK_CHECK{Stock Available?}
    
    VALIDATE_STOCK_CHECK -->|No| ERROR_STOCK[400 Insufficient Stock]
    VALIDATE_STOCK_CHECK -->|Yes| AUTO_CREATE[Auto-Create PO]
    
    UPDATE -->|Success| SUCCESS[200 Success]
    AUTO_CREATE -->|Success| SUCCESS_WITH_PO[200 Success + PO Info]
    AUTO_CREATE -->|Error| LOG_ERROR[Log error, continue]
    LOG_ERROR --> SUCCESS
    
    style ERROR_401 fill:#ffebee
    style ERROR_400 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style ERROR_404 fill:#ffebee
    style ERROR_APPROVAL fill:#ffebee
    style ERROR_BOM fill:#ffebee
    style ERROR_STOCK fill:#ffebee
    style SUCCESS fill:#e8f5e9
    style SUCCESS_WITH_PO fill:#e8f5e9
```

---

## Material Order ID Format

Material Orders are generated with the following ID format:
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

**End of Sales Orders Documentation**
