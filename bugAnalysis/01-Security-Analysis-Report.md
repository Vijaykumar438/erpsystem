# Security Analysis Report
**Generated:** Comprehensive Principal-Level Analysis
**Status:** In Progress - Module 1 Complete

---

## Executive Summary

This report documents all security-related bugs, vulnerabilities, and issues found during comprehensive analysis of the ERP system. Analysis is performed module-by-module with equal priority to all files.

---

## Module 1: Authentication & Security Foundation

### Files Analyzed
1. `app/api/auth/login/route.ts`
2. `app/api/auth/verify-otp/route.ts`
3. `lib/utils/jwt.ts`
4. `lib/utils/auth-middleware.ts`
5. `lib/utils/api-client.ts`
6. `lib/store/authStore.ts`
7. `lib/utils/protect-api.ts`
8. `app/(auth)/login/page.tsx`

---

### SEC-001: Plain Text Password Storage and Comparison
**Severity:** CRITICAL  
**Category:** Authentication  
**File:** `app/api/auth/login/route.ts:36`  
**Line:** 36  
**Description:** Password comparison is done in plain text without hashing. Passwords are stored and compared as plain text strings.  
**Code:**
```typescript
if (user.password !== password) {
  return NextResponse.json(
    { success: false, message: 'Invalid email or password. Please try again.' },
    { status: 401 }
  );
}
```
**Impact:** 
- Passwords stored in plain text in database
- Anyone with database access can see all passwords
- No protection against password leaks
- Violates security best practices
**Fix Recommendation:** 
- Use bcrypt or argon2 for password hashing
- Hash passwords on user creation/update
- Compare hashed password with bcrypt.compare()
- Add password complexity requirements

---

### SEC-002: Hardcoded OTP - Security Bypass Vulnerability
**Severity:** CRITICAL  
**Category:** Authentication, Dummy Functionality  
**File:** `app/api/auth/verify-otp/route.ts:6,15`  
**Lines:** 6, 15  
**Description:** OTP is hardcoded to '123456'. Any user can bypass OTP verification by entering this code.  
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
- Any attacker can login with any email/password if they know OTP is 123456
- No actual security from OTP mechanism
- Documented in UI (line 194 of login page) making it public knowledge
**Fix Recommendation:**
- Implement real OTP generation and storage
- Use time-based OTP (TOTP) or SMS/Email OTP
- Store OTP in database with expiration
- Remove hardcoded OTP before production
- Remove OTP from UI demo credentials display

---

### SEC-003: Weak JWT Secret with Fallback
**Severity:** HIGH  
**Category:** JWT Security  
**File:** `lib/utils/jwt.ts:4`  
**Line:** 4  
**Description:** JWT_SECRET has a weak default fallback value that is predictable and documented in code.  
**Code:**
```typescript
const JWT_SECRET = process.env.JWT_SECRET || 'wondersys-erp-secret-key-change-in-production';
```
**Impact:**
- If JWT_SECRET env var not set, uses predictable default
- Anyone with code access knows the secret
- Can forge JWT tokens
- Tokens can be decoded and re-signed
**Fix Recommendation:**
- Remove default fallback
- Throw error if JWT_SECRET not configured
- Use strong, randomly generated secret (min 32 characters)
- Rotate secrets periodically
- Never commit secrets to code

---

### SEC-004: No JWT Token Refresh Mechanism
**Severity:** HIGH  
**Category:** Session Management  
**File:** `lib/utils/jwt.ts:5`, `app/api/auth/verify-otp/route.ts:61`  
**Lines:** Multiple  
**Description:** JWT tokens have 8-hour expiration with no refresh mechanism. Users must re-login after expiration.  
**Code:**
```typescript
const JWT_EXPIRY = '8h'; // 8 hours
expiresAt.setHours(expiresAt.getHours() + 8); // 8 hours
```
**Impact:**
- Poor user experience (forced re-login every 8 hours)
- No way to extend session without re-authentication
- Long-lived tokens increase risk if compromised
- No sliding session expiration
**Fix Recommendation:**
- Implement refresh token mechanism
- Use shorter access token (15-30 minutes)
- Longer refresh token (7-30 days)
- Store refresh tokens securely (httpOnly cookies or secure storage)
- Implement token rotation

---

