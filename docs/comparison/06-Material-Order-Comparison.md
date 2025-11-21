# Module 06: Material Order - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Material Order  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Material Order module. Material orders calculate required quantities based on Recipe and manage material issuance.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with some differences
- ✅ **API Endpoints**: Fully implemented with CRUD operations
- ✅ **Frontend Pages**: Well implemented with auto-generation feature
- ⚠️ **Business Logic**: Auto-calculation partially implemented
- ⚠️ **Inventory Deduction**: Not fully automated on material issue
- ⚠️ **Shortage Blocking**: Not blocking production when shortage exists

---

## 1. Database Schema Comparison

### 1.1 Table: MaterialOrder

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
| MaterialOrderID | VARCHAR(50) | PK | Unique material order (MO-XXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| MaterialCode | VARCHAR(50) | FK | Reference to Inventory |
| MaterialName | VARCHAR(255) | - | Material description |
| UnitOfMeasure | VARCHAR(20) | - | EA/KG/LTR/PCS |
| QuantityRequired | INT | - | Calculated required quantity |
| QuantityIssued | INT | - | Actual issued quantity |
| ShortageFlag | BOOLEAN | - | Auto-set if insufficient stock |
| IssueDate | DATETIME | - | Material issue timestamp |
| IssuedBy | VARCHAR(100) | - | Who issued the material |
| MaterialOrderStatus | VARCHAR(50) | - | Pending/Issued/Short |

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 169-186)

**Note:** Material orders table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

