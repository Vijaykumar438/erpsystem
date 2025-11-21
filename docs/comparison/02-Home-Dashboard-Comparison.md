# Module 02: Home Dashboard - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Home Dashboard  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Home Dashboard module. The dashboard is the central control panel showing real-time KPIs, production status, and navigation.

### Key Findings Summary

- ⚠️ **Database Schema**: Dashboard table exists but should NOT be used for caching KPIs
- ✅ **API Endpoints**: Dashboard data API implemented (calculates on-the-fly)
- ✅ **Frontend Pages**: Comprehensive dashboard with all expected KPIs
- ⚠️ **Business Logic**: Some calculations differ from expected
- ⚠️ **SCADA Integration**: Live station status should come from scada_data table
- ⚠️ **Shift Status**: Hardcoded instead of calculated
- ✅ **Data Refresh**: Manual refresh only (no auto-refresh) - Application Design Decision

### Application Design Decisions

1. **Dashboard Table**: Should NOT be used for caching calculated KPIs. All KPIs should be calculated on-the-fly from actual tables every time.
2. **Manual Refresh Only**: No 30-second auto-refresh. Manual refresh button only. Rationale: Reduces server load on free hosting service, prevents service interruptions.
3. **SCADA Data**: Should come from `scada_data` table, not separate systems.

---

## 1. Database Schema Comparison

### 1.1 Table: Dashboard

**⚠️ IMPORTANT DESIGN DECISION:** The dashboard table exists in Vijay's documentation, but it should NOT be used for caching calculated KPIs. All dashboard KPIs should be calculated on-the-fly from actual source tables every time a request is made.

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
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

