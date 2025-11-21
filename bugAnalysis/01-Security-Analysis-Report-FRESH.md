# Security Analysis Report - Fresh Analysis
**Generated:** Fresh manual analysis
**Status:** In Progress

---

## Module 1: Authentication & Security Foundation

### Files Analyzed
1. `app/api/auth/login/route.ts`
2. `app/api/auth/verify-otp/route.ts`
3. `lib/utils/jwt.ts`
4. `lib/store/authStore.ts`
5. `lib/utils/api-client.ts`
6. `lib/utils/auth-middleware.ts`
7. `lib/db/saas-db.ts`
8. `lib/utils/auth-helper.ts`

---

### SEC-001: Plain Text Password Storage and Comparison
**Severity:** CRITICAL  
**Category:** Authentication, Security  
**File:** `app/api/auth/login/route.ts:36`  
**Line:** 36  
**Description:** Passwords are stored and compared in plain text. No hashing or encryption.  
**Code:**
```typescript
if (user.password !== password) {
  return NextResponse.json(...);
}
```
**Impact:**
- Anyone with database access can see all passwords
- Passwords visible in database queries
- No protection against password leaks
- Violates security best practices
**Fix Recommendation:**
- Use bcrypt or argon2 for password hashing
- Hash passwords on user creation
- Compare hashed passwords on login
- Never store plain text passwords

---

### SEC-002: Hardcoded OTP Bypass
**Severity:** CRITICAL  
**Category:** Authentication, Security  
**File:** `app/api/auth/verify-otp/route.ts:6,15`  
**Lines:** 6, 15  
**Description:** OTP is hardcoded to '123456'. Any user can bypass OTP verification.  
**Code:**
```typescript
const DEMO_OTP = '123456';
// ...
if (otp !== DEMO_OTP) {
  return NextResponse.json(...);
}
```
**Impact:**
- Complete bypass of two-factor authentication
- Any attacker can login with any email/password if they know OTP
- No actual security from OTP mechanism
**Fix Recommendation:**
- Implement real OTP generation (crypto.randomInt)
- Store OTP in database with expiration (5 minutes)
- Send OTP via email/SMS service
- Add rate limiting (5 attempts per 15 minutes)
- Remove hardcoded OTP

---

### SEC-003: Weak JWT Secret with Fallback
**Severity:** HIGH  
**Category:** JWT Security  
**File:** `lib/utils/jwt.ts:4`  
**Line:** 4  
**Description:** JWT secret has a weak default fallback if environment variable not set.  
**Code:**
```typescript
const JWT_SECRET = process.env.JWT_SECRET || 'wondersys-erp-secret-key-change-in-production';
```
**Impact:**
- If JWT_SECRET not set, uses predictable default
- Tokens can be forged if secret is known
- Security vulnerability
**Fix Recommendation:**
- Require JWT_SECRET environment variable
- Throw error if not set
- Use strong random secret in production
- Never use default fallback

---

### SEC-004: No JWT Token Refresh Mechanism
**Severity:** HIGH  
**Category:** Session Management  
**File:** `lib/utils/jwt.ts:5`, `app/api/auth/verify-otp/route.ts:61`  
**Lines:** 5, 61  
**Description:** JWT expires in 8 hours with no refresh mechanism. Users must re-login.  
**Code:**
```typescript
const JWT_EXPIRY = '8h'; // 8 hours
expiresAt.setHours(expiresAt.getHours() + 8);
```
**Impact:**
- Poor user experience (forced re-login every 8 hours)
- No automatic token refresh
- Users lose work if token expires
**Fix Recommendation:**
- Implement refresh token mechanism
- Short-lived access tokens (15-30 minutes)
- Long-lived refresh tokens (7-30 days)
- Auto-refresh on token expiry
- Store refresh tokens securely

---

