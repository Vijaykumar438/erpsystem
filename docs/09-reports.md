# Reports

> **Reporting module for inventory, production, quality, and OEE**

## 📋 Table of Contents

1. [Overview](#overview)
2. [Report Types](#report-types)
3. [Data Aggregation](#data-aggregation)

---

## Overview

Reports module provides aggregated views of inventory, production, quality, and OEE metrics.

### Report Categories

```mermaid
graph TB
    subgraph "Report Types"
        INV_REPORT[Inventory Reports<br/>Stock levels, reorder alerts]
        PROD_REPORT[Production Reports<br/>Production orders, efficiency]
        QUAL_REPORT[Quality Reports<br/>Inspection results, defects]
        OEE_REPORT[OEE Reports<br/>Equipment effectiveness]
    end
    
    style INV_REPORT fill:#e1f5ff
    style PROD_REPORT fill:#fff4e1
    style QUAL_REPORT fill:#e8f5e9
    style OEE_REPORT fill:#faad14
```

---

## Report Types

### Inventory Reports

- Low stock items
- Reorder suggestions
- Stock levels by category
- Consumption rates

### Production Reports

- Production orders by status
- Production efficiency
- Material consumption
- Cycle time analysis

### Quality Reports

- Inspection pass rates
- Defect analysis
- Quality trends
- Rejection reasons

### OEE Reports

- OEE trends
- Availability analysis
- Performance metrics
- Quality impact

---

**Last Updated**: 2025-01-17  
**Version**: 1.0.0

