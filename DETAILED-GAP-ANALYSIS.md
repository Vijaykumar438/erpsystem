# 📋 Detailed Field-by-Field Gap Analysis Report
## Zero Hallucination - Line-by-Line Comparison

**Analysis Date:** 2025-01-17  
**Methodology:** Direct comparison of documentation requirements vs actual database schema and API implementations  
**Database:** Tenant MySQL (shared with Historian/SCADA)

---

## 🔍 MODULE 1: Customer Order

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| CustomerOrderID | VARCHAR(50) | Auto-generated | Unique identifier |
| OrderDate | DATETIME | Auto (system date) | Order placement timestamp |
| DeliveryDate | DATETIME | User entry | Target delivery date |
| ProductCode | VARCHAR(50) | User entry (Dropdown) | Determines Recipe & materials |
| OrderedQty | INT | User entry | Quantity to produce |
| OrderStatus | VARCHAR(50) | Default: Pending | Order lifecycle status |

### Current Database Schema (`customer_orders` table):
```sql
customer_order_id VARCHAR(50) PRIMARY KEY          ✅ EXISTS
customer_name VARCHAR(100) NOT NULL               ✅ EXISTS (extra - not in doc)
order_date DATETIME NOT NULL                      ✅ EXISTS
delivery_date DATETIME NOT NULL                   ✅ EXISTS
delivery_location VARCHAR(150) NOT NULL           ✅ EXISTS (extra - not in doc)
product_code VARCHAR(50) NOT NULL                 ✅ EXISTS
quantity INT NOT NULL                             ✅ EXISTS (maps to OrderedQty)
price DECIMAL(10,2) NOT NULL                      ⚠️ EXTRA (not in doc)
tax DECIMAL(10,2) NOT NULL                        ⚠️ EXTRA (not in doc)
total DECIMAL(10,2) NOT NULL                      ⚠️ EXTRA (not in doc)
payment_terms VARCHAR(255) NOT NULL               ⚠️ EXTRA (not in doc)
internal_notes TEXT                                ⚠️ EXTRA (not in doc)
status VARCHAR(50) NOT NULL DEFAULT 'draft'        ✅ EXISTS (maps to OrderStatus)
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (extra - audit)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
last_updated TIMESTAMP NULL                       ✅ EXISTS (extra - audit)
```

### Gap Analysis:
- ✅ **All required fields exist**
- ⚠️ **Extra fields present:** `customer_name`, `delivery_location`, `price`, `tax`, `total`, `payment_terms`, `internal_notes` (These may be needed for business logic but not in core doc)
- ✅ **Status values:** Current has `draft`, doc requires `Pending` - need to align

---

## 🔍 MODULE 2: Sales Order

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| SalesOrderID | VARCHAR(50) | Auto-generated | Unique identifier |
| CustomerOrderID | VARCHAR(50) | Auto (from Customer Order) | Links back to customer order |
| ProductCode | VARCHAR(50) | Auto (from Customer Order) | Drives material requirements |
| Quantity | INT | Auto (from Customer Order) | Production quantity |
| ManufacturingPlant | VARCHAR(150) | User entry | Which plant will produce |
| DueDate | DATETIME | User entry | Production deadline |
| Status | VARCHAR(50) | Default: Pending | Release control |
| ApprovedBy | VARCHAR(150) | Auto (current user) | Who approved |
| ApprovalDate | DATETIME | Auto (timestamp) | When approved |

### Current Database Schema (`sales_orders` table):
```sql
sales_order_id VARCHAR(50) PRIMARY KEY            ✅ EXISTS
customer_order_id VARCHAR(50)                     ✅ EXISTS
product_code VARCHAR(50) NOT NULL                 ✅ EXISTS
product_description VARCHAR(255)                  ⚠️ EXTRA (not in doc)
quantity INT NOT NULL                             ✅ EXISTS
manufacturing_plant VARCHAR(150) NOT NULL         ✅ EXISTS
due_date DATETIME NOT NULL                        ✅ EXISTS
transport_mode VARCHAR(50) NOT NULL               ⚠️ EXTRA (not in doc)
priority VARCHAR(20) DEFAULT 'normal'              ⚠️ EXTRA (not in doc)
production_notes TEXT                              ⚠️ EXTRA (not in doc)
status VARCHAR(50) NOT NULL DEFAULT 'pending'     ✅ EXISTS
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (extra - audit)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
last_updated TIMESTAMP NULL                       ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **ApprovedBy** - NOT IN SCHEMA
- ❌ **ApprovalDate** - NOT IN SCHEMA

### Gap Analysis:
- ❌ **Missing:** `approved_by`, `approval_date` (critical for audit trail)
- ⚠️ **Extra fields:** `product_description`, `transport_mode`, `priority`, `production_notes` (may be needed)

---

## 🔍 MODULE 3: Production Order

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| ProductionOrderID | VARCHAR(50) | Auto-generated | Unique identifier |
| SalesOrderID | VARCHAR(50) | Auto (from Sales Order) | Links to sales order |
| ProductCode | VARCHAR(50) | Auto (from Sales Order) | Determines materials |
| PlannedQty | INT | Auto (from Sales Order Quantity) | Target production quantity |
| TACTTime | DECIMAL(6,2) | User entry | Standard time per unit (sec) |
| StartDate | DATETIME | User entry / Auto | Production start |
| EndDate | DATETIME | Auto (from SCADA event) | Production completion |
| ProducedQty | INT | SCADA real-time | Actual units produced |
| ProductionOrderStatus | VARCHAR(50) | Auto (based on progress) | Status |
| ShiftID | VARCHAR(50) | Auto / User entry | Which shift |
| OperatorName | VARCHAR(100) | User entry | Who is running production |

### Current Database Schema (`production_orders` table):
```sql
production_order_id VARCHAR(50) PRIMARY KEY       ✅ EXISTS
sales_order_id VARCHAR(50)                        ✅ EXISTS
product_code VARCHAR(50) NOT NULL                 ✅ EXISTS
planned_qty INT NOT NULL                          ✅ EXISTS
produced_qty INT DEFAULT 0                         ✅ EXISTS
good_count INT DEFAULT 0                           ⚠️ EXTRA (not in doc)
reject_count INT DEFAULT 0                        ⚠️ EXTRA (not in doc)
start_date DATETIME NOT NULL                      ✅ EXISTS
end_date DATETIME NOT NULL                        ✅ EXISTS
tact_time DECIMAL(6,2) NOT NULL                   ✅ EXISTS
actual_cycle_time DECIMAL(6,2)                    ⚠️ EXTRA (not in doc)
production_line VARCHAR(50)                       ⚠️ EXTRA (not in doc)
priority VARCHAR(20) DEFAULT 'normal'             ⚠️ EXTRA (not in doc)
notes TEXT                                         ⚠️ EXTRA (not in doc)
status VARCHAR(50) NOT NULL DEFAULT 'draft'        ✅ EXISTS (maps to ProductionOrderStatus)
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (extra - audit)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
last_updated TIMESTAMP NULL                       ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **ShiftID** - NOT IN SCHEMA
- ❌ **OperatorName** - NOT IN SCHEMA

