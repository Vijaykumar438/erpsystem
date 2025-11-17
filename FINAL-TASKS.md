# 🎯 FINAL TASKS - Complete Implementation Checklist

**Created:** 2025-01-17  
**Purpose:** Granular task list for implementing all schema changes, API updates, and new features based on ERD/UML/System Context diagrams  
**Status:** Ready for implementation

---

## 📋 TASK CATEGORIES

1. **Database Schema Updates** (11 existing tables)
2. **New Tables Creation** (3 tables)
3. **API Endpoint Updates** (align with new schema)
4. **New API Endpoints** (for new features)
5. **Frontend Updates** (form fields, validations)
6. **Business Logic Implementation** (auto-generation, auto-deduction, etc.)
7. **Database Initialization Endpoints** (for tenant DB setup)

---

## 🗄️ PHASE 1: DATABASE SCHEMA UPDATES

### Task 1.1: Update `sales_orders` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE sales_orders 
ADD COLUMN approved_by VARCHAR(100),
ADD COLUMN approval_date DATETIME;
```
**Status:** ⬜ Pending

---

### Task 1.2: Update `production_orders` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE production_orders 
ADD COLUMN shift_id VARCHAR(50),
ADD COLUMN operator_name VARCHAR(100);
```
**Status:** ⬜ Pending

---

### Task 1.3: Update `material_orders` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE material_orders 
ADD COLUMN unit_of_measure VARCHAR(20),
ADD COLUMN shortage_flag BOOLEAN DEFAULT FALSE,
ADD COLUMN material_name VARCHAR(255),
ADD COLUMN issued_by VARCHAR(100);
```
**Status:** ⬜ Pending  
**Note:** `shortage_flag` is CRITICAL for production blocking

---

### Task 1.4: Update `inventory` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE inventory 
ADD COLUMN max_stock_level INT,
ADD COLUMN consumption_rate DECIMAL(10,2),
ADD COLUMN low_stock_flag BOOLEAN DEFAULT FALSE,
ADD COLUMN shortage_qty INT DEFAULT 0,
ADD COLUMN suggested_order_qty INT;
```
**Status:** ⬜ Pending

---

### Task 1.5: Update `bom` Table (Recipe)
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE bom 
ADD COLUMN recipe_id VARCHAR(50) UNIQUE,
ADD COLUMN product_description VARCHAR(255),
ADD COLUMN component_description VARCHAR(255),
ADD COLUMN effective_date DATE,
ADD COLUMN expiry_date DATE NULL,
ADD COLUMN is_active BOOLEAN DEFAULT TRUE,
ADD COLUMN created_by VARCHAR(100),
ADD COLUMN total_components INT;
```
**Status:** ⬜ Pending  
**Note:** Consider if `recipe_id` should replace `bom_id` or coexist

---

### Task 1.6: Update `quality_inspections` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE quality_inspections 
ADD COLUMN bottle_id VARCHAR(50),
ADD COLUMN cap_tightness VARCHAR(50),
ADD COLUMN ball_count INT,
ADD COLUMN ball_color_match BOOLEAN,
ADD COLUMN leak_test VARCHAR(50),
ADD COLUMN visual_defects_text VARCHAR(255),
ADD COLUMN inspection_result VARCHAR(50),
ADD COLUMN rejection_reason VARCHAR(255),
ADD COLUMN approved_for_shipping BOOLEAN DEFAULT FALSE;
```
**Status:** ⬜ Pending  
**Note:** Keep `visual_defects INT` for count, add `visual_defects_text` for description

---

### Task 1.7: Update `spc` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE spc 
ADD COLUMN out_of_control BOOLEAN DEFAULT FALSE,
ADD COLUMN control_chart_type VARCHAR(50);
```
**Status:** ⬜ Pending

---

### Task 1.8: Update `oee` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing column
```sql
ALTER TABLE oee 
ADD COLUMN shift_id VARCHAR(50);
```
**Status:** ⬜ Pending

---

### Task 1.9: Update `bottle_traceability` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE bottle_traceability 
ADD COLUMN materials_used TEXT,
ADD COLUMN production_date DATE,
ADD COLUMN shift_id VARCHAR(50),
ADD COLUMN operator_name VARCHAR(100),
ADD COLUMN shipment_date DATE,
ADD COLUMN traceability_status VARCHAR(50);
```
**Status:** ⬜ Pending  
**Note:** `materials_used` is CRITICAL for material traceability

