# Reorder Management

> **Automatic reorder level monitoring and suggestions**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Reorder Level Calculation](#reorder-level-calculation)
3. [Stock Severity Levels](#stock-severity-levels)
4. [Reorder Suggestion Algorithm](#reorder-suggestion-algorithm)
5. [Flow Diagrams](#flow-diagrams)

---

## Overview

Reorder Management monitors inventory levels and provides automatic reorder suggestions based on reorder levels and stock severity.

### Reorder Monitoring Flow

```mermaid
flowchart TD
    MONITOR[Monitor Inventory] --> CHECK{available_qty <= reorder_level?}
    
    CHECK -->|Yes| LOW_STOCK[Low Stock Detected<br/>low_stock_flag: TRUE]
    CHECK -->|No| NORMAL[Stock Normal<br/>low_stock_flag: FALSE]
    
    LOW_STOCK --> CALC_SEVERITY[Calculate Severity]
    CALC_SEVERITY --> CRITICAL{available_qty < 50%<br/>of reorder_level?}
    
    CRITICAL -->|Yes| CRITICAL_STOCK[Critical Stock<br/>Severity: critical]
    CRITICAL -->|No| LOW_STOCK2[Low Stock<br/>Severity: low]
    
    CRITICAL_STOCK --> CALC_REORDER[Calculate Reorder Quantity]
    LOW_STOCK2 --> CALC_REORDER
    
    CALC_REORDER --> SUGGEST[Suggest Reorder<br/>with buffer]
    
    style LOW_STOCK fill:#ffebee
    style CRITICAL_STOCK fill:#d32f2f
    style SUGGEST fill:#fff4e1
```

---

## Reorder Level Calculation

### Reorder Level Logic

```mermaid
flowchart TD
    GET_INV[Get Inventory Item] --> GET_QTY[Get available_qty, reorder_level]
    
    GET_QTY --> COMPARE{available_qty <= reorder_level?}
    
    COMPARE -->|Yes| SET_LOW[Set low_stock_flag = TRUE]
    COMPARE -->|No| SET_NORMAL[Set low_stock_flag = FALSE]
    
    SET_LOW --> CALC_SHORTAGE{available_qty < reorder_level?}
    SET_NORMAL --> SET_SHORTAGE_ZERO[Set shortage_qty = 0]
    
    CALC_SHORTAGE -->|Yes| CALC_SHORTAGE_QTY[Calculate shortage_qty<br/>= reorder_level - available_qty]
    CALC_SHORTAGE -->|No| SET_SHORTAGE_ZERO
    
    CALC_SHORTAGE_QTY --> UPDATE[UPDATE inventory<br/>with flags]
    SET_SHORTAGE_ZERO --> UPDATE
    
    style SET_LOW fill:#ffebee
    style CALC_SHORTAGE_QTY fill:#ffebee
    style UPDATE fill:#e8f5e9
```

---

## Stock Severity Levels

### Severity Calculation

```mermaid
flowchart TD
    GET_ITEM[Get Inventory Item] --> CALC_PERCENT[Calculate Percentage<br/>= (available_qty / reorder_level) × 100]
    
    CALC_PERCENT --> CHECK_50{percentage < 50%?}
    
    CHECK_50 -->|Yes| CRITICAL[Severity: critical<br/>Tag: RED]
    CHECK_50 -->|No| CHECK_100{percentage < 100%?}
    
    CHECK_100 -->|Yes| LOW[Severity: low<br/>Tag: ORANGE]
    CHECK_100 -->|No| ADEQUATE[Severity: adequate<br/>Tag: GREEN]
    
    style CRITICAL fill:#d32f2f
    style LOW fill:#ff9800
    style ADEQUATE fill:#4caf50
```

### Severity State Diagram

```mermaid
stateDiagram-v2
    [*] --> Adequate: Stock > Reorder Level
    
    Adequate --> Low: Stock <= Reorder Level
    Low --> Critical: Stock < 50% of Reorder Level
    Low --> Adequate: Stock Restocked
    
    Critical --> Low: Stock Restocked
    Critical --> Critical: Still Critical
    
    note right of Critical
        Visual Indicator:
        - Red Tag
        - Alert Icon
        - Bold Text
    end note
    
    note right of Low
        Visual Indicator:
        - Orange Tag
        - Warning Icon
    end note
```

---

## Reorder Suggestion Algorithm

### Reorder Quantity Calculation

```mermaid
flowchart TD
    GET_ITEM[Get Inventory Item] --> GET_SHORTAGE[Get shortage_qty<br/>= reorder_level - available_qty]
    
    GET_SHORTAGE --> CALC_BUFFER[Calculate Buffer<br/>= reorder_level × 0.5<br/>(50% buffer)]
    
    CALC_BUFFER --> CALC_REORDER[Calculate Reorder Quantity<br/>= Math.ceil(shortage_qty + buffer)]
    
    CALC_REORDER --> SUGGEST[Suggest Reorder<br/>Reorder Quantity]
    
    style CALC_BUFFER fill:#fff4e1
    style CALC_REORDER fill:#e8f5e9
```

### Reorder Calculation Sequence

```mermaid
sequenceDiagram
    participant UI
    participant Calc
    participant Inventory
    
    UI->>Inventory: Get inventory items
    Inventory-->>UI: Inventory list
    
    loop For each low stock item
        UI->>Calc: Calculate reorder quantity
        Calc->>Calc: shortage_qty = reorder_level - available_qty
        Calc->>Calc: buffer = reorder_level × 0.5
        Calc->>Calc: reorder_qty = Math.ceil(shortage_qty + buffer)
        Calc-->>UI: Reorder suggestion
    end
    
    UI->>UI: Display reorder suggestions
```

---

## Flow Diagrams

### Reorder Monitoring Flow

```mermaid
flowchart LR
    subgraph "Input"
        INV_ITEMS[Inventory Items]
    end
    
    subgraph "Processing"
        FILTER[Filter Low Stock<br/>low_stock_flag = TRUE]
        CALC_SEVERITY[Calculate Severity]
        CALC_REORDER[Calculate Reorder Qty]
    end
    
    subgraph "Output"
        REORDER_LIST[Reorder Suggestions<br/>with quantities]
    end
    
    INV_ITEMS --> FILTER
    FILTER --> CALC_SEVERITY
    CALC_SEVERITY --> CALC_REORDER
    CALC_REORDER --> REORDER_LIST
    
    style FILTER fill:#fff4e1
    style CALC_REORDER fill:#e8f5e9
```

### Reorder Suggestion Display

```mermaid
flowchart TD
    LOAD[Load Inventory] --> FILTER[Filter by low_stock_flag = TRUE]
    
    FILTER --> SORT[Sort by Severity<br/>Critical > Low > Adequate]
    
    SORT --> LOOP[For each item]
    LOOP --> CALC_PERCENT[Calculate Stock %]
    CALC_PERCENT --> CALC_SEVERITY[Determine Severity]
    CALC_SEVERITY --> CALC_REORDER[Calculate Reorder Qty]
    
    CALC_REORDER --> DISPLAY[Display in Table<br/>with Tags and Actions]
    
    DISPLAY --> ACTION{User Action?}
    ACTION -->|Reorder| SUGGEST[Show Reorder Suggestion]
    ACTION -->|View Details| DETAILS[Show Item Details]
    
    style FILTER fill:#fff4e1
    style CALC_SEVERITY fill:#ffebee
    style DISPLAY fill:#e8f5e9
```

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