### Gap Analysis:
- ❌ **Missing:** `shift_id`, `operator_name` (required for tracking)
- ⚠️ **Extra fields:** `good_count`, `reject_count`, `actual_cycle_time`, `production_line`, `priority`, `notes` (may be useful)

---

## 🔍 MODULE 4: Material Order

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| MaterialOrderID | VARCHAR(50) | Auto-generated | Unique identifier |
| ProductionOrderID | VARCHAR(50) | Auto (from Production Order) | Links to production order |
| MaterialCode | VARCHAR(50) | Auto (from Recipe) | Which material is needed |
| MaterialName | VARCHAR(255) | Auto (from Inventory Master) | Material description |
| UnitOfMeasure | VARCHAR(20) | Auto (from Inventory Master) | Measurement unit |
| QuantityRequired | INT | Auto-calculated (PlannedQty × Recipe Qty) | How much needed |
| QuantityIssued | INT | User entry | Actual material withdrawn |
| ShortageFlag | BOOLEAN | Auto (if Required > Stock) | Material shortage indicator |
| IssueDate | DATETIME | Auto (timestamp) | When material was issued |
| IssuedBy | VARCHAR(150) | Auto (current user) | Who issued |
| MaterialOrderStatus | VARCHAR(50) | Auto / User | Pending / Issued / Short |