---

### Task 1.10: Update `shipping_schedules` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE shipping_schedules 
ADD COLUMN customer_order_id INT,
ADD COLUMN product_code VARCHAR(50),
ADD COLUMN expected_delivery_date DATETIME,
ADD COLUMN bottle_ids_shipped TEXT;
```
**Status:** ⬜ Pending  
**Note:** `bottle_ids_shipped` is CRITICAL for shipment tracking

---

### Task 1.11: Update `maintenance` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add missing columns
```sql
ALTER TABLE maintenance 
ADD COLUMN equipment_id VARCHAR(50),
ADD COLUMN planned_start_date DATETIME,
ADD COLUMN planned_end_date DATETIME,
ADD COLUMN actual_start_date DATETIME,
ADD COLUMN actual_end_date DATETIME;
```
**Status:** ⬜ Pending  
**Note:** Clarify if existing `start_date`/`end_date` are planned or actual

---

## 🆕 PHASE 2: CREATE NEW TABLES

### Task 2.1: Create `operations` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add CREATE TABLE statement
```sql
CREATE TABLE IF NOT EXISTS operations (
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
);
```
**Status:** ⬜ Pending

---

### Task 2.2: Create `scada_data` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add CREATE TABLE statement
```sql
CREATE TABLE IF NOT EXISTS scada_data (
  tag_name VARCHAR(100) PRIMARY KEY,
  production_order_id VARCHAR(50),
  station_id VARCHAR(50),
  tag_value DECIMAL(10,3),
  timestamp DATETIME,
  data_type VARCHAR(50)
);
```
**Status:** ⬜ Pending  
**Note:** SCADA writes directly to this table. ERP reads for OEE.

---

### Task 2.3: Create `dashboard` Table
**File:** `lib/db/tenant-db.ts`  
**Action:** Add CREATE TABLE statement
```sql
CREATE TABLE IF NOT EXISTS dashboard (
  dashboard_id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50),
  total_orders INT,
  orders_in_progress INT,
  orders_completed INT,
  production_target INT,
  production_actual INT,
  rejection_rate DECIMAL(5,2),
  inventory_alerts INT,
  oee_live DECIMAL(5,2),
  shift_status VARCHAR(50),
  last_refresh DATETIME
);
```
**Status:** ⬜ Pending

---

## 🔧 PHASE 3: UPDATE DATABASE INITIALIZATION

### Task 3.1: Update `initTenantDatabase` Function
**File:** `lib/db/tenant-db.ts`  
**Action:** 
- Add all ALTER TABLE statements for existing tables
- Add CREATE TABLE statements for 3 new tables
- Ensure proper order (create tables first, then alter)
**Status:** ⬜ Pending

---

### Task 3.2: Update Database Initialization Endpoint
**File:** `app/api/setup/init-tenant-db/route.ts`  
**Action:** 
- Verify it calls `initTenantDatabase` correctly
- Ensure it handles all 17 tables
- Add validation that all tables are created
**Status:** ⬜ Pending

---

## 🔄 PHASE 4: UPDATE API ENDPOINTS (Schema Alignment)

### Task 4.1: Update Sales Orders API
**Files:** 
- `app/api/orders/sales-orders/route.ts` (GET, POST)
- `app/api/orders/sales-orders/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add `approved_by` and `approval_date` to POST/PUT
- Update `mapSalesOrderResponse` in `lib/utils/data-mapper.ts`
- Add logic to set `approval_date` when status changes to "released"

**Status:** ⬜ Pending

---

### Task 4.2: Update Production Orders API
**Files:**
- `app/api/production/orders/route.ts` (GET, POST)
- `app/api/production/orders/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add `shift_id` and `operator_name` to POST/PUT
- Update `mapProductionOrderResponse` in `lib/utils/data-mapper.ts`
- **CRITICAL:** Add auto-generation of Material Orders on POST (see Task 6.1)

**Status:** ⬜ Pending

---

### Task 4.3: Update Material Orders API
**Files:**
- `app/api/production/material-orders/route.ts` (GET, POST)
- `app/api/production/material-orders/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add `unit_of_measure`, `shortage_flag`, `material_name`, `issued_by` to POST/PUT
- Update `mapMaterialOrderResponse` in `lib/utils/data-mapper.ts`
- **CRITICAL:** Add shortage detection logic (check inventory before creating)
- **CRITICAL:** Add auto-deduction of inventory on issue (see Task 6.2)

