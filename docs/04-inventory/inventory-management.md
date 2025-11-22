# Inventory Management

> **Inventory tracking with automatic flag calculation and real-time stock updates**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Auto-Flag Calculation](#auto-flag-calculation)
3. [Inventory Deduction Flow](#inventory-deduction-flow)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)
6. [Flow Diagrams](#flow-diagrams)

---

## Overview

Inventory Management tracks raw material stock levels with automatic calculation of low stock flags, shortage quantities, and suggested order quantities.

### ⚠️ Important Restrictions

**Only 5 Predefined Materials**: The system only supports 5 raw materials:
- BTL-EMPTY (Bottle)
- BALL-GREEN
- BALL-BLUE
- BALL-ORANGE
- CAP-STD (Bottle Cap)

**No Material Creation/Deletion**: Materials cannot be added or deleted. Only stock quantities can be updated.

**Admin-Only Updates**: Only admin users can modify `available_qty` and `reorder_level` fields.

### Inventory Lifecycle

```mermaid
flowchart TD
    CREATE[Create Inventory Item] --> CALC_FLAGS[Calculate Flags<br/>low_stock_flag, shortage_qty,<br/>suggested_order_qty]
    
    CALC_FLAGS --> NORMAL[Stock Level: Normal]
    CALC_FLAGS --> LOW[Stock Level: Low<br/>low_stock_flag: TRUE]
    
    LOW --> ISSUE[Material Issued<br/>Auto-Deduct Inventory]
    NORMAL --> ISSUE
    
    ISSUE --> RECALC[Recalculate Flags<br/>After Deduction]
    RECALC --> CHECK{available_qty <= reorder_level?}
    
    CHECK -->|Yes| LOW
    CHECK -->|No| NORMAL
    
    style CREATE fill:#e1f5ff
    style LOW fill:#ffebee
    style ISSUE fill:#faad14
    style RECALC fill:#fff4e1
```

---

## Auto-Flag Calculation

### Flag Calculation Logic

```mermaid
flowchart TD
    UPDATE[Update Inventory] --> GET_VALUES[Get available_qty,<br/>reorder_level, max_stock_level]
    
    GET_VALUES --> CALC_LOW[Calculate low_stock_flag<br/>= available_qty <= reorder_level]
    
    CALC_LOW --> CALC_SHORTAGE["Calculate shortage_qty<br/>= if available_qty < reorder_level<br/>then &#40;reorder_level - available_qty&#41;<br/>else 0"]
    
    CALC_SHORTAGE --> CALC_SUGGESTED["Calculate suggested_order_qty<br/>= if max_stock_level<br/>then &#40;max_stock_level - available_qty&#41;<br/>else null"]
    
    CALC_SUGGESTED --> UPDATE_DB[UPDATE inventory<br/>SET low_stock_flag = ?,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?]
    
    style CALC_LOW fill:#fff4e1
    style CALC_SHORTAGE fill:#ffebee
    style CALC_SUGGESTED fill:#e8f5e9
```

### Flag Calculation Sequence

```mermaid
sequenceDiagram
    participant API
    participant Calc
    participant Tenant_DB
    
    API->>Calc: Calculate flags for inventory item
    Calc->>Calc: Get availableQty, reorderLevel, maxStockLevel
    
    Calc->>Calc: low_stock_flag = availableQty <= reorderLevel
    
    alt availableQty < reorderLevel
        Calc->>Calc: shortage_qty = reorderLevel - availableQty
    else availableQty >= reorderLevel
        Calc->>Calc: shortage_qty = 0
    end
    
    alt maxStockLevel exists
        Calc->>Calc: suggested_order_qty = maxStockLevel - availableQty
    else maxStockLevel is null
        Calc->>Calc: suggested_order_qty = null
    end
    
    Calc->>Tenant_DB: UPDATE inventory<br/>SET low_stock_flag, shortage_qty,<br/>suggested_order_qty
    Tenant_DB-->>API: Flags updated
```

---

## Inventory Deduction Flow

### Auto-Deduction from Material Orders

```mermaid
sequenceDiagram
    participant MO_API
    participant INV_API
    participant Calc
    participant Tenant_DB
    
    Note over MO_API: Material Order Issued
    MO_API->>MO_API: Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty
    
    MO_API->>INV_API: Get current inventory<br/>available_qty, reorder_level, max_stock_level
    INV_API->>Tenant_DB: SELECT FROM inventory
    Tenant_DB-->>INV_API: Inventory data
    
    INV_API->>Calc: Calculate newAvailableQty<br/>= available_qty - qtyDifference
    
    Calc->>Calc: Calculate low_stock_flag<br/>= newAvailableQty <= reorder_level
    Calc->>Calc: Calculate shortage_qty<br/>= if low_stock_flag then<br/>(reorder_level - newAvailableQty) else 0
    Calc->>Calc: Calculate suggested_order_qty<br/>= if max_stock_level then<br/>(max_stock_level - newAvailableQty) else null
    
    Calc->>Tenant_DB: UPDATE inventory<br/>SET available_qty = newAvailableQty,<br/>low_stock_flag = ?,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = NOW(),<br/>updated_by = user.email
    
    Tenant_DB-->>Calc: Inventory updated
    Calc-->>MO_API: Deduction complete
```

### Deduction Trigger Points

```mermaid
graph TB
    subgraph "Trigger Points"
        MO_ISSUED[Material Order<br/>Status: issued]
        MO_UPDATE[Material Order<br/>quantityIssued updated]
    end
    
    subgraph "Conditions"
        CHECK_DIFF{qtyDifference > 0?}
        CHECK_STATUS{status = 'issued'?}
    end
    
    subgraph "Actions"
        DEDUCT[Deduct Inventory]
        RECALC[Recalculate Flags]
    end
    
    MO_ISSUED --> CHECK_DIFF
    MO_UPDATE --> CHECK_DIFF
    
    CHECK_DIFF -->|Yes| CHECK_STATUS
    CHECK_DIFF -->|No| SKIP[Skip Deduction]
    
    CHECK_STATUS -->|Yes| DEDUCT
    CHECK_STATUS -->|No| SKIP
    
    DEDUCT --> RECALC
    
    style MO_ISSUED fill:#fff4e1
    style DEDUCT fill:#faad14
    style RECALC fill:#fff4e1
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    INVENTORY {
        string material_code PK
        string tenant_id FK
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
    
    MATERIAL_ORDERS {
        string material_order_id PK
        string material_code FK
        int quantity_issued
        string status
    }
    
    INVENTORY ||--o{ MATERIAL_ORDERS : deducted_by
```

### TypeScript Interface

```typescript
interface Inventory {
  materialCode: string;            // Primary key
  tenantId: string;
  materialDescription: string;
  category: string;
  availableQty: number;
  reorderLevel: number;
  maxStockLevel?: number;
  unitOfMeasure: string;
  consumptionRate?: number;
  lowStockFlag: boolean;            // Auto-calculated
  shortageQty?: number;             // Auto-calculated
  suggestedOrderQty?: number;        // Auto-calculated
  supplierName?: string;
  leadTimeDays?: number;
  costPerUnit?: number;
  lastUpdated: string;
  updatedBy?: string;
}
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/inventory` | List all inventory items | ✅ Yes |
| GET | `/api/inventory/[id]` | Get single inventory item | ✅ Yes |
| POST | `/api/inventory` | Create new inventory item | ✅ Yes |
| PUT | `/api/inventory/[id]` | Update inventory item | ✅ Yes |
| DELETE | `/api/inventory/[id]` | Delete inventory item | ✅ Yes |

### Request/Response Examples

#### POST Create Inventory Item
```http
POST /api/inventory
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "materialCode": "MAT-001",
  "materialDescription": "Raw Material 1",
  "category": "Raw Materials",
  "availableQty": 500,
  "reorderLevel": 200,
  "maxStockLevel": 1000,
  "unitOfMeasure": "kg",
  "supplierName": "Supplier ABC",
  "leadTimeDays": 7,
  "costPerUnit": 10.50
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "materialCode": "MAT-001",
    "availableQty": 500,
    "reorderLevel": 200,
    "lowStockFlag": false,
    "shortageQty": 0,
    "suggestedOrderQty": 500,
    ...
  },
  "message": "Material added successfully"
}
```

**Note:** `lowStockFlag`, `shortageQty`, and `suggestedOrderQty` are automatically calculated on create/update.

---

## Flow Diagrams

### Inventory Update Flow

```mermaid
flowchart TD
    UPDATE[Update Inventory Request] --> VALIDATE[Validate Input]
    VALIDATE --> CHECK_DUPLICATE{Duplicate<br/>material_code?}
    
    CHECK_DUPLICATE -->|Yes| ERROR_409[409 Conflict]
    CHECK_DUPLICATE -->|No| CALC_FLAGS[Calculate Flags]
    
    CALC_FLAGS --> CALC_LOW[low_stock_flag<br/>= availableQty <= reorderLevel]
    CALC_LOW --> CALC_SHORTAGE["shortage_qty<br/>= if low then &#40;reorderLevel - availableQty&#41; else 0"]
    CALC_SHORTAGE --> CALC_SUGGESTED["suggested_order_qty<br/>= if maxStockLevel then &#40;maxStockLevel - availableQty&#41; else null"]
    
    CALC_SUGGESTED --> INSERT[INSERT/UPDATE inventory]
    INSERT --> RETURN[Return Updated Inventory]
    
    style CALC_FLAGS fill:#fff4e1
    style INSERT fill:#e8f5e9
    style ERROR_409 fill:#ffebee
```

### Inventory Deduction Flow

```mermaid
flowchart LR
    subgraph "Input"
        MO_ISSUED[Material Order<br/>Issued]
    end
    
    subgraph "Processing"
        CALC_DIFF[Calculate qtyDifference]
        GET_INV[Get Current Inventory]
        CALC_NEW[Calculate newAvailableQty]
        CALC_FLAGS[Recalculate Flags]
    end
    
    subgraph "Database"
        INV_TABLE[(inventory)]
    end
    
    subgraph "Output"
        UPDATED_INV[Updated Inventory<br/>with new flags]
    end
    
    MO_ISSUED --> CALC_DIFF
    CALC_DIFF --> GET_INV
    GET_INV --> CALC_NEW
    CALC_NEW --> CALC_FLAGS
    CALC_FLAGS --> INV_TABLE
    INV_TABLE --> UPDATED_INV
    
    style MO_ISSUED fill:#fff4e1
    style CALC_FLAGS fill:#faad14
    style UPDATED_INV fill:#e8f5e9
```

---