### SEC-005: JWT Token Stored in localStorage - XSS Vulnerability
**Severity:** HIGH  
**Category:** Session Storage Security  
**File:** `lib/store/authStore.ts:98`, `lib/utils/api-client.ts:8`  
**Lines:** Multiple  
**Description:** JWT tokens are stored in localStorage which is vulnerable to XSS attacks.  
**Code:**
```typescript
// authStore.ts
name: 'wondersys-auth-storage', // Stored in localStorage

// api-client.ts
const storage = localStorage.getItem('wondersys-auth-storage');
```
**Impact:**
- XSS attacks can steal tokens from localStorage
- Tokens accessible to any JavaScript running on page
- No httpOnly protection
- Tokens persist even after browser close
**Fix Recommendation:**
- Use httpOnly cookies for token storage
- Implement CSRF protection if using cookies
- Consider sessionStorage for shorter-lived tokens
- Add Content Security Policy (CSP) headers
- Sanitize all user inputs to prevent XSS

---

### SEC-006: Complex Token Extraction Logic - Fragile Implementation
**Severity:** MEDIUM  
**Category:** API Client Security  
**File:** `lib/utils/api-client.ts:14-42`  
**Lines:** 14-42  
**Description:** Token extraction from localStorage has multiple fallback paths with complex Zustand persist structure parsing. If Zustand changes storage format, extraction fails silently.  
**Code:**
```typescript
// Try Zustand persist structure first (most common)
if (parsed.state?.session?.token) {
  token = parsed.state.session.token;
}
// Fallback: direct session access
else if (parsed.session?.token) {
  token = parsed.session.token;
}
// Fallback: direct token
else if (parsed.token) {
  token = parsed.token;
}
```
**Impact:**
- Fragile code that breaks if Zustand changes format
- Silent failures (returns null, logs warning)
- Multiple code paths increase maintenance burden
- No validation of token structure
**Fix Recommendation:**
- Standardize on single storage format
- Add validation for token structure
- Throw errors instead of silent failures
- Add unit tests for token extraction
- Consider using Zustand's built-in token access

---

### SEC-007: Client-Side Token Expiration Check Can Be Bypassed
**Severity:** MEDIUM  
**Category:** Token Validation  
**File:** `lib/utils/api-client.ts:44-59`  
**Lines:** 44-59  
**Description:** Token expiration is checked client-side by decoding JWT payload. This can be bypassed by modifying client code.  
**Code:**
```typescript
const payload = JSON.parse(atob(token.split('.')[1]));
const expiresAt = payload.exp * 1000;
if (now >= expiresAt) {
  // Clear expired session
}
```
**Impact:**
- Client-side checks can be bypassed
- Malicious users can modify expiration check
- Should rely on server-side validation only
**Fix Recommendation:**
- Remove client-side expiration check (redundant)
- Always validate token expiration server-side
- Server should reject expired tokens regardless of client check
- Client check is only for UX (showing expired message)

---

### SEC-008: No Input Validation on Login Endpoint
**Severity:** MEDIUM  
**Category:** Input Validation  
**File:** `app/api/auth/login/route.ts:8`  
**Line:** 8  
**Description:** Email and password are extracted from request body without validation of format, length, or content.  
**Code:**
```typescript
const { email, password } = await request.json();
// No validation before use
```
**Impact:**
- SQL injection risk (though using parameterized queries)
- No protection against extremely long inputs
- No email format validation
- No password strength validation
- Potential for DoS with large payloads
**Fix Recommendation:**
- Validate email format (regex or library)
- Validate password length (min/max)
- Sanitize inputs
- Add rate limiting
- Use Zod or similar for schema validation

---

### SEC-009: No Rate Limiting on Authentication Endpoints
**Severity:** MEDIUM  
**Category:** DoS Protection  
**File:** `app/api/auth/login/route.ts`, `app/api/auth/verify-otp/route.ts`  
**Lines:** Multiple  
**Description:** Login and OTP verification endpoints have no rate limiting, allowing brute force attacks.  
**Impact:**
- Brute force password attacks possible
- OTP brute force attacks possible
- DoS attacks possible
- Database load from excessive requests
**Fix Recommendation:**
- Implement rate limiting (e.g., 5 attempts per 15 minutes per IP)
- Use Redis or similar for rate limit tracking
- Lock account after N failed attempts
- Add CAPTCHA after multiple failures
- Log suspicious activity

---

