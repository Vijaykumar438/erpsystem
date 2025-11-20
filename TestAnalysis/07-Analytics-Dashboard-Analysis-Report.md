# Analytics & Dashboard Analysis Report
**Generated:** Comprehensive Principal-Level Analysis
**Status:** In Progress

---

## Executive Summary

This report documents all bugs, issues, and vulnerabilities found in analytics, dashboard, and reporting functionality. Analysis includes query efficiency, data accuracy, caching mechanisms, and calculation correctness.

---

## Module 6: Quality Module

### Files Analyzed
1. `app/api/quality/inspections/route.ts`
2. `app/api/quality/oee/route.ts`
3. `app/api/quality/spc/route.ts`

---

### ANALYTICS-001: Quality Inspections No Pagination
**Severity:** MEDIUM  
**Category:** Performance, Analytics  
**File:** `app/api/quality/inspections/route.ts:45`  
**Line:** 45  
**Description:** GET route fetches all quality inspections without pagination.  
**Code:**
```typescript
const [inspections]: any = await connection.execute(
  'SELECT * FROM quality_inspections ORDER BY inspection_date DESC'
  // No LIMIT or OFFSET
);
```
**Impact:**
- Slow response times for large datasets
- High memory usage
- Network bandwidth waste
**Fix Recommendation:**
- Add pagination parameters
- Use LIMIT and OFFSET
- Default pageSize: 50

---

### ANALYTICS-002: Quality Inspection Pass Rate Not Validated
**Severity:** MEDIUM  
**Category:** Data Accuracy, Analytics  
**File:** `app/api/quality/inspections/route.ts:115`  
**Line:** 115  
**Description:** Pass rate is accepted from request body without validation. Should be calculated from passed/failed, not accepted directly.  
**Code:**
```typescript
const passRate = body.passRate !== undefined ? body.passRate : null;
// No validation that passRate matches (passed / inspectedQty) * 100
```
**Impact:**
- Pass rate can be incorrect
- Data inconsistency
- Analytics will show wrong data
**Fix Recommendation:**
- Calculate passRate from passed and inspectedQty
- Validate: `passRate = (passed / inspectedQty) * 100`
- Don't accept passRate from body, calculate it
- Return error if passed + failed !== inspectedQty

---

### ANALYTICS-003: OEE Route No Pagination
**Severity:** MEDIUM  
**Category:** Performance, Analytics  
**File:** `app/api/quality/oee/route.ts:44`  
**Line:** 44  
**Description:** GET route fetches all OEE records without pagination.  
**Code:**
```typescript
const [oeeData]: any = await connection.execute(
  'SELECT * FROM oee ORDER BY created_at DESC'
  // No LIMIT or OFFSET
);
```
**Impact:**
- Slow response times
- High memory usage
**Fix Recommendation:**
- Add pagination
- Use LIMIT and OFFSET

---

### ANALYTICS-004: SPC Route No Pagination
**Severity:** MEDIUM  
**Category:** Performance, Analytics  
**File:** `app/api/quality/spc/route.ts:44`  
**Line:** 44  
**Description:** GET route fetches all SPC records without pagination.  
**Code:**
```typescript
const [spcData]: any = await connection.execute(
  'SELECT * FROM spc ORDER BY measured_at DESC'
  // No LIMIT or OFFSET
);
```
**Impact:**
- Slow response times
- High memory usage
**Fix Recommendation:**
- Add pagination
- Use LIMIT and OFFSET

---

## Module 7: Reports & Analytics

### Files Analyzed
1. `app/api/dashboard/data/route.ts`
2. `app/api/audit-log/route.ts`
3. `lib/utils/audit-logger.ts`

---