### Current Database Schema (`material_orders` table):
```sql
material_order_id VARCHAR(50) PRIMARY KEY        ✅ EXISTS
production_order_id VARCHAR(50)                    ✅ EXISTS
material_code VARCHAR(50) NOT NULL                ✅ EXISTS
material_description VARCHAR(255)                  ✅ EXISTS (maps to MaterialName)
quantity_required INT NOT NULL                     ✅ EXISTS
quantity_issued INT DEFAULT 0                      ✅ EXISTS
issue_date DATETIME                               ✅ EXISTS
status VARCHAR(50) NOT NULL DEFAULT 'draft'       ✅ EXISTS (maps to MaterialOrderStatus)
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (maps to IssuedBy)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
last_updated TIMESTAMP NULL                       ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **UnitOfMeasure** - NOT IN SCHEMA
- ❌ **ShortageFlag** - NOT IN SCHEMA (CRITICAL)

### Gap Analysis:
- ❌ **Missing:** `unit_of_measure`, `shortage_flag` (shortage_flag is critical for production blocking)
- ⚠️ **Note:** `material_description` exists but `material_name` is in doc - need to verify naming

---

## 🔍 MODULE 5: Inventory Management

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| MaterialCode | VARCHAR(50) | User entry | Unique identifier |
| MaterialDescription | VARCHAR(255) | User entry | Material name |
| Category | VARCHAR(50) | User entry | Material classification |
| AvailableQty | INT | User entry / Auto-update | Current stock level |
| ReorderLevel | INT | User entry | Minimum stock threshold |
| MaxStockLevel | INT | User entry | Maximum storage capacity |
| UnitOfMeasure | VARCHAR(20) | User entry | Measurement unit |
| ConsumptionRate | DECIMAL(10,2) | Auto-calculated | Average daily usage |
| LowStockFlag | BOOLEAN | Auto (if Qty < Reorder) | Stock alert indicator |
| ShortageQty | INT | Auto (Reorder - Available) | How much below threshold |
| SuggestedOrderQty | INT | Auto (Max - Available) | Recommended reorder quantity |
| LastUpdated | TIMESTAMP | Auto (timestamp) | Last stock change date |
| UpdatedBy | VARCHAR(150) | Auto (current user) | Who made last change |

### Current Database Schema (`inventory` table):
```sql
material_code VARCHAR(50) PRIMARY KEY             ✅ EXISTS
material_description VARCHAR(255) NOT NULL         ✅ EXISTS
category VARCHAR(50) NOT NULL                     ✅ EXISTS
available_qty INT NOT NULL DEFAULT 0             ✅ EXISTS
reorder_level INT NOT NULL                        ✅ EXISTS
unit_of_measure VARCHAR(20) NOT NULL              ✅ EXISTS
supplier_name VARCHAR(100)                        ⚠️ EXTRA (not in doc)
lead_time_days INT                                ⚠️ EXTRA (not in doc)
cost_per_unit DECIMAL(10,2)                      ⚠️ EXTRA (not in doc)
last_updated TIMESTAMP NULL                       ✅ EXISTS
updated_by VARCHAR(150)                           ✅ EXISTS
```

### Missing Fields:
- ❌ **MaxStockLevel** - NOT IN SCHEMA
- ❌ **ConsumptionRate** - NOT IN SCHEMA
- ❌ **LowStockFlag** - NOT IN SCHEMA
- ❌ **ShortageQty** - NOT IN SCHEMA
- ❌ **SuggestedOrderQty** - NOT IN SCHEMA

### Gap Analysis:
- ❌ **Missing:** `max_stock_level`, `consumption_rate`, `low_stock_flag`, `shortage_qty`, `suggested_order_qty` (all needed for reorder module)
- ⚠️ **Extra fields:** `supplier_name`, `lead_time_days`, `cost_per_unit` (may be useful for procurement)

---

## 🔍 MODULE 6: Recipe Management (BOM)

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| RecipeID | VARCHAR(50) | Auto-generated | Unique Recipe record identifier |
| ProductCode | VARCHAR(50) | User entry | Parent product |
| ProductDescription | VARCHAR(255) | User entry | Product name |
| ComponentMaterialCode | VARCHAR(50) | User entry | Raw material code |
| ComponentDescription | VARCHAR(255) | Auto (from Inventory) | Raw material name |
| QuantityPerUnit | INT | User entry | How much material per 1 finished unit |
| EffectiveDate | DATE | User entry | When Recipe becomes active |
| ExpiryDate | DATE | User entry (optional) | When Recipe expires |
| IsActive | BOOLEAN | User entry / Auto | Active Recipe flag |
| CreatedBy | VARCHAR(150) | Auto (current user) | Who created Recipe |
| CreatedDate | TIMESTAMP | Auto (timestamp) | When Recipe was created |
| TotalComponents | INT | Auto-calculated | How many materials in Recipe |

### Current Database Schema (`bom` table):
```sql
bom_id INT AUTO_INCREMENT PRIMARY KEY             ✅ EXISTS (but doc says RecipeID VARCHAR(50))
product_code VARCHAR(50) NOT NULL                 ✅ EXISTS
material_code VARCHAR(50) NOT NULL                ✅ EXISTS (maps to ComponentMaterialCode)
quantity_per_unit INT NOT NULL                    ✅ EXISTS
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (maps to CreatedDate)
```

### Missing Fields:
- ❌ **RecipeID** - NOT IN SCHEMA (using bom_id instead - type mismatch)
- ❌ **ProductDescription** - NOT IN SCHEMA
- ❌ **ComponentDescription** - NOT IN SCHEMA
- ❌ **EffectiveDate** - NOT IN SCHEMA
- ❌ **ExpiryDate** - NOT IN SCHEMA
- ❌ **IsActive** - NOT IN SCHEMA
- ❌ **CreatedBy** - NOT IN SCHEMA
- ❌ **TotalComponents** - NOT IN SCHEMA (calculated field)

### Gap Analysis:
- ❌ **CRITICAL GAPS:** Missing versioning fields (`effective_date`, `expiry_date`, `is_active`)
- ❌ **Missing:** `product_description`, `component_description`, `created_by`
- ⚠️ **Type mismatch:** Doc says `RecipeID VARCHAR(50)`, schema has `bom_id INT AUTO_INCREMENT`

---

## 🔍 MODULE 7: Operation / Performance

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| OperationID | VARCHAR(50) | Auto-generated | Unique operation record ID |
| ProductionOrderID | VARCHAR(50) | Auto (from Production Order) | Links to production order |
| StationID | VARCHAR(50) | User entry / Auto | Which station is running |
| OperatorName | VARCHAR(100) | User entry | Who is operating |
| StartTime | DATETIME | Auto / SCADA | Operation start timestamp |
| EndTime | DATETIME | Auto / SCADA | Operation end timestamp |
| PlannedCycleTime | DECIMAL(6,2) | From Production Order (TACT) | Standard time per unit |
| ActualCycleTime | DECIMAL(6,2) | Auto / SCADA | Real time taken per unit |
| Status | VARCHAR(50) | SCADA real-time / User entry | Running / Stopped / Down |
| DowntimeMinutes | INT | Auto / SCADA | Total downtime in period |

### Current Database Schema:
- ❌ **NO `operations` TABLE EXISTS**

### Gap Analysis:
- ❌ **CRITICAL:** Operation/Performance module table completely missing
- ⚠️ **Note:** Some fields exist in `production_orders` (`tact_time`, `actual_cycle_time`) but not as separate operation records
- ✅ **CONFIRMED BY DIAGRAM:** System Context diagram explicitly lists "Operation" as one of the 17 required tables

---

## 🔍 MODULE 8: Quality Inspection

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| InspectionID | VARCHAR(50) | Auto-generated | Unique inspection record ID |
| ProductionOrderID | VARCHAR(50) | Auto (from Production Order) | Links to production order |
| BottleID | VARCHAR(50) | User entry / SCADA | Specific bottle inspected |
| InspectorName | VARCHAR(100) | User entry / Auto | Who performed inspection |
| InspectionDate | DATETIME | Auto (timestamp) | When inspection performed |
| CapTightness | VARCHAR(50) | User entry / SCADA | Cap seal test result |
| BallCount | INT | User entry / SCADA | Number of balls counted |
| BallColorMatch | BOOLEAN | User entry / SCADA | Color matches recipe |
| LeakTest | VARCHAR(50) | User entry / SCADA | Leak test result |
| VisualDefects | TEXT | User entry | Visual defect description |
| InspectionResult | VARCHAR(50) | User entry / Auto | Overall inspection result |
| RejectionReason | TEXT | User entry | Why inspection failed |
| ApprovedForShipping | BOOLEAN | User entry | Final shipping approval |

### Current Database Schema (`quality_inspections` table):
```sql
quality_id VARCHAR(50) PRIMARY KEY                ✅ EXISTS (maps to InspectionID)
production_order_id VARCHAR(50)                   ✅ EXISTS
inspection_date DATETIME NOT NULL                 ✅ EXISTS
inspector VARCHAR(100) NOT NULL                   ✅ EXISTS (maps to InspectorName)
inspected_qty INT NOT NULL                        ⚠️ EXTRA (not in doc)
passed INT NOT NULL                               ⚠️ EXTRA (not in doc)
failed INT NOT NULL                               ⚠️ EXTRA (not in doc)
pass_rate DECIMAL(5,2) NOT NULL                  ⚠️ EXTRA (not in doc)
visual_defects INT DEFAULT 0                      ✅ EXISTS (but type mismatch - doc says TEXT)
dimension_issues INT DEFAULT 0                    ⚠️ EXTRA (not in doc)
weight_deviation INT DEFAULT 0                    ⚠️ EXTRA (not in doc)
cap_defects INT DEFAULT 0                         ⚠️ PARTIAL (doc has CapTightness VARCHAR, not count)
label_issues INT DEFAULT 0                        ⚠️ EXTRA (not in doc)
other_defects INT DEFAULT 0                       ⚠️ EXTRA (not in doc)
other_description TEXT                            ⚠️ EXTRA (not in doc)
remarks TEXT                                      ⚠️ EXTRA (not in doc)
disposition VARCHAR(50) NOT NULL                  ⚠️ EXTRA (not in doc)
status VARCHAR(50) NOT NULL DEFAULT 'completed'   ⚠️ EXTRA (not in doc)
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (extra - audit)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **BottleID** - NOT IN SCHEMA (CRITICAL for traceability)
- ❌ **CapTightness** - NOT IN SCHEMA (has `cap_defects` INT instead)
- ❌ **BallCount** - NOT IN SCHEMA
- ❌ **BallColorMatch** - NOT IN SCHEMA
- ❌ **LeakTest** - NOT IN SCHEMA
- ❌ **InspectionResult** - NOT IN SCHEMA (has `disposition` instead)
- ❌ **RejectionReason** - NOT IN SCHEMA
- ❌ **ApprovedForShipping** - NOT IN SCHEMA

