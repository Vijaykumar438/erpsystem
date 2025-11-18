# Process Flow

> **Visual process flow visualization of order-to-cash workflow**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Flow Visualization](#flow-visualization)
3. [Node Types](#node-types)
4. [Data Flow](#data-flow)

---

## Overview

Process Flow provides a visual representation of the order-to-cash workflow, showing active orders at each stage.

### Process Flow Structure

```mermaid
flowchart TD
    CO[Customer Orders<br/>Count: X] --> SO[Sales Orders<br/>Count: Y]
    SO --> PO[Production Orders<br/>Count: Z]
    PO --> MO[Material Orders<br/>Count: W]
    MO --> QUALITY[Quality Inspection<br/>Count: V]
    QUALITY --> SHIPPING[Shipping<br/>Count: U]
    
    style CO fill:#1890ff
    style SO fill:#13c2c2
    style PO fill:#faad14
    style MO fill:#722ed1
    style QUALITY fill:#52c41a
    style SHIPPING fill:#eb2f96
```

---

## Flow Visualization

### Complete Flow Diagram

```mermaid
flowchart LR
    subgraph "Order Flow"
        CO_NODE[Customer Orders<br/>Active: X]
        SO_NODE[Sales Orders<br/>Active: Y]
        PO_NODE[Production Orders<br/>Active: Z]
        MO_NODE[Material Orders<br/>Total: W]
        Q_NODE[Quality Inspection<br/>Total: V]
        S_NODE[Shipping<br/>Total: U]
    end
    
    CO_NODE -->|Creates| SO_NODE
    SO_NODE -->|Auto-creates| PO_NODE
    PO_NODE -->|Auto-generates| MO_NODE
    PO_NODE -->|Produces| Q_NODE
    Q_NODE -->|Approves| S_NODE
    
    style CO_NODE fill:#1890ff
    style SO_NODE fill:#13c2c2
    style PO_NODE fill:#faad14
    style MO_NODE fill:#722ed1
    style Q_NODE fill:#52c41a
    style S_NODE fill:#eb2f96
```

---

## Node Types

### Node Data Structure

```mermaid
graph TB
    subgraph "Flow Node"
        ID[id: string]
        TITLE[title: string]
        COUNT[count: number]
        ICON[icon: ReactNode]
        COLOR[color: string]
        STATUS[status: 'normal' | 'delayed' | 'bottleneck']
        DATA[data: array]
    end
    
    style ID fill:#e1f5ff
    style COUNT fill:#fff4e1
    style STATUS fill:#e8f5e9
```

---

## Data Flow

### Data Aggregation Flow

```mermaid
sequenceDiagram
    participant Frontend
    participant ProcessFlow_API
    participant CO_API
    participant SO_API
    participant PO_API
    participant MO_API
    participant Q_API
    participant S_API
    
    Frontend->>ProcessFlow_API: Load Process Flow Page
    
    ProcessFlow_API->>CO_API: GET /api/orders/customer-orders
    ProcessFlow_API->>SO_API: GET /api/orders/sales-orders
    ProcessFlow_API->>PO_API: GET /api/production/orders
    ProcessFlow_API->>MO_API: GET /api/production/material-orders
    ProcessFlow_API->>Q_API: GET /api/quality/inspections
    ProcessFlow_API->>S_API: GET /api/orders/shipping
    
    CO_API-->>ProcessFlow_API: Customer Orders
    SO_API-->>ProcessFlow_API: Sales Orders
    PO_API-->>ProcessFlow_API: Production Orders
    MO_API-->>ProcessFlow_API: Material Orders
    Q_API-->>ProcessFlow_API: Quality Inspections
    S_API-->>ProcessFlow_API: Shipping Schedules
    
    ProcessFlow_API->>ProcessFlow_API: Filter active orders<br/>Calculate counts
    ProcessFlow_API->>ProcessFlow_API: Build flow nodes
    ProcessFlow_API-->>Frontend: Flow nodes with counts
    
    Frontend->>Frontend: Render flow visualization
```

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