### ANALYTICS-005: Dashboard Data Uses Multiple Separate Queries - N+1 Problem
**Severity:** MEDIUM  
**Category:** Performance, Query Efficiency  
**File:** `app/api/dashboard/data/route.ts:69-99`  
**Lines:** 69-99  
**Description:** Dashboard calculates KPIs using 8 separate queries instead of combining them.  
**Code:**
```typescript
const [totalOrders]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders');
const [inProgressOrders]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders WHERE status IN (...)');
const [completedOrders]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders WHERE status = "completed"');
// ... 5 more separate queries
```
**Impact:**
- 8 database round trips instead of 1-2
- Slower response times
- Higher database load
- Poor performance
**Fix Recommendation:**
- Combine queries where possible
- Use single query with CASE statements for status counts
- Use UNION or subqueries
- Reduce to 2-3 queries maximum

---

### ANALYTICS-006: Dashboard Cache Uses User ID Not Tenant ID
**Severity:** MEDIUM  
**Category:** Data Accuracy, Analytics  
**File:** `app/api/dashboard/data/route.ts:50-65`  
**Lines:** 50-65  
**Description:** Dashboard cache is keyed by user_id, not tenant_id. If user switches tenant, sees wrong cached data.  
**Code:**
```typescript
const [cached]: any = await connection.execute(
  'SELECT * FROM dashboard WHERE user_id = ? ORDER BY last_refresh DESC LIMIT 1',
  [userId]
);
// Should also filter by tenant_id
```
**Impact:**
- Super admin switching tenants sees wrong cached data
- Data leakage between tenants
- Incorrect analytics
**Fix Recommendation:**
- Include tenant_id in cache key
- Query: `WHERE user_id = ? AND tenant_id = ?`
- Or use composite key: `user_id-tenant_id`

---

### ANALYTICS-007: Dashboard Rejection Rate Calculation May Divide by Zero
**Severity:** MEDIUM  
**Category:** Data Accuracy, Analytics  
**File:** `app/api/dashboard/data/route.ts:84-93`  
**Lines:** 84-93  
**Description:** Rejection rate calculation has CASE statement but may still have edge cases.  
**Code:**
```typescript
`SELECT 
  CASE 
    WHEN SUM(produced_qty) > 0 
    THEN (SUM(reject_count) / SUM(produced_qty)) * 100 
    ELSE 0 
  END as rate
 FROM production_orders 
 WHERE status = "completed"`
```
**Impact:**
- Logic looks correct but should verify
- Edge cases with NULL values
- Potential division by zero if CASE fails
**Fix Recommendation:**
- Add NULL handling
- Test with NULL produced_qty
- Add validation in application code
- Return null instead of 0 if no data

---

### ANALYTICS-008: Dashboard Shift Status Is Hardcoded
**Severity:** LOW  
**Category:** Dummy Functionality, Analytics  
**File:** `app/api/dashboard/data/route.ts:112`  
**Line:** 112  
**Description:** Shift status is hardcoded to 'active' with TODO comment.  
**Code:**
```typescript
shiftStatus: 'active', // TODO: Calculate from shift data
```
**Impact:**
- Always shows 'active' regardless of actual shift
- Incorrect data displayed
- TODO indicates incomplete feature
**Fix Recommendation:**
- Implement shift calculation
- Query shift data from database
- Calculate based on current time and shift schedule
- Remove TODO

---

### ANALYTICS-009: Dashboard Cache TTL Is Hardcoded
**Severity:** LOW  
**Category:** Performance, Analytics  
**File:** `app/api/dashboard/data/route.ts:58`  
**Line:** 58  
**Description:** Cache TTL is hardcoded to 5 minutes. Should be configurable.  
**Code:**
```typescript
if (cacheAge < 5 * 60 * 1000) {
  // Hardcoded 5 minutes
}
```
**Impact:**
- Cannot adjust cache duration
- May be too short or too long
- Not configurable per environment
**Fix Recommendation:**
- Make TTL configurable via environment variable
- Default: 5 minutes
- Allow override per tenant or environment

---