### Gap Analysis:
- ❌ **CRITICAL GAPS:** Missing bottle-level inspection fields (`bottle_id`, `cap_tightness`, `ball_count`, `ball_color_match`, `leak_test`)
- ❌ **Missing:** `inspection_result`, `rejection_reason`, `approved_for_shipping`
- ⚠️ **Type mismatch:** `visual_defects` is INT in schema, TEXT in doc
- ⚠️ **Different approach:** Schema uses aggregate counts (`passed`, `failed`), doc focuses on individual bottle inspection

---

## 🔍 MODULE 9: SPC Monitoring

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| SPCID | VARCHAR(50) | Auto-generated | Unique SPC record identifier |
| ProductionOrderID | VARCHAR(50) | Auto (from Production Order) | Links to production order |
| CharacteristicName | VARCHAR(100) | User entry | What is being measured |
| MeasuredValue | DECIMAL(10,2) | User entry / SCADA | Measured value |
| UCL | DECIMAL(10,2) | Auto (from config) | Upper Control Limit |
| LCL | DECIMAL(10,2) | Auto (from config) | Lower Control Limit |
| Target | DECIMAL(10,2) | Auto (from config) | Target value |
| MeasurementTime | TIMESTAMP | Auto (timestamp) | When measured |
| OutOfControl | BOOLEAN | Auto-calculated | TRUE if outside control limits |
| ControlChartType | VARCHAR(50) | User entry / Config | Type of control chart |

