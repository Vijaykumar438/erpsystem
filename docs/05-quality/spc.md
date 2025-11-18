# SPC (Statistical Process Control)

> **Statistical process control monitoring with control charts and out-of-control detection**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Control Chart Logic](#control-chart-logic)
3. [Out-of-Control Detection](#out-of-control-detection)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

SPC (Statistical Process Control) monitors process parameters using control charts with Upper Control Limit (UCL) and Lower Control Limit (LCL).

### SPC Monitoring Flow

```mermaid
flowchart TD
    MEASURE[Measure Parameter] --> RECORD[Record Value<br/>recorded_value]
    
    RECORD --> CHECK{recorded_value within<br/>UCL and LCL?}
    
    CHECK -->|Yes| OK[Status: ok<br/>out_of_control: FALSE]
    CHECK -->|No| WARNING{Close to limits?}
    
    WARNING -->|Yes| WARN[Status: warning<br/>out_of_control: FALSE]
    WARNING -->|No| OUT[Status: out_of_control<br/>out_of_control: TRUE]
    
    OK --> CONTINUE[Continue Production]
    WARN --> ALERT[Alert Operator]
    OUT --> STOP[Stop Production<br/>Investigate]
    
    style OK fill:#e8f5e9
    style WARN fill:#fff4e1
    style OUT fill:#ffebee
```

---

## Control Chart Logic

### Control Limits

```mermaid
graph TB
    subgraph "Control Chart"
        TARGET[Target Value<br/>target_value]
        UCL[Upper Control Limit<br/>UCL]
        LCL[Lower Control Limit<br/>LCL]
        RECORDED[Recorded Value<br/>recorded_value]
    end
    
    subgraph "Status Determination"
        CHECK{recorded_value<br/>within limits?}
        OK_STATUS[Status: ok<br/>LCL <= value <= UCL]
        WARN_STATUS[Status: warning<br/>Close to limits]
        OUT_STATUS[Status: out_of_control<br/>value < LCL OR value > UCL]
    end
    
    TARGET --> CHECK
    UCL --> CHECK
    LCL --> CHECK
    RECORDED --> CHECK
    
    CHECK -->|Within| OK_STATUS
    CHECK -->|Close| WARN_STATUS
    CHECK -->|Outside| OUT_STATUS
```

---

## Out-of-Control Detection

### Detection Flow

```mermaid
flowchart TD
    RECORD[Record Parameter Value] --> GET_LIMITS[Get Control Limits<br/>target_value, UCL, LCL]
    
    GET_LIMITS --> CHECK_LCL{recorded_value < LCL?}
    CHECK_LCL -->|Yes| OUT_CONTROL[out_of_control = TRUE<br/>status = 'out_of_control']
    CHECK_LCL -->|No| CHECK_UCL{recorded_value > UCL?}
    
    CHECK_UCL -->|Yes| OUT_CONTROL
    CHECK_UCL -->|No| CHECK_WARN{Close to limits?<br/>Within 5% of UCL or LCL}
    
    CHECK_WARN -->|Yes| WARNING[out_of_control = FALSE<br/>status = 'warning']
    CHECK_WARN -->|No| OK[out_of_control = FALSE<br/>status = 'ok']
    
    OUT_CONTROL --> ALERT[Alert: Process Out of Control]
    WARNING --> MONITOR[Monitor Closely]
    OK --> CONTINUE[Continue Production]
    
    style OUT_CONTROL fill:#ffebee
    style WARNING fill:#fff4e1
    style OK fill:#e8f5e9
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    SPC {
        string spc_id PK
        string tenant_id FK
        string production_order_id FK
        string parameter_id
        string parameter_name
        decimal target_value
        decimal ucl
        decimal lcl
        decimal recorded_value
        boolean out_of_control
        string control_chart_type
        string status
        timestamp measured_at
        string measured_by
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
    }
    
    SPC }o--|| PRODUCTION_ORDERS : monitors
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/quality/spc` | List all SPC records | ✅ Yes |

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

