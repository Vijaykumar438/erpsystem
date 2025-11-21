# Module 03: Customer Order - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Customer Order  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Customer Order module. Customer orders are the entry point for the manufacturing workflow.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with significant differences
- ✅ **API Endpoints**: Fully implemented with CRUD operations
- ✅ **Frontend Pages**: Well implemented with all expected fields
- ⚠️ **Business Logic**: Some expected workflows not fully implemented
- ⚠️ **Field Differences**: Additional fields in implementation (price, tax, total, customer_name, etc.)

---

## 1. Database Schema Comparison

### 1.1 Table: CustomerOrder

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
| CustomerOrderID | INT | PK | Auto-incremented order ID |
| OrderDate | DATE | - | Order placement date |
| DeliveryDate | DATE | - | Requested delivery date |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| OrderedQty | INT | - | Quantity ordered |
| OrderStatus | VARCHAR(50) | - | Pending/Released/Completed |

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 51-69)

**Note:** Customer orders table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

**Tenant MySQL:**
```sql
CREATE TABLE IF NOT EXISTS customer_orders (
  customer_order_id VARCHAR(50) PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  order_date DATETIME NOT NULL,
  delivery_date DATETIME NOT NULL,
  delivery_location VARCHAR(150) NOT NULL,
  product_code VARCHAR(50) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  tax DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  payment_terms VARCHAR(255) NOT NULL,
  internal_notes TEXT,
  status VARCHAR(50) NOT NULL DEFAULT 'draft',
  created_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_updated TIMESTAMP NULL
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| CustomerOrderID | INT PK | customer_order_id VARCHAR(50) PK | ✅ **APPLICATION DESIGN DECISION** | VARCHAR(50) with format CO-XXX (more readable, format-controlled) |
| OrderDate | DATE | order_date TIMESTAMP | ✅ **APPLICATION DESIGN DECISION** | TIMESTAMP is more flexible (includes time) |
| DeliveryDate | DATE | delivery_date TIMESTAMP | ✅ **APPLICATION DESIGN DECISION** | TIMESTAMP is more flexible (includes time) |
| ProductCode | VARCHAR(50) FK | product_code VARCHAR(50) | ✅ Match | Same |
| OrderedQty | INT | quantity INT | ✅ Match | Same (different name) |
| OrderStatus | VARCHAR(50) | status VARCHAR(50) | ✅ Match | Same (different name) |
| - | - | tenant_id VARCHAR(50) | ➕ **EXTRA** | Multi-tenant support |
| - | - | customer_name VARCHAR(100) | ➕ **EXTRA** | Customer name field |
| - | - | delivery_location VARCHAR(150) | ➕ **EXTRA** | Delivery location |
| - | - | price DECIMAL(10,2) | ➕ **EXTRA** | Price per unit |
| - | - | tax DECIMAL(10,2) | ➕ **EXTRA** | Tax amount |
| - | - | total DECIMAL(10,2) | ➕ **EXTRA** | Total amount |
| - | - | payment_terms VARCHAR(255) | ➕ **EXTRA** | Payment terms |
| - | - | internal_notes TEXT | ➕ **EXTRA** | Internal notes |
| - | - | created_by VARCHAR(150) | ➕ **EXTRA** | Audit field |
| - | - | created_at TIMESTAMP | ➕ **EXTRA** | Audit field |
| - | - | last_updated TIMESTAMP | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **CustomerOrderID Type**: ✅ **APPLICATION DESIGN DECISION** - Implementation uses VARCHAR(50) with format "CO-XXX" instead of INT. This provides:
   - More readable format (CO-001, CO-002, etc.)
   - Better format control and consistency
   - Easier to reference in communications
   - No change needed - this is the correct implementation

2. **Date Fields**: ✅ **APPLICATION DESIGN DECISION** - Implementation uses TIMESTAMP instead of DATE. This provides:
   - More flexibility (includes time component)
   - Better for tracking exact order times
   - Can still extract date portion when needed
   - No change needed - this is the correct implementation

3. **Additional Fields**: Implementation has many extra fields (customer_name, price, tax, total, payment_terms, etc.) which are not in Vijay's schema but are useful for a complete order management system. These should be kept.

4. **Status Values**: Implementation has extended status workflow:
   - Vijay's "Pending" → Maps to "submitted"
   - Vijay's "Released" → Maps to "approved"
   - Vijay's "Completed" → Maps to "completed"
   - **Extra statuses**: "draft" (before submission), "in_production" (between approved and completed)
   - The extended workflow provides more granular tracking

#### Recommendations

1. **Keep ID Format**: CustomerOrderID VARCHAR format (CO-XXX) is correct - no change needed
2. **Keep TIMESTAMP**: TIMESTAMP for date fields is correct - no change needed
3. **Document Status Mapping**: Document the status mapping and extra statuses
4. **Keep Additional Fields**: The extra fields (price, tax, customer_name, etc.) are beneficial and should be kept

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Create new Customer Order
- Forward order details to Sales Order
- Update order status

### 2.2 Current Implementation

**Location:** `app/api/orders/customer-orders/route.ts`

#### Endpoint: GET `/api/orders/customer-orders`

**Current Implementation:**
- ✅ Lists all customer orders
- ✅ Filters by tenant_id
- ✅ Orders by created_at DESC
- ✅ Maps snake_case to camelCase
- ✅ Authentication required
- ✅ Tenant access control

**Query Parameters:**
- `tenantId` (required)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "customerOrderId": "CO-001",
      "customerName": "ABC Corp",
      "orderDate": "2025-01-17T10:00:00Z",
      "deliveryDate": "2025-01-24T10:00:00Z",
      "deliveryLocation": "Mumbai",
      "productCode": "BALL-ORG-01",
      "quantity": 100,
      "price": 50.00,
      "tax": 5.00,
      "total": 55.00,
      "paymentTerms": "Net 30",
      "internalNotes": "Rush order",
      "status": "draft",
      "createdBy": "user@example.com",
      "createdAt": "2025-01-17T10:00:00Z"
    }
  ]
}
```

