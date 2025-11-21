

## 📋 Application Overview for ERP

### 🎯 ERP Simulation Application - Purpose & Context

This is an **ERP simulation application** designed to demonstrate end-to-end manufacturing operations for a **bottle assembly production line**. The application simulates a real-world manufacturing scenario where raw materials are consumed to produce finished goods.

### 🏭 Production Scenario

**Final Product:** Assembled Bottles (with colored balls inside)

**Raw Materials Used:**

- **Empty Bottle** - The main container component
- **Orange Balls** - Decorative/functional filling material
- **Blue Balls** - Decorative/functional filling material
- **Green Balls** - Decorative/functional filling material
- **Bottle Cap** - Sealing component for the bottle

### 📦 Product Recipe Logic

Each **finished bottle product** can have different configurations based on customer requirements. For example:

- **Product Code: BALL-ORG-01** → 1 Bottle + 10 Orange Balls + 1 Cap
- **Product Code: BALL-BLUE-01** → 1 Bottle + 10 Blue Balls + 1 Cap
- **Product Code: BALL-MIX-01** → 1 Bottle + 5 Orange + 3 Blue + 2 Green Balls + 1 Cap

The Recipe defines the **material consumption ratio** for each product variant.

### 🔄 Material Flow in the System

- **Customer Order** → Customer orders a specific product (e.g., 100 units of BALL-ORG-01)
- **Sales Order** → Order is confirmed and released for production
- **Production Order** → System creates production order with planned quantity
- **Material Order** → System **auto-calculates** required raw materials based on Recipe:
  - 10 Bottles
  - 10 Orange Balls (1 per bottle)
  - 10 Caps
- **Material Issue** → Materials are withdrawn from **Inventory**
- **Production Execution** → Bottles are assembled at production stations
- **Quality Check** → Finished bottles are inspected
- **Shipping** → Approved bottles are dispatched to customer

### 🗄️ Inventory Management

The system maintains inventory for all **5 raw materials**:

- Material codes: BTL-EMPTY, BALL-ORANGE, BALL-BLUE, BALL-GREEN, CAP-STD
- Stock levels are updated in **real-time** as materials are consumed
- **Auto-reorder alerts** trigger when stock falls below minimum levels
- Inventory can be replenished through the **Reorder Module**

### 📊 Key Integration Points for Developers

- **Recipe Master Table** → Must store material requirements per product
- **Material Order Calculation** → Multiply Recipe quantities by PlannedQty
- **Inventory Updates** → Deduct consumed quantities in real-time
- **SCADA Integration** → Track actual production count and update material consumption
- **Traceability** → Each bottle gets unique ID linking back to materials used

### 💡 Developer Notes

- Material codes must be **standardized** across all modules
- The system should **prevent production** if raw materials are insufficient
- Consider implementing **batch tracking** for materials (especially balls)
- Quality checks should verify both **assembly correctness** and **material quality**
- Reports should show **material consumption vs. planned** for cost analysis

## 1\. Login Page

### � Section Overview

Authentication screen for all users. Validates credentials and assigns role-based access (Admin, Operator, Manager, etc.). Supports two-factor authentication via SMS or email for enhanced security.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| Username | User entry | Authentication System | User identification | john.doe |
| Password | User entry | Authentication System | Credential verification | \*\*\*\*\*\*\*\* |
| Role | Auto (from User Master) | Dashboard, All Modules | Role-based access control | Admin / Operator / Manager |
| TwoFactorCode | User entry (optional) | Authentication System | Additional security layer | 123456 |
| SessionID | Auto-generated | All modules | Session tracking | SESS-20250715-001 |
| LoginTime | Auto (timestamp) | Audit logs | Track user activity | 2025-07-15 08:30:00 |

### 🔹 Auto-Calculated / Auto-Filled Data

- Role fetched automatically after authentication from User Master
- SessionID auto-generated upon successful login
- LoginTime auto-recorded
- Two-factor authentication code sent via SMS or email

### 🔹 Outputs / Actions

- Login validation
- Redirect to Dashboard based on role
- Session creation and token generation
- Log login attempt (success/failure)

### 🔹 Navigation

Dashboard

## 2\. Home Dashboard

### � Section Overview

Central control panel showing real-time KPIs, production status, and quick navigation to all modules. Displays OEE metrics, order status, inventory alerts, and live SCADA data from production stations.

### 📋 Field Details

