# Super Admin

> **Multi-tenant management and tenant configuration**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Tenant Management](#tenant-management)
3. [Multi-Tenant Architecture](#multi-tenant-architecture)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

Super Admin module manages tenants in the multi-tenant SaaS architecture. Only super_admin role can access this module.

### Tenant Management Flow

```mermaid
flowchart TD
    CREATE[Create Tenant] --> CONFIG[Configure Database<br/>db_host, db_name,<br/>db_username, db_password]
    
    CONFIG --> INIT[Initialize Tenant Database<br/>Create all tables]
    INIT --> SEED{Seed Data?}
    
    SEED -->|Yes| SEED_DATA[Seed Initial Data]
    SEED -->|No| ACTIVE[Tenant Active]
    
    SEED_DATA --> ACTIVE
    
    ACTIVE --> MANAGE[Manage Tenant<br/>Update config, status]
    
    style CREATE fill:#e1f5ff
    style INIT fill:#fff4e1
    style ACTIVE fill:#e8f5e9
```

---

## Tenant Management

### Tenant Creation Sequence

```mermaid
sequenceDiagram
    participant SuperAdmin
    participant Tenant_API
    participant SAAS_DB
    participant Tenant_DB
    
    SuperAdmin->>Tenant_API: POST /api/super-admin/tenants<br/>{tenantName, email, dbConfig...}
    
    Tenant_API->>Tenant_API: Verify super_admin role
    Tenant_API->>SAAS_DB: INSERT INTO tenants<br/>{tenant_id, tenant_name, email,<br/>db_host, db_name, db_username,<br/>db_password, db_port, status}
    
    SAAS_DB-->>Tenant_API: Tenant created
    
    Tenant_API->>Tenant_DB: Initialize tenant database<br/>Create all tables
    Tenant_DB-->>Tenant_API: Database initialized
    
    Tenant_API-->>SuperAdmin: {success: true, data: tenant}
```

---

## Multi-Tenant Architecture

### Tenant Isolation

```mermaid
graph TB
    subgraph "SAAS Database - Neon PostgreSQL"
        TENANTS[tenants table]
        USERS[users table]
    end
    
    subgraph "Tenant 1 - MySQL"
        T1_DB[(Tenant 1 Database<br/>All operational data)]
    end
    
    subgraph "Tenant 2 - MySQL"
        T2_DB[(Tenant 2 Database<br/>All operational data)]
    end
    
    TENANTS -->|db_host, db_name,<br/>credentials| T1_DB
    TENANTS -->|db_host, db_name,<br/>credentials| T2_DB
    
    USERS -->|tenant_id| TENANTS
    
    style TENANTS fill:#e8f5e9
    style T1_DB fill:#fff4e1
    style T2_DB fill:#fff4e1
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    TENANTS {
        string tenant_id PK
        string tenant_name
        string email
        string contact_person
        string phone
        string db_host
        string db_name
        string db_username
        string db_password
        int db_port
        string status
        timestamp created_at
        string created_by
        timestamp last_updated
    }
    
    USERS {
        string user_id PK
        string tenant_id FK
        string email
        string role
    }
    
    TENANTS ||--o{ USERS : has
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/super-admin/tenants` | List all tenants | ✅ Yes | super_admin |
| GET | `/api/super-admin/tenants/[id]` | Get single tenant | ✅ Yes | super_admin |
| POST | `/api/super-admin/tenants` | Create new tenant | ✅ Yes | super_admin |
| PUT | `/api/super-admin/tenants/[id]` | Update tenant | ✅ Yes | super_admin |
| DELETE | `/api/super-admin/tenants/[id]` | Delete tenant | ✅ Yes | super_admin |

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

