# Inventory Management

> **Inventory tracking with automatic flag updates and reorder calculations**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Raw Material Restrictions](#raw-material-restrictions)
3. [Automatic Flag Updates](#automatic-flag-updates)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)
6. [Flow Diagrams](#flow-diagrams)
7. [Business Rules](#business-rules)

---

## Overview

Inventory Management tracks stock levels for raw materials with automatic reorder calculations and low stock flagging. **Only 5 predefined raw materials are allowed.**

### Inventory Lifecycle

```mermaid
flowchart TD
    SEED[Database Seeding<br/>5 Predefined Materials] --> INIT[Initial Inventory<br/>available_qty, reorder_level]
    
    INIT --> UPDATE[Update Inventory<br/>Manual or Auto-deduction]
    
    UPDATE --> CHECK_LOW{available_qty <= reorder_level?}
    
    CHECK_LOW -->|Yes| LOW_STOCK[Set low_stock_flag = 1<br/>&#40;BIT type&#41;<br/>Calculate shortage_qty]
    CHECK_LOW -->|No| NORMAL[Set low_stock_flag = 0<br/>&#40;BIT type&#41;]
    
    LOW_STOCK --> CALC_SUGGESTED[Calculate suggested_order_qty<br/>= max_stock_level - available_qty]
    NORMAL --> CALC_SUGGESTED
    
    CALC_SUGGESTED --> DISPLAY[Display Inventory<br/>with flags and suggestions]
    
    style SEED fill:#e1f5ff
    style LOW_STOCK fill:#ffebee
    style CALC_SUGGESTED fill:#fff4e1
```

---

## Raw Material Restrictions

### Predefined Raw Materials

**Only the following 5 raw materials are allowed:**

1. **BTL-EMPTY** - Bottle
2. **BALL-GREEN** - Green Ball
3. **BALL-BLUE** - Blue Ball
4. **BALL-ORANGE** - Orange Ball
5. **CAP-STD** - Bottle Cap

### Restrictions

- **Creation Blocked:** POST `/api/inventory` returns `403 Forbidden` - new materials cannot be created
- **Filtering:** GET requests filter results to only return the 5 allowed materials
- **BOM Restriction:** BOM can only use these 5 material codes
- **Seeding:** These 5 materials are automatically seeded when tenant database is initialized

### Seeding Flow

```mermaid
sequenceDiagram
    participant Init
    participant Tenant_DB
    
    Init->>Tenant_DB: Initialize Tenant Database
    Init->>Tenant_DB: INSERT INTO inventory<br/>(material_code, material_description,<br/>category, available_qty, reorder_level,<br/>max_stock_level, unit_of_measure,<br/>supplier_name, lead_time_days, cost_per_unit,<br/>low_stock_flag, shortage_qty, suggested_order_qty)<br/>VALUES<br/>('BTL-EMPTY', 'Bottle', 'Raw Material', 10000, 2000, 20000, 'pieces', 'Bottle Suppliers Inc', 7, 5.00, 0, 0, 10000),<br/>('BALL-GREEN', 'Ball-Green', 'Raw Material', 5000, 1000, 10000, 'pieces', 'Ball Manufacturers Ltd', 5, 2.50, 0, 0, 5000),<br/>('BALL-BLUE', 'Ball-Blue', 'Raw Material', 5000, 1000, 10000, 'pieces', 'Ball Manufacturers Ltd', 5, 2.50, 0, 0, 5000),<br/>('BALL-ORANGE', 'Ball-Orange', 'Raw Material', 5000, 1000, 10000, 'pieces', 'Ball Manufacturers Ltd', 5, 2.50, 0, 0, 5000),<br/>('CAP-STD', 'Bottle Cap', 'Raw Material', 10000, 2000, 20000, 'pieces', 'Cap Manufacturers Ltd', 5, 1.50, 0, 0, 10000)
    
    Tenant_DB-->>Init: 5 Materials Seeded
```

---

## Automatic Flag Updates

### Low Stock Flag Calculation

The `low_stock_flag` (BIT type) is automatically calculated when inventory is updated:

```mermaid
flowchart TD
    UPDATE[Update Inventory<br/>available_qty] --> CALC_FLAG[Calculate low_stock_flag<br/>= available_qty <= reorder_level]
    
    CALC_FLAG -->|True| SET_LOW[Set low_stock_flag = 1<br/>&#40;BIT type&#41;]
    CALC_FLAG -->|False| SET_NORMAL[Set low_stock_flag = 0<br/>&#40;BIT type&#41;]
    
    SET_LOW --> CALC_SHORTAGE[Calculate shortage_qty<br/>= max&#40;0, reorder_level - available_qty&#41;]
    SET_NORMAL --> CALC_SHORTAGE
    
    CALC_SHORTAGE --> CALC_SUGGESTED[Calculate suggested_order_qty<br/>= max_stock_level - available_qty<br/>&#40;if max_stock_level exists&#41;]
    
    CALC_SUGGESTED --> UPDATE_DB[UPDATE inventory<br/>SET available_qty = ?,<br/>low_stock_flag = ? &#40;BIT: 0 or 1&#41;,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = GETDATE&#40;&#41;,<br/>updated_by = ?]
    
    style SET_LOW fill:#ffebee
    style SET_NORMAL fill:#e8f5e9
```

### Auto-Update Triggers

Inventory flags are automatically updated when:

1. **Material Order Issue:** When materials are issued (Material Order status = 'issued'), inventory is deducted and flags are recalculated
2. **Manual Update:** When inventory is manually updated via PUT request

### Calculation Formulas

```mermaid
graph TB
    subgraph "Flag Calculations"
        LOW_FLAG["low_stock_flag = &#40;available_qty <= reorder_level&#41; ? 1 : 0<br/>&#40;BIT type&#41;"]
        SHORTAGE_QTY["shortage_qty = max&#40;0, reorder_level - available_qty&#41;"]
        SUGGESTED_QTY["suggested_order_qty = max_stock_level - available_qty<br/>&#40;if max_stock_level exists&#41;"]
    end
    
    style LOW_FLAG fill:#fff4e1
    style SHORTAGE_QTY fill:#fff4e1
    style SUGGESTED_QTY fill:#fff4e1
```

---

## Data Model

### Database Schema

**Table:** `inventory` (SQL Server 2022)

| Column Name | Data Type | Constraints | Default | Description |
|------------|-----------|------------|---------|-------------|
| material_code | NVARCHAR(50) | PRIMARY KEY | - | Unique material identifier (only 5 allowed) |
| material_description | NVARCHAR(255) | NOT NULL | - | Material description |
| category | NVARCHAR(50) | NOT NULL | - | Material category |
| available_qty | INT | NOT NULL | 0 | Available quantity |
| reorder_level | INT | NOT NULL | - | Reorder level threshold |
| max_stock_level | INT | NULL | - | Maximum stock level |
| unit_of_measure | NVARCHAR(20) | NOT NULL | - | Unit of measure |
| consumption_rate | DECIMAL(10,2) | NULL | - | Consumption rate |
| low_stock_flag | BIT | NULL | 0 | Low stock flag (0 = not low, 1 = low stock) |
| shortage_qty | INT | NULL | 0 | Shortage quantity (calculated) |
| suggested_order_qty | INT | NULL | - | Suggested order quantity (calculated) |
| supplier_name | NVARCHAR(100) | NULL | - | Supplier name |
| lead_time_days | INT | NULL | - | Lead time in days |
| cost_per_unit | DECIMAL(10,2) | NULL | - | Cost per unit |
| last_updated | DATETIME2 | NULL | - | Last update timestamp |
| updated_by | NVARCHAR(150) | NULL | - | Updater user identifier |

### TypeScript Interface

```typescript
interface Inventory {
  materialCode: string;            // Only: BTL-EMPTY, BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD
  materialDescription: string;
  category: string;
  availableQty: number;
  reorderLevel: number;
  maxStockLevel?: number;
  unitOfMeasure: string;
  consumptionRate?: number;
  lowStockFlag?: boolean;          // BIT type: 0 or 1
  shortageQty?: number;           // Calculated: max(0, reorderLevel - availableQty)
  suggestedOrderQty?: number;      // Calculated: maxStockLevel - availableQty
  supplierName?: string;
  leadTimeDays?: number;
  costPerUnit?: number;
  lastUpdated?: string;
  updatedBy?: string;
}
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/inventory` | List all inventory items (filtered to 5 materials) | ✅ Yes |
| GET | `/api/inventory/[id]` | Get single inventory item | ✅ Yes |
| POST | `/api/inventory` | **BLOCKED** - Returns 403 Forbidden | ✅ Yes |
| PUT | `/api/inventory/[id]` | Update inventory item (auto-calculates flags) | ✅ Yes |
| DELETE | `/api/inventory/[id]` | Delete inventory item | ✅ Yes |

### Request/Response Examples

#### GET All Inventory
```http
GET /api/inventory?tenantId=TNT-001
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "materialCode": "BTL-EMPTY",
      "materialDescription": "Bottle",
      "category": "Raw Material",
      "availableQty": 500,
      "reorderLevel": 100,
      "maxStockLevel": 5000,
      "unitOfMeasure": "pcs",
      "lowStockFlag": false,
      "shortageQty": 0,
      "suggestedOrderQty": 4500,
      ...
    },
    {
      "materialCode": "BALL-GREEN",
      "materialDescription": "Ball-Green",
      "availableQty": 50,
      "reorderLevel": 100,
      "lowStockFlag": true,
      "shortageQty": 50,
      ...
    },
    ...
  ],
  "source": "mssql"
}
```

**Note:** Only the 5 predefined raw materials are returned.

#### POST Create Inventory (BLOCKED)
```http
POST /api/inventory
Authorization: Bearer <token>
Content-Type: application/json

{
  "materialCode": "NEW-MAT",
  "materialDescription": "New Material",
  ...
}
```

**Response:**
```json
{
  "success": false,
  "message": "Creating new materials is not allowed. Only the following 5 raw materials are available: BTL-EMPTY (Bottle), BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD (Bottle Cap).",
  "status": 403
}
```

#### PUT Update Inventory
```http
PUT /api/inventory/BTL-EMPTY
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "availableQty": 500,
  "reorderLevel": 100,
  "maxStockLevel": 5000
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "materialCode": "BTL-EMPTY",
    "availableQty": 500,
    "reorderLevel": 100,
    "maxStockLevel": 5000,
    "lowStockFlag": false,
    "shortageQty": 0,
    "suggestedOrderQty": 4500,
    ...
  },
  "message": "Inventory updated successfully"
}
```

**Note:** `low_stock_flag`, `shortage_qty`, and `suggested_order_qty` are automatically calculated.

---

## Flow Diagrams

### Inventory Update Flow

```mermaid
flowchart TD
    UPDATE[Update Inventory<br/>PUT /api/inventory/[id]] --> GET_CURRENT[Get Current Inventory<br/>available_qty, reorder_level,<br/>max_stock_level]
    
    GET_CURRENT --> CALC_FLAGS[Calculate Flags<br/>low_stock_flag = available_qty <= reorder_level<br/>shortage_qty = max&#40;0, reorder_level - available_qty&#41;<br/>suggested_order_qty = max_stock_level - available_qty]
    
    CALC_FLAGS --> UPDATE_DB[UPDATE inventory<br/>SET available_qty = ?,<br/>low_stock_flag = ? &#40;BIT: 0 or 1&#41;,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = GETDATE&#40;&#41;,<br/>updated_by = ?<br/>WHERE material_code = ?]
    
    UPDATE_DB --> RETURN[Return Updated Inventory]
    
    style CALC_FLAGS fill:#fff4e1
    style UPDATE_DB fill:#e8f5e9
```

### Auto-Deduction Flow (from Material Orders)

```mermaid
sequenceDiagram
    participant MO_API
    participant INV_API
    participant Tenant_DB
    
    MO_API->>MO_API: Material Order Issued<br/>quantity_issued increased
    MO_API->>MO_API: Calculate qtyDifference<br/>= newIssuedQty - previousIssuedQty
    
    MO_API->>Tenant_DB: SELECT available_qty, reorder_level,<br/>max_stock_level FROM inventory<br/>WHERE material_code = ?
    Tenant_DB-->>MO_API: Current Inventory
    
    MO_API->>MO_API: Calculate newAvailableQty<br/>= available_qty - qtyDifference
    MO_API->>MO_API: Calculate lowStockFlag<br/>= newAvailableQty <= reorderLevel<br/>&#40;BIT: 0 or 1&#41;
    MO_API->>MO_API: Calculate shortageQty<br/>= max&#40;0, reorderLevel - newAvailableQty&#41;
    MO_API->>MO_API: Calculate suggestedOrderQty<br/>= maxStockLevel - newAvailableQty
    
    MO_API->>Tenant_DB: UPDATE inventory<br/>SET available_qty = ?,<br/>low_stock_flag = ?,<br/>shortage_qty = ?,<br/>suggested_order_qty = ?,<br/>last_updated = GETDATE&#40;&#41;,<br/>updated_by = ?<br/>WHERE material_code = ?
    
    Tenant_DB-->>MO_API: Inventory Updated
```

---

## Business Rules

### Material Restrictions

1. **Only 5 Materials Allowed:**
   - BTL-EMPTY (Bottle)
   - BALL-GREEN (Green Ball)
   - BALL-BLUE (Blue Ball)
   - BALL-ORANGE (Orange Ball)
   - CAP-STD (Bottle Cap)

2. **Creation Blocked:** POST requests return `403 Forbidden`

3. **Filtering:** GET requests filter results to only return the 5 allowed materials

4. **Seeding:** These 5 materials are automatically seeded when tenant database is initialized

### Automatic Flag Updates

1. **Low Stock Flag:** Automatically calculated as `available_qty <= reorder_level` (BIT: 0 or 1)

2. **Shortage Quantity:** Automatically calculated as `max(0, reorder_level - available_qty)`

3. **Suggested Order Quantity:** Automatically calculated as `max_stock_level - available_qty` (if max_stock_level exists)

4. **Update Triggers:**
   - Manual update via PUT request
   - Automatic deduction when Material Orders are issued

### Reorder Calculations

```mermaid
graph TB
    subgraph "Reorder Calculations"
        CHECK_LOW{available_qty <= reorder_level?}
        CHECK_LOW -->|Yes| LOW_STOCK[low_stock_flag = 1<br/>shortage_qty = reorder_level - available_qty]
        CHECK_LOW -->|No| NORMAL[low_stock_flag = 0<br/>shortage_qty = 0]
        
        CALC_SUGGESTED{suggested_order_qty<br/>= max_stock_level - available_qty<br/>&#40;if max_stock_level exists&#41;}
    end
    
    style LOW_STOCK fill:#ffebee
    style NORMAL fill:#e8f5e9
```

---

## Error Handling

### Error Scenarios

```mermaid
flowchart TD
    REQUEST[API Request] --> AUTH{Authenticated?}
    AUTH -->|No| ERROR_401[401 Unauthorized]
    AUTH -->|Yes| CHECK_METHOD{Request Method}
    
    CHECK_METHOD -->|POST| ERROR_403[403 Forbidden<br/>Creating new materials not allowed]
    CHECK_METHOD -->|GET| GET_INV[Get Inventory<br/>Filter to 5 materials]
    CHECK_METHOD -->|PUT| UPDATE[Update Inventory<br/>Auto-calculate flags]
    CHECK_METHOD -->|DELETE| DELETE[Delete Inventory]
    
    GET_INV --> SUCCESS[200 Success]
    UPDATE --> SUCCESS
    DELETE --> SUCCESS
    
    style ERROR_401 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

### Error Response Examples

#### 403 Forbidden (POST)
```json
{
  "success": false,
  "message": "Creating new materials is not allowed. Only the following 5 raw materials are available: BTL-EMPTY (Bottle), BALL-GREEN, BALL-BLUE, BALL-ORANGE, CAP-STD (Bottle Cap).",
  "status": 403
}
```

---

**End of Inventory Management Documentation**
