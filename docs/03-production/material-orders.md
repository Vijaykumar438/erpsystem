# Material Orders

> **Material order management with automatic inventory deduction and shortage detection**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Inventory Auto-Deduction](#inventory-auto-deduction)
4. [Shortage Detection](#shortage-detection)
5. [Data Model](#data-model)
6. [API Endpoints](#api-endpoints)
7. [Flow Diagrams](#flow-diagrams)

---

## Overview

Material Orders manage raw material requirements for production, automatically deducting inventory when materials are issued and detecting shortages.

### Material Order Lifecycle

```mermaid
flowchart TD
    PO[Production Order Created] --> AUTO_GEN[Auto-Generate Material Orders<br/>from BOM]
    
    AUTO_GEN --> CHECK_INV{Check Inventory<br/>Availability}
    CHECK_INV -->|Insufficient| SHORTAGE[Status: shortage<br/>shortage_flag: TRUE]
    CHECK_INV -->|Sufficient| DRAFT[Status: draft<br/>shortage_flag: FALSE]
    
    SHORTAGE --> RESOLVE{Resolve Shortage?}
    RESOLVE -->|Materials Available| DRAFT
    RESOLVE -->|Still Shortage| SHORTAGE
    
    DRAFT --> ISSUE{Issue Materials?}
    ISSUE -->|Yes| ISSUED[Status: issued<br/>quantity_issued > 0]
    ISSUE -->|No| DRAFT
    
    ISSUED --> AUTO_DEDUCT[Auto-Deduct Inventory<br/>available_qty -= quantity_issued]
    AUTO_DEDUCT --> UPDATE_FLAGS[Update Inventory Flags<br/>low_stock_flag, shortage_qty,<br/>suggested_order_qty]
    
    style AUTO_GEN fill:#e1f5ff
    style SHORTAGE fill:#ffebee
    style ISSUED fill:#fff4e1
    style AUTO_DEDUCT fill:#faad14
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Draft: Auto-Generate from BOM<br/>(if no shortage)
    [*] --> Shortage: Auto-Generate from BOM<br/>(if shortage detected)
    
    Draft --> Issued: Issue Materials<br/>(Auto-deduct inventory)
    Draft --> Draft: Update Details
    
    Shortage --> Draft: Resolve Shortage
    Shortage --> Shortage: Still Has Shortage
    
    Issued --> Issued: Update Quantity Issued<br/>(Recalculate deduction)
    Issued --> [*]: Materials Consumed
    
    note right of Issued
        Auto-actions:
        - Deduct inventory
        - Update low_stock_flag
        - Calculate shortage_qty
        - Calculate suggested_order_qty
    end note
```

### Status Values

| Status | Description | Auto-Actions | Inventory Impact |
|--------|-------------|--------------|------------------|
| `draft` | Material order created, not issued | None | No impact |
| `shortage` | Insufficient inventory available | None | No impact (blocked) |
| `issued` | Materials issued to production | **Auto-deduct inventory**<br/>**Update inventory flags** | `available_qty` reduced |

---

## Inventory Auto-Deduction

### Complete Deduction Flow

```mermaid
sequenceDiagram
    participant User
    participant MO_API
    participant INV_Select
    participant INV_Update
    participant MO_Update
    participant Tenant_DB
    
    User->>MO_API: PUT /api/production/material-orders/MO-001<br/>{status: "issued", quantityIssued: 100}
    
    MO_API->>Tenant_DB: SELECT material_code, quantity_issued, status<br/>FROM material_orders<br/>WHERE material_order_id = 'MO-001'
    Tenant_DB-->>MO_API: Current Material Order
    
    MO_API->>MO_API: Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty<br/>= 100 - 0 = 100
    
    alt qtyDifference > 0 AND status = "issued"
        MO_API->>INV_Select: SELECT available_qty, reorder_level,<br/>max_stock_level FROM inventory<br/>WHERE material_code = ?
        INV_Select->>Tenant_DB: Execute Query
        Tenant_DB-->>INV_Select: Inventory Data<br/>{available_qty: 500, reorder_level: 200, max_stock_level: 1000}
        
        INV_Select->>MO_API: Calculate newAvailableQty<br/>= 500 - 100 = 400
        
        MO_API->>MO_API: Calculate low_stock_flag<br/>= newAvailableQty <= reorder_level<br/>= 400 <= 200 = FALSE
        
        MO_API->>MO_API: Calculate shortage_qty<br/>= if low_stock_flag then (reorder_level - newAvailableQty) else 0<br/>= 0
        
        MO_API->>MO_API: Calculate suggested_order_qty<br/>= if max_stock_level then (max_stock_level - newAvailableQty) else null<br/>= 1000 - 400 = 600
        
        MO_API->>INV_Update: UPDATE inventory<br/>SET available_qty = 400,<br/>low_stock_flag = FALSE,<br/>shortage_qty = 0,<br/>suggested_order_qty = 600,<br/>last_updated = NOW(),<br/>updated_by = user.email<br/>WHERE material_code = ?
        INV_Update->>Tenant_DB: Execute UPDATE
        Tenant_DB-->>INV_Update: Inventory Updated
    end
    
    MO_API->>MO_Update: UPDATE material_orders<br/>SET quantity_issued = 100,<br/>issue_date = NOW(),<br/>issued_by = user.email,<br/>status = 'issued',<br/>last_updated = NOW()<br/>WHERE material_order_id = 'MO-001'
    MO_Update->>Tenant_DB: Execute UPDATE
    Tenant_DB-->>MO_Update: Material Order Updated
    
    MO_Update-->>MO_API: Success
    MO_API-->>User: {success: true, data: updatedMaterialOrder}
```

### Deduction Calculation Logic

```mermaid
flowchart TD
    UPDATE[Update Material Order<br/>quantityIssued, status] --> GET_CURRENT[Get Current Material Order<br/>quantity_issued, status]
    
    GET_CURRENT --> CALC_DIFF[Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty]
    
    CALC_DIFF --> CHECK_COND{qtyDifference > 0<br/>AND status = 'issued'?}
    
    CHECK_COND -->|No| SKIP_DEDUCT[Skip Inventory Deduction]
    CHECK_COND -->|Yes| GET_INV[Get Current Inventory<br/>available_qty, reorder_level, max_stock_level]
    
    GET_INV --> CALC_NEW[Calculate newAvailableQty<br/>= available_qty - qtyDifference]
    
    CALC_NEW --> CALC_LOW[Calculate low_stock_flag<br/>= newAvailableQty <= reorder_level]
    
    CALC_LOW --> CALC_SHORTAGE["Calculate shortage_qty<br/>= if low_stock_flag then<br/>&#40;reorder_level - newAvailableQty&#41; else 0"]
    
    CALC_SHORTAGE --> CALC_SUGGESTED["Calculate suggested_order_qty<br/>= if max_stock_level then<br/>&#40;max_stock_level - newAvailableQty&#41; else null"]
    
    CALC_SUGGESTED --> UPDATE_INV["UPDATE inventory<br/>SET available_qty = newAvailableQty,<br/>low_stock_flag = ?,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = NOW&#40;&#41;,<br/>updated_by = user.email"]
    
    UPDATE_INV --> UPDATE_MO["UPDATE material_orders<br/>SET quantity_issued = ?,<br/>issue_date = NOW&#40;&#41;,<br/>issued_by = user.email,<br/>status = 'issued'"]
    
    SKIP_DEDUCT --> UPDATE_MO
    
    style CALC_DIFF fill:#fff4e1
    style UPDATE_INV fill:#faad14
    style UPDATE_MO fill:#e8f5e9
```

---

## Shortage Detection

### Shortage Detection Flow

```mermaid
sequenceDiagram
    participant PO_API
    participant BOM_Query
    participant INV_Query
    participant MO_API
    participant Tenant_DB
    
    Note over PO_API: Production Order Created
    PO_API->>BOM_Query: Get BOM items for product_code
    
    loop For each BOM item
        BOM_Query->>PO_API: quantity_per_unit, material_code
        PO_API->>PO_API: Calculate quantityRequired<br/>= Math.ceil(quantity_per_unit × plannedQty)
        
        PO_API->>INV_Query: SELECT available_qty FROM inventory<br/>WHERE material_code = ?
        INV_Query->>Tenant_DB: Execute Query
        Tenant_DB-->>INV_Query: available_qty = 300
        
        INV_Query->>PO_API: availableQty = 300
        PO_API->>PO_API: Calculate shortageFlag<br/>= availableQty < quantityRequired<br/>= 300 < 500 = TRUE
        
        PO_API->>MO_API: INSERT material_orders<br/>{<br/>  quantity_required: 500,<br/>  shortage_flag: TRUE,<br/>  status: 'shortage'<br/>}
        MO_API->>Tenant_DB: Execute INSERT
        Tenant_DB-->>MO_API: Material Order Created with Shortage
    end
```

### Shortage Flag Calculation

```mermaid
flowchart TD
    CREATE_MO[Create Material Order] --> GET_BOM[Get BOM Item<br/>quantity_per_unit]
    GET_BOM --> GET_PO[Get Production Order<br/>planned_qty]
    
    GET_PO --> CALC_REQ["Calculate quantityRequired<br/>= Math.ceil&#40;quantity_per_unit × planned_qty&#41;"]
    
    CALC_REQ --> GET_INV[Get Inventory<br/>available_qty]
    
    GET_INV --> COMPARE{availableQty < quantityRequired?}
    
    COMPARE -->|Yes| SET_SHORTAGE[Set shortage_flag = TRUE<br/>Set status = 'shortage']
    COMPARE -->|No| SET_NO_SHORTAGE[Set shortage_flag = FALSE<br/>Set status = 'draft']
    
    SET_SHORTAGE --> CREATE[INSERT material_orders]
    SET_NO_SHORTAGE --> CREATE
    
    style SET_SHORTAGE fill:#ffebee
    style SET_NO_SHORTAGE fill:#e8f5e9
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    MATERIAL_ORDERS {
        string material_order_id PK
        string tenant_id FK
        string production_order_id FK
        string material_code FK
        string material_name
        string material_description
        string unit_of_measure
        int quantity_required
        int quantity_issued
        boolean shortage_flag
        timestamp issue_date
        string issued_by
        string status
        string created_by
        timestamp created_at
        timestamp last_updated
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
        int planned_qty
    }
    
    INVENTORY {
        string material_code PK
        int available_qty
        int reorder_level
        int max_stock_level
        boolean low_stock_flag
        int shortage_qty
        int suggested_order_qty
    }
    
    MATERIAL_ORDERS }o--|| PRODUCTION_ORDERS : belongs_to
    MATERIAL_ORDERS }o--|| INVENTORY : deducts_from
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/production/material-orders` | List all material orders | ✅ Yes |
| GET | `/api/production/material-orders/[id]` | Get single material order | ✅ Yes |
| POST | `/api/production/material-orders` | Create new material order | ✅ Yes |
| PUT | `/api/production/material-orders/[id]` | Update material order | ✅ Yes |
| DELETE | `/api/production/material-orders/[id]` | Delete material order | ✅ Yes |

### Request/Response Examples

#### PUT Update Material Order (Issue Materials)
```http
PUT /api/production/material-orders/MO-001
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "status": "issued",
  "quantityIssued": 100
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "materialOrderId": "MO-001",
    "status": "issued",
    "quantityIssued": 100,
    "issueDate": "2025-01-17T10:00:00Z",
    "issuedBy": "user@example.com",
    "shortageFlag": false,
    ...
  },
  "message": "Material order updated successfully"
}
```

**Note:** Inventory is automatically deducted when status changes to "issued" and quantityIssued > 0.

---

## Flow Diagrams

### Material Issue with Inventory Deduction

```mermaid
flowchart TD
    ISSUE[Issue Materials Request] --> GET_MO[Get Current Material Order]
    GET_MO --> CALC_DIFF[Calculate qtyDifference]
    
    CALC_DIFF --> CHECK{Should Deduct?}
    CHECK -->|qtyDifference > 0 AND status = 'issued'| GET_INV[Get Inventory Data]
    CHECK -->|No| SKIP[Skip Deduction]
    
    GET_INV --> CALC_NEW[Calculate newAvailableQty]
    CALC_NEW --> CALC_FLAGS[Calculate Flags<br/>low_stock_flag, shortage_qty,<br/>suggested_order_qty]
    
    CALC_FLAGS --> UPDATE_INV[UPDATE inventory]
    UPDATE_INV --> UPDATE_MO[UPDATE material_orders]
    
    SKIP --> UPDATE_MO
    UPDATE_MO --> RETURN[Return Updated Material Order]
    
    style CALC_DIFF fill:#fff4e1
    style UPDATE_INV fill:#faad14
    style UPDATE_MO fill:#e8f5e9
```

---


