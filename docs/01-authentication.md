# Authentication & Authorization

> **Complete authentication flow, JWT tokens, session management, and role-based access control**

## 📋 Table of Contents

1. [Authentication Flow](#authentication-flow)
2. [JWT Token Structure](#jwt-token-structure)
3. [Session Management](#session-management)
4. [Role-Based Access Control](#role-based-access-control)
5. [API Protection](#api-protection)
6. [Error Handling](#error-handling)

---

## Authentication Flow

### Complete Login Sequence

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant Login_API
    participant SAAS_DB
    participant OTP_API
    participant JWT_Generator
    participant Auth_Store
    participant LocalStorage
    
    User->>Frontend: Enter email & password
    Frontend->>Login_API: POST /api/auth/login<br/>{email, password}
    
    Login_API->>SAAS_DB: SELECT * FROM users<br/>WHERE email = ?
    SAAS_DB-->>Login_API: User record
    
    alt User Not Found
        Login_API-->>Frontend: 401 {success: false, message: "Invalid email or password"}
    else User Status !== 'active'
        Login_API-->>Frontend: 403 {success: false, message: "Account locked"}
    else Password Mismatch
        Login_API-->>Frontend: 401 {success: false, message: "Invalid email or password"}
    else Success
        Login_API->>SAAS_DB: SELECT * FROM tenants<br/>WHERE tenant_id = ?
        SAAS_DB-->>Login_API: Tenant record
        
        Login_API-->>Frontend: {<br/>  success: true,<br/>  requiresOtp: true,<br/>  message: "OTP sent to email",<br/>  email: "user@example.com",<br/>  tenantName: "Company Name"<br/>}
    end
    
    Frontend->>User: Display OTP input form
    User->>Frontend: Enter OTP
    Frontend->>OTP_API: POST /api/auth/verify-otp<br/>{email, otp}
    
    OTP_API->>SAAS_DB: SELECT * FROM users<br/>WHERE email = ?
    SAAS_DB-->>OTP_API: User record
    
    OTP_API->>OTP_API: Verify OTP (demo: any OTP works)
    OTP_API->>JWT_Generator: Generate JWT token<br/>{userId, email, fullName, role, tenantId, tenantName}
    JWT_Generator-->>OTP_API: JWT token string
    
    OTP_API->>OTP_API: Create session object<br/>{user, token, expiresAt}
    OTP_API-->>Frontend: {<br/>  success: true,<br/>  session: {<br/>    user: {...},<br/>    token: "jwt_token_string",<br/>    expiresAt: "2025-01-18T10:00:00Z"<br/>  }<br/>}
    
    Frontend->>Auth_Store: login() - Store session
    Auth_Store->>LocalStorage: Save to 'wondersys-auth-storage'
    Auth_Store->>Frontend: Update isAuthenticated = true
    
    Frontend->>Frontend: Redirect to /dashboard
```

### Login State Machine

```mermaid
stateDiagram-v2
    [*] --> Idle: Initial State
    
    Idle --> LoginRequest: User submits credentials
    LoginRequest --> Validating: API call in progress
    
    Validating --> OTPRequired: Credentials valid
    Validating --> LoginError: Invalid credentials
    Validating --> AccountLocked: User inactive
    
    LoginError --> Idle: Retry login
    AccountLocked --> Idle: Contact admin
    
    OTPRequired --> OTPVerification: User enters OTP
    OTPVerification --> ValidatingOTP: API call in progress
    
    ValidatingOTP --> Authenticated: OTP valid
    ValidatingOTP --> OTPError: OTP invalid
    
    OTPError --> OTPRequired: Retry OTP
    
    Authenticated --> SessionActive: Token valid
    Authenticated --> SessionExpired: Token expired
    
    SessionActive --> Authenticated: Continue using app
    SessionActive --> LoggedOut: User logs out
    
    SessionExpired --> Idle: Redirect to login
    LoggedOut --> Idle: Clear session
    
    note right of Authenticated
        Session stored in:
        - Zustand store
        - localStorage
        - JWT in memory
    end note
```

### Login API Endpoint

```mermaid
flowchart TD
    START[POST /api/auth/login] --> VALIDATE{Validate Request Body}
    VALIDATE -->|Missing email/password| ERROR_400[400 Bad Request]
    VALIDATE -->|Valid| QUERY_USER[Query users table<br/>WHERE email = ?]
    
    QUERY_USER --> USER_EXISTS{User Exists?}
    USER_EXISTS -->|No| ERROR_401[401 Invalid credentials]
    USER_EXISTS -->|Yes| CHECK_STATUS{User Status<br/>= 'active'?}
    
    CHECK_STATUS -->|No| ERROR_403[403 Account locked]
    CHECK_STATUS -->|Yes| VERIFY_PASSWORD{Password Match?}
    
    VERIFY_PASSWORD -->|No| ERROR_401
    VERIFY_PASSWORD -->|Yes| GET_TENANT[Get Tenant Info<br/>if tenant_id exists]
    
    GET_TENANT --> SUCCESS["200 Success<br/>&#123;requiresOtp: true, email, tenantName&#125;"]
    
    style ERROR_400 fill:#ffebee
    style ERROR_401 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

---

## JWT Token Structure

### Token Payload

```mermaid
graph TB
    subgraph "JWT Header"
        ALG[alg: 'HS256']
        TYP[typ: 'JWT']
    end
    
    subgraph "JWT Payload"
        USER_ID[userId: string]
        EMAIL[email: string]
        FULL_NAME[fullName: string]
        ROLE["role: 'super_admin' &#124; 'tenant_admin' &#124; 'operator' &#124; 'viewer'"]
        TENANT_ID[tenantId?: string]
        TENANT_NAME[tenantName?: string]
        IAT[iat: timestamp]
        EXP[exp: timestamp]
    end
    
    subgraph "JWT Signature"
        SIGNATURE["HMACSHA256<br/>base64UrlEncode&#40;header&#41; + '.' +<br/>base64UrlEncode&#40;payload&#41; +<br/>secret"]
    end
    
    JWT_TOKEN[JWT Token<br/>Header.Payload.Signature] --> ALG
    JWT_TOKEN --> TYP
    JWT_TOKEN --> USER_ID
    JWT_TOKEN --> EMAIL
    JWT_TOKEN --> FULL_NAME
    JWT_TOKEN --> ROLE
    JWT_TOKEN --> TENANT_ID
    JWT_TOKEN --> TENANT_NAME
    JWT_TOKEN --> IAT
    JWT_TOKEN --> EXP
    JWT_TOKEN --> SIGNATURE
```

### Token Generation Flow

```mermaid
sequenceDiagram
    participant OTP_API
    participant User_Query
    participant Tenant_Query
    participant JWT_Lib
    participant SAAS_DB
    
    OTP_API->>User_Query: SELECT * FROM users<br/>WHERE email = ?
    User_Query->>SAAS_DB: Execute Query
    SAAS_DB-->>User_Query: User record
    
    alt User has tenant_id
        User_Query->>Tenant_Query: SELECT * FROM tenants<br/>WHERE tenant_id = ?
        Tenant_Query->>SAAS_DB: Execute Query
        SAAS_DB-->>Tenant_Query: Tenant record
    end
    
    User_Query->>JWT_Lib: jwt.sign({<br/>  userId: user.user_id,<br/>  email: user.email,<br/>  fullName: user.full_name,<br/>  role: user.role,<br/>  tenantId: user.tenant_id,<br/>  tenantName: tenant?.tenant_name<br/>}, SECRET, {expiresIn: '24h'})
    
    JWT_Lib-->>OTP_API: JWT token string
    
    OTP_API->>OTP_API: Create session object<br/>{<br/>  user: {...},<br/>  token: "jwt_token",<br/>  expiresAt: Date.now() + 24h<br/>}
    
    OTP_API-->>OTP_API: Return session
```

### Token Verification Flow

```mermaid
flowchart TD
    REQUEST[API Request<br/>Authorization: Bearer <token>] --> EXTRACT[Extract token from header]
    EXTRACT --> TOKEN_EXISTS{Token exists?}
    TOKEN_EXISTS -->|No| ERROR_401[401 Unauthorized]
    TOKEN_EXISTS -->|Yes| VERIFY["Verify token signature<br/>jwt.verify&#40;token, SECRET&#41;"]
    
    VERIFY --> TOKEN_VALID{Token valid?}
    TOKEN_VALID -->|No| ERROR_401
    TOKEN_VALID -->|Yes| CHECK_EXP{Token expired?}
    
    CHECK_EXP -->|Yes| ERROR_401
    CHECK_EXP -->|No| EXTRACT_PAYLOAD["Extract payload<br/>&#123;userId, email, role, tenantId&#125;"]
    
    EXTRACT_PAYLOAD --> SUCCESS[Return user payload]
    
    style ERROR_401 fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

---

## Session Management

### Session Storage Architecture

```mermaid
graph TB
    subgraph "Zustand Auth Store"
        SESSION["session: Session &#124; null"]
        IS_AUTH[isAuthenticated: boolean]
        IS_LOADING[isLoading: boolean]
    end
    
    subgraph "Session Object"
        USER[user: AuthUser]
        TOKEN[token: string]
        EXPIRES[expiresAt: string]
    end
    
    subgraph "LocalStorage"
        AUTH_STORAGE[wondersys-auth-storage<br/>JSON stringified]
    end
    
    subgraph "AuthUser Object"
        USER_ID[userId: string]
        EMAIL[email: string]
        FULL_NAME[fullName: string]
        ROLE[role: UserRole]
        TENANT_ID[tenantId?: string]
        TENANT_NAME[tenantName?: string]
    end
    
    SESSION --> USER
    SESSION --> TOKEN
    SESSION --> EXPIRES
    USER --> USER_ID
    USER --> EMAIL
    USER --> FULL_NAME
    USER --> ROLE
    USER --> TENANT_ID
    USER --> TENANT_NAME
    
    SESSION -->|persist| AUTH_STORAGE
    IS_AUTH -->|persist| AUTH_STORAGE
    
    style AUTH_STORAGE fill:#e8f5e9
```

### Session Check Flow

```mermaid
flowchart TD
    APP_LOAD[App Loads] --> CHECK_STORAGE{Check localStorage<br/>for session}
    CHECK_STORAGE -->|No session| UNAUTHENTICATED[isAuthenticated = false<br/>Redirect to /login]
    CHECK_STORAGE -->|Session exists| LOAD_SESSION[Load session from storage]
    
    LOAD_SESSION --> CHECK_EXP{Check expiresAt<br/>vs current time}
    CHECK_EXP -->|Expired| CLEAR_SESSION[Clear session<br/>Remove from storage]
    CLEAR_SESSION --> UNAUTHENTICATED
    
    CHECK_EXP -->|Not expired| SET_AUTH[Set isAuthenticated = true<br/>Set session in store]
    SET_AUTH --> AUTHENTICATED[User authenticated<br/>Access dashboard]
    
    style UNAUTHENTICATED fill:#ffebee
    style AUTHENTICATED fill:#e8f5e9
```

### Session Persistence

```mermaid
sequenceDiagram
    participant Component
    participant Auth_Store
    participant Zustand_Persist
    participant LocalStorage
    participant Browser
    
    Component->>Auth_Store: verifyOtp(email, otp)
    Auth_Store->>Auth_Store: API call to /api/auth/verify-otp
    Auth_Store->>Auth_Store: Receive session object
    Auth_Store->>Auth_Store: set({session, isAuthenticated: true})
    
    Auth_Store->>Zustand_Persist: persist middleware triggered
    Zustand_Persist->>Zustand_Persist: partialize state<br/>{session, isAuthenticated}
    Zustand_Persist->>LocalStorage: setItem('wondersys-auth-storage',<br/>JSON.stringify({session, isAuthenticated}))
    LocalStorage->>Browser: Store in browser localStorage
    
    Note over Auth_Store,Browser: On app reload
    Browser->>LocalStorage: getItem('wondersys-auth-storage')
    LocalStorage-->>Zustand_Persist: Retrieve stored state
    Zustand_Persist->>Zustand_Persist: Parse JSON
    Zustand_Persist->>Auth_Store: Restore state
    Auth_Store->>Auth_Store: checkSession()
    Auth_Store-->>Component: Session restored
```

---

## Role-Based Access Control

### User Roles

```mermaid
graph TB
    subgraph "User Roles"
        SUPER[super_admin<br/>Access all tenants]
        TENANT_ADMIN[tenant_admin<br/>Own tenant only]
        OPERATOR[operator<br/>Own tenant only]
        VIEWER[viewer<br/>Own tenant only<br/>Read-only]
    end
    
    subgraph "Permissions"
        SUPER -->|Full Access| ALL_TENANTS[All Tenant Databases]
        TENANT_ADMIN -->|Full Access| OWN_TENANT[Own Tenant Database]
        OPERATOR -->|Read/Write| OWN_TENANT
        VIEWER -->|Read Only| OWN_TENANT
    end
    
    style SUPER fill:#ffebee
    style TENANT_ADMIN fill:#e8f5e9
    style OPERATOR fill:#e8f5e9
    style VIEWER fill:#fff4e1
```

### Access Control Flow

```mermaid
flowchart TD
    REQUEST[API Request] --> AUTH{Authenticated?}
    AUTH -->|No| ERROR_401[401 Unauthorized]
    AUTH -->|Yes| EXTRACT_USER[Extract user from JWT]
    
    EXTRACT_USER --> CHECK_ROLE{Check User Role}
    CHECK_ROLE -->|super_admin| ALLOW_ALL[Allow access to all tenants]
    CHECK_ROLE -->|tenant_admin| CHECK_TENANT{user.tenantId ===<br/>request.tenantId?}
    CHECK_ROLE -->|operator| CHECK_TENANT
    CHECK_ROLE -->|viewer| CHECK_TENANT
    
    CHECK_TENANT -->|Yes| ALLOW_OWN[Allow access to own tenant]
    CHECK_TENANT -->|No| ERROR_403[403 Forbidden<br/>Cannot access another tenant's data]
    
    ALLOW_ALL --> SUCCESS[200 Success]
    ALLOW_OWN --> SUCCESS
    
    style ERROR_401 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style SUCCESS fill:#e8f5e9
```

### Tenant Access Control Function

```mermaid
flowchart LR
    INPUT[canAccessTenant<br/>user, tenantId] --> CHECK_ROLE{user.role ===<br/>'super_admin'?}
    
    CHECK_ROLE -->|Yes| RETURN_TRUE[Return true<br/>Super admin can access all]
    CHECK_ROLE -->|No| CHECK_TENANT{user.tenantId ===<br/>tenantId?}
    
    CHECK_TENANT -->|Yes| RETURN_TRUE
    CHECK_TENANT -->|No| RETURN_FALSE[Return false<br/>Cannot access other tenant]
    
    style RETURN_TRUE fill:#e8f5e9
    style RETURN_FALSE fill:#ffebee
```

---

## API Protection

### Authentication Middleware Flow

```mermaid
sequenceDiagram
    participant Client
    participant API_Route
    participant Auth_Middleware
    participant JWT_Lib
    participant SAAS_DB
    
    Client->>API_Route: HTTP Request<br/>Authorization: Bearer <token>
    API_Route->>Auth_Middleware: authenticate(request)
    
    Auth_Middleware->>Auth_Middleware: Extract Authorization header
    Auth_Middleware->>Auth_Middleware: Extract token from "Bearer <token>"
    
    alt No Authorization header
        Auth_Middleware-->>API_Route: Return null
        API_Route-->>Client: 401 Unauthorized
    else No token in header
        Auth_Middleware-->>API_Route: Return null
        API_Route-->>Client: 401 Unauthorized
    else Token exists
        Auth_Middleware->>JWT_Lib: verifyToken(token)
        JWT_Lib->>JWT_Lib: jwt.verify(token, SECRET)
        
        alt Token invalid
            JWT_Lib-->>Auth_Middleware: Return null
            Auth_Middleware-->>API_Route: Return null
            API_Route-->>Client: 401 Unauthorized
        else Token valid
            JWT_Lib-->>Auth_Middleware: Return payload<br/>{userId, email, role, tenantId}
            Auth_Middleware-->>API_Route: Return user payload
            API_Route->>API_Route: Continue with request
        end
    end
```

### API Protection Pattern

```mermaid
flowchart TD
    START[API Route Handler] --> AUTH_CHECK["const user = authenticate&#40;request&#41;"]
    AUTH_CHECK --> USER_EXISTS{user exists?}
    USER_EXISTS -->|No| UNAUTHORIZED["return unauthorizedResponse&#40;&#41;"]
    USER_EXISTS -->|Yes| TENANT_CHECK[const tenantId = request.tenantId]
    
    TENANT_CHECK --> CAN_ACCESS{canAccessTenant<br/>user, tenantId?}
    CAN_ACCESS -->|No| FORBIDDEN["return forbiddenResponse&#40;&#41;"]
    CAN_ACCESS -->|Yes| DB_CONFIG[Get tenant DB config]
    
    DB_CONFIG --> CONNECT[Create MySQL connection]
    CONNECT --> EXECUTE[Execute query]
    EXECUTE --> MAP[Map response<br/>snake_case to camelCase]
    MAP --> RETURN[Return success response]
    
    style UNAUTHORIZED fill:#ffebee
    style FORBIDDEN fill:#ffebee
    style RETURN fill:#e8f5e9
```

---

## Error Handling

### Authentication Error States

```mermaid
stateDiagram-v2
    [*] --> LoginForm
    
    LoginForm --> LoginError: Invalid credentials
    LoginForm --> AccountLocked: User inactive
    LoginForm --> OTPForm: Valid credentials
    
    LoginError --> LoginForm: Retry
    AccountLocked --> LoginForm: Contact admin
    
    OTPForm --> OTPError: Invalid OTP
    OTPForm --> Authenticated: Valid OTP
    
    OTPError --> OTPForm: Retry
    
    Authenticated --> SessionExpired: Token expired
    Authenticated --> LoggedOut: User logs out
    
    SessionExpired --> LoginForm: Redirect to login
    LoggedOut --> LoginForm: Clear session
```

### Error Response Format

```mermaid
graph TB
    subgraph "Success Response"
        SUCCESS_200["200 OK<br/>&#123;<br/>  success: true,<br/>  data: &#123;...&#125;,<br/>  message: &quot;...&quot;<br/>&#125;"]
    end
    
    subgraph "Error Responses"
        ERROR_400["400 Bad Request<br/>&#123;<br/>  success: false,<br/>  message: &quot;Tenant ID is required&quot;<br/>&#125;"]
        
        ERROR_401["401 Unauthorized<br/>&#123;<br/>  success: false,<br/>  message: &quot;Authentication required&quot;,<br/>  error: &quot;UNAUTHORIZED&quot;<br/>&#125;"]
        
        ERROR_403["403 Forbidden<br/>&#123;<br/>  success: false,<br/>  message: &quot;Cannot access another tenant's data&quot;,<br/>  error: &quot;FORBIDDEN&quot;<br/>&#125;"]
        
        ERROR_404["404 Not Found<br/>&#123;<br/>  success: false,<br/>  message: &quot;Resource not found&quot;<br/>&#125;"]
        
        ERROR_500["500 Internal Server Error<br/>&#123;<br/>  success: false,<br/>  message: &quot;Database not configured&quot;<br/>&#125;"]
    end
    
    style SUCCESS_200 fill:#e8f5e9
    style ERROR_400 fill:#ffebee
    style ERROR_401 fill:#ffebee
    style ERROR_403 fill:#ffebee
    style ERROR_404 fill:#ffebee
    style ERROR_500 fill:#ffebee
```

---

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/api/auth/login` | Login with email/password | `{email, password}` | `{success, requiresOtp, email, tenantName}` |
| POST | `/api/auth/verify-otp` | Verify OTP and get JWT | `{email, otp}` | `{success, session: {user, token, expiresAt}}` |

### Request/Response Examples

#### Login Request
```json
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Login Response (Success)
```json
{
  "success": true,
  "requiresOtp": true,
  "message": "OTP sent to user@example.com",
  "email": "user@example.com",
  "tenantName": "Company Name"
}
```

#### Login Response (Error)
```json
{
  "success": false,
  "message": "Invalid email or password. Please try again."
}
```

#### OTP Verification Request
```json
POST /api/auth/verify-otp
{
  "email": "user@example.com",
  "otp": "123456"
}
```

#### OTP Verification Response (Success)
```json
{
  "success": true,
  "session": {
    "user": {
      "userId": "USR-001",
      "email": "user@example.com",
      "fullName": "John Doe",
      "role": "tenant_admin",
      "tenantId": "TNT-001",
      "tenantName": "Company Name"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresAt": "2025-01-18T10:00:00.000Z"
  }
}
```

---


