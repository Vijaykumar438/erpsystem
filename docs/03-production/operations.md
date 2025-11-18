# Operations

> **Production operations tracking and station management**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Operations Tracking](#operations-tracking)
3. [Data Model](#data-model)
4. [API Endpoints](#api-endpoints)

---

## Overview

Operations module tracks production operations at station level, monitoring cycle times and performance.

### Operations Flow

```mermaid
flowchart TD
    PRODUCTION[Production Order] --> OPERATION[Create Operation<br/>station_id, operator_name]
    
    OPERATION --> START[Start Operation<br/>start_time: NOW()]
    START --> EXECUTE[Execute Operation]
    EXECUTE --> END[End Operation<br/>end_time: NOW()]
    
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
        string station_id
        string operator_name
        timestamp start_time
        timestamp end_time
        decimal planned_cycle_time
        decimal actual_cycle_time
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

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

