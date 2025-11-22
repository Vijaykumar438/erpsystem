# Quality Inspections

> **Quality inspection workflow with defect tracking and disposition management**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Inspection Flow](#inspection-flow)
3. [Defect Tracking](#defect-tracking)
4. [Disposition Management](#disposition-management)
5. [Data Model](#data-model)
6. [API Endpoints](#api-endpoints)

---

## Overview

Quality Inspections track product quality during production, recording defects, pass/fail rates, and disposition decisions.

### ⚠️ Important Changes

**SCADA Integration**: `inspected_qty` (Produced Quantity) is now auto-populated from SCADA's `GoodCount` tag if not manually provided.

**Rejected Quantity from SCADA**: `failed` (Rejected Quantity) can be auto-populated from SCADA's `RejectCount` tag if not manually provided.

### Inspection Lifecycle

```mermaid
flowchart TD
    PRODUCTION[Production Order<br/>Status: quality_check] --> CREATE[Create Quality Inspection]
    
    CREATE --> INSPECT[Perform Inspection<br/>Record defects, counts]
    INSPECT --> CALC["Calculate Pass Rate<br/>= &#40;passed / inspected_qty&#41; × 100"]
    
    CALC --> DISPOSITION{Determine Disposition}
    DISPOSITION -->|Pass| ACCEPT[Disposition: accept<br/>approved_for_shipping: TRUE]
    DISPOSITION -->|Conditional| CONDITIONAL[Disposition: conditional_accept<br/>approved_for_shipping: TRUE<br/>with remarks]
    DISPOSITION -->|Fail| REJECT[Disposition: reject<br/>approved_for_shipping: FALSE]
    
    ACCEPT --> UPDATE_BOTTLE[Update Bottle Traceability<br/>quality_status: passed]
    CONDITIONAL --> UPDATE_BOTTLE2[Update Bottle Traceability<br/>quality_status: passed]
    REJECT --> UPDATE_BOTTLE3[Update Bottle Traceability<br/>quality_status: failed]
    
    style CREATE fill:#e1f5ff
    style ACCEPT fill:#e8f5e9
    style REJECT fill:#ffebee
```

---

## Inspection Flow

### Complete Inspection Sequence

```mermaid
sequenceDiagram
    participant User
    participant QI_API
    participant Calc
    participant BT_API
    participant Tenant_DB
    
    User->>QI_API: POST /api/quality/inspections<br/>{productionOrderId, inspectedQty,<br/>passed, failed, defects...}
    
    QI_API->>Calc: Calculate passRate<br/>= (passed / inspectedQty) × 100
    
    Calc->>Calc: Sum all defects<br/>= visualDefects + dimensionIssues +<br/>weightDeviation + capDefects +<br/>labelIssues + otherDefects
    
    Calc->>Calc: Determine disposition<br/>based on passRate and defects
    
    Calc->>QI_API: disposition, passRate
    
    QI_API->>Tenant_DB: INSERT quality_inspections<br/>{quality_id, production_order_id,<br/>inspected_qty, passed, failed,<br/>pass_rate, defects, disposition,<br/>approved_for_shipping, ...}
    
    Tenant_DB-->>QI_API: Inspection created
    
    QI_API->>BT_API: Update bottle_traceability<br/>SET quality_status = disposition,<br/>quality_inspection_id = quality_id<br/>WHERE production_order_id = ?
    
    BT_API->>Tenant_DB: UPDATE bottle_traceability
    Tenant_DB-->>BT_API: Bottles updated
    
    BT_API-->>QI_API: Traceability updated
    QI_API-->>User: {success: true, data: inspection}
```

---

## Defect Tracking

### Defect Categories

```mermaid
graph TB
    subgraph "Defect Types"
        VISUAL[Visual Defects<br/>visual_defects: count<br/>visual_defects_text: description]
        DIMENSION[Dimension Issues<br/>dimension_issues: count]
        WEIGHT[Weight Deviation<br/>weight_deviation: count]
        CAP[Cap Defects<br/>cap_defects: count]
        LABEL[Label Issues<br/>label_issues: count]
        OTHER[Other Defects<br/>other_defects: count<br/>other_description: text]
    end
    
    subgraph "Special Tests"
        CAP_TIGHTNESS[Cap Tightness<br/>cap_tightness: string]
        BALL_COUNT[Ball Count<br/>ball_count: number]
        BALL_COLOR[Ball Color Match<br/>ball_color_match: boolean]
        LEAK_TEST[Leak Test<br/>leak_test: string]
    end
    
    style VISUAL fill:#ffebee
    style DIMENSION fill:#ffebee
    style WEIGHT fill:#ffebee
    style CAP fill:#ffebee
    style LABEL fill:#ffebee
    style OTHER fill:#ffebee
```

### Defect Calculation Flow

```mermaid
flowchart TD
    INSPECT[Inspection Data] --> SUM_DEFECTS[Sum All Defects<br/>= visualDefects + dimensionIssues +<br/>weightDeviation + capDefects +<br/>labelIssues + otherDefects]
    
    SUM_DEFECTS --> CALC_PASS["Calculate Pass Rate<br/>= &#40;passed / inspectedQty&#41; × 100"]
    
    CALC_PASS --> CHECK_PASS{passRate >= threshold?}
    
    CHECK_PASS -->|Yes| CHECK_DEFECTS{Total Defects = 0?}
    CHECK_PASS -->|No| REJECT[Disposition: reject]
    
    CHECK_DEFECTS -->|Yes| ACCEPT[Disposition: accept]
    CHECK_DEFECTS -->|No| CONDITIONAL[Disposition: conditional_accept]
    
    REJECT --> SET_APPROVED_FALSE[approved_for_shipping = FALSE]
    ACCEPT --> SET_APPROVED_TRUE[approved_for_shipping = TRUE]
    CONDITIONAL --> SET_APPROVED_TRUE2[approved_for_shipping = TRUE<br/>with remarks]
    
    style REJECT fill:#ffebee
    style ACCEPT fill:#e8f5e9
    style CONDITIONAL fill:#fff4e1
```

---

## Disposition Management

### Disposition Types

```mermaid
stateDiagram-v2
    [*] --> Pending: Inspection Created
    
    Pending --> Accept: Pass Rate >= Threshold<br/>AND No Defects
    Pending --> ConditionalAccept: Pass Rate >= Threshold<br/>BUT Has Defects
    Pending --> Reject: Pass Rate < Threshold<br/>OR Critical Defects
    
    Accept --> Approved: approved_for_shipping = TRUE
    ConditionalAccept --> Approved: approved_for_shipping = TRUE<br/>(with remarks)
    Reject --> NotApproved: approved_for_shipping = FALSE
    
    Approved --> [*]: Ready for Shipping
    NotApproved --> [*]: Requires Rework
    
    note right of Accept
        Quality Status:
        - Bottle: passed
        - Can proceed to shipping
    end note
    
    note right of Reject
        Quality Status:
        - Bottle: failed
        - Requires rework or disposal
    end note
```

### Disposition Decision Tree

```mermaid
flowchart TD
    INSPECT[Inspection Complete] --> CALC_PASS[Calculate Pass Rate]
    CALC_PASS --> CHECK_THRESHOLD{passRate >= 95%?}
    
    CHECK_THRESHOLD -->|No| REJECT[Disposition: reject<br/>approved_for_shipping: FALSE]
    CHECK_THRESHOLD -->|Yes| CHECK_DEFECTS{Total Defects = 0?}
    
    CHECK_DEFECTS -->|Yes| ACCEPT[Disposition: accept<br/>approved_for_shipping: TRUE]
    CHECK_DEFECTS -->|No| CHECK_CRITICAL{Critical Defects?<br/>cap_defects > 0 OR<br/>leak_test = 'fail'}
    
    CHECK_CRITICAL -->|Yes| REJECT
    CHECK_CRITICAL -->|No| CONDITIONAL[Disposition: conditional_accept<br/>approved_for_shipping: TRUE<br/>remarks: required]
    
    style REJECT fill:#ffebee
    style ACCEPT fill:#e8f5e9
    style CONDITIONAL fill:#fff4e1
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    QUALITY_INSPECTIONS {
        string quality_id PK
        string tenant_id FK
        string production_order_id FK
        string bottle_id FK
        timestamp inspection_date
        string inspector
        int inspected_qty
        int passed
        int failed
        decimal pass_rate
        string cap_tightness
        int ball_count
        boolean ball_color_match
        string leak_test
        int visual_defects
        string visual_defects_text
        int dimension_issues
        int weight_deviation
        int cap_defects
        int label_issues
        int other_defects
        string other_description
        string inspection_result
        string rejection_reason
        boolean approved_for_shipping
        text remarks
        string disposition
        string status
        string created_by
        timestamp created_at
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
    }
    
    BOTTLE_TRACEABILITY {
        string bottle_id PK
        string quality_inspection_id FK
        string quality_status
    }
    
    QUALITY_INSPECTIONS }o--|| PRODUCTION_ORDERS : inspects
    QUALITY_INSPECTIONS ||--o{ BOTTLE_TRACEABILITY : updates
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/quality/inspections` | List all quality inspections | ✅ Yes |
| POST | `/api/quality/inspections` | Create new quality inspection | ✅ Yes |

### Request/Response Examples

#### POST Create Quality Inspection
```http
POST /api/quality/inspections
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "productionOrderId": "PO-001",
  "bottleId": "BOT-20250117-0001",
  "inspectionDate": "2025-01-17T10:00:00Z",
  "inspector": "Quality Inspector 1",
  "inspectedQty": 100,
  "passed": 95,
  "failed": 5,
  "passRate": 95.0,
  "visualDefects": 2,
  "dimensionIssues": 1,
  "weightDeviation": 1,
  "capDefects": 1,
  "labelIssues": 0,
  "otherDefects": 0,
  "disposition": "conditional_accept",
  "approvedForShipping": true,
  "remarks": "Minor defects noted, approved for shipping"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "qualityId": "QI-1234567890",
    "productionOrderId": "PO-001",
    "passRate": 95.0,
    "disposition": "conditional_accept",
    "approvedForShipping": true,
    ...
  },
  "message": "Quality inspection created successfully"
}
```

**Note:** Bottle traceability records are automatically updated with quality status when inspection is created.

---


