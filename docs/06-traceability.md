# Traceability

> **Q-number traceability tracking with reverse hierarchy and upstream order linkage**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Traceability ID Format](#traceability-id-format)
3. [Traceability Lifecycle](#traceability-lifecycle)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)

---

## Overview

Traceability tracks each shipped unit using a Q-number traceability ID and presents the full upstream chain as a reverse hierarchy: customer order → sales order → production order → inspection → shipping.

### Reverse Hierarchy Flow

```mermaid
flowchart TD
    CUSTOMER[Customer Order] --> SALES[Sales Order]
    SALES --> PRODUCTION[Production Order]
    PRODUCTION --> INSPECTION[Quality Inspection]
    INSPECTION --> SHIPPING[Shipping Schedule]
    SHIPPING --> TRACE[Traceability ID: Q1, Q2, Qn]

    TRACE --> VIEW[User sees reverse hierarchy from selected Q ID]

    style CUSTOMER fill:#e1f5ff
    style SALES fill:#e8f5e9
    style PRODUCTION fill:#fff4e1
    style INSPECTION fill:#f3e5f5
    style SHIPPING fill:#e0f2f1
```

---

## Traceability ID Format

Traceability IDs use a Q-number format such as `Q1`, `Q2`, `Q56` and are validated in uppercase. The shipping form and the quality inspection flow both enforce this rule.

### Valid Examples

- `Q1`
- `Q2`
- `Q56`

### Invalid Examples

- `q1`
- `Q0`
- `BOT-20250117-0001`
- empty values

The system normalizes submitted IDs before validation so the same identifier is treated consistently whether it arrives as a single value, a comma-separated string, or a selected tag list.

---

## Traceability Lifecycle

### Status Transitions

```mermaid
stateDiagram-v2
    [*] --> InProduction: Generate Q-number Traceability ID
    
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