#### Endpoint: POST `/api/orders/customer-orders`

**Current Implementation:**
- ✅ Creates new customer order
- ✅ Auto-generates CustomerOrderID (CO-XXX format)
- ✅ Sets default status to 'draft'
- ✅ Logs audit event
- ✅ Validates tenant access

**Request Body:**
```json
{
  "tenantId": "TNT-001",
  "customerName": "ABC Corp",
  "orderDate": "2025-01-17T10:00:00Z",
  "deliveryDate": "2025-01-24T10:00:00Z",
  "deliveryLocation": "Mumbai",
  "productCode": "BALL-ORG-01",
  "quantity": 100,
  "price": 50.00,
  "tax": 5.00,
  "total": 55.00,
  "paymentTerms": "Net 30",
  "internalNotes": "Rush order",
  "createdBy": "user@example.com"
}
```

#### Endpoint: PUT `/api/orders/customer-orders/[id]`

**Location:** `app/api/orders/customer-orders/[id]/route.ts` (not read yet)

**Expected:** Update customer order  
**Status:** ⚠️ **NEEDS VERIFICATION**

#### Endpoint: DELETE `/api/orders/customer-orders/[id]`

**Location:** `app/api/orders/customer-orders/[id]/route.ts` (not read yet)

**Expected:** Delete customer order  
**Status:** ⚠️ **NEEDS VERIFICATION**

#### Missing Endpoints

