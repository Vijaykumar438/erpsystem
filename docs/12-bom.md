# BOM (Bill of Materials)

> **Recipe management with versioning and active recipe filtering**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Recipe Versioning](#recipe-versioning)
3. [Active Recipe Logic](#active-recipe-logic)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

BOM (Bill of Materials) defines the recipe for products, specifying materials and quantities required for production.

### BOM Lifecycle

```mermaid
flowchart TD
    CREATE[Create BOM Item] --> CHECK_DUPLICATE{Duplicate<br/>product_code + material_code?}
    
    CHECK_DUPLICATE -->|Yes| ERROR[409 Conflict]
    CHECK_DUPLICATE -->|No| CHECK_OVERLAP{Overlapping Active<br/>Recipe?}
    
    CHECK_OVERLAP -->|Yes| ERROR_OVERLAP[409 Conflict<br/>Cannot overlap active recipes]
    CHECK_OVERLAP -->|No| CREATE_RECIPE[Create BOM Record<br/>is_active: TRUE]
    
    CREATE_RECIPE --> USE[Use in Production Orders]
    
    USE --> UPDATE{Update Needed?}
    UPDATE -->|Yes| DEACTIVATE[Deactivate Old Recipe<br/>is_active: FALSE]
    UPDATE -->|No| ACTIVE[Recipe Active]
    
    DEACTIVATE --> CREATE_NEW[Create New Version]
    CREATE_NEW --> ACTIVE
    
    style CREATE fill:#e1f5ff
    style ERROR fill:#ffebee
    style ACTIVE fill:#e8f5e9
```

---

## Recipe Versioning

### Version Overlap Prevention

```mermaid
flowchart TD
    NEW_RECIPE[New Recipe] --> CHECK_ACTIVE{is_active = TRUE?}
    
    CHECK_ACTIVE -->|No| ALLOW[Allow Creation]
    CHECK_ACTIVE -->|Yes| GET_EXISTING[Get All Active Recipes<br/>for product_code]
    
    GET_EXISTING --> CHECK_DATES{Date Ranges Overlap?}
    
    CHECK_DATES -->|Yes| BLOCK[409 Conflict<br/>Cannot overlap active recipes]
    CHECK_DATES -->|No| ALLOW
    
    ALLOW --> CREATE[Create Recipe]
    BLOCK --> ERROR[Return Error]
    
    style BLOCK fill:#ffebee
    style ALLOW fill:#e8f5e9
```

### Overlap Detection Logic

```mermaid
sequenceDiagram
    participant API
    participant Check
    participant Tenant_DB
    
    API->>Check: Check for overlapping recipes
    Check->>Tenant_DB: SELECT * FROM bom<br/>WHERE product_code = ?<br/>AND is_active = TRUE
    
    Tenant_DB-->>Check: All active recipes
    
    loop For each existing recipe
        Check->>Check: Check date overlap<br/>newStart <= existingEnd AND<br/>existingStart <= newEnd<br/>(NULL = infinite)
        
        alt Overlap detected
            Check-->>API: Return conflict error
        else No overlap
            Check->>Check: Continue checking
        end
    end
    
    Check-->>API: No conflicts, allow creation
```

---

## Active Recipe Logic

### Active Recipe Filtering

```mermaid
flowchart TD
    QUERY[BOM Query] --> FILTER_ACTIVE{Filter Active Only?}
    
    FILTER_ACTIVE -->|Yes| CHECK_ACTIVE[is_active = TRUE]
    FILTER_ACTIVE -->|No| GET_ALL[Get All Recipes]
    
    CHECK_ACTIVE --> CHECK_DATES[Check Date Ranges<br/>effective_date <= CURDATE()<br/>AND expiry_date >= CURDATE()<br/>(NULL = no limit)]
    
    CHECK_DATES --> ACTIVE_RECIPES[Return Active Recipes]
    GET_ALL --> ALL_RECIPES[Return All Recipes]
    
    style CHECK_ACTIVE fill:#fff4e1
    style ACTIVE_RECIPES fill:#e8f5e9
```

### Active Recipe Criteria

```mermaid
graph TB
    subgraph "Active Recipe Conditions"
        IS_ACTIVE[is_active = TRUE]
        EFFECTIVE_DATE[effective_date IS NULL<br/>OR effective_date <= CURDATE()]
        EXPIRY_DATE[expiry_date IS NULL<br/>OR expiry_date >= CURDATE()]
    end
    
    IS_ACTIVE --> ACTIVE[Recipe is Active]
    EFFECTIVE_DATE --> ACTIVE
    EXPIRY_DATE --> ACTIVE
    
    style ACTIVE fill:#e8f5e9
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    BOM {
        int bom_id PK
        string tenant_id FK
        string recipe_id
        string product_code FK
        string product_description
        string material_code FK
        string component_description
        int quantity_per_unit
        date effective_date
        date expiry_date
        boolean is_active
        string created_by
        int total_components
        timestamp created_at
    }
    
    PRODUCTS {
        string product_code PK
    }
    
    INVENTORY {
        string material_code PK
    }
    
    BOM }o--|| PRODUCTS : defines_recipe_for
    BOM }o--|| INVENTORY : uses_material
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/bom` | List all BOM items | ✅ Yes |
| GET | `/api/bom?productCode=XXX` | Get BOM for product | ✅ Yes |
| GET | `/api/bom?includeInactive=true` | Include inactive recipes | ✅ Yes |
| GET | `/api/bom/[id]` | Get single BOM item | ✅ Yes |
| POST | `/api/bom` | Create new BOM item | ✅ Yes |
| PUT | `/api/bom/[id]` | Update BOM item | ✅ Yes |
| DELETE | `/api/bom/[id]` | Delete BOM item | ✅ Yes |

### Query Parameters

- `productCode`: Filter by product code
- `includeInactive`: Include inactive recipes (default: false)

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