### SEC-005: JWT Token Stored in localStorage - XSS Vulnerability
**Severity:** HIGH  
**Category:** Session Storage, XSS  
**File:** `lib/store/authStore.ts:98`, `lib/utils/api-client.ts:8`  
**Lines:** 98, 8  
**Description:** JWT token is stored in localStorage, vulnerable to XSS attacks.  
**Code:**
```typescript
name: 'wondersys-auth-storage', // Stored in localStorage
const storage = localStorage.getItem('wondersys-auth-storage');
```
**Impact:**
- XSS attacks can steal tokens from localStorage
- Malicious scripts can access tokens
- Tokens persist even after browser close
- Security vulnerability
**Fix Recommendation:**
- Use httpOnly cookies for tokens
- Store tokens in memory only
- Use secure, httpOnly, SameSite cookies
- Implement CSRF protection

---

### SEC-006: Client-Side Token Expiration Check
**Severity:** MEDIUM  
**Category:** Security  
**File:** `lib/utils/api-client.ts:44-59`  
**Lines:** 44-59  
**Description:** Token expiration is checked client-side, can be bypassed.  
**Code:**
```typescript
const payload = JSON.parse(atob(token.split('.')[1]));
const expiresAt = payload.exp * 1000;
if (now >= expiresAt) {
  // Client-side check
}
```
**Impact:**
- Client-side checks can be bypassed
- Malicious users can modify expiration
- Should be validated server-side
**Fix Recommendation:**
- Always validate token expiration server-side
- Remove client-side expiration check
- Server should reject expired tokens
- Client check is only for UX, not security

---

### SEC-007: No Rate Limiting on Login/OTP
**Severity:** MEDIUM  
**Category:** Security, Brute Force  
**File:** `app/api/auth/login/route.ts`, `app/api/auth/verify-otp/route.ts`  
**Description:** No rate limiting on login or OTP verification endpoints.  
**Impact:**
- Vulnerable to brute force attacks
- Attackers can try unlimited passwords
- Attackers can try unlimited OTPs
- No protection against automated attacks
**Fix Recommendation:**
- Implement rate limiting (5 attempts per 15 minutes)
- Use Redis or in-memory store for rate limits
- Lock account after multiple failures
- Add CAPTCHA after failed attempts

---

### SEC-008: No Input Sanitization on Auth
**Severity:** MEDIUM  
**Category:** Input Validation, Security  
**File:** `app/api/auth/login/route.ts:8`, `app/api/auth/verify-otp/route.ts:12`  
**Lines:** 8, 12  
**Description:** Email, password, and OTP are accepted without sanitization.  
**Code:**
```typescript
const { email, password } = await request.json();
const { email, otp } = await request.json();
// No sanitization
```
**Impact:**
- Potential for injection attacks
- No validation of input format
- Malicious input could cause issues
**Fix Recommendation:**
- Validate email format
- Sanitize all inputs
- Use Zod or similar for validation
- Limit input length

---

### SEC-009: Error Messages Leak Information
**Severity:** LOW  
**Category:** Information Disclosure  
**File:** `app/api/auth/login/route.ts:22,30,38`  
**Lines:** 22, 30, 38  
**Description:** Error messages reveal whether email exists or account is locked.  
**Code:**
```typescript
if (!user) {
  return NextResponse.json({ message: 'Invalid email or password' }, { status: 401 });
}
if (user.status !== 'active') {
  return NextResponse.json({ message: 'Your account has been locked' }, { status: 403 });
}
```
**Impact:**
- Attackers can enumerate valid emails
- Different messages reveal account status
- Information disclosure
**Fix Recommendation:**
- Use generic error messages
- Same message for invalid email/password
- Don't reveal account status
- Log details server-side only

---

### SEC-010: Hardcoded Default TenantId
**Severity:** CRITICAL  
**Category:** Tenant Isolation, Security  
**File:** `lib/utils/auth-helper.ts:16`  
**Line:** 16  
**Description:** Returns hardcoded 'TNT-001' if tenantId not found. Massive data leakage risk.  
**Code:**
```typescript
// Default for testing
return 'TNT-001';
```
**Impact:**
- If tenantId not found, defaults to 'TNT-001'
- Users could access wrong tenant's data
- Massive data leakage risk
- Security vulnerability
**Fix Recommendation:**
- Never default to a tenantId
- Return null or error if tenantId not found
- Require explicit tenantId
- Remove hardcoded default

