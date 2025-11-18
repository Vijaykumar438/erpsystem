# SOP Library

> **Standard Operating Procedures management and versioning**

## 📋 Table of Contents

1. [Overview](#overview)
2. [SOP Categories](#sop-categories)
3. [Version Management](#version-management)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

SOP Library manages Standard Operating Procedures with versioning, categorization, and file storage.

### SOP Lifecycle

```mermaid
flowchart TD
    UPLOAD[Upload SOP File] --> CREATE[Create SOP Record<br/>Status: active]
    
    CREATE --> LINK[Link to Entity<br/>station_operation, product,<br/>general, maintenance]
    
    LINK --> VERSION[Version Management]
    VERSION --> UPDATE{Update Needed?}
    
    UPDATE -->|Yes| NEW_VERSION[Create New Version]
    UPDATE -->|No| ACTIVE[Status: active]
    
    ACTIVE --> DEACTIVATE{Deactivate?}
    DEACTIVATE -->|Yes| INACTIVE[Status: inactive]
    DEACTIVATE -->|No| ACTIVE
    
    style UPLOAD fill:#e1f5ff
    style ACTIVE fill:#e8f5e9
    style INACTIVE fill:#ffebee
```

---

## SOP Categories

### Category Types

```mermaid
graph TB
    subgraph "SOP Categories"
        STATION[station_operation<br/>Station-specific procedures]
        PRODUCT[product<br/>Product-specific procedures]
        GENERAL[general<br/>General procedures]
        MAINTENANCE[maintenance<br/>Maintenance procedures]
    end
    
    style STATION fill:#e8f5e9
    style PRODUCT fill:#fff4e1
    style GENERAL fill:#e1f5ff
    style MAINTENANCE fill:#ffebee
```

---

## Version Management

### Version Flow

```mermaid
flowchart TD
    EXISTING[Existing SOP] --> CHECK_VERSION{Version Conflict?}
    CHECK_VERSION -->|Same Version| ERROR[409 Conflict]
    CHECK_VERSION -->|New Version| CREATE[Create New Version]
    
    CREATE --> STORE[Store File<br/>file_name, file_path, file_size]
    STORE --> LINK[Link to Entity<br/>linked_entity]
    LINK --> ACTIVE[Status: active]
    
    style CREATE fill:#e8f5e9
    style ERROR fill:#ffebee
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    SOP_LIBRARY {
        string sop_id PK
        string tenant_id FK
        string sop_code
        string title
        string category
        string linked_entity
        string version
        string file_name
        string file_path
        int file_size
        text description
        string status
        string uploaded_by
        timestamp uploaded_at
        timestamp last_updated
    }
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/sop` | List all SOPs | ✅ Yes |
| GET | `/api/sop/[id]` | Get single SOP | ✅ Yes |
| POST | `/api/sop` | Upload new SOP | ✅ Yes |
| PUT | `/api/sop/[id]` | Update SOP | ✅ Yes |
| DELETE | `/api/sop/[id]` | Delete SOP | ✅ Yes |

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

