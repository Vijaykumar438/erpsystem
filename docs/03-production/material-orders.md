# Material Orders

> **Material order management with automatic inventory deduction and shortage detection**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Inventory Deduction](#inventory-deduction)
4. [Shortage Detection](#shortage-detection)
5. [Data Model](#data-model)
6. [API Endpoints](#api-endpoints)
7. [Flow Diagrams](#flow-diagrams)
8. [Business Rules](#business-rules)

---

## Overview

Material Orders link Production Orders to required materials based on BOM calculations. They automatically detect shortages and deduct inventory when materials are issued.

### Material Order Lifecycle

```mermaid
flowchart TD
    PO[Production Order Created] --> AUTO_GEN[Auto-Generate Material Orders<br/>from BOM]
    
    AUTO_GEN --> CHECK_INV{Check Inventory<br/>available_qty >= quantity_required?}
    
    CHECK_INV -->|No| SHORTAGE[Status: shortage<br/>shortage_flag = 1<br/>&#40;BIT type&#41;]
    CHECK_INV -->|Yes| DRAFT[Status: draft<br/>shortage_flag = 0<br/>&#40;BIT type&#41;]
    
    DRAFT --> ISSUE{Issue Materials?}
    ISSUE -->|Yes| ISSUED[Status: issued<br/>quantity_issued > 0]
    ISSUE -->|No| DRAFT
    
    ISSUED --> AUTO_DEDUCT[Auto-Deduct Inventory<br/>available_qty -= qtyDifference]
    AUTO_DEDUCT --> UPDATE_FLAGS[Update Inventory Flags<br/>low_stock_flag, shortage_qty,<br/>suggested_order_qty]
    
    SHORTAGE --> RESOLVE{Resolve Shortage?}
    RESOLVE -->|Yes| DRAFT
    RESOLVE -->|No| SHORTAGE
    
    style AUTO_GEN fill:#e1f5ff
    style SHORTAGE fill:#ffebee
    style ISSUED fill:#fff4e1
    style AUTO_DEDUCT fill:#e8f5e9
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Draft: Auto-Generate from BOM
    
    Draft --> Shortage: Inventory Insufficient<br/>(shortage_flag = 1)
    Draft --> Issued: Issue Materials<br/>(Auto-deduct inventory)
    
    Shortage --> Draft: Resolve Shortage<br/>(shortage_flag = 0)
    Shortage --> Shortage: Still Insufficient
    
    Issued --> Issued: Update Quantity Issued<br/>(Auto-deduct difference)
    
    note right of Draft
        shortage_flag = 0
        (BIT type)
    end note
    
    note right of Shortage
        shortage_flag = 1
        (BIT type)
        Blocks production
    end note
    
    note right of Issued
        Auto-deducts inventory
        Updates low_stock_flag
    end note
```

### Status Values

| Status | Description | Shortage Flag | Auto-Actions |
|--------|-------------|---------------|--------------|
| `draft` | Material order created | `0` (BIT) | None |
| `shortage` | Insufficient inventory | `1` (BIT) | Blocks production |
| `issued` | Materials issued | `0` or `1` (BIT) | **Auto-deduct inventory**<br/>**Update inventory flags** |

---

## Inventory Deduction

### Automatic Deduction Flow

When Material Order status changes to `issued` or `quantity_issued` increases, inventory is automatically deducted.

```mermaid
sequenceDiagram
    participant User
    participant MO_API
    participant Tenant_DB
    participant INV_Table
    
    User->>MO_API: PUT /api/production/material-orders/MO-001<br/>{status: "issued", quantityIssued: 500}
    
    MO_API->>Tenant_DB: SELECT material_code, quantity_issued,<br/>status FROM material_orders<br/>WHERE material_order_id = 'MO-001'
    Tenant_DB-->>MO_API: Current: quantity_issued = 300, status = 'draft'
    
    MO_API->>MO_API: Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty<br/>= 500 - 300 = 200
    
    MO_API->>MO_API: Check: qtyDifference > 0<br/>AND (body.status === 'issued' OR currentOrder.status !== 'issued')
    
    alt Inventory Deduction Required
        MO_API->>INV_Table: SELECT available_qty, reorder_level,<br/>max_stock_level FROM inventory<br/>WHERE material_code = ?
        INV_Table-->>MO_API: available_qty = 1000, reorder_level = 200, max_stock_level = 5000
        
        MO_API->>MO_API: Calculate newAvailableQty<br/>= available_qty - qtyDifference<br/>= 1000 - 200 = 800
        
        MO_API->>MO_API: Calculate lowStockFlag<br/>= newAvailableQty <= reorderLevel<br/>= 800 <= 200 = false
        
        MO_API->>MO_API: Calculate shortageQty<br/>= newAvailableQty < reorderLevel ? (reorderLevel - newAvailableQty) : 0<br/>= 0
        
        MO_API->>MO_API: Calculate suggestedOrderQty<br/>= maxStockLevel ? (maxStockLevel - newAvailableQty) : null<br/>= 5000 - 800 = 4200
        
        MO_API->>Tenant_DB: UPDATE inventory<br/>SET available_qty = 800,<br/>low_stock_flag = 0,<br/>&#40;BIT type&#41;<br/>shortage_qty = 0,<br/>suggested_order_qty = 4200,<br/>last_updated = GETDATE(),<br/>updated_by = user.email<br/>WHERE material_code = ?
        
        Tenant_DB-->>MO_API: Inventory Updated
    end
    
    MO_API->>Tenant_DB: UPDATE material_orders<br/>SET quantity_issued = 500,<br/>status = 'issued'<br/>WHERE material_order_id = 'MO-001'
    
    Tenant_DB-->>MO_API: Material Order Updated
    
    MO_API-->>User: {success: true, data: {...}}
```

### Deduction Calculation

```mermaid
flowchart TD
    UPDATE[Update Material Order] --> GET_CURRENT[Get Current Order<br/>quantity_issued, status]
    GET_CURRENT --> CALC_DIFF[Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty]
    
    CALC_DIFF --> CHECK_DIFF{qtyDifference > 0?}
    CHECK_DIFF -->|No| SKIP[Skip Deduction]
    CHECK_DIFF -->|Yes| CHECK_STATUS{status = 'issued'<br/>OR currentStatus != 'issued'?}
    
    CHECK_STATUS -->|No| SKIP
    CHECK_STATUS -->|Yes| GET_INV[Get Current Inventory<br/>available_qty, reorder_level,<br/>max_stock_level]
    
    GET_INV --> CALC_NEW[Calculate newAvailableQty<br/>= available_qty - qtyDifference]
    CALC_NEW --> CALC_FLAGS[Calculate Flags<br/>low_stock_flag = newAvailableQty <= reorderLevel<br/>shortage_qty = max(0, reorderLevel - newAvailableQty)<br/>suggested_order_qty = maxStockLevel - newAvailableQty]
    
    CALC_FLAGS --> UPDATE_INV[UPDATE inventory<br/>SET available_qty = ?,<br/>low_stock_flag = ? &#40;BIT: 0 or 1&#41;,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = GETDATE&#40;&#41;,<br/>updated_by = ?]
    
    UPDATE_INV --> UPDATE_MO[UPDATE material_orders<br/>SET quantity_issued = ?,<br/>status = 'issued']
    
    style UPDATE_INV fill:#e8f5e9
    style UPDATE_MO fill:#fff4e1
```

---

## Shortage Detection

### Shortage Calculation

Shortage is detected when creating or updating Material Orders:

```mermaid
flowchart TD
    CREATE[Create/Update Material Order] --> GET_INV[Get Inventory<br/>SELECT available_qty<br/>FROM inventory<br/>WHERE material_code = ?]
    
    GET_INV --> CHECK_QTY{availableQty < quantityRequired?}
    
    CHECK_QTY -->|Yes| SET_SHORTAGE[Set shortage_flag = 1<br/>&#40;BIT type&#41;<br/>Set status = 'shortage']
    CHECK_QTY -->|No| SET_DRAFT[Set shortage_flag = 0<br/>&#40;BIT type&#41;<br/>Set status = 'draft']
    
    SET_SHORTAGE --> INSERT[INSERT/UPDATE material_orders]
    SET_DRAFT --> INSERT
    
    style SET_SHORTAGE fill:#ffebee
    style SET_DRAFT fill:#e8f5e9
```

### Shortage Flag (BIT Type)

- **0 (false):** No shortage, inventory sufficient
- **1 (true):** Shortage detected, blocks production

**Query for Shortages:**
```sql
SELECT material_order_id, material_code, shortage_flag, 
       quantity_required, quantity_issued
FROM material_orders 
WHERE production_order_id = ? 
  AND shortage_flag = 1  -- BIT type: 1 = true
```

---

## Data Model

### Database Schema

**Table:** `material_orders` (SQL Server 2022)

| Column Name | Data Type | Constraints | Default | Description |
|------------|-----------|------------|---------|-------------|
| material_order_id | NVARCHAR(50) | PRIMARY KEY | - | Unique material order identifier (MO-PO-011-BTL-EMPTY) |
| production_order_id | NVARCHAR(50) | NULL | - | Reference to production order |
| material_code | NVARCHAR(50) | NOT NULL | - | Material code |
| material_name | NVARCHAR(255) | NULL | - | Material name |
| material_description | NVARCHAR(255) | NULL | - | Material description |
| unit_of_measure | NVARCHAR(20) | NULL | - | Unit of measure |
| quantity_required | INT | NOT NULL | - | Required quantity |
| quantity_issued | INT | NULL | 0 | Issued quantity |
| shortage_flag | BIT | NULL | 0 | Shortage flag (0 = no shortage, 1 = shortage) |
| issue_date | DATETIME2 | NULL | - | Material issue date |
| issued_by | NVARCHAR(100) | NULL | - | Issuer name |
| status | NVARCHAR(50) | NOT NULL | 'draft' | Material order status |
| created_by | NVARCHAR(150) | NOT NULL | - | Creator user identifier |
| created_at | DATETIME2 | NOT NULL | GETDATE() | Creation timestamp |
| last_updated | DATETIME2 | NULL | - | Last update timestamp |

### TypeScript Interface

```typescript
interface MaterialOrder {
  materialOrderId: string;         // Format: MO-PO-011-BTL-EMPTY
  productionOrderId?: string;
  materialCode: string;
  materialName?: string;
  materialDescription?: string;
  unitOfMeasure?: string;
  quantityRequired: number;
  quantityIssued?: number;
  shortageFlag?: boolean;           // BIT type: 0 or 1
  issueDate?: string;               // ISO date string
  issuedBy?: string;
  status: 'draft' | 'shortage' | 'issued';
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
| GET | `/api/production/material-orders` | List all material orders | ✅ Yes |
| GET | `/api/production/material-orders/[id]` | Get single material order | ✅ Yes |
| POST | `/api/production/material-orders` | Create new material order | ✅ Yes |
| PUT | `/api/production/material-orders/[id]` | Update material order (triggers inventory deduction) | ✅ Yes |
| DELETE | `/api/production/material-orders/[id]` | Delete material order | ✅ Yes |

### Request/Response Examples

#### POST Create Material Order
```http
POST /api/production/material-orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "productionOrderId": "PO-011",
  "materialCode": "BTL-EMPTY",
  "materialName": "Empty Bottle",
  "quantityRequired": 1000,
  "createdBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "materialOrderId": "MO-PO-011-BTL-EMPTY",
    "status": "draft",
    "shortageFlag": false,
    ...
  },
  "message": "Material order created successfully"
}
```

**Note:** `shortage_flag` is automatically calculated based on inventory availability.

#### PUT Update Material Order (Issue Materials)
```http
PUT /api/production/material-orders/MO-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "issued",
  "quantityIssued": 500,
  "issuedBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "materialOrderId": "MO-001",
    "status": "issued",
    "quantityIssued": 500,
    ...
  },
  "message": "Material order updated successfully"
}
```

**Note:** Inventory is automatically deducted when `quantity_issued` increases or status changes to `issued`.

---

## Flow Diagrams

### Material Order Creation Flow

```mermaid
flowchart TD
    CREATE[Create Material Order] --> CHECK_INV[Check Inventory<br/>SELECT available_qty<br/>FROM inventory<br/>WHERE material_code = ?]
    
    CHECK_INV --> CALC_SHORTAGE{availableQty < quantityRequired?}
    
    CALC_SHORTAGE -->|Yes| SET_SHORTAGE[Set shortage_flag = 1<br/>Set status = 'shortage']
    CALC_SHORTAGE -->|No| SET_DRAFT[Set shortage_flag = 0<br/>Set status = 'draft']
    
    SET_SHORTAGE --> INSERT[INSERT material_orders]
    SET_DRAFT --> INSERT
    
    INSERT --> RETURN[Return Material Order]
    
    style SET_SHORTAGE fill:#ffebee
    style SET_DRAFT fill:#e8f5e9
```

### Material Issue Flow

```mermaid
flowchart TD
    ISSUE[Issue Materials<br/>Update quantity_issued] --> GET_CURRENT[Get Current Order<br/>quantity_issued, status]
    
    GET_CURRENT --> CALC_DIFF[Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty]
    
    CALC_DIFF --> CHECK_DIFF{qtyDifference > 0?}
    CHECK_DIFF -->|No| SKIP[Skip Deduction]
    CHECK_DIFF -->|Yes| CHECK_STATUS{status = 'issued'<br/>OR currentStatus != 'issued'?}
    
    CHECK_STATUS -->|No| SKIP
    CHECK_STATUS -->|Yes| DEDUCT[Auto-Deduct Inventory<br/>available_qty -= qtyDifference]
    
    DEDUCT --> UPDATE_FLAGS[Update Inventory Flags<br/>low_stock_flag, shortage_qty,<br/>suggested_order_qty]
    
    UPDATE_FLAGS --> UPDATE_MO[UPDATE material_orders<br/>SET quantity_issued = ?,<br/>status = 'issued']
    
    UPDATE_MO --> RETURN[Return Updated Order]
    
    style DEDUCT fill:#e8f5e9
    style UPDATE_FLAGS fill:#fff4e1
```

---

## Business Rules

### Inventory Deduction Rules

1. **Automatic Deduction:** Inventory is deducted when:
   - Material Order status changes to `issued`, OR
   - `quantity_issued` increases (even if status was already `issued`)

2. **Deduction Amount:** `qtyDifference = newIssuedQty - previousIssuedQty`

3. **Inventory Update:**
   - `available_qty = available_qty - qtyDifference`
   - `low_stock_flag = (newAvailableQty <= reorderLevel) ? 1 : 0` (BIT type)
   - `shortage_qty = max(0, reorderLevel - newAvailableQty)`
   - `suggested_order_qty = maxStockLevel - newAvailableQty` (if maxStockLevel exists)
   - `last_updated = GETDATE()`
   - `updated_by = user.email`

### Shortage Detection Rules

1. **On Create/Update:** System checks `available_qty < quantity_required`
2. **Shortage Flag:** Set to `1` (BIT) if shortage, `0` if sufficient
3. **Status:** Set to `'shortage'` if `shortage_flag = 1`, else `'draft'`
4. **Production Blocking:** Material Orders with `shortage_flag = 1` block production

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

## Error Handling

### Error Scenarios

```mermaid
flowchart TD
    REQUEST[Update Material Order] --> AUTH{Authenticated?}
    AUTH -->|No| ERROR_401[401 Unauthorized]
    AUTH -->|Yes| FIND_ORDER{Order Exists?}
    
    FIND_ORDER -->|No| ERROR_404[404 Order not found]
    FIND_ORDER -->|Yes| UPDATE[Update Order]
    
    UPDATE --> CHECK_DEDUCT{Need to Deduct?}
    CHECK_DEDUCT -->|Yes| GET_INV{Inventory Exists?}
    CHECK_DEDUCT -->|No| SUCCESS[200 Success]
    
    GET_INV -->|No| FALLBACK[Fallback: Just deduct<br/>if record doesn't exist]
    GET_INV -->|Yes| DEDUCT[Deduct Inventory]
    
    FALLBACK --> SUCCESS
    DEDUCT --> SUCCESS
    
    style ERROR_401 fill:#ffebee
    style ERROR_404 fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

---

**End of Material Orders Documentation**
