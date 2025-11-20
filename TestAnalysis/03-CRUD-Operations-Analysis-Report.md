# CRUD Operations Analysis Report
**Generated:** Comprehensive Principal-Level Analysis
**Status:** In Progress

---

## Executive Summary

This report documents all bugs, issues, and vulnerabilities found in CRUD (Create, Read, Update, Delete) operations across all modules. Analysis includes audit trail verification, status transition validation, data consistency, and atomicity issues.

---

## Module 3: Orders Module

### Files Analyzed
1. `app/api/orders/customer-orders/route.ts`
2. `app/api/orders/customer-orders/[id]/route.ts`
3. `app/api/orders/sales-orders/route.ts`
4. `app/api/orders/sales-orders/[id]/route.ts`
5. `app/api/orders/shipping/route.ts`
6. `app/api/orders/shipping/[id]/route.ts`
7. `app/(dashboard)/orders/customer-orders/page.tsx`
8. `app/(dashboard)/orders/sales-orders/page.tsx`
9. `app/(dashboard)/orders/shipping/page.tsx`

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
- Match pattern used in sales-orders and shipping routes

---

### CRUD-002: Customer Orders POST Route Only Uses Body TenantId
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:84`  
**Line:** 84  
**Description:** POST route only gets tenantId from request body, not from JWT or query params.  
**Code:**
```typescript
const tenantId = body.tenantId;
// Missing: user.tenantId || request.nextUrl.searchParams.get('tenantId')
```
**Impact:**
- If body.tenantId missing, request fails
- Doesn't use JWT tenantId as fallback
- Inconsistent with other routes
- Potential for missing tenantId
**Fix Recommendation:**
- Use: `const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');`
- Standardize tenantId extraction pattern

---

### CRUD-003: No Pagination on GET Routes - Performance Issue
**Severity:** MEDIUM  
**Category:** Performance, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:51`, `app/api/orders/sales-orders/route.ts:45`, `app/api/orders/shipping/route.ts:45`  
**Lines:** Multiple  
**Description:** All GET routes fetch all records without pagination. For large datasets, this causes performance issues.  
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
- Poor user experience
**Fix Recommendation:**
- Add pagination parameters (page, pageSize)
- Use LIMIT and OFFSET in SQL queries
- Return pagination metadata (total, page, pageSize)
- Default pageSize: 50, max: 100

---

### CRUD-004: Sales Order Auto-Creation of Production Order Has Silent Failure
**Severity:** HIGH  
**Category:** Data Consistency, CRUD  
**File:** `app/api/orders/sales-orders/[id]/route.ts:281-284`  
**Lines:** 281-284  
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

### CRUD-005: Shipping DELETE Route Missing Audit Logging
**Severity:** MEDIUM  
**Category:** Audit Trail, CRUD  
**File:** `app/api/orders/shipping/[id]/route.ts:190-205`  
**Lines:** 190-205  
**Description:** DELETE route for shipping schedules doesn't log audit event. Other DELETE routes (customer-orders, sales-orders) have audit logging.  
**Code:**
```typescript
await connection.execute(
  'DELETE FROM shipping_schedules WHERE shipping_id = ?',
  [params.id]
);
// Missing: logAuditEvent(...)
```
**Impact:**
- No audit trail for shipping schedule deletions
- Cannot track who deleted what and when
- Compliance issue
- Inconsistent with other DELETE operations
**Fix Recommendation:**
- Add audit logging before DELETE
- Log oldValue (current record) before deletion
- Include user email, IP, user agent
- Match pattern from customer-orders DELETE

---

### CRUD-006: No Status Transition Validation
**Severity:** MEDIUM  
**Category:** Business Logic, CRUD  
**File:** `app/api/orders/customer-orders/[id]/route.ts:135`, `app/api/orders/sales-orders/[id]/route.ts:148`  
**Lines:** Multiple  
**Description:** Status updates don't validate allowed transitions. Users can change status from any state to any state.  
**Code:**
```typescript
if (body.status) { updates.push('status = ?'); values.push(body.status); }
// No validation of status transition
```
**Impact:**
- Invalid status transitions possible (e.g., cancelled → completed)
- Business logic violations
- Data inconsistency
- Poor data quality
**Fix Recommendation:**
- Define valid status transitions per entity type
- Validate transition before update
- Return error for invalid transitions
- Document allowed transitions

---

### CRUD-007: Order ID Generation Race Condition
**Severity:** MEDIUM  
**Category:** Race Condition, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:119-121`, `app/api/orders/sales-orders/route.ts:107-109`  
**Lines:** Multiple  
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

