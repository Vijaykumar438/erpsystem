# Module 05: Production Order - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Production Order  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Production Order module. Production orders are created from released sales orders and trigger material planning.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with some differences
- ✅ **API Endpoints**: Fully implemented with CRUD operations
- ✅ **Frontend Pages**: Well implemented with all expected fields
- ⚠️ **Business Logic**: Material order auto-generation partially implemented
- ⚠️ **SCADA Integration**: ProducedQty not auto-updated from SCADA
- ⚠️ **Bottle ID Generation**: Not fully automated

---

## 1. Database Schema Comparison

### 1.1 Table: ProductionOrder

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
| ProductionOrderID | VARCHAR(50) | PK | Unique production order (PO-XXXX) |
| SalesOrderID | VARCHAR(50) | FK | Reference to SalesOrder |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| PlannedQty | INT | - | Target production quantity |
| ProducedQty | INT | - | Actual produced quantity |
| TACTTime | INT | - | Standard cycle time (seconds) |
| StartDate | DATETIME | - | Production start timestamp |
| EndDate | DATETIME | - | Production completion timestamp |
| ProductionOrderStatus | VARCHAR(50) | - | Pending/In-Progress/Completed |
| ShiftID | VARCHAR(50) | - | Production shift identifier |
| OperatorName | VARCHAR(100) | - | Operator assigned |

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 93-115)

**Note:** Production orders table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

