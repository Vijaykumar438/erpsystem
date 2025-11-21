# ERP Bottle Assembly System - UML Class Diagram Documentation

**Document Version:** 1.0  
**Date:** November 19, 2025  
**System:** ERP Bottle Assembly Simulation System  
**Diagram Type:** Complete UML Class Diagram  
**Total Classes:** 17  

---

## Table of Contents

1. [Overview](#overview)
2. [Package Structure](#package-structure)
3. [Class Definitions](#class-definitions)
   - 3.1 [User Management](#31-user-management)
   - 3.2 [Order Management](#32-order-management)
   - 3.3 [Production Management](#33-production-management)
   - 3.4 [Material Management](#34-material-management)
   - 3.5 [Quality Management](#35-quality-management)
   - 3.6 [Monitoring & Analytics](#36-monitoring--analytics)
   - 3.7 [Logistics](#37-logistics)
   - 3.8 [Maintenance & Support](#38-maintenance--support)
   - 3.9 [SCADA Integration](#39-scada-integration)
4. [Class Relationships](#class-relationships)
5. [Key Design Patterns](#key-design-patterns)
6. [Business Rules](#business-rules)
7. [Method Specifications](#method-specifications)

---

## 1. Overview

This document describes the complete UML class diagram for the ERP Bottle Assembly Simulation System. The system consists of **17 classes** organized into **8 functional packages**, representing all aspects of bottle assembly manufacturing from order management through production, quality control, and shipping.

### Design Principles

- **Single Responsibility**: Each class handles a specific business domain
- **Normalized Structure**: Data redundancy minimized across classes
- **Clear Dependencies**: Relationships defined through foreign keys
- **Master Data Separation**: Recipe and Inventory serve as master data sources
- **Traceability First**: Complete tracking from materials to shipping


---

## 2. Package Structure

### Package Hierarchy

```
ERP Bottle Assembly System
│
├── User Management (Master)
│   └── User
│
├── Order Management (Order)
│   ├── CustomerOrder
│   └── SalesOrder
│
├── Production Management (Production)
│   ├── ProductionOrder
│   └── Operation
│
├── Material Management (Material)
│   ├── Recipe
│   ├── MaterialOrder
│   └── Inventory
│
├── Quality Management (Quality)
│   ├── QualityInspection
│   └── SPCMonitoring
│
├── Monitoring & Analytics (Monitoring)
│   ├── OEEDashboard
│   ├── Traceability
│   └── Dashboard
│
├── Logistics
│   └── Shipping
│
├── Maintenance & Support
│   ├── PreventiveMaintenance
│   └── SOP
│
└── SCADA Integration (NO visualization in ERP necessary)
    └── SCADAData
```

---

## 3. Class Definitions

### 3.1 User Management

#### **User** (Master Data)

**Purpose:** Central user authentication and authorization management

**Stereotype:** `<<Master>>`  
**Primary Key:** `UserID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| UserID | VARCHAR(50) | PK | Unique user identifier |
| Username | VARCHAR(100) | - | User login name |
| Password | VARCHAR(255) | - | Encrypted password hash |
| Role | VARCHAR(50) | - | User role (Admin/Operator) |
| TwoFactorEnabled | BOOLEAN | - | 2FA enabled flag |
| SessionID | VARCHAR(100) | - | Current active session |
| LoginTime | DATETIME | - | Current session login time |


##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `login()` | Boolean | Authenticate user and create session |
| `logout()` | void | Terminate current session |
| `validateCredentials()` | Boolean | Verify username and password |

##### Relationships

- **User** `1` → `1` **Dashboard**: views
- **User** `1` → `0..*` **CustomerOrder**: creates
- **User** `1` → `0..*` **ProductionOrder**: manages
- **User** `1` → `0..*` **QualityInspection**: performs

---

### 3.2 Order Management

#### **CustomerOrder**

**Purpose:** Stores customer order information from external sources

**Stereotype:** `<<Order>>`  
**Primary Key:** `CustomerOrderID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| CustomerOrderID | INT | PK | Auto-incremented order ID |
| OrderDate | DATE | - | Order placement date |
| DeliveryDate | DATE | - | Requested delivery date |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| OrderedQty | INT | - | Quantity ordered |
| OrderStatus | VARCHAR(50) | - | Pending/Released/Completed |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `createOrder()` | void | Create new customer order |
| `updateStatus()` | void | Update order status |
| `forwardToSalesOrder()` | void | Convert to sales order |

##### Relationships

- **CustomerOrder** `1` → `1` **SalesOrder**: generates
- **Recipe** `*` ← `1` **CustomerOrder**: references (via ProductCode)
- **User** `1` ← `0..*` **CustomerOrder**: creates

---

#### **SalesOrder**

**Purpose:** Internal sales order after approval and planning

**Stereotype:** `<<Order>>`  
**Primary Key:** `SalesOrderID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| SalesOrderID | VARCHAR(50) | PK | Unique sales order (SO-XXXX) |
| CustomerOrderID | INT | FK | Reference to CustomerOrder |
| ProductCode | VARCHAR(50) | FK | Product reference (→ Recipe) |
| Quantity | INT | - | Planned production quantity |
| ManufacturingPlant | VARCHAR(100) | - | Production facility |
| DueDate | DATE | - | Production due date |
| Status | VARCHAR(50) | - | Draft/Approved/Released |
| ApprovedBy | VARCHAR(100) | - | Approver name |
| ApprovalDate | DATETIME | - | Approval timestamp |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `releaseOrder()` | void | Release order for production |
| `checkMaterialAvailability()` | Boolean | Verify materials in stock |
| `createProductionOrder()` | void | Generate production order |

##### Relationships

- **SalesOrder** `1` ← `1` **CustomerOrder**: generated from
- **SalesOrder** `1` → `1` **ProductionOrder**: creates
- **SalesOrder** `1` → `0..*` **Shipping**: shipped via
- **Recipe** `*` ← `1` **SalesOrder**: references (via ProductCode)

---

### 3.3 Production Management

#### **ProductionOrder**

**Purpose:** Central production order driving manufacturing execution

**Stereotype:** `<<Production>>`  
**Primary Key:** `ProductionOrderID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `startProduction()` | void | Initiate production and set start time |
| `updateProducedQty()` | void | Update actual produced quantity |
| `completeProduction()` | void | Mark production complete |
| `calculateMaterialNeeds()` | void | Calculate material requirements from Recipe |

##### Relationships

- **ProductionOrder** `1` ← `1` **SalesOrder**: created from
- **ProductionOrder** `1` → `1..*` **MaterialOrder**: triggers
- **ProductionOrder** `1` → `1..*` **Operation**: executes
- **ProductionOrder** `1` → `0..*` **QualityInspection**: inspected by
- **ProductionOrder** `1` → `0..*` **SPCMonitoring**: monitored by
- **ProductionOrder** `1` → `1` **OEEDashboard**: measured by
- **ProductionOrder** `1` → `1..*` **Traceability**: tracks bottles
- **ProductionOrder** `1` ← `*` **SCADAData**: feeds data to
- **Recipe** `*` ← `1` **ProductionOrder**: references (via ProductCode)
- **User** `1` ← `0..*` **ProductionOrder**: manages

---

#### **Operation**

**Purpose:** Records station-level production operations

**Stereotype:** `<<Production>>`  
**Primary Key:** `OperationID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| OperationID | VARCHAR(50) | PK | Unique operation ID (OP-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| StationID | VARCHAR(50) | - | Production station identifier |
| OperatorName | VARCHAR(100) | - | Operator assigned |
| StartTime | DATETIME | - | Operation start timestamp |
| EndTime | DATETIME | - | Operation end timestamp |
| PlannedCycleTime | INT | - | Standard cycle time (seconds) |
| ActualCycleTime | INT | - | Actual cycle time from SCADA |
| Status | VARCHAR(50) | - | Running/Stopped/Down |
| DowntimeMinutes | INT | - | Total downtime in minutes |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `recordOperation()` | void | Log operation details |
| `calculateCycleTime()` | void | Calculate actual cycle time |
| `trackDowntime()` | void | Record downtime events |

##### Relationships

- **Operation** `1..*` ← `1` **ProductionOrder**: executed by
- **Operation** `*` → `1` **OEEDashboard**: contributes to
- **Operation** `*` ← `1` **PreventiveMaintenance**: blocked by

---

### 3.4 Material Management

#### **Recipe**

**Purpose:** Master data defining product specifications and bill of materials

**Stereotype:** `<<Material>>`  
**Primary Key:** `RecipeID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| RecipeID | VARCHAR(50) | PK | Unique recipe ID (RCP-XXX) |
| ProductCode | VARCHAR(50) | - | Product identifier |
| ProductDescription | VARCHAR(255) | - | Product name/description |
| ComponentMaterialCode | VARCHAR(50) | FK | Material reference (→ Inventory) |
| ComponentDescription | VARCHAR(255) | - | Material description |
| QuantityPerUnit | DECIMAL(10,3) | - | Material qty per product unit |
| EffectiveDate | DATE | - | Recipe activation date |
| ExpiryDate | DATE | - | Recipe expiration date |
| IsActive | BOOLEAN | - | Active recipe flag |
| CreatedBy | VARCHAR(100) | - | Recipe creator |
| CreatedDate | DATETIME | - | Recipe creation timestamp |
| TotalComponents | INT | - | Number of materials in recipe |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `createRecipe()` | void | Create new product recipe |
| `updateRecipe()` | void | Modify existing recipe |
| `validateCompleteness()` | Boolean | Verify all components defined |
| `getComponents()` | List | Retrieve all recipe components |

##### Relationships

- **Recipe** `1` → `0..*` **MaterialOrder**: defines quantities
- **Recipe** `*` → `1` **Inventory**: uses materials (via ComponentMaterialCode)

**Business Rule:**
> Recipe is the core master data that defines material requirements for each product variant.
> 
> **Example:**  
> BALL-ORG-01 requires:
> - 1 BTL-EMPTY
> - 10 BALL-ORANGE
> - 1 CAP-STD

---

#### **MaterialOrder**

**Purpose:** Links production orders to required materials based on recipes

**Stereotype:** `<<Material>>`  
**Primary Key:** `MaterialOrderID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `calculateRequiredQty()` | INT | PlannedQty × Recipe.QuantityPerUnit |
| `checkShortage()` | Boolean | Verify if QuantityRequired > AvailableQty |
| `issueMaterial()` | void | Issue material to production |
| `updateInventory()` | void | Deduct issued qty from Inventory |

##### Relationships

- **MaterialOrder** `1..*` ← `1` **ProductionOrder**: triggered by
- **MaterialOrder** `0..*` ← `1` **Recipe**: quantities defined by
- **MaterialOrder** `*` → `1` **Inventory**: issues from

**Business Rule:**
> Material Order auto-calculates quantities by multiplying:  
> **QuantityRequired = PlannedQty × Recipe.QuantityPerUnit**
> 
> No redundant stock fields - all stock data lives in Inventory.

---

#### **Inventory**

**Purpose:** Single source of truth for material stock levels and reorder management

**Stereotype:** `<<Material>>`  
**Primary Key:** `MaterialCode`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `addMaterial()` | void | Add new material to inventory |
| `updateStock()` | void | Update stock levels |
| `checkReorderLevel()` | Boolean | Verify if AvailableQty < ReorderLevel |
| `calculateConsumptionRate()` | Decimal | Calculate average consumption |
| `generateReorderAlert()` | void | Send low stock notification |
| `viewLowStockItems()` | List | Get all items with LowStockFlag = TRUE |

##### Relationships

- **Inventory** `1` ← `*` **Recipe**: supplies (via ComponentMaterialCode)
- **Inventory** `1` ← `*` **MaterialOrder**: issues to (via MaterialCode)

**Business Rule:**
> Inventory is the single source of truth for stock levels.
> 
> Includes reorder management:
> - **LowStockFlag**: Auto-set when AvailableQty < ReorderLevel
> - **SuggestedOrderQty**: MaxStockLevel - AvailableQty
> - **ConsumptionRate**: Tracked for planning

---

### 3.5 Quality Management

#### **QualityInspection**

**Purpose:** Records quality inspection results with multiple test criteria

**Stereotype:** `<<Quality>>`  
**Primary Key:** `InspectionID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| InspectionID | VARCHAR(50) | PK | Unique inspection ID (QI-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| BottleID | VARCHAR(50) | - | Optional specific bottle ID |
| InspectorName | VARCHAR(100) | - | Inspector assigned |
| InspectionDate | DATETIME | - | Inspection timestamp |
| CapTightness | VARCHAR(50) | - | Cap tightness result (Pass/Fail) |
| BallCount | INT | - | Actual ball count |
| BallColorMatch | BOOLEAN | - | Color match result |
| LeakTest | VARCHAR(50) | - | Leak test result (Pass/Fail) |
| VisualDefects | VARCHAR(255) | - | Visual defect description |
| InspectionResult | VARCHAR(50) | - | Pass/Fail/Rework |
| RejectionReason | VARCHAR(255) | - | Reason if failed |
| ApprovedForShipping | BOOLEAN | - | Shipping approval flag |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `performInspection()` | void | Execute quality checks |
| `recordResults()` | void | Log inspection results |
| `approveReject()` | void | Set overall inspection result |
| `updateTraceability()` | void | Link to traceability record |

##### Relationships

- **QualityInspection** `0..*` ← `1` **ProductionOrder**: inspects
- **QualityInspection** `1` → `1` **Traceability**: records results
- **User** `1` ← `0..*` **QualityInspection**: performs

---

#### **SPCMonitoring**

**Purpose:** Statistical Process Control monitoring with control limit tracking

**Stereotype:** `<<Quality>>`  
**Primary Key:** `SPCID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| SPCID | VARCHAR(50) | PK | Unique SPC record (SPC-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| CharacteristicName | VARCHAR(100) | - | What is being measured |
| MeasuredValue | DECIMAL(10,3) | - | Actual measured value |
| UCL | DECIMAL(10,3) | - | Upper Control Limit |
| LCL | DECIMAL(10,3) | - | Lower Control Limit |
| Target | DECIMAL(10,3) | - | Target value |
| MeasurementTime | DATETIME | - | Measurement timestamp |
| OutOfControl | BOOLEAN | - | TRUE if outside limits |
| ControlChartType | VARCHAR(50) | - | X-bar/R-chart/p-chart |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `recordMeasurement()` | void | Log SPC measurement |
| `checkControlLimits()` | Boolean | Verify if value within UCL/LCL |
| `generateChart()` | void | Create control chart visualization |
| `triggerAlert()` | void | Send alert if OutOfControl |

##### Relationships

- **SPCMonitoring** `0..*` ← `1` **ProductionOrder**: monitors

---

### 3.6 Monitoring & Analytics

#### **OEEDashboard**

**Purpose:** Calculates Overall Equipment Effectiveness metrics

**Stereotype:** `<<Monitoring>>`  
**Primary Key:** `OEEID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `calculateAvailability()` | Decimal | (ActualRuntime / PlannedProductionTime) × 100 |
| `calculatePerformance()` | Decimal | (ActualOutput / PlannedOutput) × 100 |
| `calculateQuality()` | Decimal | (GoodOutput / ActualOutput) × 100 |
| `calculateOEE()` | Decimal | (Availability × Performance × Quality) / 10000 |
| `displayRealtime()` | void | Show real-time OEE on dashboard |

##### Relationships

- **OEEDashboard** `1` ← `1` **ProductionOrder**: measures
- **OEEDashboard** `1` ← `*` **Operation**: receives data from

---

#### **Traceability**

**Purpose:** Complete bottle lifecycle tracking from production to shipping

**Stereotype:** `<<Monitoring>>`  
**Primary Key:** `TraceabilityID`  
**Unique Key:** `BottleID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `recordBottleProduction()` | void | Create traceability record |
| `linkMaterials()` | void | Record material batches used |
| `linkQualityResults()` | void | Link inspection results |
| `trackShipment()` | void | Update shipping status |
| `generateTraceReport()` | String | Generate complete trace report |

##### Relationships

- **Traceability** `1..*` ← `1` **ProductionOrder**: tracks
- **Traceability** `1` ← `1` **QualityInspection**: validates
- **Traceability** `0..*` ← `1` **Shipping**: updates status

**Business Rule:**
> Complete bottle lifecycle tracking from raw materials through shipping.

---

#### **Dashboard**

**Purpose:** Personalized user dashboards with real-time KPIs

**Stereotype:** `<<Monitoring>>`  
**Primary Key:** `DashboardID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `refreshKPIs()` | void | Update all dashboard metrics |
| `displayAlerts()` | void | Show active alerts |
| `showLiveProduction()` | void | Display real-time production status |

##### Relationships

- **Dashboard** `1` ← `1` **User**: views

---

### 3.7 Logistics

#### **Shipping**

**Purpose:** Manages shipment records and dispatch tracking

**Primary Key:** `ShipmentID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `createShipment()` | void | Create new shipment record |
| `updateTraceability()` | void | Update traceability shipping status |
| `recordDispatch()` | void | Record actual dispatch |

##### Relationships

- **Shipping** `0..*` ← `1` **SalesOrder**: shipped via
- **Shipping** `1` → `0..*` **Traceability**: updates

---

### 3.8 Maintenance & Support

#### **PreventiveMaintenance**

**Purpose:** Schedules and tracks preventive maintenance activities

**Primary Key:** `MaintenanceID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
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

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `scheduleMaintenance()` | void | Schedule new maintenance activity |
| `blockProduction()` | void | Prevent production during maintenance |
| `recordCompletion()` | void | Record maintenance completion |

##### Relationships

- **PreventiveMaintenance** `*` → `1` **Operation**: blocks

---

#### **SOP**

**Purpose:** Standard Operating Procedure document management

**Primary Key:** `SOPID`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| SOPID | VARCHAR(50) | PK | Unique SOP ID (SOP-XXXX) |
| SOPName | VARCHAR(255) | - | SOP document name |
| Category | VARCHAR(100) | - | Production/Quality/Safety |
| Version | VARCHAR(20) | - | SOP version number |
| UploadedBy | VARCHAR(100) | - | Uploader name |
| UploadDate | DATE | - | Upload timestamp |
| FilePath | VARCHAR(500) | - | File storage location |
| IsActive | BOOLEAN | - | Active SOP flag |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `uploadSOP()` | void | Upload new SOP document |
| `viewSOP()` | void | Display SOP to user |
| `updateVersion()` | void | Create new version |

---

### 3.9 SCADA Integration( NO table Visualization is required in ERP Sytem)

#### **SCADAData**

**Purpose:** Real-time SCADA data storage using tag-value pairs

**Primary Key:** `TagName`

##### Attributes

| **Attribute** | **Type** | **Key** | **Description** |
|---------------|----------|---------|-----------------|
| TagName | VARCHAR(100) | PK | SCADA tag identifier |
| ProductionOrderID | VARCHAR(50) | FK | Optional PO reference |
| StationID | VARCHAR(50) | - | Station identifier |
| TagValue | DECIMAL(10,3) | - | Real-time tag value |
| Timestamp | DATETIME | - | Data timestamp |
| DataType | VARCHAR(50) | - | Integer/Float/Boolean |

##### Methods

| **Method** | **Return Type** | **Description** |
|------------|-----------------|-----------------|
| `readTag()` | Decimal | Read current tag value |
| `writeTag()` | void | Write new tag value |
| `updateProduction()` | void | Update production-related metrics |

##### Relationships

- **SCADAData** `*` → `1` **ProductionOrder**: feeds data to

---

## 4. Class Relationships

### 4.1 Relationship Summary Table

| **From Class** | **To Class** | **Cardinality** | **Relationship Type** | **Description** |
|----------------|--------------|-----------------|----------------------|-----------------|
| CustomerOrder | SalesOrder | 1 : 1 | Composition | Generates |
| SalesOrder | ProductionOrder | 1 : 1 | Composition | Creates |
| SalesOrder | Shipping | 1 : 0..* | Association | Shipped via |
| ProductionOrder | MaterialOrder | 1 : 1..* | Composition | Triggers |
| ProductionOrder | Operation | 1 : 1..* | Composition | Executes |
| ProductionOrder | QualityInspection | 1 : 0..* | Association | Inspected by |
| ProductionOrder | SPCMonitoring | 1 : 0..* | Association | Monitored by |
| ProductionOrder | OEEDashboard | 1 : 1 | Association | Measured by |
| ProductionOrder | Traceability | 1 : 1..* | Composition | Tracks bottles |
| Recipe | MaterialOrder | 1 : 0..* | Association | Defines quantities |
| Recipe | Inventory | * : 1 | Association | Uses materials |
| MaterialOrder | Inventory | * : 1 | Association | Issues from |
| Operation | OEEDashboard | * : 1 | Association | Contributes to |
| QualityInspection | Traceability | 1 : 1 | Association | Records results |
| Shipping | Traceability | 1 : 0..* | Association | Updates status |
| SCADAData | ProductionOrder | * : 1 | Association | Feeds data to |
| PreventiveMaintenance | Operation | * : 1 | Association | Blocks |
| User | Dashboard | 1 : 1 | Association | Views |
| User | CustomerOrder | 1 : 0..* | Association | Creates |
| User | ProductionOrder | 1 : 0..* | Association | Manages |
| User | QualityInspection | 1 : 0..* | Association | Performs |

### 4.2 Relationship Diagram (Text)

```
Order Flow:
CustomerOrder (1) → generates (1) → SalesOrder (1) → creates (1) → ProductionOrder

Production Flow:
ProductionOrder (1) → triggers (1..*) → MaterialOrder
ProductionOrder (1) → executes (1..*) → Operation

Material Flow:
Recipe (1) → defines (0..*) → MaterialOrder (*) → issues from (1) → Inventory
Recipe (*) → uses (1) → Inventory

Quality Flow:
ProductionOrder (1) → inspected by (0..*) → QualityInspection
ProductionOrder (1) → monitored by (0..*) → SPCMonitoring

Traceability Flow:
ProductionOrder (1) → tracks (1..*) → Traceability
QualityInspection (1) → records (1) → Traceability
Shipping (1) → updates (0..*) → Traceability

OEE Flow:
ProductionOrder (1) → measured by (1) → OEEDashboard
Operation (*) → contributes to (1) → OEEDashboard
SCADAData (*) → feeds data to (1) → ProductionOrder

Shipping Flow:
SalesOrder (1) → shipped via (0..*) → Shipping

User Access:
User (1) → views (1) → Dashboard
User (1) → creates (0..*) → CustomerOrder
User (1) → manages (0..*) → ProductionOrder
User (1) → performs (0..*) → QualityInspection

Maintenance:
PreventiveMaintenance (*) → blocks (1) → Operation
```

---

## 5. Key Design Patterns

### 5.1 Single Source of Truth Pattern

**Inventory Class**: All material stock data resides only in Inventory
- MaterialOrder references Inventory but doesn't duplicate stock fields
- Recipe references Inventory for component materials
- Prevents data inconsistency and synchronization issues

### 5.2 Master Data Pattern

**Recipe Class**: Core master data defining product requirements
- All orders reference Recipe via ProductCode
- Material calculations driven by Recipe.QuantityPerUnit
- Centralized product definition

### 5.3 Aggregate Root Pattern

**ProductionOrder**: Central aggregate root for production
- Triggers MaterialOrder creation
- Links to Operation, Quality, SPC, OEE, Traceability
- Coordinates entire production lifecycle

### 5.4 Foreign Key Pattern

All relationships implemented using foreign keys:
- Ensures referential integrity
- Enables cascading operations
- Supports data consistency

### 5.5 Calculated Fields Pattern

**MaterialOrder.QuantityRequired**: Auto-calculated field
- Formula: `PlannedQty × Recipe.QuantityPerUnit`
- Not manually entered
- Always derived from master data

**OEEDashboard Metrics**: Calculated from raw data
- Availability, Performance, Quality percentages calculated
- OEE derived from components
- Real-time recalculation

---

## 6. Business Rules

### 6.1 Order Processing Rules

1. **CustomerOrder → SalesOrder**: One-to-one generation
2. **SalesOrder Status**: Must be "Approved" before creating ProductionOrder
3. **Material Availability**: SalesOrder checks before release

### 6.2 Material Planning Rules

1. **QuantityRequired Calculation**: `PlannedQty × Recipe.QuantityPerUnit`
2. **Shortage Detection**: `ShortageFlag = TRUE if QuantityRequired > Inventory.AvailableQty`
3. **Inventory Deduction**: Automatic on material issue
4. **Reorder Alert**: `LowStockFlag = TRUE if AvailableQty < ReorderLevel`

### 6.3 Quality Rules

1. **Shipping Approval**: Only `InspectionResult = "Pass"` sets `ApprovedForShipping = TRUE`
2. **SPC Control**: `OutOfControl = TRUE if MeasuredValue outside [LCL, UCL]`
3. **Traceability Requirement**: Every bottle must have traceability record

### 6.4 OEE Calculation Rules

1. **Availability** = `(ActualRuntime / PlannedProductionTime) × 100`
2. **Performance** = `(ActualOutput / PlannedOutput) × 100`
3. **Quality** = `(GoodOutput / ActualOutput) × 100`
4. **OEE** = `(Availability × Performance × Quality) / 10000`

### 6.5 Status Workflow Rules

**CustomerOrder Status Flow:**
```
Pending → Released → Completed
```

**SalesOrder Status Flow:**
```
Draft → Approved → Released
```

**ProductionOrder Status Flow:**
```
Pending → In-Progress → Completed
```

**MaterialOrder Status Flow:**
```
Pending → Issued / Short
```

**Shipping Status Flow:**
```
Planned → Dispatched → Delivered
```

---

## 7. Method Specifications

### 7.1 Critical Business Methods

#### MaterialOrder.calculateRequiredQty()

```
Method: calculateRequiredQty()
Returns: INT (Quantity Required)

Algorithm:
1. Get ProductionOrder.PlannedQty
2. Get Recipe.QuantityPerUnit for ProductCode and MaterialCode
3. Calculate: QuantityRequired = PlannedQty × QuantityPerUnit
4. Return QuantityRequired
```

#### MaterialOrder.checkShortage()

```
Method: checkShortage()
Returns: Boolean (TRUE if shortage exists)

Algorithm:
1. Get MaterialOrder.QuantityRequired
2. Get Inventory.AvailableQty for MaterialCode
3. If QuantityRequired > AvailableQty:
     Set ShortageFlag = TRUE
     Return TRUE
4. Else:
     Set ShortageFlag = FALSE
     Return FALSE
```

#### OEEDashboard.calculateOEE()

```
Method: calculateOEE()
Returns: DECIMAL(5,2) (OEE Percentage)

Algorithm:
1. Availability = calculateAvailability()
2. Performance = calculatePerformance()
3. Quality = calculateQuality()
4. OEE = (Availability × Performance × Quality) / 10000
5. Update OEEDashboard.OEE
6. Return OEE
```

#### Inventory.checkReorderLevel()

```
Method: checkReorderLevel()
Returns: Boolean (TRUE if reorder needed)

Algorithm:
1. Get Inventory.AvailableQty
2. Get Inventory.ReorderLevel
3. If AvailableQty < ReorderLevel:
     Set LowStockFlag = TRUE
     Calculate ShortageQty = ReorderLevel - AvailableQty
     Calculate SuggestedOrderQty = MaxStockLevel - AvailableQty
     Call generateReorderAlert()
     Return TRUE
4. Else:
     Set LowStockFlag = FALSE
     Return FALSE
```

#### Traceability.generateTraceReport()

```
Method: generateTraceReport()
Returns: String (Complete trace report)

Algorithm:
1. Retrieve Traceability record by BottleID
2. Get ProductionOrder details
3. Get MaterialsUsed (parse JSON/CSV)
4. Get QualityInspection results
5. Get Shipping details if shipped
6. Format complete report with:
   - Bottle ID
   - Product Code
   - Production Date & Shift
   - Operator & Station
   - Materials used (batches)
   - Quality status
   - Shipping status
7. Return formatted report
```

---

## Appendix A: Class Stereotypes

| **Stereotype** | **Classes** | **Purpose** |
|----------------|-------------|-------------|
| `<<Master>>` | User | Master data / Configuration |
| `<<Order>>` | CustomerOrder, SalesOrder | Order management |
| `<<Production>>` | ProductionOrder, Operation | Production execution |
| `<<Material>>` | Recipe, MaterialOrder, Inventory | Material management |
| `<<Quality>>` | QualityInspection, SPCMonitoring | Quality control |
| `<<Monitoring>>` | OEEDashboard, Traceability, Dashboard | Analytics & tracking |
| (None) | Shipping, PreventiveMaintenance, SOP, SCADAData | Support functions |

---

## Appendix B: Naming Conventions

### Primary Keys
- Format: `{ClassName}ID`
- Examples: `UserID`, `ProductionOrderID`, `InspectionID`

### Auto-generated IDs
- Format: `{PREFIX}-{SEQUENCE}`
- Examples:
  - `PO-0001` (ProductionOrder)
  - `SO-0001` (SalesOrder)
  - `QI-0001` (QualityInspection)
  - `SPC-0001` (SPCMonitoring)

### Foreign Keys
- Use same name as referenced primary key
- Examples: `ProductionOrderID` references `ProductionOrder.ProductionOrderID`

### Status Fields
- Suffix: `Status`
- Examples: `OrderStatus`, `ProductionOrderStatus`, `ShippingStatus`

### Boolean Flags
- Suffix: `Flag` or `Enabled`
- Examples: `ShortageFlag`, `LowStockFlag`, `TwoFactorEnabled`

---

**Document End**

**Revision History:**
| **Version** | **Date** | **Changes** | **Author** |
|-------------|----------|-------------|------------|
| 1.0 | November 19, 2025 | Initial UML class diagram documentation | System Documentation Team |