### CRUD-008: No Input Validation on Order Fields
**Severity:** MEDIUM  
**Category:** Input Validation, CRUD  
**File:** `app/api/orders/customer-orders/route.ts:124-135`  
**Lines:** 124-135  
**Description:** Order fields are accepted without validation. No checks for negative quantities, invalid dates, etc.  
**Code:**
```typescript
const quantity = body.quantity !== undefined ? body.quantity : null;
const price = body.price !== undefined ? body.price : null;
// No validation
```
**Impact:**
- Negative quantities possible
- Invalid dates possible
- Negative prices possible
- Data quality issues
**Fix Recommendation:**
- Validate quantity > 0
- Validate price >= 0
- Validate dates (deliveryDate >= orderDate)
- Use Zod or similar for schema validation

---

### CRUD-009: Sales Order Auto-Creation Doesn't Validate BOM Exists
**Severity:** MEDIUM  
**Category:** Data Consistency, CRUD  
**File:** `app/api/orders/sales-orders/[id]/route.ts:219-228`  
**Lines:** 219-228  
**Description:** When auto-creating material orders from sales order, code queries BOM but doesn't check if BOM exists or if product has BOM.  
**Code:**
```typescript
const [bomItems]: any = await connection.execute(
  `SELECT bom.material_code, ... FROM bom WHERE bom.product_code = ? ...`,
  [salesOrder.product_code]
);
// No check if bomItems.length === 0
```
**Impact:**
- Material orders not created if BOM missing
- Production order created but no materials
- Silent failure
- Production cannot proceed
**Fix Recommendation:**
- Check if BOM exists before creating production order
- Return error if BOM missing
- Validate product has BOM
- Log warning if no BOM items

---

### CRUD-010: Shipping Update Missing Audit Logging
**Severity:** MEDIUM  
**Category:** Audit Trail, CRUD  
**File:** `app/api/orders/shipping/[id]/route.ts:117-138`  
**Lines:** 117-138  
**Description:** PUT route for shipping schedules doesn't log audit event. Other PUT routes have audit logging.  
**Code:**
```typescript
const [result]: any = await connection.execute(
  `UPDATE shipping_schedules SET ${updateFields.join(', ')} WHERE shipping_id = ?`,
  updateValues
);
// Missing: logAuditEvent(...)
```
**Impact:**
- No audit trail for shipping schedule updates
- Cannot track changes
- Compliance issue
- Inconsistent with other UPDATE operations
**Fix Recommendation:**
- Add audit logging after UPDATE
- Log oldValue and newValue
- Include user email, IP, user agent
- Match pattern from customer-orders PUT

---

### CRUD-011: No Foreign Key Validation
**Severity:** MEDIUM  
**Category:** Data Integrity, CRUD  
**File:** `app/api/orders/sales-orders/route.ts:112`, `app/api/orders/shipping/route.ts:108`  
**Lines:** Multiple  
**Description:** When creating sales orders or shipping schedules, foreign keys (customerOrderId, salesOrderId) are not validated to exist.  
**Code:**
```typescript
const customerOrderId = body.customerOrderId !== undefined ? body.customerOrderId : null;
// No validation that customerOrderId exists
```
**Impact:**
- Can create sales order with non-existent customerOrderId
- Can create shipping with non-existent salesOrderId
- Data integrity violation
- Orphaned records
**Fix Recommendation:**
- Validate foreign keys exist before INSERT
- Return error if foreign key not found
- Use database foreign key constraints
- Check referential integrity