### Current Database Schema (`spc` table):
```sql
spc_id VARCHAR(50) PRIMARY KEY                   ✅ EXISTS
production_order_id VARCHAR(50)                   ✅ EXISTS
parameter_id VARCHAR(50) NOT NULL                 ⚠️ EXTRA (not in doc)
parameter_name VARCHAR(100) NOT NULL               ✅ EXISTS (maps to CharacteristicName)
target_value DECIMAL(10,2) NOT NULL               ✅ EXISTS (maps to Target)
ucl DECIMAL(10,2) NOT NULL                        ✅ EXISTS
lcl DECIMAL(10,2) NOT NULL                        ✅ EXISTS
recorded_value DECIMAL(10,2) NOT NULL             ✅ EXISTS (maps to MeasuredValue)
status VARCHAR(50) NOT NULL                       ⚠️ EXTRA (not in doc - has 'ok'/'warning'/'out_of_control')
measured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  ✅ EXISTS (maps to MeasurementTime)
measured_by VARCHAR(150)                          ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **OutOfControl** - NOT IN SCHEMA (has `status` VARCHAR instead)
- ❌ **ControlChartType** - NOT IN SCHEMA

### Gap Analysis:
- ⚠️ **Partial:** `out_of_control` logic exists via `status` field, but not as boolean
- ❌ **Missing:** `control_chart_type`
- ⚠️ **Extra:** `parameter_id` (may be useful for grouping)

---

## 🔍 MODULE 10: OEE Dashboard

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| OEEID | VARCHAR(50) | Auto-generated | Unique OEE record identifier |
| ProductionOrderID | VARCHAR(50) | Auto (from Production Order) | Links to production order |
| ShiftID | VARCHAR(50) | Auto (from Production Order) | Which shift |
| PlannedProductionTime | INT | From schedule (minutes) | Total scheduled time |
| ActualRuntime | INT | From Operation / SCADA | Actual running time |
| Downtime | INT | From Operation / SCADA | Total downtime |
| PlannedOutput | INT | From Production Order (PlannedQty) | Target production quantity |
| ActualOutput | INT | From Production Order (ProducedQty) | Actual produced quantity |
| GoodOutput | INT | From Quality Inspection | Quality-approved quantity |
| RejectedQty | INT | From Quality Inspection | Rejected quantity |
| Availability | DECIMAL(6,2) | Auto-calculated | Availability % |
| Performance | DECIMAL(6,2) | Auto-calculated | Performance % |
| Quality | DECIMAL(6,2) | Auto-calculated | Quality % |
| OEE | DECIMAL(10,2) | Auto (A × P × Q) | OEE % |

### Current Database Schema (`oee` table):
```sql
oee_id VARCHAR(50) PRIMARY KEY                    ✅ EXISTS
production_order_id VARCHAR(50)                   ✅ EXISTS
calculation_date DATETIME NOT NULL                ⚠️ EXTRA (not in doc)
planned_production_time INT NOT NULL              ✅ EXISTS
downtime INT NOT NULL                             ✅ EXISTS
operating_time INT NOT NULL                       ✅ EXISTS (maps to ActualRuntime)
availability DECIMAL(6,2) NOT NULL                 ✅ EXISTS
ideal_cycle_time DECIMAL(6,2) NOT NULL            ⚠️ EXTRA (not in doc)
actual_cycle_time DECIMAL(6,2) NOT NULL           ⚠️ EXTRA (not in doc)
performance DECIMAL(6,2) NOT NULL                 ✅ EXISTS
good_units INT NOT NULL                           ✅ EXISTS (maps to GoodOutput)
total_units INT NOT NULL                          ✅ EXISTS (maps to ActualOutput)
quality DECIMAL(6,2) NOT NULL                     ✅ EXISTS
oee_value DECIMAL(10,2) NOT NULL                  ✅ EXISTS
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **ShiftID** - NOT IN SCHEMA
- ❌ **PlannedOutput** - NOT IN SCHEMA (can derive from ProductionOrder)
- ❌ **RejectedQty** - NOT IN SCHEMA (can derive from Quality Inspection)

### Gap Analysis:
- ❌ **Missing:** `shift_id` (needed for shift-wise analysis)
- ⚠️ **Derivable:** `planned_output` and `rejected_qty` can be calculated from related tables
- ⚠️ **Extra:** `calculation_date`, `ideal_cycle_time`, `actual_cycle_time` (may be useful)

---

## 🔍 MODULE 11: Traceability (Bottle ID Tracking)

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| TraceabilityID | VARCHAR(50) | Auto-generated | Unique traceability record identifier |
| BottleID | VARCHAR(50) | Auto-generated (Production) | Unique bottle identifier (BOT-YYYYMMDD-SEQ) |
| ProductionOrderID | VARCHAR(50) | From Production Order | Which production order |
| ProductCode | VARCHAR(50) | From Production Order | Which product variant |
| MaterialsUsed | JSON/CSV | From Material Order | Which raw materials consumed |
| ProductionDate | DATE | From Production Order | When produced |
| ShiftID | VARCHAR(50) | From Production Order | Which shift produced |
| OperatorName | VARCHAR(100) | From Production Order | Who produced |
| StationID | VARCHAR(50) | From Operation | Which station produced |
| QualityStatus | VARCHAR(50) | From Quality Inspection | Pass / Fail / Rework |
| InspectionID | VARCHAR(50) | From Quality Inspection | Reference to inspection |
| ShippingStatus | VARCHAR(50) | From Shipping | Not Shipped / Shipped |
| ShipmentDate | DATE | From Shipping | When dispatched |
| TraceabilityStatus | VARCHAR(50) | Auto (current stage) | Produced / Inspected / Shipped |

### Current Database Schema (`bottle_traceability` table):
```sql
bottle_id VARCHAR(50) PRIMARY KEY                ✅ EXISTS
production_order_id VARCHAR(50)                   ✅ EXISTS
product_code VARCHAR(50) NOT NULL                 ✅ EXISTS
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (maps to ProductionDate)
production_station VARCHAR(50)                     ✅ EXISTS (maps to StationID)
quality_status VARCHAR(50) DEFAULT 'pending'       ✅ EXISTS
quality_inspection_id VARCHAR(50)                  ✅ EXISTS (maps to InspectionID)
shipping_status VARCHAR(50) DEFAULT 'pending'     ✅ EXISTS
shipping_schedule_id VARCHAR(50)                   ✅ EXISTS (extra - links to shipping)
current_location VARCHAR(200)                     ⚠️ EXTRA (not in doc)
last_updated TIMESTAMP NULL                       ✅ EXISTS (extra - audit)
```

### Missing Fields:
- ❌ **TraceabilityID** - NOT IN SCHEMA (using `bottle_id` as PK)
- ❌ **MaterialsUsed** - NOT IN SCHEMA (CRITICAL for material traceability)
- ❌ **ShiftID** - NOT IN SCHEMA
- ❌ **OperatorName** - NOT IN SCHEMA
- ❌ **ShipmentDate** - NOT IN SCHEMA (can derive from shipping_schedule)
- ❌ **TraceabilityStatus** - NOT IN SCHEMA (can derive from quality_status + shipping_status)