**Status:** ⬜ Pending

---

### Task 4.4: Update Inventory API
**Files:**
- `app/api/inventory/route.ts` (GET, POST)
- `app/api/inventory/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add `max_stock_level`, `consumption_rate`, `low_stock_flag`, `shortage_qty`, `suggested_order_qty` to POST/PUT
- Update `mapInventoryResponse` in `lib/utils/data-mapper.ts`
- Add logic to auto-calculate `low_stock_flag` and `shortage_qty`
- Add logic to auto-calculate `suggested_order_qty` (MaxStockLevel - AvailableQty)

**Status:** ⬜ Pending

---

### Task 4.5: Update BOM API
**Files:**
- `app/api/bom/route.ts` (GET, POST)
- `app/api/bom/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add all new Recipe fields to POST/PUT
- Update `mapBOMResponse` in `lib/utils/data-mapper.ts`
- Add validation for `effective_date` and `expiry_date`
- Add logic to set `is_active` based on dates
- Add logic to calculate `total_components` per product

**Status:** ⬜ Pending

---

### Task 4.6: Update Quality Inspections API
**Files:**
- `app/api/quality/inspections/route.ts` (GET, POST)
- `app/api/quality/inspections/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add all new quality fields to POST/PUT
- Update `mapQualityInspectionResponse` in `lib/utils/data-mapper.ts`
- Add validation for bottle-level inspection fields
- Add logic to link `bottle_id` to traceability

**Status:** ⬜ Pending

---

### Task 4.7: Update SPC API
**Files:**
- `app/api/quality/spc/route.ts` (GET, POST if exists)

**Actions:**
- Add `out_of_control` and `control_chart_type` to POST
- Update `mapSPCResponse` in `lib/utils/data-mapper.ts`
- Add logic to auto-calculate `out_of_control` (TRUE if value outside UCL/LCL)

**Status:** ⬜ Pending

---

### Task 4.8: Update OEE API
**Files:**
- `app/api/quality/oee/route.ts` (GET, POST if exists)

**Actions:**
- Add `shift_id` to POST
- Update `mapOEEResponse` in `lib/utils/data-mapper.ts`

**Status:** ⬜ Pending

---

### Task 4.9: Update Traceability API
**Files:**
- `app/api/traceability/route.ts` (GET, POST if exists)
- `app/api/traceability/[id]/route.ts` (GET, PUT, DELETE if exists)

**Actions:**
- Add all new traceability fields to POST/PUT
- Update `mapBottleTraceabilityResponse` in `lib/utils/data-mapper.ts`
- **CRITICAL:** Add logic to populate `materials_used` from Material Orders

**Status:** ⬜ Pending

---

### Task 4.10: Update Shipping API
**Files:**
- `app/api/orders/shipping/route.ts` (GET, POST)
- `app/api/orders/shipping/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add `customer_order_id`, `product_code`, `expected_delivery_date`, `bottle_ids_shipped` to POST/PUT
- Update `mapShippingScheduleResponse` in `lib/utils/data-mapper.ts`
- Add logic to populate `bottle_ids_shipped` from traceability

**Status:** ⬜ Pending

---

### Task 4.11: Update Maintenance API
**Files:**
- `app/api/maintenance/route.ts` (GET, POST)
- `app/api/maintenance/[id]/route.ts` (GET, PUT, DELETE)

**Actions:**
- Add all new maintenance fields to POST/PUT
- Update `mapMaintenanceResponse` in `lib/utils/data-mapper.ts`
- Add logic to calculate `downtime_impact` from actual dates

**Status:** ⬜ Pending

---

## 🆕 PHASE 5: CREATE NEW API ENDPOINTS

### Task 5.1: Create Operations API
**File:** `app/api/production/operations/route.ts` (NEW)

**Actions:**
- Create GET endpoint (list all operations)
- Create POST endpoint (create operation)
- Add authentication and tenant checks
- Add `mapOperationResponse` in `lib/utils/data-mapper.ts`