| **Cards** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| TotalOrders | Auto (from Customer Order) | Dashboard widgets | Show order volume | 45  |
| PendingOrders | Auto (from Sales Order) | Dashboard widgets | Track pending approvals | 12  |
| InProductionOrders | Auto (from Production Order) | Dashboard widgets | Active production count | 8   |
| CompletedOrders | Auto (from Production Order) | Dashboard widgets | Finished orders today | 25  |
| OEE | Auto-calculated (A × P × Q) | Performance metrics | Overall equipment effectiveness | 85.5% |
| Availability | Auto (from Operation data) | OEE calculation | Machine uptime | 92% |
| Performance | Auto (from Operation data) | OEE calculation | Speed efficiency | 95% |
| Quality | Auto (from Quality data) | OEE calculation | Good units % | 98% |
| EstimatedCompletionTime | Auto-calculated | Production planning | ETA for all orders | 2025-07-15 16:30 |
| LiveStationStatus | SCADA real-time | Operations monitoring | Station running/down | Station 1: Running |
| InventoryLowStockAlert | Auto (from Inventory) | Procurement alerts | Material shortage warning | BALL-ORANGE: Low |
| CurrentShift | Auto (from system time) | Operations | Active shift | Shift A (06:00-14:00) |
| RejectionCount | Auto (from Quality) | Quality metrics | Failed units today | 15  |

### 🔹 Auto-Calculated / Auto-Filled Data

- OEE auto-calculated (Availability × Performance × Quality)
- Estimated Completion Time calculated from pending orders and TACT time
- Live station status fetched from SCADA tags
- Inventory low-stock auto-alert when stock < reorder level
- Current shift determined by system time

### 🔹 Outputs / Actions

- Quick navigation to all modules
- Display KPIs: Orders, Production, Rejections
- Live shift status indicator
- Alert notifications for critical issues
- Refresh real-time data every 30 seconds

### 🔹 Navigation

All modules

## 3\. Customer Order

### 📌 Section Overview

This is where customer orders are captured. The **ProductCode** selected here determines which raw materials (bottles, balls, caps) will be consumed during production. Each product code links to a specific Recipe.

**Available Product Variants (Examples):**

- BALL-ORG-01 → Bottle with Orange Balls
- BALL-BLUE-01 → Bottle with Blue Balls
- BALL-GREEN-01 → Bottle with Green Balls
- BALL-MIX-01 → Bottle with Mixed Color Balls

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| CustomerOrderID | Auto-generated | Sales Order, Reports | Unique order identifier & master link | 10001 |
| OrderDate | Auto (system date) | Sales Order, Tracking | Order placement timestamp | 2025-07-12 |
| DeliveryDate | User entry | Sales Order, Production Planning | Target delivery date | 2025-07-19 |
| ProductCode | User entry (Dropdown from Recipe) | Sales Order, Production, Material Order | Determines Recipe & materials needed | BALL-ORG-01 |
| OrderedQty | User entry | Sales Order → Production Order | Quantity to produce (becomes PlannedQty) | 20  |
| OrderStatus | Default: Pending | Dashboard, Tracking | Order lifecycle status | Pending / Confirmed |

### 🔹 Auto-Calculated / Auto-Filled Data

- OrderDate auto-filled
- CustomerOrderID auto-generated

### 🔹 Outputs / Actions

- Create new Customer Order
- Forward order details to Sales Order

### 🔹 Navigation

Sales Order

## 4\. Sales Order

### 📌 Section Overview

Sales Orders are generated from approved Customer Orders. This screen validates order feasibility and triggers production planning. The system checks if sufficient raw materials (bottles, balls, caps) are available in inventory before releasing the order.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| SalesOrderID | Auto-generated | Production Order, Material Order, Reports | Unique sales order identifier | SO-3022 |
| CustomerOrderID | Auto (from Customer Order) | Traceability, Reports | Links back to customer order | 10001 |
| ProductCode | Auto (from Customer Order) | Production Order, Recipe lookup, Material calculation | Drives material requirements | BALL-ORG-01 |
| Quantity | Auto (from Customer Order) | Production Order (becomes PlannedQty) | Production quantity & material multiplier | 20  |
| ManufacturingPlant | User entry | Production routing, Inventory allocation | Which plant will produce | Plant-1 |
| DueDate | User entry | Production scheduling, Dashboard | Production deadline | 2025-07-19 |
| Status | Default: Pending | Production Order, Dashboard | Release control (must be Released to proceed) | Released / Pending |
| ApprovedBy | Auto (current user) | Audit trail | Who approved the order | Manager John |
| ApprovalDate | Auto (timestamp) | Tracking | When order was released | 2025-07-13 10:15 |

### 🔹 Auto-Calculated / Auto-Filled Data

- CustomerOrderID auto-filled
- Product details auto-loaded from Customer Order
- Status defaults to Pending

### 🔹 Outputs / Actions

- Approve Sales Order
- Generate Production Order

