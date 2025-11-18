# OEE (Overall Equipment Effectiveness)

> **OEE calculation and monitoring for production efficiency**

## 📋 Table of Contents

1. [Overview](#overview)
2. [OEE Calculation](#oee-calculation)
3. [OEE Components](#oee-components)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

OEE (Overall Equipment Effectiveness) measures production efficiency through three components: Availability, Performance, and Quality.

### OEE Formula

```mermaid
flowchart TD
    OEE[OEE = Availability × Performance × Quality] --> AVAIL[Availability<br/>= Operating Time / Planned Production Time]
    OEE --> PERF[Performance<br/>= (Ideal Cycle Time / Actual Cycle Time) × 100%]
    OEE --> QUAL[Quality<br/>= Good Units / Total Units]
    
    style OEE fill:#e1f5ff
    style AVAIL fill:#fff4e1
    style PERF fill:#fff4e1
    style QUAL fill:#fff4e1
```

---

## OEE Calculation

### Complete OEE Calculation Flow

```mermaid
sequenceDiagram
    participant PO as Production Order
    participant Calc as OEE Calculator
    participant OEE_API as OEE API
    participant Tenant_DB
    
    Note over PO: Production Order Data
    PO->>Calc: Get production data<br/>{plannedProductionTime, downtime,<br/>operatingTime, idealCycleTime,<br/>actualCycleTime, goodUnits, totalUnits}
    
    Calc->>Calc: Calculate Availability<br/>= (operatingTime / plannedProductionTime) × 100
    Calc->>Calc: Calculate Performance<br/>= (idealCycleTime / actualCycleTime) × 100
    Calc->>Calc: Calculate Quality<br/>= (goodUnits / totalUnits) × 100
    
    Calc->>Calc: Calculate OEE<br/>= Availability × Performance × Quality
    
    Calc->>OEE_API: INSERT INTO oee<br/>{oee_id, production_order_id,<br/>calculation_date, planned_production_time,<br/>downtime, operating_time, availability,<br/>ideal_cycle_time, actual_cycle_time,<br/>performance, good_units, total_units,<br/>quality, oee_value}
    
    OEE_API->>Tenant_DB: Execute INSERT
    Tenant_DB-->>OEE_API: OEE record created
    OEE_API-->>Calc: OEE calculated and stored
```

### OEE Calculation Formula

```mermaid
flowchart TD
    INPUT[Production Data] --> CALC_AVAIL[Availability<br/>= Operating Time / Planned Production Time<br/>= operatingTime / plannedProductionTime]
    
    CALC_AVAIL --> CALC_PERF[Performance<br/>= Ideal Cycle Time / Actual Cycle Time<br/>= idealCycleTime / actualCycleTime]
    
    CALC_PERF --> CALC_QUAL[Quality<br/>= Good Units / Total Units<br/>= goodUnits / totalUnits]
    
    CALC_QUAL --> CALC_OEE[OEE Value<br/>= Availability × Performance × Quality<br/>= availability × performance × quality]
    
    CALC_OEE --> STORE[Store OEE Record]
    
    style CALC_AVAIL fill:#fff4e1
    style CALC_PERF fill:#fff4e1
    style CALC_QUAL fill:#fff4e1
    style CALC_OEE fill:#e8f5e9
```

---

## OEE Components

### Component Breakdown

```mermaid
graph TB
    subgraph "Availability"
        PLANNED[Planned Production Time<br/>minutes]
        DOWNTIME[Downtime<br/>minutes]
        OPERATING[Operating Time<br/>= Planned - Downtime]
        AVAIL_CALC[Availability %<br/>= Operating / Planned × 100]
    end
    
    subgraph "Performance"
        IDEAL[Ideal Cycle Time<br/>seconds per unit]
        ACTUAL[Actual Cycle Time<br/>seconds per unit]
        PERF_CALC[Performance %<br/>= Ideal / Actual × 100]
    end
    
    subgraph "Quality"
        GOOD[Good Units<br/>count]
        TOTAL[Total Units<br/>count]
        QUAL_CALC[Quality %<br/>= Good / Total × 100]
    end
    
    PLANNED --> OPERATING
    DOWNTIME --> OPERATING
    OPERATING --> AVAIL_CALC
    
    IDEAL --> PERF_CALC
    ACTUAL --> PERF_CALC
    
    GOOD --> QUAL_CALC
    TOTAL --> QUAL_CALC
    
    AVAIL_CALC --> OEE[OEE = A × P × Q]
    PERF_CALC --> OEE
    QUAL_CALC --> OEE
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    OEE {
        string oee_id PK
        string tenant_id FK
        string production_order_id FK
        string shift_id FK
        timestamp calculation_date
        int planned_production_time
        int downtime
        int operating_time
        decimal availability
        decimal ideal_cycle_time
        decimal actual_cycle_time
        decimal performance
        int good_units
        int total_units
        decimal quality
        decimal oee_value
        timestamp created_at
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
        int planned_qty
        int good_count
        int reject_count
    }
    
    OEE }o--|| PRODUCTION_ORDERS : calculated_from
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/quality/oee` | List all OEE records | ✅ Yes |

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