**Status:** ⬜ Pending

---

### Task 5.2: Create Operations [id] API
**File:** `app/api/production/operations/[id]/route.ts` (NEW)

**Actions:**
- Create GET endpoint (get single operation)
- Create PUT endpoint (update operation)
- Create DELETE endpoint (delete operation)
- Add authentication and tenant checks

**Status:** ⬜ Pending

---

### Task 5.3: Create SCADA Data API (Read-Only for ERP)
**File:** `app/api/scada/data/route.ts` (NEW)

**Actions:**
- Create GET endpoint (read SCADA data)
- Add authentication and tenant checks
- Add filtering by `production_order_id`, `station_id`, `tag_name`
- Add time range filtering
- **Note:** SCADA writes directly to DB, ERP only reads

**Status:** ⬜ Pending

---

### Task 5.4: Create Dashboard Data API
**File:** `app/api/dashboard/data/route.ts` (NEW)

**Actions:**
- Create GET endpoint (get dashboard KPIs)
- Create POST/PUT endpoint (update dashboard cache)
- Add authentication and tenant checks
- Aggregate data from multiple tables for KPIs

**Status:** ⬜ Pending

---

### Task 5.5: Create BottleID Generation API
**File:** `app/api/production/generate-bottle-ids/route.ts` (NEW)

**Actions:**
- Create POST endpoint (generate batch of BottleIDs)
- Format: `BOT-YYYYMMDD-SEQ` (e.g., BOT-20250117-0001)
- Accept `production_order_id` and `quantity`
- Create traceability records for each BottleID
- Link BottleIDs to Material Orders for `materials_used`

**Status:** ⬜ Pending

---

## 🎯 PHASE 6: BUSINESS LOGIC IMPLEMENTATION

### Task 6.1: Auto-Generate Material Orders on Production Order Creation
**File:** `app/api/production/orders/route.ts` (POST method)

**Actions:**
- After creating Production Order, query BOM/Recipe for `product_code`
- Filter by `is_active = TRUE` and date ranges (`effective_date`, `expiry_date`)
- For each Recipe component:
  - Calculate `quantity_required = planned_qty × quantity_per_unit`
  - Check inventory stock level
  - Set `shortage_flag = TRUE` if `quantity_required > available_qty`
  - Create Material Order record
- Return success with list of created Material Orders

**Status:** ⬜ Pending

---

### Task 6.2: Auto-Deduct Inventory on Material Issue
**File:** `app/api/production/material-orders/[id]/route.ts` (PUT method)

**Actions:**
- When `status` changes to "issued" and `quantity_issued > 0`:
  - Deduct `quantity_issued` from `inventory.available_qty`
  - Update `inventory.last_updated` and `inventory.updated_by`
  - Recalculate `low_stock_flag` and `shortage_qty`
  - Use transaction to ensure atomicity
- Prevent issue if `available_qty < quantity_required` (shortage check)

**Status:** ⬜ Pending

---

### Task 6.3: Shortage Detection Logic
**File:** `app/api/production/material-orders/route.ts` (POST method)

**Actions:**
- Before creating Material Order:
  - Query inventory for `material_code`
  - Compare `quantity_required` vs `available_qty`
  - Set `shortage_flag = TRUE` if insufficient
  - Calculate `shortage_qty = quantity_required - available_qty`
- Return warning in response if shortage detected

**Status:** ⬜ Pending

---

### Task 6.4: Production Blocking Logic
**File:** `app/api/production/orders/[id]/route.ts` (PUT method)

**Actions:**
- Before allowing `status` to change to "in_progress":
  - Query all Material Orders for this Production Order
  - Check if any have `shortage_flag = TRUE`
  - If shortage exists, return error: "Cannot start production: Material shortage detected"
  - List which materials are short
- Only allow production start if all Material Orders have `shortage_flag = FALSE`

**Status:** ⬜ Pending

---

### Task 6.5: Inventory Low Stock Flag Auto-Calculation
**File:** `app/api/inventory/[id]/route.ts` (PUT method)

**Actions:**
- After updating `available_qty`:
  - Calculate `low_stock_flag = available_qty < reorder_level`
  - Calculate `shortage_qty = reorder_level - available_qty` (if low stock)
  - Calculate `suggested_order_qty = max_stock_level - available_qty`