### 🔹 Navigation

Production Order

## 5\. Production Order

### 📌 Section Overview

Production Orders are created from Released Sales Orders. This triggers the **Material Order** module which calculates exact quantities of bottles, balls (orange/blue/green), and caps needed based on the Recipe. Each produced bottle gets a unique tracking ID for traceability.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| ProductionOrderID | Auto-generated | Material Order, Operation, Quality, Traceability | Unique production order identifier | PO-5501 |
| SalesOrderID | Auto (from Sales Order) | Traceability, Reports | Links to sales order | SO-3022 |
| ProductCode | Auto (from Sales Order) | Recipe lookup, Material Order | Determines which materials to consume | BALL-ORG-01 |
| PlannedQty | Auto (from Sales Order Quantity) | Material Order (Recipe multiplier), OEE, ETA | Target production quantity | 100 |
| TACTTime (sec/unit) | User entry | OEE Performance calculation, ETA | Standard time per unit | 600 sec (10 min) |
| StartDate | User entry / Auto | Reports, Scheduling | Production start timestamp | 2025-07-15 08:00 |
| EndDate | Auto (from SCADA event) | Reports, OEE | Production completion timestamp | 2025-07-15 16:30 |
| ProducedQty | SCADA real-time | OEE, Quality, ETA, Material consumption | Actual units produced (live counter) | 0 → 85 → 100 |
| ProductionOrderStatus | Auto (based on progress) | Dashboard, Reports | Pending / In Progress / Completed | In Progress |
| ShiftID | Auto / User entry | Reports, OEE | Which shift produced | Shift A |
| OperatorName | User entry | Reports, Audit | Who is running production | John Doe |

### 🔹 Auto-Calculated / Auto-Filled Data

- SalesOrderID auto-filled
- ProducedQty auto-updated from SCADA 'GoodCount' tag
- Bottle ID auto-generated per unit: BOT-YYYYMMDD-SEQ

### 🔹 Outputs / Actions

- Trigger Material Requirement
- Activate Production Tracking
- Update status based on progress

### 🔹 Navigation

Material Order → Operation → Quality → OEE

## 6\. Material Order

### 📌 Section Overview

This is the **core material management module** for the ERP simulation. When a Production Order is created, this module automatically calculates the required quantities of all raw materials based on the Recipe:

- **Empty Bottles** (Material Code: BTL-EMPTY)
- **Orange Balls** (Material Code: BALL-ORANGE)
- **Blue Balls** (Material Code: BALL-BLUE)
- **Green Balls** (Material Code: BALL-GREEN)
- **Bottle Caps** (Material Code: CAP-STD)

**Example Calculation for ProductCode BALL-ORG-01 with PlannedQty = 100:**

- Recipe defines: 1 Bottle + 10 Orange Balls + 1 Cap per unit
- Required: 100 Bottles + 1000 Orange Balls + 100 Caps

The system creates **separate Material Order records** for each raw material type.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| MaterialOrderID | Auto-generated | Material Issue, Inventory, Reports | Unique material order identifier | MO-771 |
| ProductionOrderID | Auto (from Production Order) | Traceability, Reports | Links to production order | PO-5501 |
| MaterialCode | Auto (from Recipe) | Inventory lookup, Material Issue | Which material is needed | BALL-ORANGE |
| MaterialName | Auto (from Inventory Master) | Display, Reports | Material description | Orange Balls |
| UnitOfMeasure | Auto (from Inventory Master) | Inventory transactions | Measurement unit | EA (Each) |
| QuantityRequired | Auto-calculated (PlannedQty × Recipe Qty) | Material Issue, Shortage check | How much material needed | 20  |
| QuantityIssued | User entry (Material Issue screen) | Inventory deduction | Actual material withdrawn from stock | 20  |
| ShortageFlag | Auto (if Required > Inventory Stock) | Alerts, Production blocking | Material shortage indicator | FALSE / TRUE |
| IssueDate | Auto (timestamp) | Audit trail | When material was issued | 2025-07-15 08:00 |
| IssuedBy | Auto (current user) | Audit trail | Who issued the material | Warehouse Staff |
| MaterialOrderStatus | Auto / User | Workflow tracking | Pending / Issued / Short | Issued |

### 🔹 Auto-Calculated / Auto-Filled Data

- QuantityRequired auto-calculated from Recipe (e.g., for 100 bottles: 100 bottles + 1000 balls + 100 caps)
- MaterialCode, MaterialName, UnitOfMeasure auto-fetched from Recipe and Inventory Master
- ShortageFlag auto-detected by comparing QuantityRequired vs. current Inventory stock level
- Multiple Material Order records created per Production Order (one for each Recipe component)
- IssueDate and IssuedBy auto-captured when material is issued
- MaterialOrderStatus auto-set based on issue completion