---

### SEC-011: Database Passwords Stored in Plain Text
**Severity:** CRITICAL  
**Category:** Data Security  
**File:** `lib/db/saas-db.ts:25,150`  
**Lines:** 25, 150  
**Description:** Tenant database passwords are stored in plain text in SAAS database.  
**Code:**
```typescript
db_password VARCHAR(255), // Plain text
db_password = ${tenant.dbPassword}, // Stored as-is
```
**Impact:**
- Database passwords visible in database
- Anyone with SAAS DB access can see all tenant DB passwords
- Passwords visible in API responses
- Critical security vulnerability
**Fix Recommendation:**
- Encrypt passwords before storage
- Use encryption library (crypto, bcrypt)
- Decrypt on retrieval
- Never return passwords in API responses
- Use environment variables or secrets manager

---

### SEC-012: Session Not Cleared on 401
**Severity:** MEDIUM  
**Category:** Session Management  
**File:** `lib/utils/api-client.ts:115-124`  
**Lines:** 115-124  
**Description:** Session cleared only if window is defined. May not work in all contexts.  
**Code:**
```typescript
if (response.status === 401) {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('wondersys-auth-storage');
  }
}
```
**Impact:**
- Session may not be cleared in all contexts
- Expired tokens may persist
- Security issue
**Fix Recommendation:**
- Ensure session cleared in all contexts
- Add server-side session invalidation
- Clear cookies if using cookies
- Handle all edge cases

---

## Summary - Module 1

**Total Security Issues Found:** 12
- **CRITICAL:** 4 (SEC-001, SEC-002, SEC-010, SEC-011)
- **HIGH:** 3 (SEC-003, SEC-004, SEC-005)
- **MEDIUM:** 4 (SEC-006, SEC-007, SEC-008, SEC-012)
- **LOW:** 1 (SEC-009)

**Key Areas of Concern:**
1. Plain text passwords (CRITICAL)
2. Hardcoded OTP (CRITICAL)
3. Hardcoded default tenantId (CRITICAL)
4. Database passwords in plain text (CRITICAL)
5. JWT in localStorage (HIGH)
6. No token refresh (HIGH)
7. Weak JWT secret (HIGH)

---

## Module 2: Multi-Tenant Architecture

### Files Analyzed
1. `lib/db/db.ts`
2. `lib/db/tenant-db.ts`
3. `app/api/super-admin/tenants/route.ts`

---

### SEC-013: Tenant Database Config Not Cached
**Severity:** MEDIUM  
**Category:** Performance, Multi-Tenant  
**File:** `lib/db/db.ts:6-11`  
**Lines:** 6-11  
**Description:** Tenant database config is queried from SAAS DB on every request. No caching.  
**Code:**
```typescript
export async function getTenantDbConfig(tenantId: string) {
  const result = await sql`
    SELECT db_host, db_name, db_username, db_password, db_port 
    FROM tenants 
    WHERE tenant_id = ${tenantId}
  `;
  // Queried on every request
}
```
**Impact:**
- Extra database query on every tenant request
- Performance overhead
- Higher database load
**Fix Recommendation:**
- Cache tenant config in memory (Redis or Map)
- TTL: 5-10 minutes
- Invalidate cache on tenant update
- Fallback to DB if cache miss

---

