# Comprehensive Bug Report - ERP System
**Generated:** $(date)
**Analysis Method:** Manual code review, systematic examination of all modules

---

## 🎯 Executive Summary

This document lists **ALL identified bugs** in the ERP system, organized by category. Each bug includes:
- **Location**: File and line number
- **Severity**: Critical, High, Medium, Low
- **Description**: What the bug is
- **Impact**: What happens when it occurs
- **Reproduction**: How to reproduce (if applicable)

**Total Bugs Found:** 47 (Updated with verification findings)

---

## 📋 Table of Contents

1. [Tutorial Mode & Navigation Bugs](#1-tutorial-mode--navigation-bugs) - 5 bugs
2. [Authentication & Session Bugs](#2-authentication--session-bugs) - 6 bugs
3. [Multi-Tenant Isolation Bugs](#3-multi-tenant-isolation-bugs) - 8 bugs
4. [CRUD Operation Bugs](#4-crud-operation-bugs) - 12 bugs
5. [Database Connection & Pool Bugs](#5-database-connection--pool-bugs) - 5 bugs
6. [Data Mapping & Type Conversion Bugs](#6-data-mapping--type-conversion-bugs) - 4 bugs
7. [Error Handling Bugs](#7-error-handling-bugs) - 4 bugs
8. [Race Condition & State Management Bugs](#8-race-condition--state-management-bugs) - 3 bugs

---

## 1. Tutorial Mode & Navigation Bugs

### BUG-001: Tutorial Mode Causes Random Redirects to Login
**Severity:** HIGH  
**Location:** `app/(dashboard)/layout.tsx:22-28`, `components/tutorial/TutorialToggle.tsx`  
**Description:** When tutorial mode is active and user navigates between menu options, the session check in dashboard layout may incorrectly evaluate session state, causing redirects to login screen.  
**Root Cause:** The `checkSession()` and `isAuthenticated` check in `useEffect` runs on every render/navigation, and tutorial mode state changes might interfere with auth state evaluation.  
**Impact:** User gets logged out randomly when switching pages in tutorial mode.  
**Reproduction:** 
1. Enable tutorial mode
2. Navigate between different menu items quickly
3. Sometimes redirects to login screen

---

### BUG-002: Missing Session Check in Sidebar Navigation
**Severity:** MEDIUM  
**Location:** `components/layout/Sidebar.tsx:224-226`  
**Description:** Sidebar navigation handler doesn't verify session before navigation. If session expires during navigation, user can navigate to protected routes without authentication.  
**Impact:** Potential security issue - users might access protected routes with expired sessions.  
**Code:**
```typescript
const handleMenuClick = ({ key }: { key: string }) => {
  router.push(key); // No session check here
};
```

---

### BUG-003: Tutorial Store Persistence Not Cleared on Logout
**Severity:** LOW  
**Location:** `lib/store/authStore.ts:71-80`, `lib/store/tutorialStore.ts`  
**Description:** When user logs out, tutorial store state persists in localStorage. Next user might see previous user's tutorial preferences.  
**Impact:** Tutorial mode state leaks between user sessions.  
**Fix Required:** Clear tutorial store in logout function.

---

### BUG-004: Race Condition in Dashboard Layout Session Check
**Severity:** HIGH  
**Location:** `app/(dashboard)/layout.tsx:22-28`  
**Description:** The `useEffect` dependency array includes `checkSession` and `isAuthenticated`, but `checkSession` is a function that may change reference, and `isAuthenticated` might not be updated synchronously with session state.  
**Impact:** Session check might run with stale values, causing false redirects.  
**Code:**
```typescript
useEffect(() => {
  const isValid = checkSession();
  if (!isValid || !isAuthenticated) {
    router.push('/login');
  }
}, [router, checkSession, isAuthenticated]); // checkSession is a function reference
```

---

### BUG-005: No Loading State During Navigation in Tutorial Mode
**Severity:** LOW  
**Location:** `components/layout/Sidebar.tsx:224-226`  
**Description:** When navigating in tutorial mode, there's no loading indicator. If navigation is slow, user might click multiple times, causing multiple navigation attempts.  
**Impact:** Poor UX, potential for navigation conflicts.

---

## 2. Authentication & Session Bugs

### BUG-006: Session Expiration Check Not Real-Time
**Severity:** HIGH  
**Location:** `lib/store/authStore.ts:82-95`  
**Description:** `checkSession()` only checks expiration when called, not continuously. If user stays on a page for hours, session might expire but UI won't know until next check.  
**Impact:** User might perform actions with expired session, leading to 401 errors.  
**Fix Required:** Add interval-based session check or use token refresh mechanism.

---

### BUG-007: Complex Token Extraction Logic May Fail
**Severity:** HIGH  
**Location:** `lib/utils/api-client.ts:4-66`  
**Description:** Token extraction from localStorage has multiple fallback paths and complex Zustand persist structure parsing. If Zustand changes its storage format, token extraction will fail silently. Also, token expiration check happens client-side which can be bypassed.  
**Impact:** API calls might fail if token extraction fails, or expired tokens might be used.  
**Code:**
```typescript
// Multiple fallback paths - fragile
if (parsed.state?.session?.token) {
  token = parsed.state.session.token;
} else if (parsed.session?.token) {
  token = parsed.session.token;
} else if (parsed.token) {
  token = parsed.token;
}
```
**Note:** Token IS being sent in Authorization header (line 78), but extraction logic is fragile.

---

### BUG-008: Session State Not Synchronized Between Tabs
**Severity:** MEDIUM  
**Location:** `lib/store/authStore.ts`  
**Description:** If user logs out in one tab, other tabs don't know about it. Session state is stored in localStorage but there's no cross-tab synchronization.  
**Impact:** User can be logged out in one tab but still authenticated in another.  
**Fix Required:** Use `storage` event listener or BroadcastChannel API.

---

### BUG-009: OTP Verification Doesn't Check User Status
**Severity:** MEDIUM  
**Location:** `app/api/auth/verify-otp/route.ts:30-37`  
**Description:** After OTP verification, code doesn't re-check if user status is still 'active'. User could be deactivated between login and OTP verification.  
**Impact:** Deactivated users might still get authenticated.  
**Code:**
```typescript
const dbUser = await saasDb.getUserByEmail(email);
if (!dbUser) {
  return NextResponse.json(...);
}
// Missing: Check if dbUser.status === 'active'
```

---

### BUG-010: Login Page Doesn't Clear Session on Mount
**Severity:** LOW  
**Location:** `app/(auth)/login/page.tsx:22-27`  
**Description:** Login page checks if user is already logged in, but doesn't clear any stale session data before redirecting.  
**Impact:** Minor - stale session data might persist.

---

### BUG-011: Password Comparison is Plain Text (Security Issue)
**Severity:** CRITICAL (Security)  
**Location:** `app/api/auth/login/route.ts:36`  
**Description:** Password comparison is done in plain text: `user.password !== password`. This is a major security vulnerability.  
**Impact:** Passwords stored in plain text, no hashing.  
**Code:**
```typescript
if (user.password !== password) {
  return NextResponse.json(...);
}
```
**Note:** This might be intentional for demo, but should be documented and fixed for production.

---

## 3. Multi-Tenant Isolation Bugs

### BUG-012: Inconsistent TenantId Extraction Across API Routes
**Severity:** HIGH  
**Location:** Multiple API routes  
**Description:** Different API routes extract `tenantId` differently:
- `app/api/orders/customer-orders/route.ts:16` - Only from query params
- `app/api/inventory/route.ts:15` - From `user.tenantId` OR query params
- `app/api/production/operations/route.ts:83` - From body OR `user.tenantId` OR query params

This inconsistency can lead to bugs where some routes work and others don't.  
**Impact:** Inconsistent behavior, some routes might fail to get tenantId.  
**Standard Required:** All routes should use same pattern: `user.tenantId || body.tenantId || queryParams.tenantId`

---

### BUG-013: Super Admin Can Access Any Tenant Without Explicit Selection
**Severity:** MEDIUM  
**Location:** `lib/utils/auth-middleware.ts:63-69`  
**Description:** `canAccessTenant()` returns `true` for super_admin without checking if they've selected a tenant. But API routes require `tenantId` parameter. This creates a mismatch.  
**Impact:** Super admin might pass access check but then fail because no tenantId provided.  
**Code:**
```typescript
export function canAccessTenant(user: JWTPayload, tenantId: string): boolean {
  if (user.role === 'super_admin') return true; // Always true
  return user.tenantId === tenantId;
}
```

---

### BUG-014: TenantId Not Extracted from JWT in Some Routes
**Severity:** HIGH  
**Location:** `app/api/orders/customer-orders/route.ts:16`  
**Description:** Customer orders route only gets tenantId from query params, not from JWT token. If frontend doesn't send it, request fails.  
**Impact:** API calls fail if tenantId not in query params, even though it's in JWT.  
**Code:**
```typescript
const tenantId = request.nextUrl.searchParams.get('tenantId');
// Should also check: user.tenantId
```

---

### BUG-015: No Tenant Validation Before Database Connection
**Severity:** MEDIUM  
**Location:** Multiple API routes (e.g., `app/api/inventory/route.ts:34`)  
**Description:** Code gets tenant config and connects to database without validating that tenant exists and is active.  
**Impact:** Might connect to wrong database or inactive tenant's database.  
**Fix Required:** Validate tenant status before connecting.

---

### BUG-016: Tenant Database Config Not Cached
**Severity:** MEDIUM  
**Location:** `lib/db/db.ts:6-25`  
**Description:** Every API request queries SAAS database for tenant config. No caching means:
1. Extra database load
2. Slower response times
3. Potential for connection pool exhaustion

**Impact:** Performance degradation, especially under load.  
**Fix Required:** Add caching layer (Redis or in-memory cache with TTL).

---

### BUG-017: Super Admin Tenant Selection Not Persisted Across Page Reloads
**Severity:** LOW  
**Location:** `components/layout/Header.tsx:195-217`  
**Description:** Super admin tenant selection is stored in Zustand with persistence, but if they navigate away and come back, selection might be lost if store hasn't hydrated yet.  
**Impact:** Super admin has to reselect tenant after page reload.

---

### BUG-018: No Tenant Context Validation in Frontend
**Severity:** MEDIUM  
**Location:** Frontend components using `useTenantId()` hook  
**Description:** Frontend components don't validate that tenantId is available before making API calls. If `isLoading` is true, components might still make API calls.  
**Impact:** API calls fail with 400 errors when tenantId is missing.

---

### BUG-019: Race Condition in Tenant Selection for Super Admin
**Severity:** MEDIUM  
**Location:** `components/layout/Header.tsx:32-53`  
**Description:** When super admin logs in, tenants are fetched and first tenant is auto-selected. But if user navigates before fetch completes, `selectedTenantId` might be null.  
**Impact:** API calls fail because tenantId is null.

---

## 4. CRUD Operation Bugs

### BUG-020: ID Generation Race Condition
**Severity:** HIGH  
**Location:** `app/api/orders/customer-orders/route.ts:118-120`  
**Description:** ID generation uses `COUNT(*)` which is not atomic. Two concurrent requests can get same count and generate same ID.  
**Impact:** Duplicate IDs, data corruption.  
**Code:**
```typescript
const [existing]: any = await connection.execute('SELECT COUNT(*) as count FROM customer_orders');
const count = existing[0]?.count || 0;
const orderId = `CO-${String(count + 1).padStart(3, '0')}`;
```
**Fix Required:** Use AUTO_INCREMENT or UUID, or database-level sequence.

---

### BUG-021: Missing Transaction Wrappers for Multi-Step Operations
**Severity:** HIGH  
**Location:** Multiple API routes (e.g., material orders, production orders)  
**Description:** Operations that involve multiple database steps (e.g., create material order + deduct inventory) are not wrapped in transactions. If second step fails, first step is not rolled back.  
**Impact:** Data inconsistency, partial updates.  
**Example:** Material order created but inventory not deducted.

---

### BUG-022: No Validation of Foreign Key References
**Severity:** MEDIUM  
**Location:** Multiple POST routes  
**Description:** When creating records with foreign keys (e.g., `sales_order_id`, `production_order_id`), code doesn't validate that referenced record exists.  
**Impact:** Orphaned records, referential integrity violations.  
**Example:** Create material order with non-existent `production_order_id`.

---

### BUG-023: Inventory Deduction Not Atomic - Race Condition
**Severity:** CRITICAL  
**Location:** `app/api/production/material-orders/[id]/route.ts:66-110`  
**Description:** Inventory deduction is NOT wrapped in a transaction. Two concurrent requests can:
1. Both read same `available_qty`
2. Both calculate `newAvailableQty` based on same value
3. Both update inventory, causing lost updates

Also, inventory update can fail but material order update still succeeds (line 108: "Continue even if inventory update fails").  
**Impact:** Negative inventory, incorrect stock levels, data inconsistency.  
**Code:**
```typescript
// No transaction wrapper!
if (qtyDifference > 0 && (body.status === 'issued' || currentOrder.status !== 'issued')) {
  try {
    // ... inventory deduction ...
  } catch (invError: any) {
    console.error('Error deducting inventory:', invError);
    // Continue even if inventory update fails - BUG!
  }
}
// Material order update happens regardless
```
**Fix Required:** Wrap in database transaction, use row-level locking (SELECT FOR UPDATE).

---

### BUG-024: Missing Input Validation on Numeric Fields
**Severity:** MEDIUM  
**Location:** Multiple POST routes  
**Description:** Numeric fields (quantity, price, etc.) are not validated for:
- Negative values
- Zero values where not allowed
- Decimal precision
- Maximum values

**Impact:** Invalid data in database, business logic errors.

---

### BUG-025: Date Validation Missing
**Severity:** MEDIUM  
**Location:** Routes with date fields (customer orders, sales orders, etc.)  
**Description:** Dates are not validated for:
- Future dates where not allowed
- Past dates where not allowed
- Date ranges (e.g., delivery_date should be after order_date)

**Impact:** Invalid business data, logical errors.

---

### BUG-026: Status Transition Validation Missing
**Severity:** HIGH  
**Location:** PUT routes that update status  
**Description:** Status transitions are not validated. User can change status from any state to any state, bypassing business rules.  
**Example:** Can change production order from 'completed' to 'draft'.  
**Impact:** Invalid state transitions, business rule violations.

---

### BUG-027: Hard Deletes - No Soft Delete Implementation
**Severity:** MEDIUM  
**Location:** Multiple DELETE routes (products, operations, shipping, sales-orders, maintenance, production-orders, customer-orders, sop, bom, users, tenants)  
**Description:** All DELETE routes perform hard deletes using `DELETE FROM table WHERE id = ?`. No soft delete with `deleted_at` timestamp.  
**Impact:** 
- Permanent data loss
- No audit trail
- Cannot recover accidentally deleted records
- Referential integrity issues (cascading deletes not handled)

**Affected Routes:**
- `app/api/products/[id]/route.ts:154`
- `app/api/production/operations/[id]/route.ts:241`
- `app/api/orders/shipping/[id]/route.ts:191`
- `app/api/orders/sales-orders/[id]/route.ts:355`
- `app/api/maintenance/[id]/route.ts:221`
- `app/api/production/orders/[id]/route.ts:279`
- `app/api/orders/customer-orders/[id]/route.ts:190`
- `app/api/sop/[id]/route.ts:47`
- `app/api/bom/[id]/route.ts:47`
- `app/api/users/[id]/route.ts:116`
- `app/api/super-admin/tenants/[id]/route.ts:128`

**Fix Required:** Implement soft deletes with `deleted_at` timestamp, add `is_deleted` boolean flag, or move to archive tables.

---

### BUG-028: Update Operations Don't Check Record Ownership
**Severity:** MEDIUM  
**Location:** PUT routes with [id] parameter  
**Description:** Update operations don't verify that the record being updated belongs to the correct tenant (beyond the database connection level).  
**Impact:** Potential for updating wrong tenant's data if database connection is misconfigured.

---

### BUG-029: Concurrent Update Conflicts Not Handled
**Severity:** MEDIUM  
**Location:** PUT routes  
**Description:** No optimistic locking or version checking. Two users can update same record simultaneously, last write wins.  
**Impact:** Lost updates, data conflicts.

---

### BUG-030: Bulk Operations Not Implemented Safely
**Severity:** LOW  
**Location:** Any bulk create/update routes  
**Description:** If bulk operations exist, they might not handle partial failures correctly.  
**Impact:** Some records updated, others not, inconsistent state.

---

### BUG-031: Missing Audit Logging for Critical Operations
**Severity:** MEDIUM  
**Location:** All CRUD routes  
**Description:** Critical operations (create, update, delete) don't log to audit_log table.  
**Impact:** No audit trail, compliance issues.

---

## 5. Database Connection & Pool Bugs

### BUG-032: Connection Not Properly Closed on Errors
**Severity:** HIGH  
**Location:** Multiple API routes  
**Description:** In some routes, if an error occurs before `finally` block, connection might not be closed. Need to verify all error paths close connections.  
**Impact:** Connection leaks, pool exhaustion.

---

### BUG-033: Connection Pool Not Used Consistently
**Severity:** MEDIUM  
**Location:** `lib/db/tenant-db.ts:17-42`, API routes  
**Description:** `getTenantDb()` creates connection pools, but API routes use `mysql.createConnection()` instead of pool. This defeats the purpose of pooling.  
**Impact:** New connection for every request, poor performance.  
**Code in routes:**
```typescript
connection = await mysql.createConnection({...}); // Should use pool
```

---

### BUG-034: No Connection Retry Logic
**Severity:** MEDIUM  
**Location:** Database connection code  
**Description:** If database connection fails (network issue, timeout), there's no retry logic. Request fails immediately.  
**Impact:** Temporary network issues cause permanent failures.

---

### BUG-035: Connection Timeout Too Long
**Severity:** LOW  
**Location:** `app/api/orders/customer-orders/route.ts:47`  
**Description:** `connectTimeout: 30000` (30 seconds) is very long. User will wait 30 seconds before getting error.  
**Impact:** Poor UX, long wait times.

---

### BUG-036: Database Connection Pool Size Not Configurable
**Severity:** LOW  
**Location:** `lib/db/tenant-db.ts:33`  
**Description:** Connection pool size is hardcoded to 5. Should be configurable via environment variables.  
**Impact:** Can't scale for different deployment sizes.

---

## 6. Data Mapping & Type Conversion Bugs

### BUG-037: Boolean Conversion Inconsistent
**Severity:** MEDIUM  
**Location:** `lib/utils/data-mapper.ts` (multiple functions)  
**Description:** Boolean conversion checks both `=== 1` and `=== true`, but MySQL might return `0/1` or `true/false` depending on driver version.  
**Impact:** Boolean fields might be incorrectly mapped.  
**Code:**
```typescript
lowStockFlag: i.low_stock_flag === 1 || i.low_stock_flag === true,
```

---

### BUG-038: Null vs Undefined Handling Inconsistent
**Severity:** LOW  
**Location:** `lib/utils/data-mapper.ts`  
**Description:** Some mappers return `undefined` for missing fields, others return `null`. Inconsistent API responses.  
**Impact:** Frontend needs to handle both null and undefined.

---

### BUG-039: Number Parsing Doesn't Handle NaN
**Severity:** MEDIUM  
**Location:** `lib/utils/data-mapper.ts` (multiple functions)  
**Description:** `parseInt()` and `parseFloat()` can return `NaN`, but code doesn't check for it.  
**Impact:** NaN values in API responses, frontend errors.  
**Code:**
```typescript
quantity: o.quantity ? parseInt(o.quantity) : 0,
// If o.quantity is "abc", parseInt returns NaN, not 0
```

---

### BUG-040: Date String Format Not Validated
**Severity:** LOW  
**Location:** Data mappers with date fields  
**Description:** Date strings from database are passed through without validation. Invalid dates might cause frontend errors.  
**Impact:** Frontend date parsing errors.

---

## 7. Error Handling Bugs

### BUG-041: Generic Error Messages Expose Internal Details
**Severity:** MEDIUM  
**Location:** Multiple API routes  
**Description:** Some error handlers return `error.message` which might expose database structure or internal details.  
**Impact:** Information leakage, security concern.  
**Code:**
```typescript
return NextResponse.json({
  success: false,
  message: error.message || 'Failed to fetch orders', // error.message might be too detailed
}, { status: 500 });
```

---

### BUG-042: No Error Logging for Production
**Severity:** MEDIUM  
**Location:** All API routes  
**Description:** Errors are logged with `console.error()` but not sent to error tracking service (Sentry, etc.).  
**Impact:** Production errors not monitored, hard to debug.

---

### BUG-043: Error Responses Don't Include Error Codes
**Severity:** LOW  
**Location:** Error responses  
**Description:** Error responses don't include machine-readable error codes, only human-readable messages.  
**Impact:** Frontend can't handle specific error types programmatically.

---

### BUG-044: Database Connection Errors Not Distinguished
**Severity:** MEDIUM  
**Location:** Database connection code  
**Description:** All database errors return generic 500. Should distinguish between:
- Connection errors (503 Service Unavailable)
- Query errors (400 Bad Request)
- Not found (404)

**Impact:** Frontend can't handle different error types appropriately.

---

## 8. Race Condition & State Management Bugs

### BUG-045: Zustand Store Hydration Race Condition
**Severity:** MEDIUM  
**Location:** All Zustand stores with persistence  
**Description:** On page load, Zustand stores hydrate from localStorage asynchronously. Components might render before store is hydrated, causing mismatches.  
**Impact:** Flash of wrong content, state inconsistencies.

---

### BUG-046: Multiple Rapid API Calls Cause Race Conditions
**Severity:** MEDIUM  
**Location:** Frontend components making API calls  
**Description:** If user rapidly clicks buttons or navigates quickly, multiple API calls might be in flight. No request deduplication or cancellation.  
**Impact:** Race conditions, inconsistent UI state.

---

### BUG-047: Session Check in Layout Causes Infinite Redirect Loop Risk
**Severity:** HIGH  
**Location:** `app/(dashboard)/layout.tsx:22-28`  
**Description:** If `checkSession()` returns false but `isAuthenticated` is still true (or vice versa), or if there's a timing issue, redirect to login might cause loop.  
**Impact:** User stuck in redirect loop.  
**Code:**
```typescript
useEffect(() => {
  const isValid = checkSession();
  if (!isValid || !isAuthenticated) {
    router.push('/login');
  }
}, [router, checkSession, isAuthenticated]);
```

---

## 📊 Bug Summary by Severity

- **CRITICAL:** 2 bugs (BUG-011, BUG-023)
- **HIGH:** 11 bugs (including BUG-007 updated)
- **MEDIUM:** 23 bugs (including BUG-027 updated)
- **LOW:** 11 bugs

---

## 🔍 Areas Requiring Further Investigation

1. ✅ **API Client Implementation:** VERIFIED - Token is sent, but extraction logic is fragile
2. ✅ **All PUT/DELETE Routes:** VERIFIED - All DELETE routes do hard deletes
3. **Frontend Form Validation:** Need to check if frontend validates data before sending to API
4. **Production Order Blocking Logic:** Need to verify the production blocking implementation in `app/api/production/orders/[id]/route.ts`
5. ✅ **Material Order Inventory Deduction:** VERIFIED - Not atomic, race condition exists
6. **Cascading Delete Handling:** Need to verify if deleting parent records (e.g., production orders) properly handles child records (material orders, quality inspections, etc.)
7. **Database Connection Pool Usage:** Need to verify if all routes should use connection pools instead of individual connections

---

## ✅ Next Steps

1. Review this bug list with stakeholders
2. Prioritize bugs by business impact
3. Create tickets for each bug
4. Fix bugs one at a time, starting with CRITICAL and HIGH severity
5. Add tests to prevent regression
6. Update documentation with fixes

---

**End of Bug Report**

