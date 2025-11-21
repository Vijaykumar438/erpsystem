# Tenant Isolation Analysis Report
**Generated:** Comprehensive Principal-Level Analysis
**Status:** In Progress

---

## Executive Summary

This report documents all tenant isolation bugs, vulnerabilities, and data leakage risks found during comprehensive analysis. Tenant isolation is critical for multi-tenant SaaS applications to prevent one tenant from accessing another tenant's data.

---

## Module 2: Multi-Tenant Architecture Analysis

### Files Analyzed
1. `lib/db/db.ts`
2. `lib/db/saas-db.ts`
3. `lib/db/tenant-db.ts`
4. `lib/hooks/useTenantId.ts`
5. `lib/store/tenantStore.ts`
6. `app/api/super-admin/tenants/route.ts`
7. `app/api/super-admin/tenants/[id]/route.ts`
8. `app/(dashboard)/super-admin/tenants/page.tsx`

---

### TENANT-001: Inconsistent TenantId Extraction Across API Routes
**Severity:** HIGH  
**Category:** Tenant Isolation  
**Files:** Multiple API routes  
**Description:** Different API routes extract `tenantId` using different patterns:
- Pattern 1: `user.tenantId || request.nextUrl.searchParams.get('tenantId')` (inventory, scada, dashboard)
- Pattern 2: `body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId')` (production/operations, maintenance, sop)
- Pattern 3: Only from query params: `request.nextUrl.searchParams.get('tenantId')` (customer-orders)

**Examples:**
- `app/api/inventory/route.ts:15` - Pattern 1
- `app/api/production/operations/route.ts:83` - Pattern 2
- `app/api/orders/customer-orders/route.ts:16` - Pattern 3 (only query params)

**Impact:**
- Inconsistent behavior across routes
- Some routes fail if tenantId not in query params
- Frontend must know which pattern each route uses
- Potential for missing tenantId validation
**Fix Recommendation:**
- Standardize on single pattern: `user.tenantId || body.tenantId || queryParams.tenantId`
- Create helper function: `getTenantId(request, user, body)`
- Use helper in all routes
- Document the pattern

---

### TENANT-002: Customer Orders Route Doesn't Use JWT TenantId
**Severity:** HIGH  
**Category:** Tenant Isolation  
**File:** `app/api/orders/customer-orders/route.ts:16`  
**Line:** 16  
**Description:** Customer orders route only gets tenantId from query params, not from JWT token. If frontend doesn't send it, request fails even though tenantId is in JWT.  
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
- Match pattern used in other routes

---

### TENANT-003: Super Admin Can Access Any Tenant Without Validation
**Severity:** MEDIUM  
**Category:** Authorization, Tenant Isolation  
**File:** `lib/utils/auth-middleware.ts:63-69`  
**Lines:** 63-69  
**Description:** `canAccessTenant()` returns true for super_admin without validating that tenant exists or is active.  
**Code:**
```typescript
export function canAccessTenant(user: JWTPayload, tenantId: string): boolean {
  if (user.role === 'super_admin') return true; // No validation
  return user.tenantId === tenantId;
}
```
**Impact:**
- Super admin can access deleted/inactive tenants
- No validation that tenant exists
- Errors when connecting to non-existent tenant DB
- Potential for accessing wrong tenant if typo in tenantId
**Fix Recommendation:**
- Validate tenant exists before allowing access
- Check tenant status (active/inactive)
- Return error if tenant not found
- Log super admin access for audit

---

### TENANT-004: Hardcoded Default TenantId in auth-helper.ts
**Severity:** CRITICAL  
**Category:** Tenant Isolation  
**File:** `lib/utils/auth-helper.ts:16`  
**Line:** 16  
**Description:** Function returns hardcoded 'TNT-001' as default if tenantId not found. This is a critical security vulnerability.  
**Code:**
```typescript
// Default for testing
return 'TNT-001';
```
**Impact:**
- All requests without tenantId default to TNT-001
- Massive data leakage risk
- One tenant can access another tenant's data
- Testing code in production
**Fix Recommendation:**
- Remove default immediately
- Return null and handle error
- Require tenantId for all operations
- Never default to real tenant ID

---

### TENANT-005: TenantId from Request Body Can Override JWT TenantId
**Severity:** HIGH  
**Category:** Tenant Isolation  
**File:** `app/api/production/operations/route.ts:83`, `app/api/maintenance/route.ts:77`  
**Lines:** Multiple  
**Description:** Some routes allow tenantId from request body to override JWT tenantId. Malicious user can send different tenantId in body to access another tenant's data.  
**Code:**
```typescript
const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
// body.tenantId can override user.tenantId!
```
**Impact:**
- User can manipulate tenantId in request body
- Can access another tenant's data
- Bypasses tenant isolation
- Security vulnerability
**Fix Recommendation:**
- Never allow body.tenantId to override JWT tenantId
- Use: `const tenantId = user.tenantId || body.tenantId || queryParams.tenantId`
- Only allow body.tenantId for super_admin with explicit validation
- Log when tenantId differs between JWT and body

---

### TENANT-006: No Validation That TenantId Matches User's Tenant
**Severity:** HIGH  
**Category:** Tenant Isolation  
**File:** Multiple API routes  
**Description:** After extracting tenantId, code checks `canAccessTenant()` but doesn't validate that the tenantId actually exists in database before connecting.  
**Impact:**
- Can connect to non-existent tenant
- Errors occur later in flow
- No early validation
- Poor error messages
**Fix Recommendation:**
- Validate tenant exists before `canAccessTenant()` check
- Query SAAS DB to verify tenant exists
- Return 404 if tenant not found
- Better error messages