- Also trigger on Material Order issue (Task 6.2)

**Status:** ⬜ Pending

---

### Task 6.6: Consumption Rate Calculation
**File:** `app/api/inventory/[id]/route.ts` (PUT method) OR new utility function

**Actions:**
- Calculate from Material Order history:
  - Query Material Orders issued in last 30 days
  - Sum `quantity_issued` per material
  - Divide by 30 to get daily average
  - Update `consumption_rate` in inventory
- Can be triggered on schedule or on-demand

**Status:** ⬜ Pending

---

### Task 6.7: Recipe Versioning Logic
**File:** `app/api/bom/route.ts` (GET method)

**Actions:**
- When querying BOM/Recipe:
  - Filter by `is_active = TRUE`
  - Filter by date: `effective_date <= CURRENT_DATE` AND (`expiry_date IS NULL` OR `expiry_date >= CURRENT_DATE`)
  - Return only active recipes
- Add validation in POST to prevent overlapping active recipes

**Status:** ⬜ Pending

---

### Task 6.8: Material Traceability Linking
**File:** `app/api/production/generate-bottle-ids/route.ts` (POST method)

**Actions:**
- When generating BottleIDs:
  - Query Material Orders for the Production Order
  - Create JSON array of Material Order IDs
  - Store in `bottle_traceability.materials_used` field
  - Format: `["MO-001", "MO-002", "MO-003"]` or similar

**Status:** ⬜ Pending

---

### Task 6.9: Sales Order Auto-Approval Logic
**File:** `app/api/orders/sales-orders/[id]/route.ts` (PUT method)

**Actions:**
- When `status` changes to "released":
  - Auto-set `approved_by = current_user.email`
  - Auto-set `approval_date = CURRENT_TIMESTAMP`
  - **Optional:** Auto-create Production Order (see Task 6.10)

**Status:** ⬜ Pending

---

### Task 6.10: Auto-Create Production Order from Sales Order
**File:** `app/api/orders/sales-orders/[id]/route.ts` (PUT method)

**Actions:**
- When `status` changes to "released":
  - Auto-create Production Order
  - Copy `product_code`, `quantity`, `due_date` from Sales Order
  - Set `planned_qty = quantity`
  - Set `status = 'draft'`
  - Link via `sales_order_id`
- This will trigger Material Order auto-generation (Task 6.1)

**Status:** ⬜ Pending

---

## 🎨 PHASE 7: FRONTEND UPDATES

### Task 7.1: Update Sales Orders Form
**File:** `app/(dashboard)/orders/sales-orders/page.tsx`

**Actions:**
- Add `ApprovedBy` and `ApprovalDate` display fields (read-only, auto-filled)
- Show approval info when status = "released"
- Update form validation

**Status:** ⬜ Pending

---

### Task 7.2: Update Production Orders Form
**File:** `app/(dashboard)/production/orders/page.tsx`

**Actions:**
- Add `ShiftID` dropdown/input field
- Add `OperatorName` input field
- Update form submission to include new fields
- Display new fields in table

**Status:** ⬜ Pending

---

### Task 7.3: Update Material Orders Form
**File:** `app/(dashboard)/production/material-orders/page.tsx`

**Actions:**
- Add `UnitOfMeasure` display field
- Add `ShortageFlag` badge/indicator (red if TRUE)
- Display `MaterialName` in addition to `MaterialDescription`
- Show `IssuedBy` when material is issued
- Add warning message if shortage detected

**Status:** ⬜ Pending

---

### Task 7.4: Update Inventory Form
**File:** `app/(dashboard)/inventory/management/page.tsx`

**Actions:**
- Add `MaxStockLevel` input field
- Display `ConsumptionRate` (read-only, calculated)
- Display `LowStockFlag` badge
- Display `ShortageQty` and `SuggestedOrderQty`
- Add auto-calculation of suggested order quantity

**Status:** ⬜ Pending

---

### Task 7.5: Update BOM/Recipe Form
**File:** `app/(dashboard)/inventory/products/page.tsx` (BOM section)

**Actions:**
- Add `ProductDescription` field
- Add `ComponentDescription` field (auto-fill from Inventory)
- Add `EffectiveDate` and `ExpiryDate` date pickers
- Add `IsActive` checkbox
- Add `CreatedBy` display field
- Add validation for date ranges