### 🔹 Outputs / Actions

- Create Material Order records for each raw material in Recipe
- Check inventory stock levels and flag shortages before issuing
- Update Inventory table: Deduct QuantityIssued from AvailableQty in Inventory Master
- Block production if ShortageFlag = TRUE for any material
- Display material consumption summary
- Generate material issue report

### 🔹 Navigation

Inventory / Reorder Module

## 7\. Inventory Management (Admin Only)

### 📌 Section Overview

Central repository for all raw materials used in bottle production. This module maintains stock levels, tracks consumption, and generates reorder alerts when materials fall below minimum thresholds.

**Materials Managed:**
- Empty Bottles (BTL-EMPTY)
- Orange Balls (BALL-ORANGE)
- Blue Balls (BALL-BLUE)
- Green Balls (BALL-GREEN)
- Bottle Caps (CAP-STD)

**Key Functions:**
- Real-time stock level updates as materials are consumed
- Auto-generate reorder alerts when stock < ReorderLevel
- Manual stock adjustments during physical inventory
- Consumption tracking and forecasting
- View low-stock materials requiring immediate action

**Sample Material Master Data:**

| Material Code | Description | Category | Current Stock | Reorder Level | Unit |
| --- | --- | --- | --- | --- | --- |
| BTL-EMPTY | Empty Plastic Bottle | Container | 5000 | 1000 | EA  |
| BALL-ORANGE | Orange Balls | Filling Material | 25000 | 5000 | EA  |
| BALL-BLUE | Blue Balls | Filling Material | 18000 | 5000 | EA  |
| BALL-GREEN | Green Balls | Filling Material | 22000 | 5000 | EA  |
| CAP-STD | Standard Bottle Cap | Closure | 4500 | 1000 | EA  |

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| MaterialCode | User entry | Material Order, Recipe, Reports | Unique material identifier | BALL-ORANGE |
| MaterialDescription | User entry | All modules (display) | Material name | Orange Balls |
| Category | User entry (Dropdown) | Reports, Grouping | Material classification | Filling Material |
| AvailableQty | User entry / Auto-update | Material Order, Alerts | Current stock level | 25000 |
| ReorderLevel | User entry | Reorder alerts | Minimum stock threshold | 5000 |
| MaxStockLevel | User entry | Reorder calculation | Maximum storage capacity | 30000 |
| UnitOfMeasure | User entry | Material Order, Transactions | Measurement unit | EA / KG / LTR |
| ConsumptionRate | Auto-calculated | Forecasting | Average daily usage | 500 units/day |
| LowStockFlag | Auto (if Qty < Reorder) | Dashboard alerts | Stock alert indicator | FALSE / TRUE |
| ShortageQty | Auto (Reorder - Available) | Reorder planning | How much below threshold | 500 |
| SuggestedOrderQty | Auto (Max - Available) | Purchase planning | Recommended reorder quantity | 10000 |
| LastUpdated | Auto (timestamp) | Audit trail | Last stock change date | 2025-07-15 14:30 |
| UpdatedBy | Auto (current user) | Audit trail | Who made last change | Admin User |

### 🔹 Auto-Calculated / Auto-Filled Data

- LastUpdated auto-set on any stock change
- UpdatedBy captures current logged-in user
- LowStockFlag auto-triggered when AvailableQty < ReorderLevel
- ShortageQty = ReorderLevel - AvailableQty (if negative, material is below threshold)
- SuggestedOrderQty = MaxStockLevel - AvailableQty
- ConsumptionRate calculated from Material Order history (rolling 7-day or 30-day average)
- AvailableQty auto-updated when materials are issued via Material Order

### 🔹 Outputs / Actions

- **Add/Edit Materials:** Add new material to inventory or update existing material details
- **Manual Stock Adjustment:** Adjust quantity during physical inventory or receiving shipments
- **View All Materials:** Display complete inventory with stock levels
- **View Low Stock Items:** Filter and display materials where LowStockFlag = TRUE
- **Reorder Alert List:** Show materials needing reorder with suggested quantities
- **Consumption History:** View material usage trends over time
- **Generate Reports:** Stock valuation, consumption analysis, reorder requirements

### 🔹 Navigation

Material Order, Recipe, Dashboard

## 8\. Recipe Management

### 📌 Section Overview

**Critical Module for Material Calculation!** This defines the recipe for each product variant. The Recipe determines exactly how many bottles, balls (by color), and caps are needed to produce one finished unit.

**Recipe Structure Example:**