### SEC-014: Connection Pool Key Missing Username
**Severity:** MEDIUM  
**Category:** Multi-Tenant, Data Isolation  
**File:** `lib/db/tenant-db.ts:18`  
**Line:** 18  
**Description:** Connection pool key doesn't include username. If two tenants use same host/port/db but different users, they share pool.  
**Code:**
```typescript
const poolKey = `${config.dbHost}:${config.dbPort || 3306}:${config.dbName}`;
// Missing: config.dbUsername
```
**Impact:**
- Two tenants with same host/db but different users could share pool
- Potential connection mix-up
- Data isolation risk
**Fix Recommendation:**
- Include username in pool key
- Use: `${config.dbHost}:${config.dbPort}:${config.dbName}:${config.dbUsername}`

---

### SEC-015: No Validation of Tenant Database Credentials
**Severity:** HIGH  
**Category:** Input Validation, Multi-Tenant  
**File:** `app/api/super-admin/tenants/route.ts:98-111`  
**Lines:** 98-111  
**Description:** When creating tenant, database credentials are accepted without validation.  
**Code:**
```typescript
const saved = await saasDb.createTenant({
  dbHost: body.dbHost,
  dbName: body.dbName,
  dbUsername: body.dbUsername,
  dbPassword: body.dbPassword,
  // No validation that credentials work
});
```
**Impact:**
- Can save invalid database credentials
- Errors only discovered when trying to use tenant
- Poor user experience
- Wasted resources
**Fix Recommendation:**
- Test database connection before saving
- Validate credentials are correct
- Return error if connection fails
- Test connection on tenant update too

---

### SEC-016: Super Admin Can Access Any Tenant Without Validation
**Severity:** MEDIUM  
**Category:** Tenant Isolation  
**File:** `lib/utils/auth-middleware.ts:63-68`  
**Lines:** 63-68  
**Description:** Super admin can access any tenant without checking if tenant exists or is active.  
**Code:**
```typescript
export function canAccessTenant(user: JWTPayload, tenantId: string): boolean {
  if (user.role === 'super_admin') return true;
  return user.tenantId === tenantId;
}
```
**Impact:**
- Super admin can attempt to access non-existent tenants
- Super admin can access inactive tenants
- No validation of tenant status
**Fix Recommendation:**
- Check tenant exists before allowing access
- Check tenant status is 'active'
- Return error if tenant not found or inactive
- Even for super admin, validate tenant exists

---

### SEC-017: Database Passwords Returned in API Response
**Severity:** CRITICAL  
**Category:** Data Security  
**File:** `app/api/super-admin/tenants/route.ts:19,115`  
**Lines:** 19, 115  
**Description:** Database passwords are included in API response when fetching tenants.  
**Code:**
```typescript
function mapTenantResponse(t: any) {
  return {
    dbPassword: t.db_password, // Password exposed!
  };
}
```
**Impact:**
- Database passwords visible in API responses
- Anyone with super admin access can see all passwords
- Critical security vulnerability
**Fix Recommendation:**
- Never return passwords in API responses
- Remove dbPassword from mapTenantResponse
- Only return password on creation (one-time)
- Use separate endpoint for password updates if needed

---

## Summary - Module 2

**Total Security Issues Found:** 5
- **CRITICAL:** 1 (SEC-017 - Passwords in API response)
- **HIGH:** 1 (SEC-015 - No credential validation)
- **MEDIUM:** 3 (SEC-013, SEC-014, SEC-016)

---

## Module 3: Orders Module - Tenant Isolation Issues

### Files Analyzed
1. `app/api/orders/customer-orders/route.ts`
2. `app/api/orders/customer-orders/[id]/route.ts`

---

### SEC-018: Customer Orders GET Doesn't Use JWT TenantId
**Severity:** HIGH  
**Category:** Tenant Isolation  
**File:** `app/api/orders/customer-orders/route.ts:17`  
**Line:** 17  
**Description:** GET route only extracts tenantId from query params, not from JWT token.  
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

### SEC-019: Customer Orders POST Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation  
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
- Only allow body.tenantId for super_admin with explicit validation

---

### SEC-020: Customer Orders PUT Allows Body TenantId Override
**Severity:** HIGH  
**Category:** Tenant Isolation  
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

*Analysis continues with remaining modules...*