**Status:** ⬜ Pending

---

### Task 7.6: Update Quality Inspection Form
**File:** `app/(dashboard)/quality/inspection/page.tsx`

**Actions:**
- Add `BottleID` input/autocomplete field
- Add `CapTightness` dropdown (Pass/Fail)
- Add `BallCount` number input
- Add `BallColorMatch` checkbox
- Add `LeakTest` dropdown (Pass/Fail)
- Change `VisualDefects` to text area (from number)
- Add `InspectionResult` dropdown
- Add `RejectionReason` text area
- Add `ApprovedForShipping` checkbox
- Update form to support bottle-level inspection

**Status:** ⬜ Pending

---

### Task 7.7: Update SPC Form
**File:** `app/(dashboard)/quality/spc/page.tsx`

**Actions:**
- Add `OutOfControl` indicator (red badge if TRUE)
- Add `ControlChartType` dropdown
- Auto-calculate `out_of_control` when value entered
- Display control limits visually

**Status:** ⬜ Pending

---

### Task 7.8: Update OEE Dashboard
**File:** `app/(dashboard)/quality/oee/page.tsx`

**Actions:**
- Add `ShiftID` filter/display
- Update data fetching to include `shift_id`

**Status:** ⬜ Pending

---

### Task 7.9: Update Traceability Page
**File:** `app/(dashboard)/traceability/page.tsx`

**Actions:**
- Display `MaterialsUsed` (show as list of Material Order IDs)
- Display `ShiftID`, `OperatorName`, `StationID`
- Display `ShipmentDate` and `TraceabilityStatus`
- Add link to view Material Orders used for this bottle

**Status:** ⬜ Pending

---

### Task 7.10: Update Shipping Form
**File:** `app/(dashboard)/orders/shipping/page.tsx`

**Actions:**
- Add `CustomerOrderID` display field
- Add `ProductCode` display field
- Add `ExpectedDeliveryDate` date picker
- Add `BottleIDsShipped` text area or multi-select
- Link to traceability to select bottles

**Status:** ⬜ Pending

---

### Task 7.11: Update Maintenance Form
**File:** `app/(dashboard)/maintenance/page.tsx`

**Actions:**
- Add `EquipmentID` input field
- Add `PlannedStartDate` and `PlannedEndDate` date pickers
- Add `ActualStartDate` and `ActualEndDate` date pickers
- Display `DowntimeImpact` (calculated, read-only)
- Clarify which dates are planned vs actual

**Status:** ⬜ Pending

---

### Task 7.12: Create Operations Page
**File:** `app/(dashboard)/production/operations/page.tsx` (NEW)

**Actions:**
- Create full CRUD page for Operations
- Add form with all operation fields
- Add table to list operations
- Link to Production Orders
- Display cycle time comparisons

**Status:** ⬜ Pending

---

### Task 7.13: Update Dashboard Page
**File:** `app/(dashboard)/dashboard/page.tsx`

**Actions:**
- Integrate with new `dashboard` table if needed
- Update KPI calculations to use new fields
- Add shortage alerts from Material Orders
- Add low stock alerts from Inventory

**Status:** ⬜ Pending

---

## 🔐 PHASE 8: DATABASE INITIALIZATION ENDPOINTS

### Task 8.1: Verify Init Tenant DB Endpoint
**File:** `app/api/setup/init-tenant-db/route.ts`

**Actions:**
- Verify it calls `initTenantDatabase` correctly
- Ensure it creates all 17 tables (14 existing + 3 new)
- Add validation to check all tables exist after creation
- Return detailed status of each table creation

**Status:** ⬜ Pending

---

### Task 8.2: Create Database Status Check Endpoint
**File:** `app/api/setup/check-tenant-db/route.ts` (NEW)

**Actions:**
- Create GET endpoint to check tenant DB status
- Query `information_schema.tables` to list all tables
- Compare against required 17 tables
- Return which tables exist and which are missing
- Useful for debugging and verification

**Status:** ⬜ Pending

---

### Task 8.3: Create Database Migration Endpoint
**File:** `app/api/setup/migrate-tenant-db/route.ts` (NEW)

**Actions:**
- Create POST endpoint to run ALTER TABLE statements
- Safely add missing columns to existing tables
- Create missing tables
- Use transactions for safety
- Return detailed migration report