| Product Code | Product Description | Component Material Code | Component Description | Quantity Per Unit |
| --- | --- | --- | --- | --- |
| BALL-ORG-01 | Bottle with Orange Balls | BTL-EMPTY | Empty Bottle | 1   |
|     |     | BALL-ORANGE | Orange Balls | 10  |
|     |     | CAP-STD | Bottle Cap | 1   |
| BALL-BLUE-01 | Bottle with Blue Balls | BTL-EMPTY | Empty Bottle | 1   |
|     |     | BALL-BLUE | Blue Balls | 10  |
|     |     | CAP-STD | Bottle Cap | 1   |
| BALL-GREEN-01 | Bottle with Green Balls | BTL-EMPTY | Empty Bottle | 1   |
|     |     | BALL-GREEN | Green Balls | 10  |
|     |     | CAP-STD | Bottle Cap | 1   |
| BALL-MIX-01 | Bottle with Mixed Balls | BTL-EMPTY | Empty Bottle | 1   |
|     |     | BALL-ORANGE | Orange Balls | 5   |
|     |     | BALL-BLUE | Blue Balls | 3   |
|     |     | BALL-GREEN | Green Balls | 2   |
|     |     | CAP-STD | Bottle Cap | 1   |

### � Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| RecipeID | Auto-generated | Reports, Audit | Unique Recipe record identifier | RCP-101 |
| ProductCode | User entry | Material Order, Production | Parent product (finished good) | BALL-ORG-01 |
| ProductDescription | User entry | Display, Reports | Product name | Bottle with Orange Balls |
| ComponentMaterialCode | User entry | Material Order calculation | Raw material code | BALL-ORANGE |
| ComponentDescription | Auto (from Inventory) | Display | Raw material name | Orange Balls |
| QuantityPerUnit | User entry | Material Order calculation | How much material per 1 finished unit | 10  |
| EffectiveDate | User entry | Recipe versioning | When this Recipe becomes active | 2025-01-01 |
| ExpiryDate | User entry (optional) | Recipe versioning | When this Recipe expires | NULL (current) |
| IsActive | User entry / Auto | Material Order lookup | Active Recipe flag | TRUE / FALSE |
| CreatedBy | Auto (current user) | Audit trail | Who created Recipe | Engineering Team |
| CreatedDate | Auto (timestamp) | Audit trail | When Recipe was created | 2025-01-15 |
| TotalComponents | Auto-calculated | Validation | How many materials in this Recipe | 3   |

### 🔹 Auto-Calculated / Auto-Filled Data

- Total components count per product
- Validation that all components exist in Inventory Master

### 🔹 Outputs / Actions

- Create/Update Recipe for products
- Validate Recipe completeness (all required materials defined)
- Export Recipe for production planning
- Recipe comparison between product variants
- **Used by Material Order module to calculate requirements**

### 🔹 Navigation

Production Order / Material Order

## 9\. Operation / Performance

### � Section Overview

Tracks real-time production performance at each station. Monitors cycle times, downtime, and operator efficiency. Data feeds into OEE calculations to measure overall equipment effectiveness.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| OperationID | Auto-generated | Reports, OEE | Unique operation record ID | OPR-2501 |
| ProductionOrderID | Auto (from Production Order) | Traceability | Links to production order | PO-5501 |
| StationID | User entry / Auto | SCADA mapping | Which station is running | Station-01 |
| OperatorName | User entry | Performance tracking, Audit | Who is operating | John Doe |
| StartTime | Auto / SCADA | Cycle time calculation | Operation start timestamp | 2025-07-15 08:00:00 |
| EndTime | Auto / SCADA | Cycle time calculation | Operation end timestamp | 2025-07-15 08:10:00 |
| PlannedCycleTime | From Production Order (TACT) | Performance calculation | Standard time per unit (seconds) | 600 sec |
| ActualCycleTime | Auto / SCADA | Performance calculation | Real time taken per unit | 630 sec |
| Status | SCADA real-time / User entry | Dashboard, Alerts | Running / Stopped / Down | Running |
| DowntimeMinutes | Auto / SCADA (StationDown tag) | Availability calculation | Total downtime in period | 15 min |

### 🔹 Auto-Calculated / Auto-Filled Data

- Cycle Time auto-read from SCADA
- Downtime auto-read from StationDown tag
- Status auto-updated from SCADA

### 🔹 Outputs / Actions

- Push operation data to OEE calculations
- Track station performance

### 🔹 Navigation

Quality / OEE

## 10\. Quality Inspection

### � Section Overview