### Gap Analysis:
- ❌ **CRITICAL:** `materials_used` field missing (cannot trace which materials went into each bottle)
- ❌ **Missing:** `shift_id`, `operator_name` (needed for complete traceability)
- ⚠️ **Derivable:** `traceability_status` can be calculated from existing fields

---

## 🔍 MODULE 12: Shipping Schedule

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| ShipmentID | VARCHAR(50) | Auto-generated | Unique shipment identifier |
| SalesOrderID | VARCHAR(50) | Auto (from Sales Order) | Which order being shipped |
| CustomerOrderID | VARCHAR(50) | From Sales Order | Original customer order |
| ProductCode | VARCHAR(50) | From Sales Order | What is being shipped |
| QuantityShipped | INT | User entry | How many bottles shipped |
| DispatchDate | DATETIME | User entry | When shipped |
| ExpectedDeliveryDate | DATETIME | User entry / Auto | Estimated delivery |
| ShippingStatus | VARCHAR(50) | Default: Planned | Planned / Dispatched / Delivered |
| BottleIDsShipped | VARCHAR/TEXT | From Production/Quality | List of bottle IDs |
| Remarks | TEXT | User entry | Special instructions |

### Current Database Schema (`shipping_schedules` table):
```sql
shipping_id VARCHAR(50) PRIMARY KEY              ✅ EXISTS (maps to ShipmentID)
sales_order_id VARCHAR(50)                        ✅ EXISTS
dispatch_date DATETIME NOT NULL                   ✅ EXISTS
vehicle_number VARCHAR(50) NOT NULL                ⚠️ EXTRA (not in doc)
driver_name VARCHAR(100)                           ⚠️ EXTRA (not in doc)
driver_contact VARCHAR(20)                         ⚠️ EXTRA (not in doc)
quantity INT NOT NULL                             ✅ EXISTS (maps to QuantityShipped)
destination VARCHAR(200) NOT NULL                  ⚠️ EXTRA (not in doc)
shipping_notes TEXT                                ✅ EXISTS (maps to Remarks)
status VARCHAR(50) NOT NULL DEFAULT 'planned'     ✅ EXISTS
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (extra - audit)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
dispatched_at DATETIME                             ⚠️ EXTRA (not in doc)
delivered_at DATETIME                              ⚠️ EXTRA (not in doc)
```

### Missing Fields:
- ❌ **CustomerOrderID** - NOT IN SCHEMA
- ❌ **ProductCode** - NOT IN SCHEMA
- ❌ **ExpectedDeliveryDate** - NOT IN SCHEMA
- ❌ **BottleIDsShipped** - NOT IN SCHEMA (CRITICAL for traceability)

### Gap Analysis:
- ❌ **Missing:** `customer_order_id`, `product_code`, `expected_delivery_date`, `bottle_ids_shipped`
- ⚠️ **Extra:** `vehicle_number`, `driver_name`, `driver_contact`, `destination`, `dispatched_at`, `delivered_at` (may be useful for logistics)

---

## 🔍 MODULE 13: Process Flow Visualizer

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| OrderID | VARCHAR(50) | Auto (Customer/Sales Order) | Which order to track |
| CurrentStage | VARCHAR(50) | Auto (from order status) | Where order is now |
| CustomerOrderStatus | VARCHAR(50) | From Customer Order | Order received |
| SalesOrderStatus | VARCHAR(50) | From Sales Order | Order released |
| MaterialOrderStatus | VARCHAR(50) | From Material Order | Materials issued |
| ProductionOrderStatus | VARCHAR(50) | From Production Order | Production progress |
| QualityStatus | VARCHAR(50) | From Quality Inspection | Inspection done |
| ShippingStatus | VARCHAR(50) | From Shipping | Dispatch status |
| StageColor | VARCHAR(20) | Auto (based on status) | Visual indicator |
| StageTimestamp | DATETIME | Auto (from each module) | When stage completed |
| BottleneckFlag | BOOLEAN | Auto-calculated | Delay indicator |
| EstimatedCompletion | DATETIME | Auto-calculated | Predicted finish time |
| ProgressPercentage | INT | Auto (overall) | Overall completion % |
| Remarks | TEXT | Combined from stages | Issue tracking |

### Current Database Schema:
- ❌ **NO `process_flow` TABLE EXISTS**

### Gap Analysis:
- ❌ **CRITICAL:** Process Flow Visualizer is a READ-ONLY view that aggregates data from other tables
- ⚠️ **Implementation:** Should be implemented as a view or API endpoint that queries multiple tables
- ✅ **Data available:** All required data exists in respective tables, just needs aggregation logic

---

## 🔍 MODULE 14: Preventive Maintenance

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| MaintenanceID | VARCHAR(50) | Auto-generated | Unique maintenance record ID |
| EquipmentID | VARCHAR(50) | User entry | Equipment identifier |
| EquipmentName | VARCHAR(100) | User entry | Equipment description |
| MaintenanceType | VARCHAR(50) | User entry | Preventive / Corrective / Breakdown |
| PlannedStartDate | DATETIME | User entry | Scheduled start time |
| PlannedEndDate | DATETIME | User entry | Scheduled end time |
| ActualStartDate | DATETIME | User entry | Actual start time |
| ActualEndDate | DATETIME | User entry | Actual completion time |
| PerformedBy | VARCHAR(100) | User entry | Maintenance technician name |
| Status | VARCHAR(50) | Default: Scheduled | Scheduled / In-Progress / Completed |
| DowntimeImpact | INT | Auto-calculated | Production downtime (minutes) |

