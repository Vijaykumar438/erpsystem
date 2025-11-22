# Operations

> **Production operations tracking and station management**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Operations Tracking](#operations-tracking)
3. [Data Model](#data-model)
4. [API Endpoints](#api-endpoints)

---

## Overview

Operations module tracks production operations, monitoring cycle times and performance. Production flows sequentially through 6 fixed stations.

### ⚠️ Important Changes

**Station ID Removed**: The `station_id` column has been removed. Production flows through all 6 fixed stations sequentially:
- Bottle Feeding station
- Sorting and filling station
- Capping Station
- Inspection station
- Storing station
- COBOT Station

**Cycle Time Format**: `planned_cycle_time` and `actual_cycle_time` are now in minutes (decimal format, e.g., 1.5 = 1 min 30 sec), displayed as mm:ss format in UI.

**Shift Restriction**: `shift_id` must be one of: 'A', 'B', 'C' (static shifts).

### Operations Flow

```mermaid
flowchart TD
    PRODUCTION[Production Order] --> OPERATION[Create Operation<br/>station_id, operator_name]
    
    OPERATION --> START["Start Operation<br/>start_time: NOW&#40;&#41;"]
    START --> EXECUTE[Execute Operation]
    EXECUTE --> END["End Operation<br/>end_time: NOW&#40;&#41;"]
    
    END --> CALC[Calculate Metrics<br/>actual_cycle_time,<br/>downtime_minutes]
    
    style OPERATION fill:#e1f5ff
    style CALC fill:#e8f5e9
```

---

## Operations Tracking

### Operation Metrics

```mermaid
graph TB
    subgraph "Operation Metrics"
        CYCLE_TIME[Cycle Time<br/>actual_cycle_time vs planned_cycle_time]
        DOWNTIME[Downtime<br/>downtime_minutes]
        STATUS[Status<br/>in_progress, completed]
    end
    
    style CYCLE_TIME fill:#fff4e1
    style DOWNTIME fill:#ffebee
    style STATUS fill:#e8f5e9
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    OPERATIONS {
        string operation_id PK
        string tenant_id FK
        string production_order_id FK
        string operator_name
        timestamp start_time
        timestamp end_time
        decimal planned_cycle_time "in minutes (mm:ss format)"
        decimal actual_cycle_time "in minutes (mm:ss format)"
        string status
        int downtime_minutes
        timestamp created_at
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
    }
    
    OPERATIONS }o--|| PRODUCTION_ORDERS : belongs_to
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/production/operations` | List all operations | ✅ Yes |
| GET | `/api/production/operations/[id]` | Get single operation | ✅ Yes |
| POST | `/api/production/operations` | Create new operation | ✅ Yes |
| PUT | `/api/production/operations/[id]` | Update operation | ✅ Yes |
| DELETE | `/api/production/operations/[id]` | Delete operation | ✅ Yes |

---