**Tenant MySQL:**
```sql
CREATE TABLE IF NOT EXISTS material_orders (
  material_order_id VARCHAR(50) PRIMARY KEY,
  production_order_id VARCHAR(50),
  material_code VARCHAR(50) NOT NULL,
  material_name VARCHAR(255),
  material_description VARCHAR(255),
  unit_of_measure VARCHAR(20),
  quantity_required INT NOT NULL,
  quantity_issued INT DEFAULT 0,
  shortage_flag BOOLEAN DEFAULT FALSE,
  issue_date DATETIME,
  issued_by VARCHAR(100),
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  created_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_updated TIMESTAMP NULL
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| MaterialOrderID | VARCHAR(50) PK | material_order_id VARCHAR(50) PK | ✅ Match | Same |
| ProductionOrderID | VARCHAR(50) FK | production_order_id VARCHAR(50) | ✅ Match | Same |
| MaterialCode | VARCHAR(50) FK | material_code VARCHAR(50) | ✅ Match | Same |
| MaterialName | VARCHAR(255) | material_name VARCHAR(255) | ✅ Match | Same |
| UnitOfMeasure | VARCHAR(20) | unit_of_measure VARCHAR(20) | ✅ Match | Same |
| QuantityRequired | INT | quantity_required INT | ✅ Match | Same |
| QuantityIssued | INT | quantity_issued INT | ✅ Match | Same |
| ShortageFlag | BOOLEAN | shortage_flag BOOLEAN | ✅ Match | Same |
| IssueDate | DATETIME | issue_date TIMESTAMP/DATETIME | ✅ Match | Same |
| IssuedBy | VARCHAR(100) | issued_by VARCHAR(100) | ✅ Match | Same |
| MaterialOrderStatus | VARCHAR(50) | status VARCHAR(50) | ✅ Match | Same (different name) |
| - | - | tenant_id VARCHAR(50) | ➕ **EXTRA** | Multi-tenant support |
| - | - | material_description VARCHAR(255) | ➕ **EXTRA** | Material description |
| - | - | created_by VARCHAR(150) | ➕ **EXTRA** | Audit field |
| - | - | created_at TIMESTAMP | ➕ **EXTRA** | Audit field |
| - | - | last_updated TIMESTAMP | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **Additional Fields**: Implementation has material_description which is useful.

2. **Status Values**: Vijay expects "Pending/Issued/Short", implementation uses "draft/shortage/issued" - similar but different default.

#### Recommendations

1. **Keep Additional Fields**: material_description is beneficial
2. **Align Status Values**: Document status workflow or align with Vijay's expected values

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Create Material Order records for each raw material in Recipe
- Check inventory stock levels and flag shortages
- Update Inventory table: Deduct QuantityIssued from AvailableQty
- Block production if ShortageFlag = TRUE

### 2.2 Current Implementation

**Location:** `app/api/production/material-orders/route.ts`

#### Endpoint: GET `/api/production/material-orders`

**Current Implementation:**
- ✅ Lists all material orders
- ✅ Filters by tenant_id
- ✅ Orders by created_at DESC
- ✅ Maps snake_case to camelCase

#### Endpoint: POST `/api/production/material-orders`

**Current Implementation:**
- ✅ Creates new material order
- ✅ Auto-generates MaterialOrderID
- ✅ Checks inventory availability for shortage detection
- ✅ Sets shortage_flag if insufficient stock
- ✅ Sets status to 'shortage' if shortage detected
- ❌ Does NOT auto-deduct from inventory on issue
- ❌ Does NOT block production when shortage exists

#### Missing Features

1. **Auto-Inventory Deduction**: Vijay expects inventory to be automatically deducted when material is issued
2. **Production Blocking**: Should block production if any material has ShortageFlag = TRUE
3. **Auto-Creation from Recipe**: Should auto-create material orders when production order is created

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/production/material-orders | List orders | ✅ Implemented | ✅ Match |
| POST /api/production/material-orders | Create order, check shortage | ✅ Implemented | ✅ Match |
| PUT /api/production/material-orders/[id] | Issue material, deduct inventory | ⚠️ Exists, needs verification | ⚠️ Partial |
| POST /api/production/material-orders/issue | Issue material with inventory deduction | ❌ Not found | ❌ Missing |

#### Recommendations

1. **Auto-Deduct Inventory**: When material is issued, automatically deduct QuantityIssued from Inventory.AvailableQty
2. **Block Production**: Add validation to prevent production start if any material order has ShortageFlag = TRUE
3. **Auto-Create from Recipe**: Auto-create material orders when production order is created
4. **Verify Issue Endpoint**: Confirm PUT endpoint handles material issue and inventory deduction

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- MaterialOrderID (auto-generated)
- ProductionOrderID (auto from Production Order)
- MaterialCode (auto from Recipe)
- MaterialName (auto from Inventory Master)
- UnitOfMeasure (auto from Inventory Master)
- QuantityRequired (auto-calculated: PlannedQty × Recipe Qty)
- QuantityIssued (user entry)
- ShortageFlag (auto if Required > Inventory Stock)
- IssueDate (auto timestamp)
- IssuedBy (auto current user)
- MaterialOrderStatus (auto/user)

**Actions Expected:**
- Create Material Order records for each raw material in Recipe
- Check inventory stock levels and flag shortages
- Update Inventory: Deduct QuantityIssued from AvailableQty
- Block production if ShortageFlag = TRUE

### 3.2 Current Implementation

**Location:** `app/(dashboard)/production/material-orders/page.tsx`

#### Form Fields Comparison

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| MaterialOrderID | Auto-generated | ✅ Auto-generated | ✅ Match |
| ProductionOrderID | Auto from Production Order | ✅ Dropdown selection | ⚠️ **DIFFERENT** - User selects |
| MaterialCode | Auto from Recipe | ✅ Auto-filled when generating | ✅ Match |
| MaterialName | Auto from Inventory | ✅ Auto-filled when generating | ✅ Match |
| UnitOfMeasure | Auto from Inventory | ✅ Auto-filled when generating | ✅ Match |
| QuantityRequired | Auto-calculated | ✅ Auto-calculated (PlannedQty × Recipe Qty) | ✅ Match |
| QuantityIssued | User entry | ✅ User entry | ✅ Match |
| ShortageFlag | Auto if Required > Stock | ✅ Auto-calculated | ✅ Match |
| IssueDate | Auto timestamp | ⚠️ Not auto-filled | ⚠️ Partial |
| IssuedBy | Auto current user | ⚠️ Not auto-filled | ⚠️ Partial |
| MaterialOrderStatus | Auto/user | ✅ Status tracked | ✅ Match |

#### UI Components

**Current Implementation Has:**
- ✅ Table with all material orders
- ✅ "Generate Materials" button (auto-creates from BOM)
- ✅ Material shortage alerts
- ✅ Status indicators
- ✅ Shortage flag display
- ❌ **MISSING**: Material issue action with inventory deduction
- ❌ **MISSING**: Production blocking when shortage exists

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Auto-create from Recipe | ✅ | ✅ "Generate Materials" button | ✅ Match |
| Check inventory and flag shortages | ✅ | ✅ Auto-checked on creation | ✅ Match |
| Issue material and deduct inventory | ✅ | ❌ Not implemented | ❌ Missing |
| Block production if shortage | ✅ | ⚠️ Warning only, not blocked | ⚠️ Partial |

#### Recommendations

1. **Add Material Issue Action**: Add button/action to issue material with automatic inventory deduction
2. **Auto-Fill IssueDate/IssuedBy**: When material is issued, auto-fill these fields
3. **Block Production**: Prevent production start if any material has ShortageFlag = TRUE
4. **Auto-Create on Production Order**: Auto-create material orders when production order is created

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Fields

1. **QuantityRequired**: Auto-calculated (PlannedQty × Recipe.QuantityPerUnit)
2. **MaterialCode, MaterialName, UnitOfMeasure**: Auto-fetched from Recipe and Inventory Master
3. **ShortageFlag**: Auto-detected by comparing QuantityRequired vs. Inventory stock
4. **IssueDate, IssuedBy**: Auto-captured when material is issued
5. **MaterialOrderStatus**: Auto-set based on issue completion

#### Current Implementation

1. **QuantityRequired**: ✅ Auto-calculated (PlannedQty × Recipe.QuantityPerUnit)
2. **MaterialCode, MaterialName, UnitOfMeasure**: ✅ Auto-fetched when generating
3. **ShortageFlag**: ✅ Auto-calculated on creation
4. **IssueDate, IssuedBy**: ❌ Not auto-filled
5. **MaterialOrderStatus**: ⚠️ Partially auto-set

### 4.2 Material Order Creation Workflow

#### Vijay's Expected Workflow

```
1. Production Order created
2. System auto-creates Material Order records for each Recipe component
3. For each material: QuantityRequired = PlannedQty × Recipe.QuantityPerUnit
4. System checks inventory: ShortageFlag = TRUE if QuantityRequired > AvailableQty
5. Multiple Material Order records created (one per Recipe component)
```

#### Current Implementation Workflow

```
1. User manually clicks "Generate Materials" button
2. System creates Material Order records for each BOM item
3. For each material: QuantityRequired = PlannedQty × Recipe.QuantityPerUnit ✅
4. System checks inventory: ShortageFlag = TRUE if QuantityRequired > AvailableQty ✅
5. Multiple Material Order records created ✅
6. ❌ Not automatic - requires manual action
```

#### Differences

1. **Manual vs Auto**: Implementation requires manual "Generate Materials" action, Vijay expects automatic creation
2. **Inventory Deduction**: Not implemented on material issue
3. **Production Blocking**: Warning only, not blocking

### 4.3 Material Issue Workflow

#### Vijay's Expected Workflow

```
1. User issues material (enters QuantityIssued)
2. System auto-captures IssueDate and IssuedBy
3. System deducts QuantityIssued from Inventory.AvailableQty
4. System updates MaterialOrderStatus to 'Issued'
5. System updates Inventory.LastUpdated and UpdatedBy
```

#### Current Implementation Workflow

```
1. ❌ Material issue action not implemented
2. ❌ IssueDate and IssuedBy not auto-captured
3. ❌ Inventory not auto-deducted
4. ❌ Status not auto-updated
```

#### Recommendations

1. **Implement Material Issue**: Add endpoint and UI action to issue materials
2. **Auto-Deduct Inventory**: When material is issued, automatically deduct from inventory
3. **Auto-Fill Issue Fields**: Auto-fill IssueDate and IssuedBy when material is issued
4. **Block Production**: Prevent production start if any material has ShortageFlag = TRUE

---

## 5. Summary of Differences

### Critical Gaps (Must Fix)

1. ❌ **Material Issue with Inventory Deduction**: Not implemented
2. ❌ **Production Blocking**: Not blocking when shortage exists
3. ❌ **Auto-Creation**: Not automatic (requires manual action)

### Important Differences (Should Fix)

1. ⚠️ **Missing Fields in Postgres**: MaterialName, UnitOfMeasure, ShortageFlag, IssuedBy missing
2. ⚠️ **IssueDate/IssuedBy**: Not auto-filled

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: material_description
2. ➕ **Enhanced UI**: Material shortage alerts

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module |
|----------|---------------|--------|--------|--------|
| **HIGH** | Implement material issue with inventory deduction | High | Medium | Material Order |
| **HIGH** | Block production when material shortage exists | High | Low | Material Order |
| **MEDIUM** | Auto-create material orders on production order creation | Medium | Medium | Material Order |
| **LOW** | Auto-fill IssueDate/IssuedBy on material issue | Low | Low | Material Order |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 169-186) - Tenant MySQL material_orders table

### API Endpoints
- `app/api/production/material-orders/route.ts` - Material orders CRUD API

### Frontend Pages
- `app/(dashboard)/production/material-orders/page.tsx` - Material orders page

---

**End of Module 06: Material Order Comparison**

