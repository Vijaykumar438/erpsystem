# Dashboard

> **KPI dashboard with real-time metrics and data aggregation**

## 📋 Table of Contents

1. [Overview](#overview)
2. [KPI Metrics](#kpi-metrics)
3. [Data Aggregation](#data-aggregation)
4. [Caching Strategy](#caching-strategy)
5. [API Endpoints](#api-endpoints)

---

## Overview

Dashboard aggregates KPIs from multiple modules to provide real-time visibility into operations.

### Manual Refresh

The Dashboard includes a **Refresh** button (with reload icon) in the top-right corner. Click this button to manually fetch the latest data from the database. The "Last updated" timestamp shows when the data was last refreshed.

### Dashboard Data Flow

```mermaid
flowchart TD
    REQUEST[Dashboard Request] --> CHECK_CACHE["Cache Available?<br/>&amp; < 5 minutes old?"]
    
    CHECK_CACHE -->|Yes| RETURN_CACHE[Return Cached Data]
    CHECK_CACHE -->|No| AGGREGATE[Aggregate Data from Tables]
    
    AGGREGATE --> CALC_ORDERS[Calculate Order Metrics<br/>totalOrders, inProgress, completed]
    AGGREGATE --> CALC_PRODUCTION[Calculate Production Metrics<br/>target, actual, rejectionRate]
    AGGREGATE --> CALC_INVENTORY[Calculate Inventory Alerts<br/>low_stock_flag count]
    AGGREGATE --> CALC_OEE[Get Latest OEE<br/>oee_value]
    
    CALC_ORDERS --> COMBINE[Combine All Metrics]
    CALC_PRODUCTION --> COMBINE
    CALC_INVENTORY --> COMBINE
    CALC_OEE --> COMBINE
    
    COMBINE --> CACHE[Cache Dashboard Data<br/>INSERT/UPDATE dashboard table]
    CACHE --> RETURN[Return Dashboard Data]
    
    style AGGREGATE fill:#fff4e1
    style CACHE fill:#e8f5e9
```

---

## KPI Metrics

### Metrics Calculation

```mermaid
graph TB
    subgraph "Order Metrics"
        TOTAL_ORDERS["Total Orders<br/>COUNT&#40;&#42;&#41; FROM customer_orders"]
        IN_PROGRESS["Orders In Progress<br/>COUNT&#40;&#42;&#41; WHERE status IN<br/>&#40;'submitted', 'approved', 'in_production'&#41;"]
        COMPLETED["Completed Orders<br/>COUNT&#40;&#42;&#41; WHERE status = 'completed'"]
    end
    
    subgraph "Production Metrics"
        TARGET["Production Target<br/>SUM&#40;planned_qty&#41; WHERE status<br/>IN &#40;'in_progress', 'draft'&#41;"]
        ACTUAL["Production Actual<br/>SUM&#40;produced_qty&#41; WHERE status = 'completed'"]
        REJECTION["Rejection Rate<br/>&#40;SUM&#40;reject_count&#41; / SUM&#40;produced_qty&#41;&#41; × 100"]
    end
    
    subgraph "Inventory Metrics"
        ALERTS["Inventory Alerts<br/>COUNT&#40;&#42;&#41; WHERE low_stock_flag = TRUE"]
    end
    
    subgraph "Quality Metrics"
        OEE[OEE Live<br/>SELECT oee_value FROM oee<br/>ORDER BY created_at DESC LIMIT 1]
    end
    
    style TOTAL_ORDERS fill:#e1f5ff
    style TARGET fill:#fff4e1
    style ALERTS fill:#ffebee
    style OEE fill:#e8f5e9
```

---

## Data Aggregation

### Aggregation Sequence

```mermaid
sequenceDiagram
    participant Dashboard_API
    participant Orders_Query
    participant Production_Query
    participant Inventory_Query
    participant OEE_Query
    participant Cache
    participant Tenant_DB
    
    Dashboard_API->>Cache: Check cached data<br/>WHERE user_id = ?<br/>AND last_refresh > 5 min ago
    
    Cache->>Tenant_DB: SELECT FROM dashboard
    Tenant_DB-->>Cache: Cached data (if exists)
    
    alt Cache valid
        Cache-->>Dashboard_API: Return cached data
    else Cache expired or missing
        Dashboard_API->>Orders_Query: COUNT(*) FROM customer_orders
        Orders_Query->>Tenant_DB: Execute Query
        Tenant_DB-->>Orders_Query: Total orders
        
        Dashboard_API->>Production_Query: SUM(planned_qty), SUM(produced_qty),<br/>SUM(reject_count) FROM production_orders
        Production_Query->>Tenant_DB: Execute Query
        Tenant_DB-->>Production_Query: Production metrics
        
        Dashboard_API->>Inventory_Query: COUNT(*) FROM inventory<br/>WHERE low_stock_flag = TRUE
        Inventory_Query->>Tenant_DB: Execute Query
        Tenant_DB-->>Inventory_Query: Inventory alerts
        
        Dashboard_API->>OEE_Query: SELECT oee_value FROM oee<br/>ORDER BY created_at DESC LIMIT 1
        OEE_Query->>Tenant_DB: Execute Query
        Tenant_DB-->>OEE_Query: Latest OEE
        
        Dashboard_API->>Dashboard_API: Combine all metrics
        Dashboard_API->>Cache: INSERT/UPDATE dashboard<br/>with aggregated data
        Cache->>Tenant_DB: Execute INSERT/UPDATE
        Tenant_DB-->>Cache: Data cached
        Cache-->>Dashboard_API: Return aggregated data
    end
```

---

## Caching Strategy

### Cache Flow

```mermaid
flowchart TD
    REQUEST[Dashboard Request] --> CHECK{useCache = true?}
    
    CHECK -->|No| FORCE_REFRESH[Force Refresh<br/>Skip cache]
    CHECK -->|Yes| GET_CACHE[Get Cached Data]
    
    GET_CACHE --> CHECK_AGE{Cache Age<br/>< 5 minutes?}
    
    CHECK_AGE -->|Yes| RETURN_CACHE[Return Cached Data]
    CHECK_AGE -->|No| REFRESH[Refresh Data]
    
    FORCE_REFRESH --> REFRESH
    REFRESH --> AGGREGATE[Aggregate from Tables]
    AGGREGATE --> UPDATE_CACHE[Update Cache<br/>INSERT/UPDATE dashboard]
    UPDATE_CACHE --> RETURN[Return Fresh Data]
    
    style RETURN_CACHE fill:#e8f5e9
    style REFRESH fill:#fff4e1
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/dashboard/data` | Get dashboard KPIs | ✅ Yes |
| POST | `/api/dashboard/data` | Force refresh dashboard | ✅ Yes |
| PUT | `/api/dashboard/data` | Force refresh dashboard | ✅ Yes |

### Query Parameters

- `useCache=true` (default): Use cached data if available and fresh
- `useCache=false`: Force refresh, skip cache

---