### Current Database Schema (`maintenance` table):
```sql
maintenance_id VARCHAR(50) PRIMARY KEY            ✅ EXISTS
equipment_name VARCHAR(100) NOT NULL               ✅ EXISTS
maintenance_type VARCHAR(50) NOT NULL              ✅ EXISTS
start_date DATETIME NOT NULL                      ✅ EXISTS (maps to PlannedStartDate)
end_date DATETIME NOT NULL                        ✅ EXISTS (maps to PlannedEndDate)
estimated_duration INT                            ⚠️ EXTRA (not in doc)
description TEXT                                  ⚠️ EXTRA (not in doc)
assigned_technician VARCHAR(100)                   ✅ EXISTS (maps to PerformedBy)
status VARCHAR(50) NOT NULL DEFAULT 'scheduled'   ✅ EXISTS
created_by VARCHAR(150) NOT NULL                  ✅ EXISTS (extra - audit)
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP    ✅ EXISTS (extra - audit)
completed_at DATETIME                             ⚠️ EXTRA (not in doc)
```

### Missing Fields:
- ❌ **EquipmentID** - NOT IN SCHEMA
- ❌ **PlannedStartDate** - NOT IN SCHEMA (has `start_date` - need to clarify if this is planned or actual)
- ❌ **PlannedEndDate** - NOT IN SCHEMA (has `end_date` - need to clarify)
- ❌ **ActualStartDate** - NOT IN SCHEMA
- ❌ **ActualEndDate** - NOT IN SCHEMA
- ❌ **DowntimeImpact** - NOT IN SCHEMA (can be calculated)

### Gap Analysis:
- ❌ **CRITICAL:** Cannot distinguish between planned and actual dates
- ❌ **Missing:** `equipment_id` (using `equipment_name` only)
- ⚠️ **Clarification needed:** Are `start_date` and `end_date` planned or actual?

---

## 🔍 MODULE 15: SOP Viewer / Admin Upload

### Documentation Requirements:
| Field | Type | Source | Purpose |
|-------|------|--------|---------|
| SOPID | VARCHAR(50) | Auto-generated | Unique SOP identifier |
| SOPName | VARCHAR(255) | User entry | SOP document name |
| Category | VARCHAR(50) | User entry | SOP category |
| Version | VARCHAR(20) | User entry | Document version |
| UploadedBy | VARCHAR(150) | Auto (current user) | Who uploaded |
| UploadDate | TIMESTAMP | Auto (timestamp) | When uploaded |
| FilePath | VARCHAR(500) | Auto (storage location) | File storage path |
| IsActive | BOOLEAN | User entry / Auto | Active document flag |

### Current Database Schema (`sop_library` table):
```sql
sop_id VARCHAR(50) PRIMARY KEY                   ✅ EXISTS
sop_code VARCHAR(50) NOT NULL UNIQUE              ⚠️ EXTRA (not in doc)
title VARCHAR(200) NOT NULL                       ✅ EXISTS (maps to SOPName)
category VARCHAR(50) NOT NULL                     ✅ EXISTS
linked_entity VARCHAR(100)                        ⚠️ EXTRA (not in doc)
version VARCHAR(20) NOT NULL                      ✅ EXISTS
file_name VARCHAR(255) NOT NULL                   ⚠️ EXTRA (not in doc)
file_path VARCHAR(500) NOT NULL                   ✅ EXISTS
file_size INT                                     ⚠️ EXTRA (not in doc)
description TEXT                                  ⚠️ EXTRA (not in doc)
status VARCHAR(20) NOT NULL DEFAULT 'active'     ✅ EXISTS (maps to IsActive)
uploaded_by VARCHAR(150) NOT NULL                 ✅ EXISTS
uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  ✅ EXISTS (maps to UploadDate)
last_updated TIMESTAMP NULL                      ✅ EXISTS (extra - audit)
```

### Gap Analysis:
- ✅ **All required fields exist** (with some extra fields)
- ⚠️ **Extra fields:** `sop_code`, `linked_entity`, `file_name`, `file_size`, `description` (may be useful)

---

## 📊 SUMMARY OF CRITICAL GAPS

### Database Schema Changes Required:

1. **sales_orders** table:
   - ADD `approved_by VARCHAR(150)`
   - ADD `approval_date DATETIME`

2. **production_orders** table:
   - ADD `shift_id VARCHAR(50)`
   - ADD `operator_name VARCHAR(100)`

3. **material_orders** table:
   - ADD `unit_of_measure VARCHAR(20)`
   - ADD `shortage_flag BOOLEAN DEFAULT FALSE` ⚠️ CRITICAL

4. **inventory** table:
   - ADD `max_stock_level INT`
   - ADD `consumption_rate DECIMAL(10,2)`
   - ADD `low_stock_flag BOOLEAN DEFAULT FALSE`
   - ADD `shortage_qty INT DEFAULT 0`
   - ADD `suggested_order_qty INT`

5. **bom** table:
   - CHANGE `bom_id INT AUTO_INCREMENT` to `recipe_id VARCHAR(50) PRIMARY KEY` OR keep bom_id and add recipe_id
   - ADD `product_description VARCHAR(255)`
   - ADD `component_description VARCHAR(255)`
   - ADD `effective_date DATE`
   - ADD `expiry_date DATE NULL`
   - ADD `is_active BOOLEAN DEFAULT TRUE`
   - ADD `created_by VARCHAR(150)`