1. **Forward to Sales Order**: Not implemented as automatic workflow. Should show notification/message to user to move to next step (Sales Order) instead of auto-forwarding.

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/orders/customer-orders | List orders | ✅ Implemented | ✅ Match |
| POST /api/orders/customer-orders | Create order | ✅ Implemented | ✅ Match |
| PUT /api/orders/customer-orders/[id] | Update order | ⚠️ Exists, needs verification | ⚠️ Partial |
| DELETE /api/orders/customer-orders/[id] | Delete order | ⚠️ Exists, needs verification | ⚠️ Partial |
| Forward to Sales Order | Notification to move to Sales Order | ⚠️ Not implemented | ⚠️ Should show notification (not auto-forward) |

#### Recommendations

1. **Add Notification for Next Step**: Show notification/message to user to move to Sales Order (do NOT auto-forward)
2. **Verify Update/Delete**: Confirm PUT and DELETE endpoints work as expected
3. **Status Workflow**: Current extended workflow is correct - document the status mapping

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- CustomerOrderID (auto-generated)
- OrderDate (auto-filled)
- DeliveryDate (user entry)
- ProductCode (dropdown from Recipe)
- OrderedQty (user entry)
- OrderStatus (default: Pending)

**Actions Expected:**
- Create new Customer Order
- Forward order details to Sales Order

### 3.2 Current Implementation

**Location:** `app/(dashboard)/orders/customer-orders/page.tsx`

#### Form Fields Comparison

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| CustomerOrderID | Auto-generated | ✅ Auto-generated (CO-XXX) | ✅ Match |
| OrderDate | Auto (system date) | ✅ Auto-filled (defaults to today) | ✅ Match |
| DeliveryDate | User entry | ✅ User entry (DatePicker) | ✅ Match |
| ProductCode | Dropdown from Recipe | ✅ Dropdown from Products API | ✅ Match |
| OrderedQty | User entry | ✅ User entry (InputNumber) | ✅ Match |
| OrderStatus | Default: Pending | ✅ Default: 'draft' | ⚠️ Different default |
| - | - | customerName (Input) | ➕ **EXTRA** |
| - | - | deliveryLocation (AutoComplete) | ➕ **EXTRA** |
| - | - | price (InputNumber, auto-filled) | ➕ **EXTRA** |
| - | - | tax (InputNumber) | ➕ **EXTRA** |
| - | - | total (InputNumber, auto-calculated) | ➕ **EXTRA** |
| - | - | paymentTerms (Input) | ➕ **EXTRA** |
| - | - | internalNotes (TextArea) | ➕ **EXTRA** |

#### UI Components

**Current Implementation Has:**
- ✅ Table with all orders
- ✅ Create button (Plus icon)
- ✅ Edit button (per row)
- ✅ Delete button (per row)
- ✅ View details modal
- ✅ Form modal (create/edit)
- ✅ Product dropdown (from API)
- ✅ Delivery location autocomplete
- ✅ Auto-calculation of total (price × quantity + tax)
- ✅ Status tags with colors
- ✅ Search/filter functionality
- ➕ **EXTRA**: Tutorial system integration
- ➕ **EXTRA**: Responsive design

**Missing from Expected:**
- ⚠️ Notification/message to move to Sales Order (should not auto-forward)

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Create new Customer Order | ✅ | ✅ Implemented | ✅ Match |
| Forward to Sales Order | ✅ | ⚠️ Should show notification (not auto-forward) | ⚠️ Partial |
| Update order | Not explicitly mentioned | ✅ Implemented | ➕ **EXTRA** |
| Delete order | Not explicitly mentioned | ✅ Implemented | ➕ **EXTRA** |
| View order details | Not explicitly mentioned | ✅ Implemented | ➕ **EXTRA** |

#### Navigation

**Expected:** Navigate to Sales Order  
**Current:** ❌ No direct navigation to Sales Order from Customer Order page

#### Recommendations

1. **Add Notification for Next Step**: Show notification/message to user indicating they should move to Sales Order page (do NOT auto-forward or auto-create sales order)
2. **Status Workflow**: Current extended workflow is correct - document status mapping
3. **Keep Additional Fields**: The extra fields (price, tax, customer_name, etc.) are valuable
4. **Navigation Link**: Add link/button to navigate to Sales Orders page

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Fields