### SEC-010: User Status Not Re-checked After OTP Verification
**Severity:** MEDIUM  
**Category:** Authorization  
**File:** `app/api/auth/verify-otp/route.ts:30-37`  
**Lines:** 30-37  
**Description:** After OTP verification, code doesn't re-check if user status is still 'active'. User could be deactivated between login and OTP verification.  
**Code:**
```typescript
const dbUser = await saasDb.getUserByEmail(email);
if (!dbUser) {
  return NextResponse.json(...);
}
// Missing: Check if dbUser.status === 'active'
```
**Impact:**
- Deactivated users might still get authenticated
- Race condition: admin deactivates user, but user completes OTP
- Security gap in authorization flow
**Fix Recommendation:**
- Re-check user status before generating token
- Return error if user is not active
- Add status check: `if (dbUser.status !== 'active') { return error; }`

---

### SEC-011: Error Messages Leak Information
**Severity:** LOW  
**Category:** Information Disclosure  
**File:** `app/api/auth/login/route.ts:22,38`  
**Lines:** 22, 38  
**Description:** Error messages are identical for "user not found" and "wrong password", but implementation details might leak information through timing.  
**Code:**
```typescript
if (!user) {
  return NextResponse.json(
    { success: false, message: 'Invalid email or password. Please try again.' },
    { status: 401 }
  );
}
// ...
if (user.password !== password) {
  return NextResponse.json(
    { success: false, message: 'Invalid email or password. Please try again.' },
    { status: 401 }
  );
}
```
**Impact:**
- Timing attacks might reveal if user exists
- Database query timing differs for existing vs non-existing users
- Could enumerate valid email addresses
**Fix Recommendation:**
- Use constant-time password comparison
- Add artificial delay to prevent timing attacks
- Consider rate limiting per email address
- Log all login attempts for monitoring

---

### SEC-012: Session Check in Login Page Has Race Condition
**Severity:** MEDIUM  
**Category:** Session Management  
**File:** `app/(auth)/login/page.tsx:22-27`  
**Lines:** 22-27  
**Description:** useEffect dependency array includes `checkSession` function which may change reference, causing unnecessary re-renders or missed checks.  
**Code:**
```typescript
useEffect(() => {
  if (checkSession()) {
    router.push('/dashboard');
  }
}, [session, router, checkSession]); // checkSession is a function reference
```
**Impact:**
- Potential infinite loop if checkSession reference changes
- Unnecessary redirects
- Race conditions with session state
**Fix Recommendation:**
- Remove checkSession from dependencies
- Use session state directly
- Add proper cleanup
- Consider using useMemo for session check

---

### SEC-013: No CSRF Protection
**Severity:** MEDIUM  
**Category:** CSRF Protection  
**File:** All API routes  
**Description:** No CSRF token validation on state-changing operations.  
**Impact:**
- Cross-site request forgery attacks possible
- Malicious sites can trigger actions on behalf of authenticated users
- No protection against unauthorized state changes
**Fix Recommendation:**
- Implement CSRF tokens for state-changing operations
- Use SameSite cookie attribute
- Validate Origin/Referer headers
- Use double-submit cookie pattern

---

### SEC-014: OTP Attempts Counter Not Persisted
**Severity:** MEDIUM  
**Category:** Brute Force Protection  
**File:** `app/(auth)/login/page.tsx:18,61,75`  
**Lines:** 18, 61, 75  
**Description:** OTP attempt counter is stored in component state, not persisted. Refreshing page resets counter.  
**Code:**
```typescript
const [otpAttempts, setOtpAttempts] = useState(0);
// ...
if (otpAttempts >= 3) {
  message.error('Too many failed attempts...');
}
```
**Impact:**
- Users can bypass attempt limit by refreshing page
- No server-side tracking of OTP attempts
- Brute force attacks possible
**Fix Recommendation:**
- Track OTP attempts server-side (database or Redis)
- Lock account/IP after N failed attempts
- Persist attempt count with expiration
- Add exponential backoff

---

### SEC-015: No Password Reset Functionality
**Severity:** LOW  
**Category:** Feature Gap  
**File:** `app/(auth)/login/page.tsx:160`  
**Line:** 160  
**Description:** "Forgot Password?" link exists in UI but has no functionality (href="#").  
**Code:**
```typescript
<a href="#" className="text-blue-600 hover:text-blue-700">
  Forgot Password?
</a>
```
**Impact:**
- Users cannot reset forgotten passwords
- Poor user experience
- Security risk if users share passwords
**Fix Recommendation:**
- Implement password reset flow
- Send reset link via email
- Use secure tokens with expiration
- Require current password for change

---

### SEC-016: protect-api.ts TenantId Extraction Has Race Condition
**Severity:** MEDIUM  
**Category:** Multi-Tenant Security  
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
**Fix Recommendation:**
- Read body once and pass to handler
- Use request.clone() if needed
- Standardize on query params or body, not both
- Document tenantId extraction pattern