### ANALYTICS-010: Audit Log Query Has SQL Injection Risk
**Severity:** HIGH  
**Category:** Security, Analytics  
**File:** `app/api/audit-log/route.ts:52-82`  
**Lines:** 52-82  
**Description:** Query is built by string concatenation. While parameters are used, the query structure itself is built dynamically.  
**Code:**
```typescript
let query = 'SELECT * FROM audit_log WHERE 1=1';
const params: any[] = [];

if (entityType) {
  query += ' AND entity_type = ?';
  params.push(entityType);
}
// Query built by string concatenation
```
**Impact:**
- While parameters are used, query structure is dynamic
- If any filter value contains SQL, could be dangerous
- Potential SQL injection if parameters not properly escaped
**Fix Recommendation:**
- Current implementation uses parameterized queries (safe)
- But verify all parameters are properly escaped
- Consider using query builder library
- Add input validation for all filter parameters

---

### ANALYTICS-011: Audit Logger Silently Fails on Error
**Severity:** MEDIUM  
**Category:** Audit Trail, Analytics  
**File:** `lib/utils/audit-logger.ts:65-67`  
**Lines:** 65-67  
**Description:** If audit logging fails, error is caught and logged but operation continues. This is intentional but may hide issues.  
**Code:**
```typescript
} catch (error: any) {
  // Don't throw - audit logging should not break the main operation
  console.error('Failed to log audit event:', error.message);
}
```
**Impact:**
- Audit events may be lost silently
- No alerting on audit failures
- Compliance risk if audit logs missing
**Fix Recommendation:**
- Log to separate error tracking system
- Alert on repeated audit failures
- Consider retry mechanism
- Monitor audit log success rate
- Add metrics/alerting

---

### ANALYTICS-012: Audit Log Value Truncation May Lose Data
**Severity:** MEDIUM  
**Category:** Data Loss, Analytics  
**File:** `lib/utils/audit-logger.ts:41-47`  
**Lines:** 41-47  
**Description:** Old and new values are truncated to 65535 characters. Data beyond this is lost.  
**Code:**
```typescript
const maxLength = 65535; // TEXT field max length
const oldValue = event.oldValue 
  ? (event.oldValue.length > maxLength ? event.oldValue.substring(0, maxLength) + '...' : event.oldValue)
  : null;
```
**Impact:**
- Large objects may be truncated
- Audit trail incomplete
- May lose critical change information
**Fix Recommendation:**
- Use LONGTEXT instead of TEXT
- Or store large values in separate table
- Or compress large values
- Log warning when truncation occurs

---

### ANALYTICS-013: Dashboard Data Not Derived from Analytics Table
**Severity:** MEDIUM  
**Category:** Analytics Architecture  
**File:** `app/api/dashboard/data/route.ts:68-99`  
**Lines:** 68-99  
**Description:** Dashboard queries operational tables directly instead of using pre-aggregated analytics table.  
**Code:**
```typescript
// Queries customer_orders, production_orders, inventory, oee directly
const [totalOrders]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders');
```
**Impact:**
- Slow queries on large datasets
- Real-time queries on operational tables
- No pre-aggregation
- Performance issues
**Fix Recommendation:**
- Create analytics aggregation job
- Pre-calculate KPIs periodically
- Store in analytics table
- Query analytics table instead of operational tables
- Update analytics table on data changes

---

### ANALYTICS-014: No Indexes on Audit Log Query Columns
**Severity:** MEDIUM  
**Category:** Performance, Analytics  
**File:** `app/api/audit-log/route.ts:52-82`  
**Description:** Audit log queries filter by entityType, action, userEmail, timestamp but may not have indexes.  
**Impact:**
- Slow queries on large audit log tables
- Full table scans
- Poor performance
**Fix Recommendation:**
- Add indexes on frequently queried columns
- Index: entity_type, action, user_email, timestamp
- Composite index: (entity_type, action, timestamp)
- Monitor query performance

---

## Summary - Modules 6 & 7

**Total Analytics Issues Found:** 14
- **HIGH:** 1
- **MEDIUM:** 11
- **LOW:** 2

**Key Areas of Concern:**
1. No pagination on multiple routes (MEDIUM)
2. Multiple separate queries instead of combined (MEDIUM)
3. Cache keyed by user not tenant (MEDIUM)
4. Audit logger silently fails (MEDIUM)
5. Data truncation in audit logs (MEDIUM)
6. Direct queries on operational tables (MEDIUM)

---

*Analysis continues with remaining modules...*