Records quality inspection results for each production batch or individual bottle. Tracks passed and failed quantities to calculate quality rates. Data feeds into OEE Quality metric and SPC monitoring.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| InspectionID | Auto-generated | Reports, Traceability | Unique inspection record ID | QI-8801 |
| ProductionOrderID | Auto (from Production Order) | Traceability | Links to production order | PO-5501 |
| BottleID | User entry / SCADA | Traceability | Specific bottle inspected | BOT-20250715-0085 |
| InspectorName | User entry / Auto | Audit trail | Who performed inspection | Quality Team - Sarah |
| InspectionDate | Auto (timestamp) | Reports, Tracking | When inspection performed | 2025-07-15 16:00 |
| CapTightness | User entry / SCADA | Quality check | Cap seal test result | Pass / Fail |
| BallCount | User entry / SCADA | Quality check | Number of balls counted | 10  |
| BallColorMatch | User entry / SCADA | Quality check | Color matches recipe | TRUE / FALSE |
| LeakTest | User entry / SCADA | Quality check | Leak test result | Pass / Fail |
| VisualDefects | User entry | Defect tracking | Visual defect description | Scratch on cap, misaligned label |
| InspectionResult | User entry / Auto | OEE Quality, Shipping | Overall inspection result | Pass / Fail / Rework |
| RejectionReason | User entry | Defect analysis | Why inspection failed | Improper cap seal |
| ApprovedForShipping | User entry | Shipping module | Final shipping approval | TRUE / FALSE |

### 🔹 Auto-Calculated / Auto-Filled Data

- InspectionDate auto-set
- InspectionResult auto-determined from test results

### 🔹 Outputs / Actions

- Insert Quality Inspection record
- Send data to OEE for quality metrics
- Update ApprovedForShipping status

### 🔹 Navigation

SPC / OEE

## 11\. SPC Monitoring

### � Section Overview

Statistical Process Control (SPC) monitoring tracks process parameters to ensure they stay within control limits. Helps identify process variations before they cause quality issues. Plots control charts for parameters like cap torque, fill level, etc.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| SPCID | Auto-generated | Reports, Charts | Unique SPC record identifier | SPC-4401 |
| ProductionOrderID | Auto (from Production Order) | Traceability | Links to production order | PO-5501 |
| CharacteristicName | User entry | Chart plotting, Analysis | What is being measured | Cap Torque |
| MeasuredValue | User entry / SCADA | Control limit check | Measured value | 12.5 |
| UCL | Auto (from config) | Out-of-control detection | Upper Control Limit | 15.0 |
| LCL | Auto (from config) | Out-of-control detection | Lower Control Limit | 10.0 |
| Target | Auto (from config) | Deviation calculation | Target value | 12.0 |
| MeasurementTime | Auto (timestamp) | Time-series plotting | When measured | 2025-07-15 10:30 |
| OutOfControl | Auto-calculated | Alerts | TRUE if outside control limits | FALSE / TRUE |
| ControlChartType | User entry / Config | Chart type selection | Type of control chart | X-bar / R-chart / p-chart |

### 🔹 Auto-Calculated / Auto-Filled Data

- UCL, LCL, Target auto-loaded from configuration
- OutOfControl auto-determined (TRUE if MeasuredValue outside UCL/LCL)
- MeasurementTime auto-set

### 🔹 Outputs / Actions

- Plot SPC control chart by ControlChartType
- Trigger alerts when OutOfControl is TRUE

### 🔹 Navigation

Reports

## 12\. OEE Dashboard

### 📌 Section Overview

Overall Equipment Effectiveness (OEE) dashboard provides real-time visibility into production efficiency. Calculates OEE as the product of Availability, Performance, and Quality. Integrates data from Operations, Quality, and SCADA systems.

**OEE Formula:** OEE = Availability × Performance × Quality

### � Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| OEEID | Auto-generated | Reports, Trending | Unique OEE record identifier | OEE-3301 |
| ProductionOrderID | Auto (from Production Order) | Traceability | Links to production order | PO-5501 |
| ShiftID | Auto (from Production Order) | Shift-wise analysis | Which shift | Shift A |
| PlannedProductionTime | From schedule (minutes) | Availability calculation | Total scheduled time | 480 min (8 hrs) |
| ActualRuntime | From Operation / SCADA | Availability calculation | Actual running time | 450 min |
| Downtime | From Operation / SCADA | Availability calculation | Total downtime | 30 min |
| PlannedOutput | From Production Order (PlannedQty) | Performance calculation | Target production quantity | 100 |
| ActualOutput | From Production Order (ProducedQty) | Performance calculation | Actual produced quantity | 85  |
| GoodOutput | From Quality Inspection | Quality calculation | Quality-approved quantity | 83  |
| RejectedQty | From Quality Inspection | Quality calculation | Rejected quantity | 2   |
| Availability | Auto-calculated | OEE calculation | Availability % (Runtime/Planned) | 93.75% |
| Performance | Auto-calculated | OEE calculation | Performance % (Actual/Ideal) | 95.24% |
| Quality | Auto-calculated | OEE calculation | Quality % (Good/Actual) | 97.65% |
| OEE | Auto (A × P × Q) | Performance KPI | OEE % (A × P × Q) | 87.06% |