---

### SEC-017: No Audit Logging for Authentication Events
**Severity:** MEDIUM  
**Category:** Audit Trail  
**File:** `app/api/auth/login/route.ts`, `app/api/auth/verify-otp/route.ts`  
**Description:** Login and OTP verification events are not logged to audit trail.  
**Impact:**
- No record of authentication attempts
- Cannot track suspicious login patterns
- No compliance audit trail
- Cannot investigate security incidents
**Fix Recommendation:**
- Log all login attempts (success and failure)
- Log OTP verification attempts
- Include IP address, user agent, timestamp
- Log to audit_log table
- Alert on suspicious patterns

---

## Summary - Module 1

**Total Security Issues Found:** 17
- **CRITICAL:** 2
- **HIGH:** 4
- **MEDIUM:** 9
- **LOW:** 2

**Key Areas of Concern:**
1. Plain text password storage (CRITICAL)
2. Hardcoded OTP bypass (CRITICAL)
3. JWT token storage in localStorage (HIGH)
4. No token refresh mechanism (HIGH)
5. Weak JWT secret (HIGH)
6. No rate limiting (MEDIUM)
7. Missing input validation (MEDIUM)
8. No CSRF protection (MEDIUM)

---

## Module 2: Multi-Tenant Architecture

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

### SEC-018: Database Passwords Stored in Plain Text
**Severity:** CRITICAL  
**Category:** Data Security  
**File:** `lib/db/saas-db.ts:25,150`, `app/(dashboard)/super-admin/tenants/page.tsx:766`  
**Lines:** Multiple  
**Description:** Tenant database passwords are stored in plain text in the SAAS database. Passwords are visible in API responses and can be seen by anyone with database access.  
**Code:**
```typescript
// saas-db.ts - password stored as-is
db_password VARCHAR(255),
// ...
db_password: ${tenant.dbPassword}, // No encryption
```
**Impact:**
- Database passwords exposed in database
- Anyone with SAAS DB access can see all tenant DB passwords
- Passwords visible in API responses (though masked in UI)
- No encryption at rest
**Fix Recommendation:**
- Encrypt passwords before storing (use AES-256 or similar)
- Use environment variables or secret management service
- Never return passwords in API responses
- Use key rotation for encryption keys

---

### SEC-019: Hardcoded Default TenantId in auth-helper.ts
**Severity:** HIGH  
**Category:** Multi-Tenant Security  
**File:** `lib/utils/auth-helper.ts:16`  
**Line:** 16  
**Description:** Function returns hardcoded 'TNT-001' as default if tenantId not found. This is a security vulnerability.  
**Code:**
```typescript
// Default for testing
return 'TNT-001';
```
**Impact:**
- All requests without tenantId default to TNT-001
- Can cause data leakage to wrong tenant
- Testing code left in production
- Bypasses tenant isolation
**Fix Recommendation:**
- Remove default value
- Return null and handle error
- Require tenantId for all tenant-scoped operations
- Never default to a real tenant ID

---

### SEC-020: No Validation of Tenant Database Credentials
**Severity:** HIGH  
**Category:** Input Validation  
**File:** `app/api/super-admin/tenants/route.ts:98-111`  
**Lines:** 98-111  
**Description:** When creating/updating tenant, database credentials are accepted without validation. No check if credentials are valid or if database exists.  
**Code:**
```typescript
const saved = await saasDb.createTenant({
  dbHost: body.dbHost,
  dbName: body.dbName,
  dbUsername: body.dbUsername,
  dbPassword: body.dbPassword, // No validation
  // ...
});
```
**Impact:**
- Invalid credentials can be saved
- System will fail when trying to connect
- No way to verify credentials before saving
- Poor user experience
**Fix Recommendation:**
- Validate credentials before saving
- Test connection during create/update
- Provide connection test endpoint (exists but not mandatory)
- Show validation errors to user

---

### SEC-021: Tenant Database Config Not Cached - Performance and Security
**Severity:** MEDIUM  
**Category:** Performance, Security  
**File:** `lib/db/db.ts:6-25`  
**Lines:** 6-25  
**Description:** Every API request queries SAAS database for tenant config. No caching means repeated database queries and potential for connection exhaustion.  
**Code:**
```typescript
export async function getTenantDbConfig(tenantId: string) {
  const result = await sql`
    SELECT db_host, db_name, db_username, db_password, db_port 
    FROM tenants 
    WHERE tenant_id = ${tenantId}
  `;
  // No caching
}
```
**Impact:**
- Performance degradation (extra DB query per request)
- Increased load on SAAS database
- Slower response times
- Potential for connection pool exhaustion
**Fix Recommendation:**
- Add in-memory cache with TTL (e.g., 5 minutes)
- Use Redis for distributed caching
- Invalidate cache on tenant update
- Add cache hit/miss metrics