---

### CRUD-012: Customer Orders PUT Route Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/orders/customer-orders/[id]/route.ts:84`  
**Line:** 84  
**Description:** PUT route allows body.tenantId to override JWT tenantId. Malicious user can update another tenant's order.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId;
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can update another tenant's order
- Bypasses tenant isolation
- Security vulnerability
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId;`
- Only allow body.tenantId for super_admin with explicit validation
- Log when tenantId differs between JWT and body

---

## Summary - Module 3

**Total CRUD Issues Found:** 12
- **HIGH:** 4
- **MEDIUM:** 8

**Key Areas of Concern:**
1. Inconsistent tenantId extraction (HIGH)
2. Body tenantId can override JWT (HIGH)
3. No pagination (MEDIUM)
4. Silent failures in auto-creation (HIGH)
5. Missing audit logging (MEDIUM)
6. No status transition validation (MEDIUM)
7. Race conditions in ID generation (MEDIUM)

---

## Module 4: Production Module

### Files Analyzed
1. `app/api/production/orders/route.ts`
2. `app/api/production/orders/[id]/route.ts`
3. `app/api/production/material-orders/route.ts`
4. `app/api/production/material-orders/[id]/route.ts`
5. `app/api/production/operations/route.ts`
6. `app/api/production/operations/[id]/route.ts`
7. `app/api/production/generate-bottle-ids/route.ts`

---

### CRUD-013: Non-Atomic Inventory Deduction - Critical Race Condition
**Severity:** CRITICAL  
**Category:** Race Condition, Atomicity, Data Consistency  
**File:** `app/api/production/material-orders/[id]/route.ts:66-110,132-145`  
**Lines:** 66-110, 132-145  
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

### CRUD-014: Inventory Deduction Race Condition - No Locking
**Severity:** HIGH  
**Category:** Race Condition, Data Consistency  
**File:** `app/api/production/material-orders/[id]/route.ts:70-94`  
**Lines:** 70-94  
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

### CRUD-015: No Validation of Sufficient Inventory Before Deduction
**Severity:** HIGH  
**Category:** Data Consistency, Business Logic  
**File:** `app/api/production/material-orders/[id]/route.ts:70-94`  
**Lines:** 70-94  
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

### CRUD-016: Material Order Update Continues Even If Inventory Deduction Fails
**Severity:** HIGH  
**Category:** Data Consistency, Atomicity  
**File:** `app/api/production/material-orders/[id]/route.ts:106-109`  
**Lines:** 106-109  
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

### CRUD-017: Production Order Auto-Creation Not Atomic
**Severity:** HIGH  
**Category:** Atomicity, Data Consistency  
**File:** `app/api/orders/sales-orders/[id]/route.ts:186-284`  
**Lines:** 186-284  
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

### CRUD-018: No Validation That Material Order Belongs to Production Order
**Severity:** MEDIUM  
**Category:** Data Integrity, CRUD  
**File:** `app/api/production/material-orders/[id]/route.ts:48-59`  
**Lines:** 48-59  
**Description:** When updating material order, code doesn't validate that material order belongs to the production order (if productionOrderId provided).  
**Impact:**
- Can update material order that doesn't belong to production order
- Data integrity issue
- Potential for orphaned material orders
**Fix Recommendation:**
- Validate productionOrderId matches if provided
- Check material order belongs to production order
- Return error if mismatch

---

### CRUD-019: Production Blocking Logic Doesn't Check Actual Inventory
**Severity:** MEDIUM  
**Category:** Business Logic, Data Consistency  
**File:** `app/api/production/orders/[id]/route.ts:133-154`  
**Lines:** 133-154  
**Description:** Production blocking checks `shortage_flag` on material orders, but doesn't re-check actual inventory. Flag might be stale.  
**Code:**
```typescript
const [materialOrders]: any = await connection.execute(
  `SELECT ... FROM material_orders 
   WHERE production_order_id = ? AND shortage_flag = TRUE`,
  [params.id]
);
// Doesn't re-check actual inventory
```
**Impact:**
- Production blocked even if inventory now available
- Production allowed even if inventory now insufficient
- Stale data causes incorrect blocking
**Fix Recommendation:**
- Re-check actual inventory before blocking
- Query inventory table directly
- Compare available_qty with quantity_required
- Update shortage_flag if needed

---

## Summary - Module 4

**Total CRUD Issues Found:** 7
- **CRITICAL:** 1 (CRUD-013)
- **HIGH:** 4
- **MEDIUM:** 2

**Key Areas of Concern:**
1. Non-atomic inventory deduction (CRITICAL)
2. Race conditions in inventory updates (HIGH)
3. No validation of sufficient inventory (HIGH)
4. Operations continue after failures (HIGH)
5. Production order creation not atomic (HIGH)

---

## Module 5: Inventory Module

### Files Analyzed
1. `app/api/inventory/route.ts`
2. `app/api/inventory/[id]/route.ts`
3. `app/api/products/route.ts`
4. `app/api/products/[id]/route.ts`
5. `app/api/bom/route.ts`
6. `app/api/bom/[id]/route.ts`
7. `app/(dashboard)/inventory/management/page.tsx`
8. `app/(dashboard)/inventory/products/page.tsx`
9. `app/(dashboard)/inventory/reorder/page.tsx`

---

### CRUD-020: No Pagination on Inventory GET Route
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

### CRUD-021: Inventory PUT Route Calculates Consumption Rate Without Transaction
**Severity:** MEDIUM  
**Category:** Data Consistency, CRUD  
**File:** `app/api/inventory/[id]/route.ts:138-151`  
**Lines:** 138-151  
**Description:** Consumption rate is calculated from material orders, but calculation and update are not atomic.  
**Code:**
```typescript
const [consumptionData]: any = await connection.execute(
  `SELECT SUM(quantity_issued) as total_issued
   FROM material_orders
   WHERE material_code = ? 
   AND issue_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
   AND status = 'issued'`,
  [params.id]
);
// Then updates inventory - not atomic
```
**Impact:**
- Consumption rate might be calculated from stale data
- Race condition if material orders updated during calculation
- Data inconsistency
**Fix Recommendation:**
- Use transaction for calculation and update
- Lock material_orders table during calculation
- Cache consumption rate with TTL

---

### CRUD-022: BOM POST Route Only Uses Body TenantId
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/bom/route.ts:96`  
**Line:** 96  
**Description:** POST route only gets tenantId from request body, not from JWT or query params.  
**Code:**
```typescript
const tenantId = body.tenantId;
// Missing: user.tenantId || request.nextUrl.searchParams.get('tenantId')
```
**Impact:**
- If body.tenantId missing, request fails
- Doesn't use JWT tenantId as fallback
- Inconsistent with other routes
**Fix Recommendation:**
- Use: `const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');`

