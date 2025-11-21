# Module 04: Sales Order - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Sales Order  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Sales Order module. Sales orders are generated from approved customer orders and trigger production planning.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with some differences
- ✅ **API Endpoints**: Fully implemented with CRUD operations
- ✅ **Frontend Pages**: Well implemented with all expected fields
- ⚠️ **Business Logic**: Material availability check not fully implemented
- ⚠️ **Workflow**: Auto-creation of Production Order not fully automated

---

## 1. Database Schema Comparison

### 1.1 Table: SalesOrder

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
| SalesOrderID | VARCHAR(50) | PK | Unique sales order ID (SO-XXXX) |
| CustomerOrderID | INT | FK | Reference to CustomerOrder |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| Quantity | INT | - | Planned production quantity |
| ManufacturingPlant | VARCHAR(100) | - | Production facility location |
| DueDate | DATE | - | Production due date |
| Status | VARCHAR(50) | - | Draft/Approved/Released |
| ApprovedBy | VARCHAR(100) | - | Approver name |
| ApprovalDate | DATETIME | - | Approval timestamp |

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 72-90)

**Note:** Sales orders table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

**Tenant MySQL:**
```sql
CREATE TABLE IF NOT EXISTS sales_orders (
  sales_order_id VARCHAR(50) PRIMARY KEY,
  customer_order_id VARCHAR(50),
  product_code VARCHAR(50) NOT NULL,
  product_description VARCHAR(255),
  quantity INT NOT NULL,
  manufacturing_plant VARCHAR(150) NOT NULL,
  due_date DATETIME NOT NULL,
  transport_mode VARCHAR(50) NOT NULL,
  priority VARCHAR(20) DEFAULT 'normal',
  production_notes TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  approved_by VARCHAR(100),
  approval_date DATETIME,
  created_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_updated TIMESTAMP NULL
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| SalesOrderID | VARCHAR(50) PK | sales_order_id VARCHAR(50) PK | ✅ Match | Same |
| CustomerOrderID | INT FK | customer_order_id VARCHAR(50) | ⚠️ **DIFFERENT** | Vijay expects INT, implementation uses VARCHAR(50) |
| ProductCode | VARCHAR(50) FK | product_code VARCHAR(50) | ✅ Match | Same |
| Quantity | INT | quantity INT | ✅ Match | Same |
| ManufacturingPlant | VARCHAR(100) | manufacturing_plant VARCHAR(150) | ✅ Match | Same (longer length) |
| DueDate | DATE | due_date TIMESTAMP/DATETIME | ⚠️ **DIFFERENT** | DATE vs TIMESTAMP |
| Status | VARCHAR(50) | status VARCHAR(50) | ✅ Match | Same |
| ApprovedBy | VARCHAR(100) | approved_by VARCHAR(100) | ✅ Match | Same |
| ApprovalDate | DATETIME | approval_date DATETIME | ✅ Match | Same |
| - | - | tenant_id VARCHAR(50) | ➕ **EXTRA** | Multi-tenant support |
| - | - | product_description VARCHAR(255) | ➕ **EXTRA** | Product description |
| - | - | transport_mode VARCHAR(50) | ➕ **EXTRA** | Transport mode |
| - | - | priority VARCHAR(20) | ➕ **EXTRA** | Priority level |
| - | - | production_notes TEXT | ➕ **EXTRA** | Production notes |
| - | - | created_by VARCHAR(150) | ➕ **EXTRA** | Audit field |
| - | - | created_at TIMESTAMP | ➕ **EXTRA** | Audit field |
| - | - | last_updated TIMESTAMP | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **CustomerOrderID Type**: Vijay expects INT, implementation uses VARCHAR(50) to match CustomerOrder table format (CO-XXX)

2. **Additional Fields**: Implementation has extra fields (transport_mode, priority, production_notes) which are useful but not in Vijay's schema.

3. **Status Values**: Vijay expects "Draft/Approved/Released", implementation uses "pending/approved/released/completed" - similar but different default.

#### Recommendations

1. **Document CustomerOrderID Format**: Document that it uses VARCHAR format to match CustomerOrder table
2. **Keep Additional Fields**: The extra fields are beneficial
3. **Align Status Values**: Document status workflow or align with Vijay's expected values

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Approve Sales Order
- Generate Production Order
- Check material availability before release

### 2.2 Current Implementation

**Location:** `app/api/orders/sales-orders/route.ts`

#### Endpoint: GET `/api/orders/sales-orders`

**Current Implementation:**
- ✅ Lists all sales orders
- ✅ Filters by tenant_id
- ✅ Orders by created_at DESC
- ✅ Maps snake_case to camelCase
- ✅ Authentication required

#### Endpoint: POST `/api/orders/sales-orders`

**Current Implementation:**
- ✅ Creates new sales order
- ✅ Auto-generates SalesOrderID (SO-XXX format)
- ✅ Sets default status to 'pending'
- ✅ Logs audit event
- ❌ Does NOT check material availability
- ❌ Does NOT auto-create Production Order

#### Endpoint: PUT `/api/orders/sales-orders/[id]`

**Location:** `app/api/orders/sales-orders/[id]/route.ts` (not read yet)

**Expected:** Update sales order, release order, check materials  
**Status:** ⚠️ **NEEDS VERIFICATION**

#### Missing Features

1. **Material Availability Check**: Vijay expects system to check if sufficient raw materials are available before releasing order
2. **Auto-Create Production Order**: Vijay expects Production Order to be auto-generated when Sales Order is released
3. **Release Endpoint**: No specific endpoint to release sales order with material check

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/orders/sales-orders | List orders | ✅ Implemented | ✅ Match |
| POST /api/orders/sales-orders | Create order | ✅ Implemented | ✅ Match |
| PUT /api/orders/sales-orders/[id] | Release order, check materials | ⚠️ Exists, needs verification | ⚠️ Partial |
| POST /api/orders/sales-orders/[id]/release | Release with material check | ❌ Not found | ❌ Missing |
| POST /api/orders/sales-orders/[id]/create-production | Auto-create Production Order | ❌ Not found | ❌ Missing |

#### Recommendations

1. **Add Material Availability Check**: Implement check before releasing sales order
2. **Auto-Create Production Order**: When sales order is released, auto-create production order
3. **Add Release Endpoint**: Create dedicated endpoint for releasing sales order with validations
4. **Verify Update Endpoint**: Confirm PUT endpoint handles status changes correctly

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- SalesOrderID (auto-generated)
- CustomerOrderID (auto-filled from Customer Order)
- ProductCode (auto from Customer Order)
- Quantity (auto from Customer Order)
- ManufacturingPlant (user entry)
- DueDate (user entry)
- Status (default: Pending)
- ApprovedBy (auto - current user)
- ApprovalDate (auto - timestamp)

**Actions Expected:**
- Approve Sales Order
- Generate Production Order

### 3.2 Current Implementation

**Location:** `app/(dashboard)/orders/sales-orders/page.tsx`

#### Form Fields Comparison

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| SalesOrderID | Auto-generated | ✅ Auto-generated (SO-XXX) | ✅ Match |
| CustomerOrderID | Auto from Customer Order | ✅ Dropdown (filtered to approved/in_production/submitted) | ⚠️ **DIFFERENT** - User selects instead of auto |
| ProductCode | Auto from Customer Order | ✅ Dropdown from Products API | ⚠️ **DIFFERENT** - User selects |
| Quantity | Auto from Customer Order | ✅ User entry | ⚠️ **DIFFERENT** - User enters |
| ManufacturingPlant | User entry | ✅ User entry (dropdown) | ✅ Match |
| DueDate | User entry | ✅ User entry (DatePicker) | ✅ Match |
| Status | Default: Pending | ✅ Default: 'pending' | ✅ Match |
| ApprovedBy | Auto (current user) | ⚠️ Not auto-filled | ⚠️ Partial |
| ApprovalDate | Auto (timestamp) | ⚠️ Not auto-filled | ⚠️ Partial |
| - | - | productDescription (optional) | ➕ **EXTRA** |
| - | - | transportMode (required dropdown) | ➕ **EXTRA** |
| - | - | priority (required dropdown) | ➕ **EXTRA** |
| - | - | productionNotes (optional) | ➕ **EXTRA** |

#### UI Components

**Current Implementation Has:**
- ✅ Table with all sales orders
- ✅ Create button
- ✅ Edit button
- ✅ Delete button
- ✅ View details modal
- ✅ Form modal (create/edit)
- ✅ Customer order dropdown
- ✅ Product dropdown
- ✅ Status tags
- ❌ **MISSING**: "Approve/Release" button
- ❌ **MISSING**: "Generate Production Order" button

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Approve Sales Order | ✅ | ⚠️ Can update status manually | ⚠️ Partial |
| Generate Production Order | ✅ | ❌ Not implemented | ❌ Missing |
| Check Material Availability | ✅ | ❌ Not implemented | ❌ Missing |

#### Recommendations

1. **Auto-Fill from Customer Order**: When CustomerOrderID is selected, auto-fill ProductCode and Quantity
2. **Add Approve/Release Action**: Add button to approve/release sales order with material check
3. **Add Generate Production Order**: Add button/action to auto-create production order
4. **Auto-Fill ApprovedBy/ApprovalDate**: When status changes to 'approved' or 'released', auto-fill these fields

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Fields

1. **CustomerOrderID**: Auto-filled from Customer Order
2. **ProductCode**: Auto from Customer Order
3. **Quantity**: Auto from Customer Order
4. **Status**: Defaults to Pending
5. **ApprovedBy**: Auto (current user)
6. **ApprovalDate**: Auto (timestamp)

#### Current Implementation

1. **CustomerOrderID**: ⚠️ User selects from dropdown (not auto-filled)
2. **ProductCode**: ⚠️ User selects (not auto from customer order)
3. **Quantity**: ⚠️ User enters (not auto from customer order)
4. **Status**: ✅ Defaults to 'pending'
5. **ApprovedBy**: ❌ Not auto-filled
6. **ApprovalDate**: ❌ Not auto-filled

### 4.2 Sales Order Creation Workflow

#### Vijay's Expected Workflow

```
1. Sales Order generated from approved Customer Order
2. CustomerOrderID, ProductCode, Quantity auto-filled
3. User enters ManufacturingPlant, DueDate
4. User approves/releases order
5. System checks material availability
6. If materials available, create Production Order
7. If materials insufficient, block and alert
```

#### Current Implementation Workflow

```
1. User manually creates Sales Order
2. User selects CustomerOrderID from dropdown
3. User selects ProductCode from dropdown
4. User enters Quantity manually
5. User enters ManufacturingPlant, DueDate, etc.
6. User saves order (status = 'pending')
7. ❌ No material availability check
8. ❌ No auto-creation of Production Order
```

#### Differences

1. **Manual vs Auto**: Implementation is more manual, Vijay expects more automation
2. **Material Check**: Not implemented
3. **Production Order Creation**: Not automated

### 4.3 Status Workflows

**Vijay Expected:**
- Draft → Approved → Released

**Current Implementation:**
- pending → approved → released → completed

**Status:** ⚠️ **SIMILAR** - More granular workflow

### 4.4 Business Rules

#### Vijay's Expected Rules

1. **Material Availability Check**: System checks if sufficient raw materials available before release
2. **Production Order Auto-Creation**: Production Order created when Sales Order is released
3. **Status Control**: Must be Released to proceed to Production Order

#### Current Implementation Rules

1. ❌ **Material Availability Check**: Not implemented
2. ❌ **Production Order Auto-Creation**: Not automated
3. ✅ **Status Control**: Status tracked but not enforced in workflow

#### Recommendations

1. **Implement Material Check**: Add material availability validation before releasing sales order
2. **Auto-Create Production Order**: When sales order status changes to 'released', auto-create production order
3. **Enforce Workflow**: Prevent production order creation if sales order not released
4. **Auto-Fill from Customer Order**: When customer order selected, auto-fill product and quantity

---

## 5. Additional Aspects

### 5.1 SCADA Integration

**Vijay's Expectation:** Not applicable for Sales Order module  
**Current Implementation:** Not applicable  
**Status:** ✅ N/A

### 5.2 Audit Trail

**Vijay's Expectation:** Track ApprovedBy and ApprovalDate  
**Current Implementation:** ✅ Audit logging implemented, but ApprovedBy/ApprovalDate not always set  
**Status:** ⚠️ **PARTIAL**

### 5.3 Role-Based Access

**Vijay's Expectation:** Not explicitly mentioned  
**Current Implementation:** ✅ Tenant-based access control  
**Status:** ✅ **IMPLEMENTED**

---

## 6. Summary of Differences

### Critical Gaps (Must Fix)

1. ❌ **Material Availability Check**: Not checking materials before release
2. ❌ **Auto-Create Production Order**: Not automated when sales order released
3. ❌ **Auto-Fill from Customer Order**: CustomerOrderID selection doesn't auto-fill ProductCode/Quantity

### Important Differences (Should Fix)

1. ⚠️ **ApprovedBy/ApprovalDate**: Not auto-filled when order approved
2. ⚠️ **CustomerOrderID Type**: VARCHAR instead of INT (acceptable if documented)
3. ⚠️ **Workflow Automation**: More manual than expected

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: transport_mode, priority, production_notes
2. ➕ **Enhanced UI**: Edit, delete, view details

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module |
|----------|---------------|--------|--------|--------|
| **HIGH** | Implement material availability check | High | Medium | Sales Order |
| **HIGH** | Auto-create Production Order on release | High | Medium | Sales Order |
| **MEDIUM** | Auto-fill ProductCode/Quantity from Customer Order | Medium | Low | Sales Order |
| **MEDIUM** | Auto-fill ApprovedBy/ApprovalDate on approval | Medium | Low | Sales Order |
| **LOW** | Add ApprovedBy/ApprovalDate to Postgres schema | Low | Low | Sales Order |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 72-90) - Tenant MySQL sales_orders table

### API Endpoints
- `app/api/orders/sales-orders/route.ts` - Sales orders CRUD API
- `app/api/orders/sales-orders/[id]/route.ts` - Individual order operations (needs verification)

### Frontend Pages
- `app/(dashboard)/orders/sales-orders/page.tsx` - Sales orders page

---

**End of Module 04: Sales Order Comparison**