**Note:** While Vijay's documentation includes this table, the purpose is unclear. It may be intended for dashboard configurations/widgets per user, NOT for caching calculated KPIs.

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 422-437)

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
)
```

#### Application Design Decision

**❌ Dashboard Table Should NOT Be Used for Caching KPIs**

**Rationale:**
1. **Data Accuracy**: Dashboard KPIs should always reflect the latest data from source tables. Caching can lead to stale data.
2. **Simplicity**: Calculating on-the-fly is simpler and more maintainable than managing cache invalidation.
3. **Real-time Requirements**: Dashboard data should be real-time, not cached.
4. **Source of Truth**: Source tables (customer_orders, production_orders, inventory, oee) are the source of truth, not cached values.

**Recommended Approach:**
- Calculate all KPIs on-the-fly from source tables every time
- Remove caching logic from API
- Dashboard table can be kept for future use (e.g., dashboard configurations, widget layouts per user) but should NOT store calculated KPIs

**Status:** ⚠️ **DESIGN DECISION REQUIRED** - Table exists but should not be used for caching calculated KPIs

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation, the Dashboard should:
- Display real-time KPIs
- Refresh data every 30 seconds
- Show live SCADA data
- Calculate OEE metrics
- Show inventory alerts

### 2.2 Current Implementation

**Location:** `app/api/dashboard/data/route.ts`

#### Endpoint: GET `/api/dashboard/data`

**Current Implementation:**
- ✅ Calculates total orders from customer_orders
- ✅ Calculates orders in progress (submitted/approved/in_production)
- ✅ Calculates orders completed
- ✅ Calculates production target (sum of planned_qty from in_progress/draft orders)
- ✅ Calculates production actual (sum of produced_qty from completed orders)
- ✅ Calculates rejection rate (reject_count / produced_qty * 100)
- ✅ Calculates inventory alerts (count of low_stock_flag = TRUE)
- ✅ Gets latest OEE value
- ⚠️ **Caches dashboard data (5-minute cache)** - Should be removed per design decision
- ⚠️ Shift status hardcoded to 'active' (TODO comment present)
- ❌ Does NOT fetch live SCADA station status from scada_data table
- ❌ Does NOT calculate estimated completion time

**⚠️ Design Issue:** Current implementation caches calculated KPIs in dashboard table. This should be removed - all KPIs should be calculated on-the-fly every time.

**Query Parameters:**
- `tenantId` (required)
- `useCache` (optional, default: true)

**Response:**
```json
{
  "success": true,
  "data": {
    "dashboardId": "DASH-user-1234567890",
    "userId": "user@example.com",
    "totalOrders": 45,
    "ordersInProgress": 12,
    "ordersCompleted": 25,
    "productionTarget": 1000,
    "productionActual": 850,
    "rejectionRate": 2.5,
    "inventoryAlerts": 3,
    "oeeLive": 85.5,
    "shiftStatus": "active",
    "lastRefresh": "2025-01-17 14:30:45"
  },
  "cached": false
}
```

#### Endpoint: POST `/api/dashboard/data`

**Current Implementation:**
- ✅ Forces refresh (same as GET with useCache=false)

#### Endpoint: PUT `/api/dashboard/data`

**Current Implementation:**
- ✅ Same as POST (forces refresh)

#### Missing Features

1. **Live SCADA Station Status**: Not fetching from `scada_data` table (should query scada_data table for station status)
2. **Estimated Completion Time**: Not calculated from pending orders and TACT time
3. **Shift Status Calculation**: Hardcoded instead of calculated from system time
4. **Rejection Count**: Not explicitly returned (only rejection rate)

#### Design Decisions Required

1. **Remove Caching Logic**: Dashboard table should NOT be used for caching. All KPIs should be calculated on-the-fly from source tables every time.
2. **SCADA Data Source**: SCADA data (station status, etc.) should come from `scada_data` table, not separate systems.

#### API Comparison Table

| Feature | Vijay Expected | Current Implementation | Status |
|---------|----------------|----------------------|--------|
| Total Orders | ✅ | ✅ Implemented | ✅ Match |
| Pending Orders | ✅ | ✅ Implemented (as ordersInProgress) | ✅ Match |
| In Production Orders | ✅ | ✅ Included in ordersInProgress | ✅ Match |
| Completed Orders | ✅ | ✅ Implemented | ✅ Match |
| OEE | ✅ | ✅ Implemented | ✅ Match |
| Availability | ✅ | ⚠️ In OEE table, not in dashboard | ⚠️ Partial |
| Performance | ✅ | ⚠️ In OEE table, not in dashboard | ⚠️ Partial |
| Quality | ✅ | ⚠️ In OEE table, not in dashboard | ⚠️ Partial |
| Estimated Completion Time | ✅ | ❌ Not implemented | ❌ Missing |
| Live Station Status | ✅ | ❌ Not implemented | ❌ Missing |
| Inventory Low Stock Alert | ✅ | ✅ Implemented | ✅ Match |
| Current Shift | ✅ | ⚠️ Hardcoded | ⚠️ Partial |
| Rejection Count | ✅ | ⚠️ Not returned (only rate) | ⚠️ Partial |

#### Recommendations

1. **Remove Caching Logic**: Remove dashboard table caching. Calculate all KPIs on-the-fly from source tables every time.
2. **Calculate Shift Status**: Implement shift calculation based on system time (e.g., Shift A: 06:00-14:00)
3. **Add SCADA Integration**: Fetch live station status from `scada_data` table (not separate systems)
4. **Calculate Estimated Completion**: Add ETA calculation from pending orders and TACT time
5. **Add Rejection Count**: Include rejection count in response
6. **Add OEE Components**: Include Availability, Performance, Quality in dashboard response

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**KPIs Expected:**
- TotalOrders
- PendingOrders
- InProductionOrders
- CompletedOrders
- OEE (Availability × Performance × Quality)
- Availability
- Performance
- Quality
- EstimatedCompletionTime
- LiveStationStatus
- InventoryLowStockAlert
- CurrentShift
- RejectionCount

**Actions Expected:**
- Quick navigation to all modules
- Display KPIs: Orders, Production, Rejections
- Live shift status indicator
- Alert notifications for critical issues
- Refresh real-time data (Vijay's docs mention 30 seconds, but application uses manual refresh)

### 3.2 Current Implementation

**Location:** `app/(dashboard)/dashboard/page.tsx`

#### KPI Cards Comparison

| KPI | Vijay Expected | Current Implementation | Status |
|-----|----------------|----------------------|--------|
| Total Orders | ✅ | ✅ Displayed (in Orders In Progress card) | ✅ Match |
| Pending Orders | ✅ | ✅ Included in ordersInProgress | ✅ Match |
| In Production Orders | ✅ | ✅ Shown as "Production Active" | ✅ Match |
| Completed Orders | ✅ | ✅ Displayed (in Orders In Progress card) | ✅ Match |
| OEE (Live) | ✅ | ✅ Displayed with color coding | ✅ Match |
| Availability | ✅ | ❌ Not displayed separately | ❌ Missing |
| Performance | ✅ | ❌ Not displayed separately | ❌ Missing |
| Quality | ✅ | ❌ Not displayed separately | ❌ Missing |
| Estimated Completion Time | ✅ | ❌ Not displayed | ❌ Missing |
| Live Station Status | ✅ | ❌ Not displayed | ❌ Missing |
| Inventory Low Stock Alert | ✅ | ✅ Displayed as alert banner | ✅ Match |
| Current Shift | ✅ | ⚠️ Hidden (commented out) | ⚠️ Partial |
| Rejection Count | ✅ | ⚠️ Not displayed (only rate) | ⚠️ Partial |

#### UI Components

**Current Implementation Has:**
- ✅ 8 KPI cards (Inventory Items, Orders In Progress, Production Active, OEE, Production Target, Production Actual, Rejection Rate, Inventory Alerts)
- ✅ Alert banners (Inventory Low Stock, Material Shortages)
- ✅ Production Trend Chart (Last 7 Days)
- ✅ Top Products section
- ✅ Low Stock Alerts section
- ✅ Recent Orders section
- ✅ Active Production Orders table
- ✅ Refresh button
- ✅ Last updated timestamp
- ➕ **EXTRA**: Tutorial system integration
- ➕ **EXTRA**: Responsive design
- ➕ **EXTRA**: Color-coded status indicators

**Missing from Expected:**
- ❌ Availability, Performance, Quality separate displays
- ❌ Estimated Completion Time
- ❌ Live Station Status
- ❌ Shift Status badge (commented out)

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Quick navigation to modules | ✅ | ✅ Cards are clickable | ✅ Match |
| Display KPIs | ✅ | ✅ All major KPIs displayed | ✅ Match |
| Live shift status | ✅ | ⚠️ Hidden (commented out) | ⚠️ Partial |
| Alert notifications | ✅ | ✅ Alert banners displayed | ✅ Match |
| Refresh data | ✅ | ✅ Manual refresh button | ✅ Match (Application Design Decision) |

#### Data Refresh

**Vijay Expected:** Refresh real-time data every 30 seconds  
**Current Implementation:** Manual refresh button only, no auto-refresh  
**Status:** ✅ **APPLICATION DESIGN DECISION** - Manual refresh only

**Rationale for Manual Refresh Only:**
1. **Server Load**: Free hosting service (Vercel) has traffic limits. Auto-refresh every 30 seconds would create unnecessary load.
2. **Service Stability**: High traffic from auto-refresh could cause Vercel to stop the service when limits are reached.
3. **User Control**: Manual refresh gives users control over when to update data.
4. **Cost Efficiency**: Reduces unnecessary API calls and database queries.

**Recommendation:** Keep manual refresh only. Do NOT implement 30-second auto-refresh.

#### Recommendations

1. **Remove Caching**: Remove dashboard table caching logic. Calculate KPIs on-the-fly every time.
2. **Display OEE Components**: Add separate cards or expandable section for Availability, Performance, Quality
3. **Add Estimated Completion**: Calculate and display ETA for all pending orders
4. **Add Live Station Status**: Fetch and display station status from `scada_data` table
5. **Show Shift Status**: Uncomment and implement shift status calculation
6. **Add Rejection Count**: Display rejection count in addition to rate
7. **Keep Manual Refresh**: Do NOT implement auto-refresh (application design decision)

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Calculations

1. **OEE**: Auto-calculated (Availability × Performance × Quality)
2. **Estimated Completion Time**: Calculated from pending orders and TACT time
3. **Live Station Status**: Fetched from SCADA tags
4. **Inventory Low Stock Alert**: Auto-alert when stock < reorder level
5. **Current Shift**: Determined by system time

#### Current Implementation

1. **OEE**: ✅ Retrieved from `oee` table (latest value)
2. **Estimated Completion Time**: ❌ Not calculated
3. **Live Station Status**: ❌ Not fetched from SCADA
4. **Inventory Low Stock Alert**: ✅ Calculated (low_stock_flag = TRUE)
5. **Current Shift**: ⚠️ Hardcoded to 'active' (TODO comment in code)

### 4.2 KPI Calculation Logic

#### Total Orders

**Vijay Expected:** Count from Customer Order table  
**Current Implementation:** ✅ `SELECT COUNT(*) FROM customer_orders`  
**Status:** ✅ **MATCH**

#### Pending Orders

**Vijay Expected:** Count from Sales Order (pending approvals)  
**Current Implementation:** ✅ Count from Customer Order (status IN ('submitted', 'approved', 'in_production'))  
**Status:** ⚠️ **DIFFERENT SOURCE** - Uses customer_orders instead of sales_orders

#### In Production Orders

**Vijay Expected:** Count from Production Order (active production)  
**Current Implementation:** ✅ Count from Production Order (status = 'in_progress')  
**Status:** ✅ **MATCH**

#### Completed Orders

**Vijay Expected:** Count from Production Order (finished orders today)  
**Current Implementation:** ✅ Count from Customer Order (status = 'completed')  
**Status:** ⚠️ **DIFFERENT SOURCE** - Uses customer_orders instead of production_orders

#### OEE Calculation

**Vijay Expected:** OEE = Availability × Performance × Quality  
**Current Implementation:** ✅ Retrieved from `oee` table (calculated elsewhere)  
**Status:** ✅ **MATCH** (calculation done in OEE module)

#### Rejection Rate

**Vijay Expected:** Failed units today  
**Current Implementation:** ✅ `(SUM(reject_count) / SUM(produced_qty)) * 100`  
**Status:** ✅ **MATCH**

### 4.3 Data Refresh Logic

**Vijay Expected:** Refresh real-time data every 30 seconds  
**Current Implementation:**
- Manual refresh button
- 5-minute cache on API (should be removed)
- No automatic frontend refresh

**Status:** ✅ **APPLICATION DESIGN DECISION** - Manual refresh only (no auto-refresh)

**Rationale:**
- Reduces server load on free hosting service
- Prevents service interruptions when traffic limits are reached
- Gives users control over data refresh timing
- More cost-efficient (fewer unnecessary API calls)

### 4.4 Alert Logic

#### Inventory Low Stock Alert

**Vijay Expected:** Auto-alert when stock < reorder level  
**Current Implementation:** ✅ `SELECT COUNT(*) FROM inventory WHERE low_stock_flag = TRUE`  
**Status:** ✅ **MATCH**

#### Material Shortage Alert

**Vijay Expected:** Not explicitly mentioned for dashboard  
**Current Implementation:** ✅ Shows material shortages count  
**Status:** ➕ **EXTRA FEATURE**

#### Recommendations

1. **Remove Caching Logic**: Remove dashboard table caching. Calculate all KPIs on-the-fly from source tables every time.
2. **Keep Manual Refresh**: Do NOT implement auto-refresh (application design decision)
3. **Calculate Shift Status**: Implement shift calculation (e.g., based on time of day)
4. **Add Estimated Completion**: Calculate ETA from pending orders and TACT time
5. **Fetch SCADA Status**: Query `scada_data` table for live station status (not separate systems)
6. **Clarify Data Sources**: Document whether to use customer_orders or sales_orders for pending/completed counts

---

## 5. Additional Aspects

### 5.1 SCADA Integration

**Vijay's Expectation:** Live station status fetched from SCADA tags  
**Current Implementation:** ❌ Not implemented  
**Status:** ❌ **MISSING**

**Expected SCADA Tags (from scada_data table):**
- StationStatus (Running/Down/Idle)
- GoodCount (units produced)
- CycleTime (seconds per unit)
- DowntimeMinutes

**Important:** SCADA data should come from the `scada_data` table, not separate systems. The `scada_data` table is the source of truth for SCADA information.

**Recommendation:** Add SCADA data fetching from `scada_data` table:
```typescript
const [stationStatus]: any = await connection.execute(
  'SELECT tag_name, tag_value, timestamp FROM scada_data WHERE tag_name LIKE "StationStatus%" ORDER BY timestamp DESC'
);
```

### 5.2 Audit Trail

**Vijay's Expectation:** Not explicitly required for dashboard  
**Current Implementation:** ✅ Dashboard data cached with timestamp  
**Status:** ✅ **IMPLEMENTED**

### 5.3 Role-Based Access

**Vijay's Expectation:** Dashboard shows data based on user role  
**Current Implementation:** ✅ Data filtered by tenant_id  
**Status:** ✅ **IMPLEMENTED**

### 5.4 Data Validation

**Vijay's Expectation:** Real-time data validation  
**Current Implementation:** ✅ API validates tenant access  
**Status:** ✅ **IMPLEMENTED**

---

## 6. Summary of Differences

### Application Design Decisions (Not Gaps)

1. ✅ **Manual Refresh Only**: No 30-second auto-refresh - this is an application design decision to reduce server load on free hosting service
2. ✅ **No Dashboard Caching**: Dashboard table should NOT be used for caching KPIs - all KPIs should be calculated on-the-fly from source tables

### Critical Gaps (Must Fix)

1. ❌ **Remove Caching Logic**: Dashboard table caching should be removed - calculate KPIs on-the-fly every time
2. ❌ **Live Station Status**: Not fetching from `scada_data` table
3. ❌ **Estimated Completion Time**: Not calculated
4. ⚠️ **Shift Status**: Hardcoded instead of calculated

### Important Differences (Should Fix)

1. ⚠️ **OEE Components**: Availability, Performance, Quality not displayed separately
2. ⚠️ **Data Source Inconsistency**: Pending/Completed orders use customer_orders instead of sales_orders/production_orders
3. ⚠️ **Rejection Count**: Only rate shown, not count

### Minor Differences (Nice to Have)

1. ➕ **Additional Features**: Material shortage alerts, production trend chart, top products
2. ➕ **Enhanced UI**: Color-coded indicators, responsive design
3. ➕ **Tutorial Integration**: Tutorial system support

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module | Rationale |
|----------|---------------|--------|--------|--------|-----------|
| **HIGH** | Remove dashboard table caching logic | High | Low | Dashboard | KPIs should be calculated on-the-fly, not cached |
| **HIGH** | Calculate shift status from system time | Medium | Low | Dashboard | Should be dynamic, not hardcoded |
| **MEDIUM** | Fetch live station status from scada_data table | High | Medium | Dashboard | SCADA data should come from scada_data table |
| **MEDIUM** | Calculate estimated completion time | Medium | Medium | Dashboard | Useful for planning |
| **LOW** | Display OEE components separately | Low | Low | Dashboard | Nice to have |
| **LOW** | Clarify data sources for pending/completed orders | Low | Low | Dashboard | Documentation |
| **N/A** | Do NOT implement auto-refresh | N/A | N/A | Dashboard | Application design decision - manual refresh only |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 422-437) - Dashboard table

### API Endpoints
- `app/api/dashboard/data/route.ts` - Dashboard data API

### Frontend Pages
- `app/(dashboard)/dashboard/page.tsx` - Dashboard page component

---

## 9. Design Decisions Summary

### Decisions Made

1. **Dashboard Table**: Should NOT be used for caching calculated KPIs. All KPIs should be calculated on-the-fly from source tables (customer_orders, production_orders, inventory, oee) every time.

2. **Manual Refresh Only**: No 30-second auto-refresh. Manual refresh button only.
   - **Rationale**: Reduces server load on free hosting service, prevents service interruptions, gives users control, more cost-efficient.

3. **SCADA Data Source**: SCADA data (station status, etc.) should come from `scada_data` table, not separate systems.

### Justification for Vijay's Review

These design decisions prioritize:
- **Data Accuracy**: Always showing latest data from source tables
- **Service Stability**: Avoiding unnecessary load that could cause service interruptions
- **Cost Efficiency**: Reducing unnecessary API calls and database queries
- **Simplicity**: Calculating on-the-fly is simpler than managing cache invalidation

---

**End of Module 02: Home Dashboard Comparison**