**Status:** ⬜ Pending

---

## 📝 PHASE 9: TYPE DEFINITIONS & DATA MAPPERS

### Task 9.1: Update TypeScript Types
**File:** `lib/types/index.ts`

**Actions:**
- Add `Operation` interface
- Add `SCADAData` interface
- Add `Dashboard` interface
- Update existing interfaces with new fields:
  - `SalesOrder`: add `approvedBy`, `approvalDate`
  - `ProductionOrder`: add `shiftId`, `operatorName`
  - `MaterialOrder`: add `unitOfMeasure`, `shortageFlag`, `materialName`, `issuedBy`
  - `Inventory`: add `maxStockLevel`, `consumptionRate`, `lowStockFlag`, `shortageQty`, `suggestedOrderQty`
  - `BOM`: add all Recipe fields
  - `Quality`: add all new inspection fields
  - `SPC`: add `outOfControl`, `controlChartType`
  - `OEE`: add `shiftId`
  - `BottleTraceability`: add all new fields
  - `ShippingSchedule`: add new fields
  - `Maintenance`: add new fields

**Status:** ⬜ Pending

---

### Task 9.2: Update Data Mappers
**File:** `lib/utils/data-mapper.ts`

**Actions:**
- Add `mapOperationResponse` function
- Add `mapSCADADataResponse` function
- Add `mapDashboardResponse` function
- Update all existing mappers with new fields
- Ensure snake_case to camelCase conversion for all new fields

**Status:** ⬜ Pending

---

## 🧪 PHASE 10: TESTING & VALIDATION

### Task 10.1: Test Database Schema Creation
**Actions:**
- Drop all tenant tables
- Run initialization endpoint
- Verify all 17 tables are created
- Verify all columns exist in each table
- Check data types match ERD

**Status:** ⬜ Pending

---

### Task 10.2: Test Material Order Auto-Generation
**Actions:**
- Create Production Order
- Verify Material Orders are auto-created
- Verify quantities are calculated correctly (PlannedQty × Recipe Qty)
- Verify shortage flags are set correctly

**Status:** ⬜ Pending

---

### Task 10.3: Test Inventory Auto-Deduction
**Actions:**
- Issue Material Order
- Verify inventory `available_qty` is deducted
- Verify `low_stock_flag` is updated
- Verify `shortage_qty` is calculated

**Status:** ⬜ Pending

---

### Task 10.4: Test Production Blocking
**Actions:**
- Create Production Order with insufficient materials
- Try to start production
- Verify error message is returned
- Verify production cannot start

**Status:** ⬜ Pending

---

### Task 10.5: Test BottleID Generation
**Actions:**
- Generate BottleIDs for Production Order
- Verify format: BOT-YYYYMMDD-SEQ
- Verify traceability records are created
- Verify `materials_used` is populated

**Status:** ⬜ Pending

---

## 📊 SUMMARY

**Total Tasks:** 70+ granular tasks

**By Phase:**
- Phase 1: Database Schema Updates (11 tasks)
- Phase 2: New Tables Creation (3 tasks)
- Phase 3: Database Initialization (2 tasks)
- Phase 4: API Endpoint Updates (11 tasks)
- Phase 5: New API Endpoints (5 tasks)
- Phase 6: Business Logic (10 tasks)
- Phase 7: Frontend Updates (13 tasks)
- Phase 8: DB Initialization Endpoints (3 tasks)
- Phase 9: Type Definitions (2 tasks)
- Phase 10: Testing (5 tasks)

**Priority Order:**
1. **CRITICAL:** Phase 1, 2, 3 (Database Schema)
2. **HIGH:** Phase 4, 9 (API Updates, Types)
3. **HIGH:** Phase 6 (Business Logic - auto-generation, auto-deduction)
4. **MEDIUM:** Phase 5, 7 (New APIs, Frontend)
5. **LOW:** Phase 8, 10 (Endpoints, Testing)

---

## 🚀 NEXT STEPS

1. **User Action:** Drop all tenant database tables
2. **Implementation:** Start with Phase 1 (Schema Updates)
3. **Testing:** After each phase, test database initialization
4. **Deployment:** Deploy incrementally, test after each deployment

---

**Ready to begin implementation!** 🎯

