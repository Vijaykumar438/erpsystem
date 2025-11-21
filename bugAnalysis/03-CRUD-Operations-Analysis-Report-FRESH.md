# CRUD Operations Analysis Report - Fresh Analysis
**Generated:** Fresh manual analysis
**Status:** In Progress

---

## Executive Summary

This report documents all bugs, issues, and vulnerabilities found in CRUD (Create, Read, Update, Delete) operations across all modules. Analysis includes audit trail verification, status transition validation, data consistency, and atomicity issues.

---

## Module 3: Orders Module

### Files Analyzed
1. `app/api/orders/customer-orders/route.ts`
2. `app/api/orders/customer-orders/[id]/route.ts`

---

### CRUD-001: Customer Orders GET Route Doesn't Use JWT TenantId
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:17`  
**Line:** 17  
**Description:** GET route only extracts tenantId from query params, not from JWT token. Inconsistent with other routes.  
**Code:**
```typescript
const tenantId = request.nextUrl.searchParams.get('tenantId');
// Missing: user.tenantId
```
**Impact:**
- API calls fail if tenantId not in query params
- Forces frontend to always send tenantId
- Inconsistent with other routes
- Potential for missing tenantId
**Fix Recommendation:**
- Use: `const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');`
- Match pattern used in [id] route

---

### CRUD-002: Customer Orders POST Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:84`  
**Line:** 84  
**Description:** POST route allows body.tenantId to override JWT tenantId.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can create orders for another tenant
- Bypasses tenant isolation
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId;`

---

### CRUD-003: Customer Orders PUT Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/orders/customer-orders/[id]/route.ts:84`  
**Line:** 84  
**Description:** PUT route allows body.tenantId to override JWT tenantId.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can update another tenant's order
- Bypasses tenant isolation
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId;`

---

### CRUD-004: No Pagination on Customer Orders GET Route
**Severity:** MEDIUM  
**Category:** Performance, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:51`  
**Line:** 51  
**Description:** GET route fetches all records without pagination.  
**Code:**
```typescript
const [orders]: any = await connection.execute(
  'SELECT * FROM customer_orders ORDER BY created_at DESC'
  // No LIMIT or OFFSET
);
```
**Impact:**
- Slow response times for large datasets
- High memory usage
- Network bandwidth waste
**Fix Recommendation:**
- Add pagination parameters (page, pageSize)
- Use LIMIT and OFFSET in SQL queries
- Return pagination metadata (total, page, pageSize)
- Default pageSize: 50, max: 100

---

