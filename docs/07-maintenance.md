# Maintenance

> **Preventive maintenance scheduling and tracking**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Maintenance Types](#maintenance-types)
3. [Status Transitions](#status-transitions)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

Maintenance module manages preventive, corrective, and predictive maintenance schedules for equipment.

### Maintenance Lifecycle

```mermaid
flowchart TD
    CREATE[Create Maintenance Schedule<br/>Status: scheduled] --> START{Start Maintenance?}
    
    START -->|Yes| IN_PROGRESS[Status: in_progress<br/>actual_start_date: NOW()]
    START -->|No| SCHEDULED[Status: scheduled]
    
    IN_PROGRESS --> COMPLETE{Complete?}
    COMPLETE -->|Yes| COMPLETED[Status: completed<br/>actual_end_date: NOW()<br/>completed_at: NOW()]
    COMPLETE -->|No| IN_PROGRESS
    
    CREATE --> CANCEL[Status: cancelled]
    
    style CREATE fill:#e1f5ff
    style IN_PROGRESS fill:#fff4e1
    style COMPLETED fill:#e8f5e9
```

---

## Maintenance Types

### Type Categories

```mermaid
graph TB
    subgraph "Maintenance Types"
        PREVENTIVE[Preventive<br/>Scheduled maintenance]
        CORRECTIVE[Corrective<br/>Repair after failure]
        PREDICTIVE[Predictive<br/>Based on condition]
    end
    
    style PREVENTIVE fill:#e8f5e9
    style CORRECTIVE fill:#ffebee
    style PREDICTIVE fill:#fff4e1
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Scheduled: Create Maintenance
    
    Scheduled --> InProgress: Start Maintenance<br/>(Set actual_start_date)
    Scheduled --> Cancelled: Cancel
    
    InProgress --> Completed: Complete<br/>(Set actual_end_date, completed_at)
    InProgress --> InProgress: Update Progress
    
    Completed --> [*]: Maintenance Closed
    Cancelled --> [*]: Maintenance Cancelled
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    MAINTENANCE {
        string maintenance_id PK
        string tenant_id FK
        string equipment_id
        string equipment_name
        string maintenance_type
        timestamp planned_start_date
        timestamp planned_end_date
        timestamp actual_start_date
        timestamp actual_end_date
        timestamp start_date
        timestamp end_date
        int estimated_duration
        text description
        string assigned_technician
        string status
        string created_by
        timestamp created_at
        timestamp completed_at
    }
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/maintenance` | List all maintenance schedules | ✅ Yes |
| GET | `/api/maintenance/[id]` | Get single maintenance schedule | ✅ Yes |
| POST | `/api/maintenance` | Create new maintenance schedule | ✅ Yes |
| PUT | `/api/maintenance/[id]` | Update maintenance schedule | ✅ Yes |
| DELETE | `/api/maintenance/[id]` | Delete maintenance schedule | ✅ Yes |

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