---

### TENANT-007: Connection Pool Key Doesn't Include Username
**Severity:** MEDIUM  
**Category:** Database Isolation  
**File:** `lib/db/tenant-db.ts:18`  
**Line:** 18  
**Description:** Connection pool key only uses host, port, and database name. If two tenants use same host/port/db with different users, they might share connection pool.  
**Code:**
```typescript
const poolKey = `${config.dbHost}:${config.dbPort || 3306}:${config.dbName}`;
// Missing: config.dbUsername
```
**Impact:**
- Potential connection pool sharing
- Security risk if credentials differ
- Incorrect connection reuse
- Data leakage risk
**Fix Recommendation:**
- Include username in pool key
- Use: `${host}:${port}:${dbName}:${username}`
- Ensure unique pools per tenant

---

### TENANT-008: Super Admin Tenant Selection Not Validated
**Severity:** MEDIUM  
**Category:** Tenant Isolation  
**File:** `lib/hooks/useTenantId.ts:16`, `components/layout/Header.tsx:40-42`  
**Description:** Super admin can select any tenantId from dropdown, but there's no validation that the selected tenantId is valid or that super admin has permission.  
**Impact:**
- Super admin might select invalid tenantId
- No validation before API calls
- Errors occur at API level, not UI level
- Poor user experience
**Fix Recommendation:**
- Validate tenantId exists before allowing selection
- Filter dropdown to only show valid tenants
- Show error if selected tenant doesn't exist
- Validate on frontend before API calls

---

### TENANT-009: No Database-Level Tenant Isolation
**Severity:** HIGH  
**Category:** Database Isolation  
**File:** `lib/db/tenant-db.ts`  
**Description:** Each tenant has separate database, but there's no additional database-level isolation. If connection credentials are wrong, could connect to wrong database.  
**Impact:**
- Relies entirely on correct credentials
- No additional isolation layer
- If credentials misconfigured, data leakage
- No tenant_id column in tenant tables (relying on separate DBs)
**Fix Recommendation:**
- Add tenant_id column to all tenant tables as defense-in-depth
- Validate tenant_id matches on all queries
- Add database-level constraints
- Log all database connections with tenantId

---

### TENANT-010: Tenant Database Config Not Validated Before Use
**Severity:** MEDIUM  
**Category:** Tenant Isolation  
**File:** `lib/db/db.ts:6-25`  
**Description:** `getTenantDbConfig()` gets config from database but doesn't validate that config is complete or that tenant is active.  
**Code:**
```typescript
export async function getTenantDbConfig(tenantId: string) {
  const result = await sql`SELECT ... FROM tenants WHERE tenant_id = ${tenantId}`;
  if (result.rows.length === 0) {
    throw new Error('Tenant not found');
  }
  // No validation of status, db_host, etc.
  return { dbHost, dbName, ... };
}
```
**Impact:**
- Can get config for inactive tenants
- Can get config with missing fields
- Errors occur when trying to connect
- No early validation
**Fix Recommendation:**
- Check tenant status is 'active'
- Validate all required fields present
- Return specific error messages
- Validate before returning config

---

### TENANT-011: protect-api.ts TenantId Extraction Has Race Condition
**Severity:** MEDIUM  
**Category:** Tenant Isolation  
**File:** `lib/utils/protect-api.ts:26-27`  
**Lines:** 26-27  
**Description:** TenantId extraction from request body reads JSON which consumes the request body. If handler also reads body, it will fail.  
**Code:**
```typescript
const tenantId = request.nextUrl.searchParams.get('tenantId') || 
                 (await request.json().then(body => body.tenantId).catch(() => null));
```
**Impact:**
- Request body can only be read once
- If handler tries to read body after this, it fails
- Race condition in async body reading
- Handler might not get request body
**Fix Recommendation:**
- Read body once and pass to handler
- Use request.clone() if needed
- Standardize on query params or body, not both
- Document tenantId extraction pattern

---

### TENANT-012: useTenantId Hook Doesn't Validate TenantId
**Severity:** LOW  
**Category:** Frontend Tenant Isolation  
**File:** `lib/hooks/useTenantId.ts:16`  
**Line:** 16  
**Description:** Hook returns tenantId but doesn't validate that it's a valid tenantId format or exists.  
**Impact:**
- Invalid tenantId might be used in API calls
- Errors occur at API level
- No early validation
**Fix Recommendation:**
- Validate tenantId format (e.g., TNT-XXX)
- Optionally validate tenant exists (API call)
- Return error state if invalid
- Show error in UI

---

## Summary - Module 2

**Total Tenant Isolation Issues Found:** 12
- **CRITICAL:** 1 (TENANT-004)
- **HIGH:** 5
- **MEDIUM:** 5
- **LOW:** 1

**Key Areas of Concern:**
1. Hardcoded default tenantId (CRITICAL)
2. Inconsistent tenantId extraction (HIGH)
3. Body tenantId can override JWT (HIGH)
4. No tenant validation before access (HIGH)
5. Connection pool key missing username (MEDIUM)

---

*Analysis continues with remaining modules...*