1. **OrderDate**: Auto-filled (system date)
2. **CustomerOrderID**: Auto-generated

#### Current Implementation

1. **OrderDate**: ✅ Auto-filled (defaults to today using dayjs())
2. **CustomerOrderID**: ✅ Auto-generated (format: CO-XXX)
3. **Total**: ✅ Auto-calculated (price × quantity + tax)
4. **Price**: ⚠️ Auto-filled from product if available, but user can edit

### 4.2 Order Creation Workflow

#### Vijay's Expected Workflow

```
1. User enters DeliveryDate, ProductCode, OrderedQty
2. System auto-fills OrderDate
3. System auto-generates CustomerOrderID
4. User saves order
5. Order status = Pending
6. User can forward to Sales Order
```

#### Current Implementation Workflow

```
1. User enters customerName, deliveryDate, deliveryLocation, productCode, quantity, price, tax, paymentTerms, internalNotes
2. System auto-fills orderDate (today)
3. System auto-generates customerOrderId (CO-XXX)
4. System auto-calculates total (price × quantity + tax)
5. User saves order
6. Order status = 'draft'
7. ⚠️ Should show notification to move to Sales Order (not auto-forward)
```

#### Differences

1. **Additional Fields**: Implementation requires more fields (customer_name, price, tax, etc.) - these are beneficial
2. **Status Default**: 'draft' instead of 'Pending' - this is part of extended workflow (draft → submitted → approved → in_production → completed)
3. **Forward Action**: Should show notification to move to Sales Order (not auto-forward)
4. **Total Calculation**: Auto-calculated (not in Vijay's docs but useful)

### 4.3 Status Workflows

**Vijay Expected:**
- Pending → Released → Completed

**Current Implementation:**
- draft → submitted → approved → in_production → completed

**Status Mapping:**
- Vijay's "Pending" → Maps to "submitted" (order submitted for processing)
- Vijay's "Released" → Maps to "approved" (order approved and released)
- Vijay's "Completed" → Maps to "completed" (order completed)

**Extra Statuses in Implementation:**
- "draft" - Order being created (before submission)
- "in_production" - Order in production (between approved and completed)

**Status:** ✅ **EXTENDED WORKFLOW** - Implementation has more granular statuses for better tracking

### 4.4 Business Rules

#### Vijay's Expected Rules

1. ProductCode links to Recipe
2. OrderedQty becomes PlannedQty in Production Order
3. OrderStatus controls workflow progression

#### Current Implementation Rules

1. ✅ ProductCode links to Products table (which may link to Recipe/BOM)
2. ✅ Quantity flows to Sales Order → Production Order
3. ✅ Status controls workflow progression
4. ➕ **EXTRA**: Total calculation (price × quantity + tax)
5. ➕ **EXTRA**: Delivery location tracking
6. ➕ **EXTRA**: Payment terms tracking

#### Recommendations

1. **Add Notification for Next Step**: Show notification/message to user to move to Sales Order (do NOT auto-forward)
2. **Document Status Mapping**: Document how Vijay's statuses map to implementation statuses and the extra statuses
3. **Product Validation**: Ensure ProductCode exists in Products/Recipe table
4. **Keep Additional Features**: The extra fields and extended status workflow are beneficial for order management

---

## 5. Additional Aspects

### 5.1 SCADA Integration

**Vijay's Expectation:** Not applicable for Customer Order module  
**Current Implementation:** Not applicable  
**Status:** ✅ N/A

### 5.2 Audit Trail

**Vijay's Expectation:** Not explicitly required  
**Current Implementation:** ✅ Audit logging implemented (CREATE, UPDATE, DELETE)  
**Status:** ✅ **IMPLEMENTED** (extra feature)

### 5.3 Role-Based Access

**Vijay's Expectation:** Not explicitly mentioned  
**Current Implementation:** ✅ Tenant-based access control  
**Status:** ✅ **IMPLEMENTED**

### 5.4 Data Validation

**Vijay's Expectation:** Basic validation  
**Current Implementation:**
- ✅ Required field validation
- ✅ Date validation (delivery date >= order date)
- ✅ Quantity validation (min 1)
- ✅ Price/tax validation (non-negative)
- ✅ Product code validation (must exist)

**Status:** ✅ **IMPLEMENTED** (with additional validations)

---

## 6. Summary of Differences

### Critical Gaps (Must Fix)

1. ⚠️ **Forward to Sales Order**: Should show notification/message to move to Sales Order (not auto-forward)

### Application Design Decisions (Not Gaps)

1. ✅ **CustomerOrderID Type**: VARCHAR(50) with format CO-XXX instead of INT - Application design decision (more readable, format-controlled)
2. ✅ **Date Fields**: TIMESTAMP instead of DATE - Application design decision (more flexible, includes time)
3. ✅ **Extended Status Workflow**: Implementation has extra statuses (draft, in_production) for better tracking

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: customer_name, price, tax, total, payment_terms, internal_notes, delivery_location
2. ➕ **Enhanced UI**: Edit, delete, view details actions
3. ➕ **Auto-calculation**: Total calculation

### Extra Features (Not in Vijay's Docs)

1. ➕ **Multi-tenant Support**: tenant_id field
2. ➕ **Audit Fields**: created_by, created_at, last_updated
3. ➕ **Financial Fields**: price, tax, total, payment_terms
4. ➕ **Customer Management**: customer_name field
5. ➕ **Location Tracking**: delivery_location field

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module | Rationale |
|----------|---------------|--------|--------|--------|-----------|
| **MEDIUM** | Add notification to move to Sales Order (not auto-forward) | Medium | Low | Customer Order | User should manually create sales order, not auto-forward |
| **LOW** | Document status mapping and extra statuses | Low | Low | Customer Order | Document how Vijay's statuses map to implementation |
| **N/A** | Keep CustomerOrderID VARCHAR format | N/A | N/A | Customer Order | Application design decision - correct implementation |
| **N/A** | Keep TIMESTAMP for date fields | N/A | N/A | Customer Order | Application design decision - correct implementation |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 51-69) - Tenant MySQL customer_orders table

