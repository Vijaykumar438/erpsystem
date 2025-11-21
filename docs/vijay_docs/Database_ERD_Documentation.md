# ERP Bottle Assembly System - Database ERD Documentation

**Document Version:** 1.0  
**Date:** November 19, 2025  
**System:** ERP Bottle Assembly Database  
**Total Tables:** 17  

---

## Table of Contents

1. [Overview](#overview)
2. [Database Architecture](#database-architecture)
3. [Entity Definitions](#entity-definitions)
   - 3.1 [User Management](#31-user-management)
   - 3.2 [Order Management](#32-order-management)
   - 3.3 [Production Management](#33-production-management)
   - 3.4 [Material & Inventory](#34-material--inventory)
   - 3.5 [Quality & Monitoring](#35-quality--monitoring)
   - 3.6 [Traceability & Shipping](#36-traceability--shipping)
   - 3.7 [Maintenance & Documentation](#37-maintenance--documentation)
   - 3.8 [SCADA & Dashboard](#38-scada--dashboard)
4. [Relationships and Dependencies](#relationships-and-dependencies)
5. [Key Constraints](#key-constraints)
6. [ERD Legend](#erd-legend)

---

## 1. Overview

This document provides a detailed description of the Entity Relationship Diagram (ERD) for the ERP Bottle Assembly System database. The system manages the complete lifecycle of bottle assembly production from customer orders through manufacturing, quality inspection, traceability, and shipping.

### Key Features:
- **17 interconnected tables** covering all aspects of production
- **Complete traceability** from raw materials to shipped products
- **SCADA integration** for real-time production monitoring
- **Role-based access control** for security
- **Material planning** based on product recipes
- **OEE calculation** for production efficiency monitoring

---

## 2. Database Architecture

### Database Design Principles:
- **Normalized structure** to reduce data redundancy
- **Foreign key relationships** to maintain referential integrity
- **Flexible SCADA integration** using tag-value pair structure
- **Comprehensive audit trail** with timestamps and user tracking
- **Status tracking** across all major entities

### Technology Support:
- Compatible with MySQL, PostgreSQL, SQL Server
- Uses standard SQL data types
- Supports transactions and ACID properties

---

## 3. Entity Definitions

### 3.1 User Management

#### **User**
**Purpose:** Central user authentication and session management table for all system users with role-based access control.

**Primary Key:** `UserID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| UserID | VARCHAR(50) | PK | Unique user identifier |
| Username | VARCHAR(100) | - | User login name |
| Password | VARCHAR(255) | - | Encrypted password |
| Role | VARCHAR(50) | - | User role (Admin/Operator) |
| TwoFactorEnabled | BOOLEAN | - | Two-factor authentication flag |
| SessionID | VARCHAR(100) | - | Active session identifier |
| LoginTime | DATETIME | - | Last login timestamp |

**Key Notes:**
- Simplified user model for simulation purposes
- Supports two main roles: Administrator and Operator
- Session management for active user tracking

---

### 3.2 Order Management

#### **CustomerOrder**
**Purpose:** Stores customer order information received from external systems or customers.

**Primary Key:** `CustomerOrderID` (INT)

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| CustomerOrderID | INT | PK | Auto-incremented order ID |
| OrderDate | DATE | - | Order placement date |
| DeliveryDate | DATE | - | Requested delivery date |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| OrderedQty | INT | - | Quantity ordered |
| OrderStatus | VARCHAR(50) | - | Pending/Released/Completed |

**Relationships:**
- Generates multiple `SalesOrder` records (1:Many)
- References `Recipe` for product details (Many:1)
- Links to `Shipping` for order fulfillment (1:Many)

---

#### **SalesOrder**
**Purpose:** Internal sales order created from customer orders after approval and planning.

**Primary Key:** `SalesOrderID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| SalesOrderID | VARCHAR(50) | PK | Unique sales order ID (SO-XXXX) |
| CustomerOrderID | INT | FK | Reference to CustomerOrder |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| Quantity | INT | - | Planned production quantity |
| ManufacturingPlant | VARCHAR(100) | - | Production facility location |
| DueDate | DATE | - | Production due date |
| Status | VARCHAR(50) | - | Draft/Approved/Released |
| ApprovedBy | VARCHAR(100) | - | Approver name |
| ApprovalDate | DATETIME | - | Approval timestamp |

**Relationships:**
- Created from `CustomerOrder` (Many:1)
- Creates `ProductionOrder` records (1:Many)
- References `Recipe` for product definition (Many:1)
- Links to `Shipping` for fulfillment (1:Many)

---

### 3.3 Production Management

#### **ProductionOrder**
**Purpose:** Central production order that drives manufacturing execution, material planning, and tracking.

**Primary Key:** `ProductionOrderID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| ProductionOrderID | VARCHAR(50) | PK | Unique production order (PO-XXXX) |
| SalesOrderID | VARCHAR(50) | FK | Reference to SalesOrder |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| PlannedQty | INT | - | Target production quantity |
| ProducedQty | INT | - | Actual produced quantity |
| TACTTime | INT | - | Standard cycle time (seconds) |
| StartDate | DATETIME | - | Production start timestamp |
| EndDate | DATETIME | - | Production end timestamp |
| ProductionOrderStatus | VARCHAR(50) | - | Pending/In-Progress/Completed |
| ShiftID | VARCHAR(50) | - | Production shift identifier |
| OperatorName | VARCHAR(100) | - | Operator assigned |

**Relationships:**
- Created from `SalesOrder` (Many:1)
- References `Recipe` for product details (Many:1)
- Requires `MaterialOrder` records (1:Many)
- Executes `Operation` records (1:Many)
- Has `QualityInspection` records (1:Many)
- Monitored by `SPCMonitoring` (1:Many)
- Calculates `OEEDashboard` metrics (1:Many)
- Tracked by `Traceability` (1:Many)
- Logs `SCADAData` (1:Many)

**Key Notes:**
- Central hub connecting orders, materials, production, and quality
- Drives material planning through MaterialOrder
- Source for all production-related tracking

---

#### **Recipe**
**Purpose:** Defines product specifications and bill of materials (BOM) for each product variant.

**Primary Key:** `RecipeID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| RecipeID | VARCHAR(50) | PK | Unique recipe ID (RCP-XXX) |
| ProductCode | VARCHAR(50) | - | Product identifier |
| ProductDescription | VARCHAR(255) | - | Product name/description |
| ComponentMaterialCode | VARCHAR(50) | FK | Material reference (→ Inventory) |
| ComponentDescription | VARCHAR(255) | - | Material description |
| QuantityPerUnit | DECIMAL(10,3) | - | Material quantity per product unit |
| EffectiveDate | DATE | - | Recipe activation date |
| ExpiryDate | DATE | - | Recipe expiration date |
| IsActive | BOOLEAN | - | Active recipe flag |
| CreatedBy | VARCHAR(100) | - | Recipe creator name |
| CreatedDate | DATETIME | - | Recipe creation timestamp |
| TotalComponents | INT | - | Number of materials in recipe |

**Relationships:**
- Referenced by `CustomerOrder` (1:Many)
- Referenced by `SalesOrder` (1:Many)
- Referenced by `ProductionOrder` (1:Many)
- Calculates `MaterialOrder` requirements (1:Many)
- Supplies from `Inventory` (Many:1)

**Key Notes:**
- Defines material requirements for each product
- Used for automatic material order calculation
- QuantityRequired = PlannedQty × QuantityPerUnit

---

#### **Operation**
**Purpose:** Records station-level production operations with timing and status tracking.

**Primary Key:** `OperationID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| OperationID | VARCHAR(50) | PK | Unique operation ID (OP-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| StationID | VARCHAR(50) | - | Production station identifier |
| OperatorName | VARCHAR(100) | - | Operator assigned to station |
| StartTime | DATETIME | - | Operation start timestamp |
| EndTime | DATETIME | - | Operation end timestamp |
| PlannedCycleTime | INT | - | Standard cycle time (seconds) |
| ActualCycleTime | INT | - | Actual cycle time from SCADA |
| Status | VARCHAR(50) | - | Running/Stopped/Down |
| DowntimeMinutes | INT | - | Total downtime in minutes |

**Relationships:**
- Executed by `ProductionOrder` (Many:1)

**Key Notes:**
- Integrates with SCADA to capture ActualCycleTime and DowntimeMinutes
- Displays real-time station status
- Source data for OEE calculations

---

### 3.4 Material & Inventory

#### **MaterialOrder**
**Purpose:** Links production orders to required materials based on recipe calculations.

**Primary Key:** `MaterialOrderID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| MaterialOrderID | VARCHAR(50) | PK | Unique material order (MO-XXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| MaterialCode | VARCHAR(50) | FK | Reference to Inventory |
| MaterialName | VARCHAR(255) | - | Material description |
| UnitOfMeasure | VARCHAR(20) | - | EA/KG/LTR/PCS |
| QuantityRequired | INT | - | Calculated required quantity |
| QuantityIssued | INT | - | Actual issued quantity |
| ShortageFlag | BOOLEAN | - | Auto-set if insufficient stock |
| IssueDate | DATETIME | - | Material issue timestamp |
| IssuedBy | VARCHAR(100) | - | Who issued the material |
| MaterialOrderStatus | VARCHAR(50) | - | Pending/Issued/Short |

**Relationships:**
- Required by `ProductionOrder` (Many:1)
- Calculated from `Recipe` (Many:1)
- Issues from `Inventory` (Many:1)

**Key Notes:**
- QuantityRequired = PlannedQty × Recipe.QuantityPerUnit
- ShortageFlag auto-set if QuantityRequired > Available Inventory
- Automatically deducts QuantityIssued from Inventory

---

#### **Inventory**
**Purpose:** Master inventory table maintaining material stock levels and reorder management.

**Primary Key:** `MaterialCode` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| MaterialCode | VARCHAR(50) | PK | Unique material identifier |
| MaterialDescription | VARCHAR(255) | - | Material name/description |
| Category | VARCHAR(100) | - | Container/Filling/Closure |
| AvailableQty | INT | - | Current available quantity |
| ReorderLevel | INT | - | Minimum stock threshold |
| MaxStockLevel | INT | - | Maximum stock limit |
| UnitOfMeasure | VARCHAR(20) | - | EA/KG/LTR/PCS |
| ConsumptionRate | DECIMAL(10,2) | - | Average usage rate |
| LowStockFlag | BOOLEAN | - | Auto-set when below reorder |
| ShortageQty | INT | - | Calculated shortage amount |
| SuggestedOrderQty | INT | - | Calculated reorder quantity |
| LastUpdated | DATETIME | - | Last modification timestamp |
| UpdatedBy | VARCHAR(100) | - | Who updated the record |

**Relationships:**
- Supplies `Recipe` components (1:Many)
- Issues to `MaterialOrder` (1:Many)

**Key Notes:**
- Merged module combining Inventory Management + Reorder functionality
- Single source of truth for stock levels
- LowStockFlag auto-set when AvailableQty < ReorderLevel
- ShortageQty = ReorderLevel - AvailableQty
- SuggestedOrderQty = MaxStockLevel - AvailableQty

---

### 3.5 Quality & Monitoring

#### **QualityInspection**
**Purpose:** Records quality inspection results with multiple test criteria for bottle assembly validation.

**Primary Key:** `InspectionID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| InspectionID | VARCHAR(50) | PK | Unique inspection ID (QI-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| BottleID | VARCHAR(50) | - | Optional specific bottle ID |
| InspectorName | VARCHAR(100) | - | Inspector assigned |
| InspectionDate | DATETIME | - | Auto-filled inspection time |
| CapTightness | VARCHAR(50) | - | Cap tightness result (Pass/Fail) |
| BallCount | INT | - | Actual ball count |
| BallColorMatch | BOOLEAN | - | Color match result |
| LeakTest | VARCHAR(50) | - | Leak test result (Pass/Fail) |
| VisualDefects | VARCHAR(255) | - | Visual defect description |
| InspectionResult | VARCHAR(50) | - | Pass/Fail/Rework |
| RejectionReason | VARCHAR(255) | - | Reason if failed |
| ApprovedForShipping | BOOLEAN | - | Shipping approval flag |

**Relationships:**
- Inspects `ProductionOrder` output (Many:1)
- Validates `Traceability` records (1:Many)

**Key Notes:**
- Multiple inspection types: CapTightness, BallCount, BallColorMatch, LeakTest, VisualDefects
- Overall InspectionResult based on individual tests
- Only Pass results approved for shipping

---

#### **SPCMonitoring**
**Purpose:** Statistical Process Control monitoring for quality characteristics with control limit tracking.

**Primary Key:** `SPCID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| SPCID | VARCHAR(50) | PK | Unique SPC record (SPC-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| CharacteristicName | VARCHAR(100) | - | What is being measured |
| MeasuredValue | DECIMAL(10,3) | - | Actual measured value |
| UCL | DECIMAL(10,3) | - | Upper Control Limit |
| LCL | DECIMAL(10,3) | - | Lower Control Limit |
| Target | DECIMAL(10,3) | - | Target value |
| MeasurementTime | DATETIME | - | Auto-filled timestamp |
| OutOfControl | BOOLEAN | - | TRUE if outside limits |
| ControlChartType | VARCHAR(50) | - | X-bar/R-chart/p-chart |

**Relationships:**
- Monitors `ProductionOrder` process (Many:1)

**Key Notes:**
- OutOfControl auto-set if MeasuredValue outside UCL or LCL range
- Generates alerts when OutOfControl = TRUE
- Supports multiple control chart types

---

#### **OEEDashboard**
**Purpose:** Calculates Overall Equipment Effectiveness (OEE) metrics for production efficiency monitoring.

**Primary Key:** `OEEID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| OEEID | VARCHAR(50) | PK | Unique OEE record (OEE-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| ShiftID | VARCHAR(50) | - | Shift identifier |
| PlannedProductionTime | INT | - | Planned time (minutes) |
| ActualRuntime | INT | - | Actual runtime (minutes) |
| Downtime | INT | - | Downtime (minutes) |
| PlannedOutput | INT | - | Target quantity |
| ActualOutput | INT | - | Produced quantity |
| GoodOutput | INT | - | Quality-approved quantity |
| RejectedQty | INT | - | Rejected quantity |
| Availability | DECIMAL(5,2) | - | Availability percentage |
| Performance | DECIMAL(5,2) | - | Performance percentage |
| Quality | DECIMAL(5,2) | - | Quality percentage |
| OEE | DECIMAL(5,2) | - | Overall OEE percentage |

**Relationships:**
- Calculated from `ProductionOrder` (Many:1)

**Key Notes:**
- **Availability** = (ActualRuntime / PlannedProductionTime) × 100
- **Performance** = (ActualOutput / PlannedOutput) × 100
- **Quality** = (GoodOutput / ActualOutput) × 100
- **OEE** = (Availability × Performance × Quality) / 10000
- Real-time display on dashboard

---

### 3.6 Traceability & Shipping

#### **Traceability**
**Purpose:** Provides complete bottle lifecycle tracking from production through inspection to shipping.

**Primary Key:** `TraceabilityID` (VARCHAR(50))  
**Unique Key:** `BottleID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| TraceabilityID | VARCHAR(50) | PK | Unique trace record (TRACE-XXXX) |
| BottleID | VARCHAR(50) | UK | Unique bottle identifier |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| ProductCode | VARCHAR(50) | - | Product being traced |
| MaterialsUsed | TEXT | - | JSON/CSV material batch list |
| ProductionDate | DATE | - | Production date |
| ShiftID | VARCHAR(50) | - | Shift identifier |
| OperatorName | VARCHAR(100) | - | Operator assigned |
| StationID | VARCHAR(50) | - | Station identifier |
| QualityStatus | VARCHAR(50) | - | Pass/Fail/Rework |
| InspectionID | VARCHAR(50) | FK | Reference to QualityInspection |
| ShippingStatus | VARCHAR(50) | - | Not Shipped/Shipped |
| ShipmentDate | DATE | - | Date shipped |
| TraceabilityStatus | VARCHAR(50) | - | Produced/Inspected/Shipped |

**Relationships:**
- Tracked from `ProductionOrder` (Many:1)
- Validated by `QualityInspection` (Many:1)

**Key Notes:**
- Complete traceability linking bottle serial number to:
  - Production Order
  - Raw material batches (MaterialsUsed)
  - Quality inspection results
  - Station & operator
  - Shipment status
- Searchable by BottleID, ProductionOrderID, or ProductCode

---

#### **Shipping**
**Purpose:** Manages shipment records linking customer orders to dispatched products.

**Primary Key:** `ShipmentID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| ShipmentID | VARCHAR(50) | PK | Unique shipment ID (SHIP-XXXX) |
| SalesOrderID | VARCHAR(50) | FK | Reference to SalesOrder |
| CustomerOrderID | INT | FK | Reference to CustomerOrder |
| ProductCode | VARCHAR(50) | - | Product being shipped |
| QuantityShipped | INT | - | Quantity in shipment |
| DispatchDate | DATE | - | Dispatch date |
| ExpectedDeliveryDate | DATE | - | Expected delivery date |
| ShippingStatus | VARCHAR(50) | - | Planned/Dispatched/Delivered |
| BottleIDsShipped | TEXT | - | List of bottle IDs |
| Remarks | VARCHAR(500) | - | Additional notes |

**Relationships:**
- Fulfills `SalesOrder` (Many:1)
- Ships `CustomerOrder` (Many:1)

**Key Notes:**
- Validates bottles are ApprovedForShipping before creating shipment
- Auto-updates Traceability.ShippingStatus when shipment created
- Tracks shipment status from Planned through Delivered

---

### 3.7 Maintenance & Documentation

#### **PreventiveMaintenance**
**Purpose:** Schedules and tracks preventive, corrective, and breakdown maintenance activities.

**Primary Key:** `MaintenanceID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| MaintenanceID | VARCHAR(50) | PK | Unique maintenance ID (MAINT-XXXX) |
| EquipmentID | VARCHAR(50) | - | Equipment identifier |
| EquipmentName | VARCHAR(255) | - | Equipment name/description |
| MaintenanceType | VARCHAR(50) | - | Preventive/Corrective/Breakdown |
| PlannedStartDate | DATETIME | - | Planned start timestamp |
| PlannedEndDate | DATETIME | - | Planned end timestamp |
| ActualStartDate | DATETIME | - | Actual start timestamp |
| ActualEndDate | DATETIME | - | Actual end timestamp |
| PerformedBy | VARCHAR(100) | - | Technician name |
| Status | VARCHAR(50) | - | Scheduled/In-Progress/Completed |
| DowntimeImpact | INT | - | Downtime in minutes |

**Key Notes:**
- DowntimeImpact calculated from ActualStartDate and ActualEndDate
- Maintains complete maintenance history for all equipment
- Supports three maintenance types

---

#### **SOP**
**Purpose:** Standard Operating Procedure document management with version control.

**Primary Key:** `SOPID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| SOPID | VARCHAR(50) | PK | Unique SOP ID (SOP-XXXX) |
| SOPName | VARCHAR(255) | - | SOP document name |
| Category | VARCHAR(100) | - | Production/Quality/Safety |
| Version | VARCHAR(20) | - | SOP version number |
| UploadedBy | VARCHAR(100) | - | Auto-filled uploader |
| UploadDate | DATE | - | Auto-filled upload date |
| FilePath | VARCHAR(500) | - | Auto-generated file location |
| IsActive | BOOLEAN | - | Active SOP flag |

**Key Notes:**
- Supports SOP categories: Production, Quality, Safety
- Version control with Version field
- All users can view active SOPs
- File download capability

---

### 3.8 SCADA & Dashboard( No visual table in ERP but should consider from SQL)

#### **SCADAData**
**Purpose:** Stores real-time SCADA data using flexible tag-value pair structure for integration.

**Primary Key:** `TagName` (VARCHAR(100))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| TagName | VARCHAR(100) | PK | SCADA tag identifier |
| ProductionOrderID | VARCHAR(50) | FK | Optional PO reference |
| StationID | VARCHAR(50) | - | Station identifier |
| TagValue | DECIMAL(10,3) | - | Real-time tag value |
| Timestamp | DATETIME | - | Data timestamp |
| DataType | VARCHAR(50) | - | Integer/Float/Boolean |

**Relationships:**
- Logs data from `ProductionOrder` (Many:1)

**Key Notes:**
- **SCADA Integration**: Real-time tag-based data written directly by SCADA system
- **Tag Examples:**
  - StationStatus (Running/Down/Idle)
  - GoodCount (units produced)
  - CycleTime (seconds per unit)
  - DowntimeMinutes
- Read by ERP for OEE calculation
- Flexible tag-value pair structure
- Accepts data updates at 1-5 second intervals

---

#### **Dashboard**
**Purpose:** Provides personalized user dashboards with real-time KPIs and production metrics.

**Primary Key:** `DashboardID` (VARCHAR(50))

| **Column Name** | **Data Type** | **Key** | **Description** |
|-----------------|---------------|---------|-----------------|
| DashboardID | VARCHAR(50) | PK | Unique dashboard ID (DASH-XXXX) |
| UserID | VARCHAR(50) | FK | Reference to User |
| TotalOrders | INT | - | Total order count |
| OrdersInProgress | INT | - | In-progress order count |
| OrdersCompleted | INT | - | Completed order count |
| ProductionTarget | INT | - | Target production quantity |
| ProductionActual | INT | - | Actual production quantity |
| RejectionRate | DECIMAL(5,2) | - | Rejection percentage |
| InventoryAlerts | INT | - | Number of inventory alerts |
| OEELive | DECIMAL(5,2) | - | Live OEE percentage |
| ShiftStatus | VARCHAR(50) | - | Current shift status |
| LastRefresh | DATETIME | - | Last data refresh time |

**Relationships:**
- Viewed by `User` (Many:1)

**Key Notes:**
- Refresh interval configurable
- KPIs displayed:
  - Order volume and status
  - Production progress
  - Quality metrics
  - Inventory status
  - OEE live percentage
- Color-coded visual indicators for alerts

---

## 4. Relationships and Dependencies

### Order Flow Chain
```
CustomerOrder → SalesOrder → ProductionOrder
```

### Material Flow Chain
```
Recipe → MaterialOrder → Inventory
       ↓
ProductionOrder
```

### Production Tracking Chain
```
ProductionOrder → Operation
                → QualityInspection
                → SPCMonitoring
                → OEEDashboard
                → Traceability
                → SCADAData
```

### Shipping Flow Chain
```
ProductionOrder → QualityInspection → Traceability → Shipping
                                                    ↗
CustomerOrder → SalesOrder -------------------------
```

### Complete Relationship Map

| **Parent Table** | **Child Table** | **Relationship** | **Description** |
|------------------|-----------------|------------------|-----------------|
| User | Dashboard | 1:Many | User views dashboards |
| CustomerOrder | SalesOrder | 1:Many | Customer order generates sales orders |
| CustomerOrder | Shipping | 1:Many | Customer order links to shipments |
| SalesOrder | ProductionOrder | 1:Many | Sales order creates production orders |
| SalesOrder | Shipping | 1:Many | Sales order fulfills shipments |
| Recipe | CustomerOrder | 1:Many | Product recipe for customer orders |
| Recipe | SalesOrder | 1:Many | Product recipe for sales orders |
| Recipe | ProductionOrder | 1:Many | Product recipe defines production |
| Recipe | MaterialOrder | 1:Many | Recipe calculates material requirements |
| ProductionOrder | MaterialOrder | 1:Many | Production requires materials |
| ProductionOrder | Operation | 1:Many | Production executes operations |
| ProductionOrder | QualityInspection | 1:Many | Production undergoes inspection |
| ProductionOrder | SPCMonitoring | 1:Many | Production monitored by SPC |
| ProductionOrder | OEEDashboard | 1:Many | Production calculates OEE |
| ProductionOrder | Traceability | 1:Many | Production tracked for traceability |
| ProductionOrder | SCADAData | 1:Many | Production logs SCADA data |
| Inventory | Recipe | 1:Many | Inventory supplies recipe components |
| Inventory | MaterialOrder | 1:Many | Inventory issues to material orders |
| QualityInspection | Traceability | 1:Many | Inspection validates traceability |

---

## 5. Key Constraints

### Primary Keys (PK)
- All tables have a primary key for unique identification
- Most use VARCHAR(50) format with prefixes (PO-XXXX, SO-XXXX, etc.)
- Some use INT for customer-facing IDs (CustomerOrderID)

### Foreign Keys (FK)
- Enforce referential integrity between related tables
- Cascade rules should be defined based on business logic
- Optional vs. Required FKs indicated by relationship cardinality

### Unique Keys (UK)
- `Traceability.BottleID` - Ensures unique bottle identification

### Check Constraints (Recommended)
- Status fields should validate against allowed values
- Quantity fields should be non-negative
- Date ranges should be validated (EndDate >= StartDate)
- Percentages should be between 0 and 100

### Indexes (Recommended)
- Primary keys automatically indexed
- Foreign keys should be indexed for join performance
- Status fields for filtering
- Date fields for range queries
- ProductCode for product lookups

---

## 6. ERD Legend

### Key Symbols
| **Symbol** | **Meaning** |
|------------|-------------|
| **PK** | Primary Key - Unique identifier for table |
| **FK** | Foreign Key - Reference to another table |
| **UK** | Unique Key - Alternate unique identifier |

### Relationship Cardinality
| **Notation** | **Meaning** |
|--------------|-------------|
| `||` | Exactly one (required) |
| `|o` | Zero or one (optional) |
| `}o` | Zero or many |
| `}|` | One or many |
| `||--o{` | One-to-Many relationship |

### Data Type Conventions
- **VARCHAR(n)** - Variable character string with max length n
- **INT** - Integer number
- **DECIMAL(p,s)** - Decimal number with precision p and scale s
- **DATE** - Date only (YYYY-MM-DD)
- **DATETIME** - Date and time (YYYY-MM-DD HH:MM:SS)
- **BOOLEAN** - True/False flag
- **TEXT** - Large text field for JSON/CSV data

---

## Appendix: Design Considerations

### Normalization
- Database follows 3rd Normal Form (3NF)
- Minimizes data redundancy
- Ensures data integrity through foreign keys

### Scalability
- Tag-value structure for SCADA allows flexible expansion
- Recipe table supports multiple products without schema changes
- Traceability uses TEXT fields for flexible material tracking

### Audit Trail
- Most tables include timestamp fields (CreatedDate, LastUpdated)
- User tracking fields (CreatedBy, UpdatedBy, PerformedBy)
- Status tracking for workflow monitoring

### Integration Points
- SCADA writes directly to SCADAData table
- Shared database between ERP and SCADA systems
- No external scanners or systems required

---

**End of Document**