6. **quality_inspections** table:
   - ADD `bottle_id VARCHAR(50)` ⚠️ CRITICAL
   - ADD `cap_tightness VARCHAR(50)`
   - ADD `ball_count INT`
   - ADD `ball_color_match BOOLEAN`
   - ADD `leak_test VARCHAR(50)`
   - ADD `inspection_result VARCHAR(50)`
   - ADD `rejection_reason TEXT`
   - ADD `approved_for_shipping BOOLEAN DEFAULT FALSE`
   - CHANGE `visual_defects INT` to `visual_defects TEXT` (or add new field)

7. **spc** table:
   - ADD `out_of_control BOOLEAN` (or keep status field)
   - ADD `control_chart_type VARCHAR(50)`

8. **oee** table:
   - ADD `shift_id VARCHAR(50)`

9. **bottle_traceability** table:
   - ADD `materials_used JSON` ⚠️ CRITICAL
   - ADD `shift_id VARCHAR(50)`
   - ADD `operator_name VARCHAR(100)`
   - ADD `shipment_date DATE`

10. **shipping_schedules** table:
    - ADD `customer_order_id VARCHAR(50)`
    - ADD `product_code VARCHAR(50)`
    - ADD `expected_delivery_date DATETIME`
    - ADD `bottle_ids_shipped TEXT` ⚠️ CRITICAL

11. **maintenance** table:
    - ADD `equipment_id VARCHAR(50)`
    - ADD `planned_start_date DATETIME`
    - ADD `planned_end_date DATETIME`
    - ADD `actual_start_date DATETIME`
    - ADD `actual_end_date DATETIME`
    - RENAME `start_date` and `end_date` OR clarify usage

12. **NEW TABLE: operations** (Module 7) - **CONFIRMED BY SYSTEM CONTEXT DIAGRAM**:
    ```sql
    CREATE TABLE operations (
      operation_id VARCHAR(50) PRIMARY KEY,
      production_order_id VARCHAR(50),
      station_id VARCHAR(50),
      operator_name VARCHAR(100),
      start_time DATETIME,
      end_time DATETIME,
      planned_cycle_time DECIMAL(6,2),
      actual_cycle_time DECIMAL(6,2),
      status VARCHAR(50),
      downtime_minutes INT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    ```

13. **NEW TABLE: scada_data** - **CONFIRMED BY SYSTEM CONTEXT DIAGRAM**:
    - SCADA writes real-time data directly to this table
    - ERP reads from this table for OEE calculations
    - Contains: Machine Status, Production Counts, Cycle Times, Downtime Events
    - Real-time metrics (1-5 sec refresh)
    - **Schema needs to be defined based on SCADA system requirements**

14. **NEW TABLE: dashboard** - **CONFIRMED BY SYSTEM CONTEXT DIAGRAM**:
    - Purpose unclear from diagram - may store dashboard configurations or cached metrics
    - **Schema needs to be defined based on requirements**

---

## 🚨 CRITICAL FUNCTIONALITY GAPS

1. **Material Order Auto-Generation:** Not implemented - must auto-create when Production Order is created
2. **Inventory Auto-Deduction:** Not implemented - must deduct when Material Order is issued
3. **Shortage Detection:** Not implemented - must check inventory before issuing materials
4. **Production Blocking:** Not implemented - must block production if materials insufficient
5. **BottleID Generation:** Logic not implemented - must generate BOT-YYYYMMDD-SEQ format
6. **Material Traceability:** `materials_used` field missing - cannot link bottles to materials
7. **Operation Tracking:** Entire `operations` table missing ⚠️ **CONFIRMED BY DIAGRAM**
8. **SCADA Integration:** `scada_data` table missing ⚠️ **CONFIRMED BY DIAGRAM** - SCADA writes directly to this table
9. **Dashboard Table:** `dashboard` table missing ⚠️ **CONFIRMED BY DIAGRAM**

---

## ✅ WHAT'S WORKING CORRECTLY

- Most core tables exist (14 out of 17 from diagram)
- Authentication and security implemented
- Multi-tenant architecture correct
- Most CRUD operations functional
- Data mapping (snake_case to camelCase) implemented

## 📊 TABLE COUNT VERIFICATION (From System Context Diagram)

**17 Tables Listed in Diagram:**
1. User ✅ (exists as `users`)
2. CustomerOrder ✅ (exists as `customer_orders`)
3. SalesOrder ✅ (exists as `sales_orders`)
4. ProductionOrder ✅ (exists as `production_orders`)
5. Recipe ✅ (exists as `bom`)
6. MaterialOrder ✅ (exists as `material_orders`)
7. Inventory ✅ (exists as `inventory`)
8. Operation ❌ **MISSING** (should be `operations`)
9. QualityInspection ✅ (exists as `quality_inspections`)
10. SPCMonitoring ✅ (exists as `spc`)
11. OEEDashboard ✅ (exists as `oee`)
12. Traceability ✅ (exists as `bottle_traceability`)
13. Shipping ✅ (exists as `shipping_schedules`)
14. PreventiveMaintenance ✅ (exists as `maintenance`)
15. SOP ✅ (exists as `sop_library`)
16. SCADAData ❌ **MISSING** (should be `scada_data`)
17. Dashboard ❌ **MISSING** (should be `dashboard`)

**Summary:** 14 tables exist, 3 tables missing (Operation, SCADAData, Dashboard)

**Additional Tables in Schema (not in diagram):**
- `products` (master data - makes sense)
- `audit_log` (audit trail - makes sense)
- `delivery_locations` (autocomplete support - makes sense)

---

**End of Detailed Gap Analysis**