---

### SEC-022: Connection Pool Key Doesn't Include Username
**Severity:** MEDIUM  
**Category:** Database Security  
**File:** `lib/db/tenant-db.ts:18`  
**Line:** 18  
**Description:** Connection pool key only uses host, port, and database name, not username. If two tenants use same host/port/db with different users, they share the same pool.  
**Code:**
```typescript
const poolKey = `${config.dbHost}:${config.dbPort || 3306}:${config.dbName}`;
// Missing: config.dbUsername
```
**Impact:**
- Potential connection pool sharing between tenants
- Security risk if credentials differ
- Incorrect connection reuse
**Fix Recommendation:**
- Include username in pool key
- Use: `${host}:${port}:${dbName}:${username}`
- Ensure unique pools per tenant

---

### SEC-023: No Input Sanitization on Database Credentials
**Severity:** MEDIUM  
**Category:** SQL Injection  
**File:** `app/api/super-admin/tenants/route.ts:104-107`  
**Lines:** 104-107  
**Description:** Database host, name, username, password are accepted from request body without sanitization. While used in connection strings (not SQL), should still validate format.  
**Impact:**
- Potential for injection if credentials used incorrectly
- No validation of host format (IP, domain)
- No validation of database name format
- Could allow malicious input
**Fix Recommendation:**
- Validate host format (IP or domain name)
- Validate database name (alphanumeric, underscore, hyphen)
- Sanitize all inputs
- Use allowlist for valid characters

---

### SEC-024: Super Admin Can Access Any Tenant Without Validation
**Severity:** MEDIUM  
**Category:** Authorization  
**File:** `lib/utils/auth-middleware.ts:63-69`  
**Lines:** 63-69  
**Description:** `canAccessTenant()` returns true for super_admin without checking if tenant exists or is active. Super admin might access non-existent or inactive tenants.  
**Code:**
```typescript
export function canAccessTenant(user: JWTPayload, tenantId: string): boolean {
  if (user.role === 'super_admin') return true; // Always true, no validation
  return user.tenantId === tenantId;
}
```
**Impact:**
- Super admin can access deleted/inactive tenants
- No validation that tenant exists
- Potential for errors when connecting to non-existent tenant DB
**Fix Recommendation:**
- Validate tenant exists before allowing access
- Check tenant status (active/inactive)
- Return appropriate error if tenant not found
- Log super admin tenant access for audit

---

### SEC-025: Tenant Store Persistence Not Cleared on Logout
**Severity:** LOW  
**Category:** Session Management  
**File:** `lib/store/authStore.ts:71-80`, `lib/store/tenantStore.ts`  
**Description:** When user logs out, tenant store (selectedTenantId) persists in localStorage. Next user might see previous user's tenant selection.  
**Impact:**
- Tenant selection leaks between user sessions
- Super admin might see previous admin's tenant selection
- Potential confusion
**Fix Recommendation:**
- Clear tenant store in logout function
- Remove 'wondersys-tenant-storage' on logout
- Reset to null on logout

---

### SEC-026: No Rate Limiting on Tenant Management Operations
**Severity:** MEDIUM  
**Category:** DoS Protection  
**File:** `app/api/super-admin/tenants/route.ts`  
**Description:** Create, update, delete tenant operations have no rate limiting.  
**Impact:**
- DoS attacks possible
- Rapid tenant creation could exhaust resources
- Database connection exhaustion
**Fix Recommendation:**
- Add rate limiting (e.g., 10 operations per minute per user)
- Limit concurrent tenant operations
- Add request throttling

---

## Summary - Module 2

**Total Security Issues Found:** 9
- **CRITICAL:** 1
- **HIGH:** 3
- **MEDIUM:** 4
- **LOW:** 1

**Key Areas of Concern:**
1. Plain text database password storage (CRITICAL)
2. Hardcoded default tenantId (HIGH)
3. No credential validation (HIGH)
4. Connection pool key missing username (MEDIUM)
5. No caching of tenant config (MEDIUM)

---

*Analysis continues with remaining modules...*