### 🔹 Auto-Calculated / Auto-Filled Data

- Availability = (ActualRuntime / PlannedProductionTime) × 100
- Performance = (ActualOutput / PlannedOutput) × 100
- Quality = (GoodOutput / ActualOutput) × 100
- OEE = Availability × Performance × Quality

### 🔹 Outputs / Actions

- Visual dashboard
- OEE trend analysis

### 🔹 Navigation

Dashboard

## 13\. Traceability (Bottle ID Tracking)

### � Section Overview

Complete lifecycle tracking of each bottle from production to shipment. Uses unique BottleID to trace materials used, production details, quality results, and shipping information. Critical for recalls and audit compliance.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| TraceabilityID | Auto-generated | Reports, Audit | Unique traceability record identifier | TRC-20250715-001 |
| BottleID | Auto-generated (Production) | Search key, All modules | Unique bottle identifier | BOT-20250715-0001 |
| ProductionOrderID | From Production Order | Linking data | Which production order | PO-5501 |
| ProductCode | From Production Order | Product identification | Which product variant | BALL-ORG-01 |
| MaterialsUsed | From Material Order | Material traceability | Which raw materials consumed (JSON/CSV) | BTL-001, BALL-ORG-Batch-52 |
| ProductionDate | From Production Order | Lifecycle tracking | When produced | 2025-07-15 |
| ShiftID | From Production Order | Batch tracking | Which shift produced | Shift A |
| OperatorName | From Production Order | Accountability | Who produced | John Doe |
| StationID | From Operation | Station tracking | Which station produced | Station-01 |
| QualityStatus | From Quality Inspection | Quality traceability | Pass / Fail / Rework | Pass |
| InspectionID | From Quality Inspection | Quality link | Reference to inspection | QC-5501-001 |
| ShippingStatus | From Shipping | Dispatch tracking | Not Shipped / Shipped | Shipped |
| ShipmentDate | From Shipping | Delivery tracking | When dispatched | 2025-07-17 |
| TraceabilityStatus | Auto (current stage) | Lifecycle status | Produced / Inspected / Shipped | Shipped |

### 🔹 Auto-Calculated / Auto-Filled Data

- Bottle flow auto-tracked from production to inspection to dispatch

### 🔹 Outputs / Actions

- Show complete lifecycle of bottle
- Enable audit tracing

### 🔹 Navigation

Shipping

## 14\. Shipping Schedule

### � Section Overview

Manages dispatch of finished bottles to customers. Links shipped products to sales orders and updates traceability status. Tracks vehicle information and delivery schedules.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| ShipmentID | Auto-generated | Logistics, Tracking | Unique shipment identifier | SHIP-1201 |
| SalesOrderID | Auto (from Sales Order) | Order fulfillment | Which order being shipped | SO-3022 |
| CustomerOrderID | From Sales Order | Customer reference | Original customer order | 10001 |
| ProductCode | From Sales Order | Product verification | What is being shipped | BALL-ORG-01 |
| QuantityShipped | User entry | Inventory update | How many bottles shipped | 95  |
| DispatchDate | User entry | Delivery timeline | When shipped | 2025-07-17 |
| ExpectedDeliveryDate | User entry / Auto | Customer notification | Estimated delivery | 2025-07-19 |
| ShippingStatus | Default: Planned | Status tracking | Planned / Dispatched / Delivered | Dispatched |
| BottleIDsShipped | From Production/Quality | Traceability | List of bottle IDs | BOT-20250715-0001 to 0095 |
| Remarks | User entry | Special instructions | Delivery notes | Fragile - Handle with care |

### 🔹 Auto-Calculated / Auto-Filled Data

- SalesOrderID auto-loaded
- Default Status: Planned

### 🔹 Outputs / Actions

- Complete dispatch entry
- Update traceability to 'Dispatched'

### 🔹 Navigation

Dashboard

## 15\. Process Flow Visualizer

### 📌 Section Overview

Interactive visual representation of the production flow from order receipt to dispatch. Shows current status of orders in each stage (Order → Inventory Check → Production → Quality → Shipping). Color-coded status indicators for quick monitoring.

### � Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| OrderID | Auto (Customer/Sales Order) | Visualization mapping | Which order to track | SO-3022 |
| CurrentStage | Auto (from order status) | Visual highlighting | Where order is now | Production |
| CustomerOrderStatus | From Customer Order | Flow stage 1 | Order received | Confirmed |
| SalesOrderStatus | From Sales Order | Flow stage 2 | Order released | Released |
| MaterialOrderStatus | From Material Order | Flow stage 3 | Materials issued | Completed |
| ProductionOrderStatus | From Production Order | Flow stage 4 | Production progress | In Progress - 85% |
| QualityStatus | From Quality Inspection | Flow stage 5 | Inspection done | Pending |
| ShippingStatus | From Shipping | Flow stage 6 | Dispatch status | Not Started |
| StageColor | Auto (based on status) | Visual indicator | Green/Yellow/Red | Yellow (In Progress) |
| StageTimestamp | Auto (from each module) | Timeline tracking | When stage completed | 2025-07-15 08:00 |
| BottleneckFlag | Auto-calculated | Process optimization | Delay indicator | FALSE / TRUE |
| EstimatedCompletion | Auto-calculated | Planning | Predicted finish time | 2025-07-15 16:30 |
| ProgressPercentage | Auto (overall) | Visual progress bar | Overall completion % | 70% |
| Remarks | Combined from stages | Issue tracking | Stage-specific notes | Awaiting final inspection |

### 🔹 Auto-Calculated / Auto-Filled Data

- Auto-highlight current production stage
- Reflect live production status

### 🔹 Outputs / Actions

- Interactive visual flow: Order → Inventory → Production → Inspection → Dispatch

### 🔹 Navigation

All modules

## 16\. Preventive Maintenance

### � Section Overview

Schedules and tracks preventive maintenance activities for production equipment. Blocks production orders during active maintenance windows. Maintains maintenance history for audit and reliability analysis.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| MaintenanceID | Auto-generated | Scheduling, Reports | Unique maintenance record ID | PM-601 |
| EquipmentID | User entry | Asset tracking | Equipment identifier | Station-01 |
| EquipmentName | User entry | Display | Equipment description | Bottle Assembly Machine |
| MaintenanceType | User entry | Planning | Preventive / Corrective / Breakdown | Preventive |
| PlannedStartDate | User entry | Production blocking | Scheduled start time | 2025-07-20 18:00 |
| PlannedEndDate | User entry | Production blocking | Scheduled end time | 2025-07-21 06:00 |
| ActualStartDate | User entry | Actual tracking | Actual start time | 2025-07-20 18:15 |
| ActualEndDate | User entry | Actual tracking | Actual completion time | 2025-07-21 05:45 |
| PerformedBy | User entry | Accountability | Maintenance technician name | Maintenance Team - Raj |
| Status | Default: Scheduled | Workflow tracking | Scheduled / In-Progress / Completed | Completed |
| DowntimeImpact | Auto-calculated | Production impact | Production downtime (minutes) | 690 min |

### 🔹 Auto-Calculated / Auto-Filled Data

- DowntimeImpact auto-calculated from ActualStartDate to ActualEndDate
- MaintenanceID auto-generated

### 🔹 Outputs / Actions

- Schedule preventive maintenance
- Track maintenance completion
- Calculate production impact

### 🔹 Navigation

Dashboard

## 17\. SOP Viewer / Admin Upload

### � Section Overview

Standard Operating Procedure (SOP) repository for production operations. Admin can upload SOPs as PDF/Doc files. Operators can view relevant SOPs based on their assigned operations. Maintains version history for compliance.

### 📋 Field Details

| **FIELD** | **Source** | **Used By** | **Purpose** | **SAMPLE DATA** |
| --- | --- | --- | --- | --- |
| SOPID | Auto-generated | Document management | Unique SOP identifier | SOP-301 |
| SOPName | User entry | Display, Search | SOP document name | Bottle Assembly Process |
| Category | User entry | Organization | SOP category | Production / Quality / Safety |
| Version | User entry | Version control | Document version | 2.0 |
| UploadedBy | Auto (current user) | Audit trail | Who uploaded | Engineering Manager |
| UploadDate | Auto (timestamp) | Version tracking | When uploaded | 2025-06-15 |
| FilePath | Auto (storage location) | File retrieval | File storage path | /documents/sop/SOP-Assembly-v2.pdf |
| IsActive | User entry / Auto | Access control | Active document flag | TRUE / FALSE |

### 🔹 Auto-Calculated / Auto-Filled Data

- SOPID auto-generated
- UploadedBy auto-filled from current user
- UploadDate auto-set to current timestamp
- FilePath auto-generated based on storage location

### 🔹 Outputs / Actions

- Upload SOP document
- Display SOP list for operators
- Download SOP files

### 🔹 Navigation

Operation Screen