---

### CRUD-023: BOM DELETE Route Missing Audit Logging
**Severity:** MEDIUM  
**Category:** Audit Trail, CRUD  
**File:** `app/api/bom/[id]/route.ts:46-61`  
**Lines:** 46-61  
**Description:** DELETE route for BOM doesn't log audit event.  
**Code:**
```typescript
await connection.execute(
  'DELETE FROM bom WHERE bom_id = ?',
  [params.id]
);
// Missing: logAuditEvent(...)
```
**Impact:**
- No audit trail for BOM deletions
- Cannot track who deleted what and when
- Compliance issue
**Fix Recommendation:**
- Add audit logging before DELETE
- Log oldValue (current record) before deletion

---

### CRUD-024: Products POST Route Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation, CRUD  
**File:** `app/api/products/route.ts:77`  
**Line:** 77  
**Description:** POST route allows body.tenantId to override JWT tenantId.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can create products for another tenant
- Bypasses tenant isolation
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId;`

---

### CRUD-025: No Validation That Product Code Is Unique Per Tenant
**Severity:** MEDIUM  
**Category:** Data Integrity, CRUD  
**File:** `app/api/products/route.ts:107-117`  
**Lines:** 107-117  
**Description:** Code checks for duplicate product_code but doesn't validate it's unique per tenant (though separate DBs provide isolation).  
**Impact:**
- If same product_code exists, returns 409
- But doesn't check tenant context
- Potential confusion
**Fix Recommendation:**
- Validation is correct (separate DBs = tenant isolation)
- But add explicit tenant validation for clarity
- Document that product_code must be unique per tenant

---

### CRUD-026: Inventory Update Doesn't Validate AvailableQty >= 0
**Severity:** MEDIUM  
**Category:** Data Consistency, CRUD  
**File:** `app/api/inventory/[id]/route.ts:165-168`  
**Lines:** 165-168  
**Description:** When updating availableQty, code doesn't validate it's >= 0.  
**Code:**
```typescript
if (body.availableQty !== undefined) {
  updateFields.push('available_qty = ?');
  updateValues.push(availableQty);
  // No validation that availableQty >= 0
}
```
**Impact:**
- Negative inventory possible
- Data integrity violation
- Business logic violation
**Fix Recommendation:**
- Validate `availableQty >= 0` before update
- Return error if negative
- Show validation error to user

---

### CRUD-027: Reorder Module "Create PO" Button Is Dummy
**Severity:** LOW  
**Category:** Dummy Functionality, CRUD  
**File:** `app/(dashboard)/inventory/reorder/page.tsx:69-72`  
**Lines:** 69-72  
**Description:** "Create PO" button only shows success message, doesn't actually create purchase order.  
**Code:**
```typescript
const handleReorder = (item: Inventory) => {
  const qty = calculateReorderQty(item);
  message.success(`Reorder suggestion: ${qty} ${item.unitOfMeasure} of ${item.materialDescription}`);
  // Doesn't actually create purchase order
};
```
**Impact:**
- Users think purchase order is created
- No actual functionality
- Poor user experience
**Fix Recommendation:**
- Implement purchase order creation
- Create API endpoint for purchase orders
- Navigate to purchase order creation page
- Or create purchase order directly

---

### CRUD-028: BOM Overlap Check Logic May Have Edge Cases
**Severity:** MEDIUM  
**Category:** Business Logic, CRUD  
**File:** `app/api/bom/route.ts:160-165`  
**Lines:** 160-165  
**Description:** BOM overlap check logic for date ranges may have edge cases with NULL dates.  
**Code:**
```typescript
const startOverlaps = !effectiveDate || !existingEnd || effectiveDate <= existingEnd;
const endOverlaps = !expiryDate || !existingStart || existingStart <= expiryDate;
```
**Impact:**
- NULL dates treated as "infinite range"
- May allow overlapping recipes incorrectly
- Complex logic may have bugs
**Fix Recommendation:**
- Review overlap logic carefully
- Add unit tests for all edge cases
- Document NULL date behavior
- Consider using date range library

---

## Summary - Module 5

**Total CRUD Issues Found:** 9
- **HIGH:** 2
- **MEDIUM:** 6
- **LOW:** 1

**Key Areas of Concern:**
1. Body tenantId can override JWT (HIGH)
2. BOM POST only uses body tenantId (HIGH)
3. No pagination (MEDIUM)
4. Missing audit logging (MEDIUM)
5. No validation of negative inventory (MEDIUM)
6. Dummy "Create PO" functionality (LOW)

---

*Analysis continues with remaining modules...*