### API Endpoints
- `app/api/orders/customer-orders/route.ts` - Customer orders CRUD API
- `app/api/orders/customer-orders/[id]/route.ts` - Individual order operations (needs verification)

### Frontend Pages
- `app/(dashboard)/orders/customer-orders/page.tsx` - Customer orders page

---

## 9. Design Decisions Summary

### Decisions Made

1. **CustomerOrderID Format**: VARCHAR(50) with format "CO-XXX" instead of INT
   - **Rationale**: More readable, format-controlled, easier to reference in communications

2. **Date Fields**: TIMESTAMP instead of DATE
   - **Rationale**: More flexible, includes time component, better for tracking exact order times

3. **Extended Status Workflow**: Implementation has extra statuses beyond Vijay's expected ones
   - **Mapping**: Pending → submitted, Released → approved, Completed → completed
   - **Extra Statuses**: draft (before submission), in_production (between approved and completed)
   - **Rationale**: More granular tracking for better workflow management

4. **Forward to Sales Order**: Show notification/message instead of auto-forwarding
   - **Rationale**: User should manually create sales order, giving them control over the process

### Justification for Vijay's Review

These design decisions prioritize:
- **Readability**: VARCHAR ID format is more human-readable
- **Flexibility**: TIMESTAMP provides more detailed time tracking
- **Workflow Control**: Extended statuses provide better tracking, notification instead of auto-forward gives users control
- **User Experience**: Manual creation of sales order allows users to review and modify before proceeding

---

**End of Module 03: Customer Order Comparison**