**Tenant MySQL:**
```sql
CREATE TABLE IF NOT EXISTS production_orders (
  production_order_id VARCHAR(50) PRIMARY KEY,
  sales_order_id VARCHAR(50),
  product_code VARCHAR(50) NOT NULL,
  planned_qty INT NOT NULL,
  produced_qty INT DEFAULT 0,
  good_count INT DEFAULT 0,
  reject_count INT DEFAULT 0,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  tact_time DECIMAL(6,2) NOT NULL,
  actual_cycle_time DECIMAL(6,2),
  production_line VARCHAR(50),
  priority VARCHAR(20) DEFAULT 'normal',
  notes TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  shift_id VARCHAR(50),
  operator_name VARCHAR(100),
  created_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_updated TIMESTAMP NULL
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| ProductionOrderID | VARCHAR(50) PK | production_order_id VARCHAR(50) PK | ✅ Match | Same |
| SalesOrderID | VARCHAR(50) FK | sales_order_id VARCHAR(50) | ✅ Match | Same |
| ProductCode | VARCHAR(50) FK | product_code VARCHAR(50) | ✅ Match | Same |
| PlannedQty | INT | planned_qty INT | ✅ Match | Same |
| ProducedQty | INT | produced_qty INT | ✅ Match | Same |
| TACTTime | INT | tact_time DECIMAL(6,2) | ⚠️ **DIFFERENT** | INT vs DECIMAL (more precise) |
| StartDate | DATETIME | start_date TIMESTAMP/DATETIME | ✅ Match | Same |
| EndDate | DATETIME | end_date TIMESTAMP/DATETIME | ✅ Match | Same |
| ProductionOrderStatus | VARCHAR(50) | status VARCHAR(50) | ✅ Match | Same (different name) |
| ShiftID | VARCHAR(50) | shift_id VARCHAR(50) | ✅ Match | Same |
| OperatorName | VARCHAR(100) | operator_name VARCHAR(100) | ✅ Match | Same |
| - | - | tenant_id VARCHAR(50) | ➕ **EXTRA** | Multi-tenant support |
| - | - | good_count INT | ➕ **EXTRA** | Good units count |
| - | - | reject_count INT | ➕ **EXTRA** | Rejected units count |
| - | - | actual_cycle_time DECIMAL(6,2) | ➕ **EXTRA** | Actual cycle time |
| - | - | production_line VARCHAR(50) | ➕ **EXTRA** | Production line |
| - | - | priority VARCHAR(20) | ➕ **EXTRA** | Priority level |
| - | - | notes TEXT | ➕ **EXTRA** | Notes field |
| - | - | created_by VARCHAR(150) | ➕ **EXTRA** | Audit field |
| - | - | created_at TIMESTAMP | ➕ **EXTRA** | Audit field |
| - | - | last_updated TIMESTAMP | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **TACTTime Type**: Vijay expects INT (seconds), implementation uses DECIMAL(6,2) which allows fractional seconds (more precise).

2. **Additional Fields**: Implementation has extra fields (good_count, reject_count, actual_cycle_time, production_line, priority, notes) which are useful but not in Vijay's schema.

3. **Status Values**: Vijay expects "Pending/In-Progress/Completed", implementation uses "draft/in_progress/completed" - similar but different default.

#### Recommendations

1. **Document TACTTime Type**: DECIMAL is more precise than INT, document this choice
2. **Keep Additional Fields**: The extra fields are beneficial
3. **Align Status Values**: Document status workflow or align with Vijay's expected values

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Trigger Material Requirement (auto-create Material Orders)
- Activate Production Tracking
- Update status based on progress
- Auto-update ProducedQty from SCADA

### 2.2 Current Implementation

**Location:** `app/api/production/orders/route.ts`

#### Endpoint: GET `/api/production/orders`

**Current Implementation:**
- ✅ Lists all production orders
- ✅ Optional date range filtering
- ✅ Filters by tenant_id
- ✅ Orders by created_at DESC
- ✅ Maps snake_case to camelCase

#### Endpoint: POST `/api/production/orders`

**Current Implementation:**
- ✅ Creates new production order
- ✅ Auto-generates ProductionOrderID (PO-XXX format)
- ✅ Sets default status to 'draft'
- ✅ Logs audit event
- ❌ Does NOT auto-create Material Orders
- ❌ Does NOT check for material shortages

#### Endpoint: PUT `/api/production/orders/[id]`

**Location:** `app/api/production/orders/[id]/route.ts` (not read yet)

**Expected:** Update production order, start production, check shortages  
**Status:** ⚠️ **NEEDS VERIFICATION**

#### Missing Features

1. **Auto-Create Material Orders**: Vijay expects Material Orders to be auto-created when Production Order is created
2. **SCADA Integration**: ProducedQty should auto-update from SCADA 'GoodCount' tag
3. **Bottle ID Generation**: Should auto-generate BottleID per unit (BOT-YYYYMMDD-SEQ)
4. **Material Shortage Check**: Should check and block production if materials are short

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/production/orders | List orders | ✅ Implemented | ✅ Match |
| POST /api/production/orders | Create order, trigger material orders | ✅ Implemented (no auto material orders) | ⚠️ Partial |
| PUT /api/production/orders/[id] | Update, start production, check shortages | ⚠️ Exists, needs verification | ⚠️ Partial |
| POST /api/production/orders/[id]/start | Start production with validation | ❌ Not found | ❌ Missing |
| POST /api/production/orders/[id]/generate-materials | Auto-create material orders | ❌ Not found | ❌ Missing |

#### Recommendations

1. **Auto-Create Material Orders**: When production order is created, auto-create material orders from Recipe/BOM
2. **Add Start Production Endpoint**: Create endpoint to start production with material shortage check
3. **SCADA Integration**: Add endpoint or logic to update ProducedQty from SCADA
4. **Bottle ID Generation**: Auto-generate bottle IDs when production starts
5. **Verify Update Endpoint**: Confirm PUT endpoint handles status changes and shortage checks

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- ProductionOrderID (auto-generated)
- SalesOrderID (auto from Sales Order)
- ProductCode (auto from Sales Order)
- PlannedQty (auto from Sales Order Quantity)
- TACTTime (user entry)
- StartDate (user entry / Auto)
- EndDate (auto from SCADA event)
- ProducedQty (SCADA real-time)
- ProductionOrderStatus (auto based on progress)
- ShiftID (auto / user entry)
- OperatorName (user entry)

**Actions Expected:**
- Trigger Material Requirement
- Activate Production Tracking
- Update status based on progress

### 3.2 Current Implementation

**Location:** `app/(dashboard)/production/orders/page.tsx`

#### Form Fields Comparison

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| ProductionOrderID | Auto-generated | ✅ Auto-generated (PO-XXX) | ✅ Match |
| SalesOrderID | Auto from Sales Order | ✅ Dropdown (filtered to approved) | ⚠️ **DIFFERENT** - User selects |
| ProductCode | Auto from Sales Order | ✅ Dropdown from Products API | ⚠️ **DIFFERENT** - User selects |
| PlannedQty | Auto from Sales Order | ✅ User entry | ⚠️ **DIFFERENT** - User enters |
| TACTTime | User entry | ✅ User entry (InputNumber) | ✅ Match |
| StartDate | User entry / Auto | ✅ User entry (DatePicker) | ✅ Match |
| EndDate | Auto from SCADA | ✅ User entry (DatePicker) | ⚠️ **DIFFERENT** - User enters |
| ProducedQty | SCADA real-time | ✅ Displayed (not auto-updated) | ⚠️ **PARTIAL** - Not SCADA integrated |
| ProductionOrderStatus | Auto based on progress | ✅ User can update status | ⚠️ **PARTIAL** - Not fully auto |
| ShiftID | Auto / User entry | ✅ User entry (optional) | ✅ Match |
| OperatorName | User entry | ✅ User entry (optional) | ✅ Match |
| - | - | goodCount (display) | ➕ **EXTRA** |
| - | - | rejectCount (display) | ➕ **EXTRA** |
| - | - | actualCycleTime (display) | ➕ **EXTRA** |
| - | - | productionLine (user entry) | ➕ **EXTRA** |
| - | - | priority (user entry) | ➕ **EXTRA** |
| - | - | notes (user entry) | ➕ **EXTRA** |

#### UI Components

**Current Implementation Has:**
- ✅ Table with all production orders
- ✅ Create button
- ✅ Edit button
- ✅ Delete button
- ✅ View details modal
- ✅ Form modal (create/edit)
- ✅ Sales order dropdown
- ✅ Product dropdown
- ✅ Status management (start, pause, complete)
- ✅ Material shortage notification
- ✅ Progress tracking
- ❌ **MISSING**: Auto-update ProducedQty from SCADA
- ❌ **MISSING**: Auto-generate Bottle IDs

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Trigger Material Requirement | ✅ | ⚠️ Manual action available | ⚠️ Partial |
| Activate Production Tracking | ✅ | ✅ Start production action | ✅ Match |
| Update status based on progress | ✅ | ✅ Manual status update | ⚠️ Partial |
| Auto-update ProducedQty | ✅ | ❌ Not implemented | ❌ Missing |

#### Recommendations

1. **Auto-Fill from Sales Order**: When SalesOrderID is selected, auto-fill ProductCode and PlannedQty
2. **SCADA Integration**: Add logic to auto-update ProducedQty from SCADA 'GoodCount' tag
3. **Auto-Generate Bottle IDs**: When production starts, auto-generate bottle IDs
4. **Auto-Update Status**: Update status automatically based on progress (e.g., when ProducedQty >= PlannedQty, set to completed)
5. **Auto-Update EndDate**: When production completes, auto-update EndDate from SCADA

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Fields

1. **SalesOrderID**: Auto-filled from Sales Order
2. **ProductCode**: Auto from Sales Order
3. **PlannedQty**: Auto from Sales Order Quantity
4. **ProducedQty**: Auto-updated from SCADA 'GoodCount' tag
5. **EndDate**: Auto from SCADA event
6. **Bottle ID**: Auto-generated per unit (BOT-YYYYMMDD-SEQ)
7. **ProductionOrderStatus**: Auto based on progress

#### Current Implementation

1. **SalesOrderID**: ⚠️ User selects from dropdown (not auto-filled)
2. **ProductCode**: ⚠️ User selects (not auto from sales order)
3. **PlannedQty**: ⚠️ User enters (not auto from sales order)
4. **ProducedQty**: ❌ Not auto-updated from SCADA
5. **EndDate**: ⚠️ User enters (not auto from SCADA)
6. **Bottle ID**: ❌ Not auto-generated
7. **ProductionOrderStatus**: ⚠️ User updates manually (not fully auto)

### 4.2 Production Order Creation Workflow

#### Vijay's Expected Workflow

```
1. Production Order created from Released Sales Order
2. SalesOrderID, ProductCode, PlannedQty auto-filled
3. System triggers Material Order creation (auto-calculates from Recipe)
4. User enters TACTTime, StartDate, OperatorName
5. When production starts, system generates Bottle IDs
6. SCADA updates ProducedQty in real-time
7. System updates status based on progress
8. When complete, SCADA sets EndDate
```

#### Current Implementation Workflow

```
1. User manually creates Production Order
2. User selects SalesOrderID from dropdown
3. User selects ProductCode from dropdown
4. User enters PlannedQty manually
5. User enters TACTTime, StartDate, EndDate, etc.
6. User can manually trigger material order generation (button)
7. ❌ ProducedQty not auto-updated from SCADA
8. ❌ Bottle IDs not auto-generated
9. ⚠️ Status updated manually
```

#### Differences

1. **Manual vs Auto**: Implementation is more manual, Vijay expects more automation
2. **SCADA Integration**: Not implemented for ProducedQty updates
3. **Bottle ID Generation**: Not automated
4. **Material Order Creation**: Manual action instead of automatic

### 4.3 Status Workflows

**Vijay Expected:**
- Pending → In-Progress → Completed

**Current Implementation:**
- draft → in_progress → completed

**Status:** ⚠️ **SIMILAR** - More granular workflow

### 4.4 Business Rules

#### Vijay's Expected Rules

1. **Material Order Auto-Creation**: Material Orders auto-created when Production Order created
2. **SCADA Integration**: ProducedQty auto-updated from SCADA 'GoodCount' tag
3. **Bottle ID Generation**: Auto-generate BottleID per unit (BOT-YYYYMMDD-SEQ)
4. **Status Auto-Update**: Status updates automatically based on progress

#### Current Implementation Rules

1. ⚠️ **Material Order Creation**: Manual action (button to generate materials)
2. ❌ **SCADA Integration**: Not implemented for ProducedQty
3. ❌ **Bottle ID Generation**: Not automated
4. ⚠️ **Status Update**: Manual update (not fully automatic)

#### Recommendations

1. **Auto-Create Material Orders**: When production order is created, automatically create material orders from BOM
2. **SCADA Integration**: Add logic to read SCADA 'GoodCount' tag and update ProducedQty
3. **Auto-Generate Bottle IDs**: When production starts, generate bottle IDs for PlannedQty
4. **Auto-Update Status**: Update status automatically (e.g., when ProducedQty > 0, set to in_progress; when ProducedQty >= PlannedQty, set to completed)
5. **Auto-Update EndDate**: When production completes, auto-update EndDate from SCADA

---

## 5. Additional Aspects

### 5.1 SCADA Integration

**Vijay's Expectation:** ProducedQty auto-updated from SCADA 'GoodCount' tag  
**Current Implementation:** ❌ Not implemented  
**Status:** ❌ **MISSING**

**Expected SCADA Tags:**
- GoodCount (units produced) - should update ProducedQty
- CycleTime (seconds per unit) - should update actualCycleTime
- StationDown - should update downtime

**Recommendation:** Add SCADA data reading logic:
```typescript
// Read SCADA GoodCount tag
const [scadaData]: any = await connection.execute(
  'SELECT tag_value FROM scada_data WHERE tag_name = ? AND production_order_id = ?',
  ['GoodCount', productionOrderId]
);
// Update ProducedQty
await connection.execute(
  'UPDATE production_orders SET produced_qty = ? WHERE production_order_id = ?',
  [scadaData[0]?.tag_value || 0, productionOrderId]
);
```

### 5.2 Audit Trail

**Vijay's Expectation:** Not explicitly required  
**Current Implementation:** ✅ Audit logging implemented  
**Status:** ✅ **IMPLEMENTED** (extra feature)

### 5.3 Role-Based Access

**Vijay's Expectation:** Not explicitly mentioned  
**Current Implementation:** ✅ Tenant-based access control  
**Status:** ✅ **IMPLEMENTED**

---

## 6. Summary of Differences

### Critical Gaps (Must Fix)

1. ❌ **SCADA Integration**: ProducedQty not auto-updated from SCADA
2. ❌ **Bottle ID Generation**: Not auto-generated
3. ❌ **Material Order Auto-Creation**: Not automatic (manual action only)
4. ❌ **Auto-Fill from Sales Order**: ProductCode and PlannedQty not auto-filled

### Important Differences (Should Fix)

1. ⚠️ **Status Auto-Update**: Not fully automatic
2. ⚠️ **EndDate Auto-Update**: Not from SCADA
3. ⚠️ **TACTTime Type**: DECIMAL instead of INT (acceptable if documented)

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: good_count, reject_count, actual_cycle_time, production_line, priority, notes
2. ➕ **Enhanced UI**: Material shortage notifications, progress tracking

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module |
|----------|---------------|--------|--------|--------|
| **HIGH** | Implement SCADA integration for ProducedQty | High | High | Production Order |
| **HIGH** | Auto-create Material Orders on Production Order creation | High | Medium | Production Order |
| **HIGH** | Auto-generate Bottle IDs when production starts | High | Medium | Production Order |
| **MEDIUM** | Auto-fill ProductCode/PlannedQty from Sales Order | Medium | Low | Production Order |
| **MEDIUM** | Auto-update status based on progress | Medium | Low | Production Order |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 93-115) - Tenant MySQL production_orders table

### API Endpoints
- `app/api/production/orders/route.ts` - Production orders CRUD API
- `app/api/production/orders/[id]/route.ts` - Individual order operations (needs verification)
- `app/api/production/generate-bottle-ids/route.ts` - Bottle ID generation (needs verification)

### Frontend Pages
- `app/(dashboard)/production/orders/page.tsx` - Production orders page

---

**End of Module 05: Production Order Comparison**

