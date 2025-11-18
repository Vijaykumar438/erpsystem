# Shipping

> **Shipping schedule management with dispatch tracking and delivery management**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Status Transitions](#status-transitions)
3. [Auto-Timestamp Management](#auto-timestamp-management)
4. [Data Model](#data-model)
5. [API Endpoints](#api-endpoints)
6. [Flow Diagrams](#flow-diagrams)

---

## Overview

Shipping Schedules track product shipments from production to customer delivery, linking Sales Orders to physical shipments and Bottle IDs.

### Shipping Lifecycle

```mermaid
flowchart TD
    SO[Sales Order<br/>Status: completed] --> CREATE[Create Shipping Schedule<br/>Status: planned]
    
    CREATE --> DISPATCH{Dispatch Now?}
    DISPATCH -->|Yes| IN_TRANSIT[Status: in_transit<br/>dispatched_at: NOW]
    DISPATCH -->|No| PLANNED[Status: planned]
    
    PLANNED --> MANUAL_DISPATCH{Manual Dispatch?}
    MANUAL_DISPATCH -->|Yes| IN_TRANSIT
    
    IN_TRANSIT --> DELIVERED[Status: delivered<br/>delivered_at: NOW]
    
    style CREATE fill:#e1f5ff
    style IN_TRANSIT fill:#fff4e1
    style DELIVERED fill:#e8f5e9
```

---

## Status Transitions

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Planned: Create Shipping Schedule
    
    Planned --> InTransit: Dispatch<br/>(Auto-set dispatched_at)
    Planned --> Planned: Update Details
    
    InTransit --> Delivered: Mark Delivered<br/>(Auto-set delivered_at)
    InTransit --> InTransit: Update Location
    
    Delivered --> [*]: Shipment Complete
    
    note right of InTransit
        Auto-sets:
        - dispatched_at = NOW()
    end note
    
    note right of Delivered
        Auto-sets:
        - delivered_at = NOW()
    end note
```

### Status Values

| Status | Description | Auto-Actions | Timestamps |
|--------|-------------|--------------|------------|
| `planned` | Shipment planned, not dispatched | None | None |
| `in_transit` | Shipment dispatched | **Auto-set `dispatched_at = NOW()`** | `dispatched_at` |
| `delivered` | Shipment delivered | **Auto-set `delivered_at = NOW()`** | `dispatched_at`, `delivered_at` |

---

## Auto-Timestamp Management

### Dispatch Timestamp Flow

```mermaid
sequenceDiagram
    participant User
    participant SHIP_API
    participant Tenant_DB
    
    User->>SHIP_API: PUT /api/orders/shipping/SHIP-001<br/>{status: "in_transit"}
    
    SHIP_API->>Tenant_DB: SELECT status FROM shipping_schedules<br/>WHERE shipping_id = 'SHIP-001'
    Tenant_DB-->>SHIP_API: Current status = 'planned'
    
    SHIP_API->>SHIP_API: Check: newStatus === 'in_transit'<br/>AND currentStatus !== 'in_transit'
    SHIP_API->>SHIP_API: Set dispatchedAt = NOW()<br/>(if not provided)
    
    SHIP_API->>Tenant_DB: UPDATE shipping_schedules<br/>SET status = 'in_transit',<br/>dispatched_at = NOW()<br/>WHERE shipping_id = 'SHIP-001'
    
    Tenant_DB-->>SHIP_API: Update successful
    SHIP_API-->>User: {success: true, data: {...}}
```

### Delivery Timestamp Flow

```mermaid
sequenceDiagram
    participant User
    participant SHIP_API
    participant Tenant_DB
    
    User->>SHIP_API: PUT /api/orders/shipping/SHIP-001<br/>{status: "delivered"}
    
    SHIP_API->>Tenant_DB: SELECT status FROM shipping_schedules<br/>WHERE shipping_id = 'SHIP-001'
    Tenant_DB-->>SHIP_API: Current status = 'in_transit'
    
    SHIP_API->>SHIP_API: Check: newStatus === 'delivered'<br/>AND currentStatus !== 'delivered'
    SHIP_API->>SHIP_API: Set deliveredAt = NOW()<br/>(if not provided)
    
    SHIP_API->>Tenant_DB: UPDATE shipping_schedules<br/>SET status = 'delivered',<br/>delivered_at = NOW()<br/>WHERE shipping_id = 'SHIP-001'
    
    Tenant_DB-->>SHIP_API: Update successful
    SHIP_API-->>User: {success: true, data: {...}}
```

---

## Data Model

### Database Schema

```mermaid
erDiagram
    SHIPPING_SCHEDULES {
        string shipping_id PK
        string tenant_id FK
        string sales_order_id FK
        string customer_order_id FK
        string product_code FK
        timestamp dispatch_date
        timestamp expected_delivery_date
        string vehicle_number
        string driver_name
        string driver_contact
        int quantity
        string destination
        text bottle_ids_shipped
        text shipping_notes
        string status
        string created_by
        timestamp created_at
        timestamp dispatched_at
        timestamp delivered_at
    }
    
    SALES_ORDERS {
        string sales_order_id PK
        string customer_order_id FK
    }
    
    BOTTLE_TRACEABILITY {
        string bottle_id PK
        string shipping_schedule_id FK
        string shipping_status
    }
    
    SHIPPING_SCHEDULES }o--|| SALES_ORDERS : links_to
    SHIPPING_SCHEDULES ||--o{ BOTTLE_TRACEABILITY : tracks
```

---

## API Endpoints

### Endpoint Summary

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/orders/shipping` | List all shipping schedules | ✅ Yes |
| GET | `/api/orders/shipping/[id]` | Get single shipping schedule | ✅ Yes |
| POST | `/api/orders/shipping` | Create new shipping schedule | ✅ Yes |
| PUT | `/api/orders/shipping/[id]` | Update shipping schedule | ✅ Yes |
| DELETE | `/api/orders/shipping/[id]` | Delete shipping schedule | ✅ Yes |

### Request/Response Examples

#### POST Create Shipping (with dispatchNow)
```http
POST /api/orders/shipping
Authorization: Bearer <token>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "salesOrderId": "SO-001",
  "customerOrderId": "CO-001",
  "productCode": "PROD-001",
  "dispatchDate": "2025-01-20",
  "expectedDeliveryDate": "2025-01-22",
  "vehicleNumber": "TN-01-AB-1234",
  "driverName": "John Driver",
  "driverContact": "+91-1234567890",
  "quantity": 1000,
  "destination": "123 Main St, City",
  "bottleIdsShipped": "[\"BOT-20250117-0001\", \"BOT-20250117-0002\"]",
  "shippingNotes": "Handle with care",
  "dispatchNow": true,
  "createdBy": "user@example.com"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "shippingId": "SHIP-1234567890",
    "status": "in_transit",
    "dispatchedAt": "2025-01-17T10:00:00Z",
    ...
  },
  "message": "Shipping schedule created successfully"
}
```

---

## Flow Diagrams

### Shipping Creation Flow

```mermaid
flowchart TD
    CREATE[Create Shipping Request] --> CHECK_DISPATCH{dispatchNow = true?}
    
    CHECK_DISPATCH -->|Yes| SET_STATUS[Set status = 'in_transit']
    CHECK_DISPATCH -->|No| SET_PLANNED[Set status = 'planned']
    
    SET_STATUS --> SET_DISPATCHED[Set dispatched_at = NOW()]
    SET_PLANNED --> NO_DISPATCHED[Set dispatched_at = null]
    
    SET_DISPATCHED --> INSERT[INSERT shipping_schedules]
    NO_DISPATCHED --> INSERT
    
    INSERT --> RETURN[Return Shipping Schedule]
    
    style SET_STATUS fill:#fff4e1
    style SET_DISPATCHED fill:#fff4e1
```

### Status Update Flow

```mermaid
flowchart TD
    UPDATE[Update Shipping Status] --> CHECK_NEW{newStatus}
    
    CHECK_NEW -->|'in_transit'| CHECK_CURRENT1{currentStatus != 'in_transit'?}
    CHECK_NEW -->|'delivered'| CHECK_CURRENT2{currentStatus != 'delivered'?}
    CHECK_NEW -->|Other| NORMAL_UPDATE[Normal Update]
    
    CHECK_CURRENT1 -->|Yes| AUTO_DISPATCH[Set dispatched_at = NOW()]
    CHECK_CURRENT1 -->|No| NORMAL_UPDATE
    
    CHECK_CURRENT2 -->|Yes| AUTO_DELIVER[Set delivered_at = NOW()]
    CHECK_CURRENT2 -->|No| NORMAL_UPDATE
    
    AUTO_DISPATCH --> UPDATE_DB[UPDATE shipping_schedules]
    AUTO_DELIVER --> UPDATE_DB
    NORMAL_UPDATE --> UPDATE_DB
    
    UPDATE_DB --> RETURN[Return Updated Shipping]
    
    style AUTO_DISPATCH fill:#fff4e1
    style AUTO_DELIVER fill:#e8f5e9
```

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

