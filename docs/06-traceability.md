# Traceability

> **Bottle ID generation and end-to-end product traceability tracking**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Bottle ID Generation](#bottle-id-generation)
3. [Traceability Lifecycle](#traceability-lifecycle)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

Traceability tracks individual bottles from production through quality inspection to shipping, providing complete product history.

### Traceability Flow

```mermaid
flowchart TD
    PRODUCTION[Production Order<br/>Status: in_progress] --> GEN_BOTTLES[Generate Bottle IDs<br/>BOT-YYYYMMDD-SEQ]
    
    GEN_BOTTLES --> CREATE_TRACE[Create Traceability Records<br/>quality_status: pending<br/>shipping_status: pending<br/>traceability_status: in_production]
    
    CREATE_TRACE --> QUALITY[Quality Inspection]
    QUALITY --> QUALITY_RESULT{Inspection Result?}
    
    QUALITY_RESULT -->|Pass| UPDATE_QUALITY[Update quality_status: passed<br/>quality_inspection_id: QI-XXX]
    QUALITY_RESULT -->|Fail| UPDATE_QUALITY_FAIL[Update quality_status: failed<br/>quality_inspection_id: QI-XXX]
    
    UPDATE_QUALITY --> SHIPPING[Shipping Schedule]
    UPDATE_QUALITY_FAIL --> REWORK[Requires Rework]
    
    SHIPPING --> UPDATE_SHIPPING[Update shipping_status: shipped<br/>shipping_schedule_id: SHIP-XXX<br/>shipment_date: date]
    
    UPDATE_SHIPPING --> DELIVERED[Update shipping_status: delivered<br/>current_location: destination]
    
    style GEN_BOTTLES fill:#e1f5ff
    style UPDATE_QUALITY fill:#e8f5e9
    style UPDATE_SHIPPING fill:#fff4e1
```

---

## Bottle ID Generation

### ID Generation Flow

```mermaid
sequenceDiagram
    participant User
    participant BOTTLE_API
    participant PO_Query
    participant MO_Query
    participant BT_Insert
    participant Tenant_DB
    
    User->>BOTTLE_API: POST /api/production/generate-bottle-ids<br/>{productionOrderId, quantity}
    
    BOTTLE_API->>PO_Query: SELECT product_code, shift_id,<br/>operator_name FROM production_orders<br/>WHERE production_order_id = ?
    PO_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>PO_Query: Production Order Data
    
    BOTTLE_API->>MO_Query: SELECT material_order_id<br/>FROM material_orders<br/>WHERE production_order_id = ?
    MO_Query->>Tenant_DB: Execute Query
    Tenant_DB-->>MO_Query: Material Order IDs
    
    MO_Query->>BOTTLE_API: materialsUsed = JSON.stringify([MO-001, MO-002, ...])
    
    BOTTLE_API->>BOTTLE_API: Generate Date String<br/>YYYYMMDD (e.g., 20250117)
    BOTTLE_API->>Tenant_DB: SELECT COUNT(*) FROM bottle_traceability<br/>WHERE bottle_id LIKE 'BOT-20250117-%'
    Tenant_DB-->>BOTTLE_API: Existing Count = 10
    
    BOTTLE_API->>BOTTLE_API: Calculate startSeq = count + 1 = 11
    
    loop For each bottle (quantity times)
        BOTTLE_API->>BOTTLE_API: Generate bottleId<br/>= 'BOT-' + YYYYMMDD + '-' + SEQ<br/>= 'BOT-20250117-0011'
        BOTTLE_API->>BT_Insert: INSERT bottle_traceability<br/>{<br/>  bottle_id,<br/>  production_order_id,<br/>  product_code,<br/>  materials_used,<br/>  production_date,<br/>  shift_id,<br/>  operator_name,<br/>  quality_status: 'pending',<br/>  shipping_status: 'pending',<br/>  traceability_status: 'in_production'<br/>}
        BT_Insert->>Tenant_DB: Execute INSERT
        Tenant_DB-->>BT_Insert: Record Created
    end
    
    BT_Insert-->>BOTTLE_API: All Bottles Created
    BOTTLE_API-->>User: {success: true, bottleIds: [...], data: [...]}
```

### Bottle ID Format

```mermaid
graph TB
    FORMAT[Bottle ID Format<br/>BOT-YYYYMMDD-SEQ] --> PREFIX[Prefix: BOT-]
    FORMAT --> DATE[Date: YYYYMMDD<br/>e.g., 20250117]
    FORMAT --> SEQ[Sequence: 4-digit<br/>e.g., 0001, 0002, ...]
    
    PREFIX --> EXAMPLE[Example: BOT-20250117-0001]
    DATE --> EXAMPLE
    SEQ --> EXAMPLE
    
    style FORMAT fill:#e1f5ff
    style EXAMPLE fill:#e8f5e9
```

---

## Traceability Lifecycle

### Status Transitions

```mermaid
stateDiagram-v2
    [*] --> InProduction: Generate Bottle ID
    
    InProduction --> QualityPending: Production Complete
    QualityPending --> QualityPassed: Quality Inspection Pass
    QualityPending --> QualityFailed: Quality Inspection Fail
    
    QualityPassed --> ShippingPending: Ready for Shipping
    QualityFailed --> Rework: Requires Rework
    
    ShippingPending --> ShippingShipped: Dispatched
    ShippingShipped --> ShippingDelivered: Delivered
    
    ShippingDelivered --> [*]: Complete
    
    note right of InProduction
        traceability_status: 'in_production'
        quality_status: 'pending'
        shipping_status: 'pending'
    end note
    
    note right of QualityPassed
        quality_status: 'passed'
        quality_inspection_id: set
    end note
    
    note right of ShippingShipped
        shipping_status: 'shipped'
        shipping_schedule_id: set
        shipment_date: set
    end note
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    BOTTLE_TRACEABILITY {
        string bottle_id PK
        string tenant_id FK
        string production_order_id FK
        string product_code FK
        text materials_used
        date production_date
        string shift_id
        string operator_name
        string production_station
        string quality_status
        string quality_inspection_id FK
        string shipping_status
        string shipping_schedule_id FK
        date shipment_date
        string traceability_status
        string current_location
        timestamp created_at
        timestamp last_updated
    }
    
    PRODUCTION_ORDERS {
        string production_order_id PK
        string product_code FK
    }
    
    QUALITY_INSPECTIONS {
        string quality_id PK
    }
    
    SHIPPING_SCHEDULES {
        string shipping_id PK
    }
    
    BOTTLE_TRACEABILITY }o--|| PRODUCTION_ORDERS : produced_in
    BOTTLE_TRACEABILITY }o--o| QUALITY_INSPECTIONS : inspected_by
    BOTTLE_TRACEABILITY }o--o| SHIPPING_SCHEDULES : shipped_via
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/traceability` | List all traceability records | ✅ Yes |
| POST | `/api/production/generate-bottle-ids` | Generate bottle IDs for production order | ✅ Yes |

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