### CRUD-005: Order ID Generation Race Condition
**Severity:** MEDIUM  
**Category:** Race Condition, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:119-121`  
**Lines:** 119-121  
**Description:** Order IDs are generated using COUNT(*) which can cause race conditions if multiple orders created simultaneously.  
**Code:**
```typescript
const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders');
const count = existing[0]?.count || 0;
const orderId = `CO-${String(count + 1).padStart(3, '0')}`;
```
**Impact:**
- Duplicate order IDs possible
- Race condition between COUNT and INSERT
- Data integrity violation
- Primary key conflicts
**Fix Recommendation:**
- Use AUTO_INCREMENT or sequence
- Use database-generated IDs
- Use UUIDs for IDs
- Use transaction with row-level locking

---

## Module 4: Production Module

### Files Analyzed
1. `app/api/production/material-orders/[id]/route.ts`
2. `app/api/orders/sales-orders/[id]/route.ts`

---

### CRUD-006: Non-Atomic Inventory Deduction - Critical Race Condition
**Severity:** CRITICAL  
**Category:** Race Condition, Atomicity, Data Consistency  
**File:** `app/api/production/material-orders/[id]/route.ts:66-109,131-144`  
**Lines:** 66-109, 131-144  
**Description:** When material order status changes to "issued", inventory is deducted. However, inventory deduction and material order update are NOT in a transaction. If inventory update fails, material order is still updated. If material order update fails, inventory is still deducted.  
**Code:**
```typescript
// Auto-deduct inventory when material is issued
if (qtyDifference > 0 && (body.status === 'issued' || currentOrder.status !== 'issued')) {
  try {
    // ... inventory deduction ...
    await connection.execute(`UPDATE inventory SET available_qty = ? ...`);
  } catch (invError: any) {
    console.error('Error deducting inventory:', invError);
    // Continue even if inventory update fails - BUG!
  }
}
// Material order update happens regardless
await connection.execute(`UPDATE material_orders SET ...`);
```
**Impact:**
- Inventory can be deducted but material order not updated
- Material order can be updated but inventory not deducted
- Data inconsistency
- Race conditions: two simultaneous updates can cause incorrect inventory
- Can lead to negative inventory or inventory not matching material orders
**Fix Recommendation:**
- Wrap both operations in database transaction
- Use `connection.beginTransaction()`, `commit()`, `rollback()`
- Rollback if either operation fails
- Ensure atomicity: both succeed or both fail

---

### CRUD-007: Inventory Deduction Race Condition - No Locking
**Severity:** HIGH  
**Category:** Race Condition, Data Consistency  
**File:** `app/api/production/material-orders/[id]/route.ts:69-93`  
**Lines:** 69-93  
**Description:** Inventory deduction reads current quantity, calculates new quantity, then updates. No locking means two simultaneous requests can both read same quantity and both deduct, causing incorrect inventory.  
**Code:**
```typescript
const [inventoryData]: any = await connection.execute(
  'SELECT available_qty, reorder_level, max_stock_level FROM inventory WHERE material_code = ?',
  [currentOrder.material_code]
);
const inv = inventoryData[0];
const newAvailableQty = inv.available_qty - qtyDifference; // Race condition here!
await connection.execute(`UPDATE inventory SET available_qty = ? ...`);
```
**Impact:**
- Two simultaneous material orders can both read same inventory
- Both deduct, causing double deduction
- Inventory goes negative
- Data inconsistency
**Fix Recommendation:**
- Use SELECT FOR UPDATE to lock row
- Use atomic UPDATE: `UPDATE inventory SET available_qty = available_qty - ? WHERE material_code = ?`
- Check available_qty >= qtyDifference before deduction
- Return error if insufficient inventory

---

### CRUD-008: No Validation of Sufficient Inventory Before Deduction
**Severity:** HIGH  
**Category:** Data Consistency, Business Logic  
**File:** `app/api/production/material-orders/[id]/route.ts:76`  
**Line:** 76  
**Description:** Code deducts inventory without checking if sufficient quantity available. Can cause negative inventory.  
**Code:**
```typescript
const newAvailableQty = inv.available_qty - qtyDifference;
// No check if newAvailableQty < 0
await connection.execute(`UPDATE inventory SET available_qty = ? ...`);
```
**Impact:**
- Negative inventory possible
- Can issue more material than available
- Data integrity violation
- Business logic violation
**Fix Recommendation:**
- Check `inv.available_qty >= qtyDifference` before deduction
- Return error if insufficient inventory
- Prevent material order status change to "issued" if insufficient inventory
- Show available quantity in error message

---

### CRUD-009: Material Order Update Continues Even If Inventory Deduction Fails
**Severity:** HIGH  
**Category:** Data Consistency, Atomicity  
**File:** `app/api/production/material-orders/[id]/route.ts:105-108`  
**Lines:** 105-108  
**Description:** If inventory deduction fails, error is caught and logged, but material order update continues. This causes data inconsistency.  
**Code:**
```typescript
} catch (invError: any) {
  console.error('Error deducting inventory:', invError);
  // Continue even if inventory update fails - BUG!
}
// Material order update happens regardless
```
**Impact:**
- Material order marked as "issued" but inventory not deducted
- Data inconsistency
- Material appears issued but still in inventory
- Business logic broken
**Fix Recommendation:**
- Use transaction to ensure atomicity
- Rollback material order update if inventory deduction fails
- Return error to user
- Don't allow partial updates

---

### CRUD-010: Sales Order Auto-Creation of Production Order Has Silent Failure
**Severity:** HIGH  
**Category:** Data Consistency, CRUD  
**File:** `app/api/orders/sales-orders/[id]/route.ts:283-286`  
**Lines:** 283-286  
**Description:** When sales order status changes to "released", production order is auto-created. If creation fails, error is caught and logged but operation continues.  
**Code:**
```typescript
try {
  // Auto-create production order...
} catch (poError: any) {
  console.error('Error auto-creating production order:', poError);
  // Continue even if production order creation fails
}
```
**Impact:**
- Sales order marked as "released" but production order not created
- Data inconsistency
- Silent failure - user doesn't know production order wasn't created
- Business logic broken
**Fix Recommendation:**
- Use database transaction to ensure atomicity
- Rollback sales order update if production order creation fails
- Return error to user
- Log critical error

---

### CRUD-011: Sales Order PUT Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/orders/sales-orders/[id]/route.ts:87`  
**Line:** 87  
**Description:** PUT route allows body.tenantId to override JWT tenantId.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can update another tenant's order
- Bypasses tenant isolation
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId;`

---

### CRUD-012: Production Order ID Generation Race Condition
**Severity:** MEDIUM  
**Category:** Race Condition, CRUD  
**File:** `app/api/orders/sales-orders/[id]/route.ts:192-194`  
**Lines:** 192-194  
**Description:** Production order ID is generated using COUNT(*) which can cause race conditions.  
**Code:**
```typescript
const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM production_orders');
const count = existing[0]?.count || 0;
const productionOrderId = `PO-${String(count + 1).padStart(3, '0')}`;
```
**Impact:**
- Duplicate production order IDs possible
- Race condition
- Data integrity violation
**Fix Recommendation:**
- Use AUTO_INCREMENT or sequence
- Use UUIDs
- Use transaction with locking

---

### CRUD-013: Production Order Auto-Creation Not Atomic
**Severity:** HIGH  
**Category:** Atomicity, Data Consistency  
**File:** `app/api/orders/sales-orders/[id]/route.ts:186-286`  
**Lines:** 186-286  
**Description:** When sales order status changes to "released", production order and material orders are auto-created. If any step fails, previous steps are not rolled back.  
**Code:**
```typescript
// Sales order update happens first
await connection.execute(`UPDATE sales_orders SET ...`);
// Then production order created
await connection.execute(`INSERT INTO production_orders ...`);
// Then material orders created in loop
for (const bomItem of bomItems) {
  await connection.execute(`INSERT INTO material_orders ...`);
}
// If any step fails, previous steps not rolled back
```
**Impact:**
- Sales order updated but production order not created
- Production order created but material orders not created
- Data inconsistency
- Partial state
**Fix Recommendation:**
- Wrap all operations in transaction
- Use `connection.beginTransaction()`, `commit()`, `rollback()`
- Rollback all if any step fails
- Ensure atomicity

---

## Module 5: Inventory Module

### Files Analyzed
1. `app/api/inventory/route.ts`

---

### CRUD-014: Inventory POST Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/inventory/route.ts:77`  
**Line:** 77  
**Description:** POST route allows body.tenantId to override JWT tenantId.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can create inventory for another tenant
- Bypasses tenant isolation
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId;`

---

### CRUD-015: No Pagination on Inventory GET Route
**Severity:** MEDIUM  
**Category:** Performance, CRUD  
**File:** `app/api/inventory/route.ts:45`  
**Line:** 45  
**Description:** GET route fetches all inventory records without pagination.  
**Code:**
```typescript
const [inventory]: any = await connection.execute(
  'SELECT * FROM inventory ORDER BY last_updated DESC'
  // No LIMIT or OFFSET
);
```
**Impact:**
- Slow response times for large inventory datasets
- High memory usage
- Network bandwidth waste
**Fix Recommendation:**
- Add pagination parameters
- Use LIMIT and OFFSET
- Default pageSize: 50

---

## Module 6: BOM Module

### Files Analyzed
1. `app/api/bom/route.ts`

---

### CRUD-016: BOM POST Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/bom/route.ts:96`  
**Line:** 96  
**Description:** POST route allows body.tenantId to override JWT tenantId.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can create BOM for another tenant
- Bypasses tenant isolation
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId;`

---

## Summary - Modules 3-6

**Total CRUD Issues Found:** 16
- **CRITICAL:** 1 (CRUD-006 - Non-atomic inventory deduction)
- **HIGH:** 9
- **MEDIUM:** 6

**Key Areas of Concern:**
1. Non-atomic inventory deduction (CRITICAL)
2. Body tenantId can override JWT (HIGH - multiple routes)
3. Race conditions in inventory updates (HIGH)
4. No validation of sufficient inventory (HIGH)
5. Operations continue after failures (HIGH)
6. Production order creation not atomic (HIGH)
7. No pagination (MEDIUM - multiple routes)
8. Race conditions in ID generation (MEDIUM)

---

*Analysis continues with remaining modules...*

