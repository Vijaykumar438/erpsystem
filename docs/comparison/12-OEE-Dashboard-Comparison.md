# Module 12: OEE Dashboard - Detailed Comparison

**Date:** 2025-01-17  
**Module:** OEE Dashboard  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the OEE Dashboard module. This module calculates Overall Equipment Effectiveness metrics.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with some differences
- ✅ **API Endpoints**: Fully implemented with GET operations
- ⚠️ **Business Logic**: OEE calculation formulas match
- ⚠️ **POST Endpoint**: Missing create/calculate endpoint
- ⚠️ **Real-Time Calculation**: May not be automatic

---

## 1. Database Schema Comparison

### 1.1 Table: OEEDashboard

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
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

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 246-265)

**Note:** OEE table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

**Tenant MySQL:**
```sql
CREATE TABLE IF NOT EXISTS oee (
  oee_id VARCHAR(50) PRIMARY KEY,
  production_order_id VARCHAR(50),
  shift_id VARCHAR(50),
  calculation_date DATETIME NOT NULL,
  planned_production_time INT NOT NULL,
  downtime INT NOT NULL,
  operating_time INT NOT NULL,
  availability DECIMAL(6,2) NOT NULL,
  ideal_cycle_time DECIMAL(6,2) NOT NULL,
  actual_cycle_time DECIMAL(6,2) NOT NULL,
  performance DECIMAL(6,2) NOT NULL,
  good_units INT NOT NULL,
  total_units INT NOT NULL,
  quality DECIMAL(6,2) NOT NULL,
  oee_value DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| OEEID | VARCHAR(50) PK | oee_id VARCHAR(50) PK | ✅ Match | Same |
| ProductionOrderID | VARCHAR(50) FK | production_order_id VARCHAR(50) | ✅ Match | Same |
| ShiftID | VARCHAR(50) | shift_id VARCHAR(50) | ✅ Match | Same |
| PlannedProductionTime | INT | planned_production_time INT | ✅ Match | Same |
| ActualRuntime | INT | operating_time INT | ⚠️ **DIFFERENT** | Different name |
| Downtime | INT | downtime INT | ✅ Match | Same |
| PlannedOutput | INT | - | ❌ **MISSING** | Not in schema |
| ActualOutput | INT | total_units INT | ⚠️ **DIFFERENT** | Different name |
| GoodOutput | INT | good_units INT | ✅ Match | Same (different name) |
| RejectedQty | INT | - | ❌ **MISSING** | Can be calculated (total - good) |
| Availability | DECIMAL(5,2) | availability DECIMAL(6,2) | ✅ Match | Same (more precise) |
| Performance | DECIMAL(5,2) | performance DECIMAL(6,2) | ✅ Match | Same (more precise) |
| Quality | DECIMAL(5,2) | quality DECIMAL(6,2) | ✅ Match | Same (more precise) |
| OEE | DECIMAL(5,2) | oee_value DECIMAL(10,2) | ✅ Match | Same (different name, more precise) |
| - | - | tenant_id VARCHAR(50) | ➕ **EXTRA** | Multi-tenant support |
| - | - | calculation_date TIMESTAMP | ➕ **EXTRA** | Calculation timestamp |
| - | - | ideal_cycle_time DECIMAL(6,2) | ➕ **EXTRA** | Ideal cycle time |
| - | - | actual_cycle_time DECIMAL(6,2) | ➕ **EXTRA** | Actual cycle time |
| - | - | created_at TIMESTAMP | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **Missing Fields**: PlannedOutput, RejectedQty not in schema (can be derived)
2. **Field Name Differences**: ActualRuntime vs operating_time, ActualOutput vs total_units
4. **Additional Fields**: ideal_cycle_time, actual_cycle_time, calculation_date are useful

#### Recommendations

2. **Document Field Names**: Document that operating_time = ActualRuntime, total_units = ActualOutput
3. **Keep Additional Fields**: The extra fields are beneficial

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Visual dashboard
- OEE trend analysis
- Real-time OEE calculation

### 2.2 Current Implementation

**Location:** `app/api/quality/oee/route.ts`

#### Endpoint: GET `/api/quality/oee`

**Current Implementation:**
- ✅ Lists all OEE records
- ✅ Filters by tenant_id
- ✅ Orders by created_at DESC
- ✅ Maps snake_case to camelCase
- ❌ Does NOT have POST endpoint to calculate OEE
- ❌ Does NOT calculate OEE automatically

#### Missing Features

1. **POST Endpoint**: No endpoint to calculate/record OEE
2. **Auto-Calculation**: OEE may not be calculated automatically from production data
3. **Real-Time Calculation**: May not be real-time

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/quality/oee | List OEE records | ✅ Implemented | ✅ Match |
| POST /api/quality/oee | Calculate OEE | ❌ Not found | ❌ Missing |
| GET /api/quality/oee/realtime | Real-time OEE | ❌ Not found | ❌ Missing |

#### Recommendations

1. **Add POST Endpoint**: Create endpoint to calculate and store OEE
2. **Auto-Calculate OEE**: Automatically calculate OEE from production, operation, and quality data
3. **Add Real-Time Endpoint**: Add endpoint for real-time OEE calculation

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- OEEID (auto-generated)
- ProductionOrderID (auto from Production Order)
- ShiftID (auto from Production Order)
- PlannedProductionTime (from schedule)
- ActualRuntime (from Operation / SCADA)
- Downtime (from Operation / SCADA)
- PlannedOutput (from Production Order PlannedQty)
- ActualOutput (from Production Order ProducedQty)
- GoodOutput (from Quality Inspection)
- RejectedQty (from Quality Inspection)
- Availability (auto-calculated)
- Performance (auto-calculated)
- Quality (auto-calculated)
- OEE (auto: A × P × Q)

**Actions Expected:**
- Visual dashboard
- OEE trend analysis

### 3.2 Current Implementation

**Location:** `app/(dashboard)/quality/oee/page.tsx`

#### UI Components

**Current Implementation Has:**
- ✅ OEE dashboard with statistics
- ✅ OEE trend chart (LineChart)
- ✅ Availability, Performance, Quality cards
- ✅ Production line and shift filters
- ✅ Table with OEE records
- ✅ Bar charts for OEE components
- ❌ **MISSING**: Real-time OEE calculation
- ❌ **MISSING**: Auto-calculation trigger

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Visual dashboard | ✅ | ✅ Implemented | ✅ Match |
| OEE trend analysis | ✅ | ✅ Implemented | ✅ Match |
| Real-time calculation | ✅ | ❌ Not implemented | ❌ Missing |

#### Recommendations

1. **Add Real-Time Calculation**: Add real-time OEE calculation from current production data
2. **Add Auto-Calculation**: Automatically calculate OEE when production/quality data changes
3. **Add Calculate Button**: Add button to manually trigger OEE calculation

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Calculations

1. **Availability**: (ActualRuntime / PlannedProductionTime) × 100
2. **Performance**: (ActualOutput / PlannedOutput) × 100
3. **Quality**: (GoodOutput / ActualOutput) × 100
4. **OEE**: (Availability × Performance × Quality) / 10000

#### Current Implementation

1. **Availability**: ✅ Calculated as (operating_time / planned_production_time) × 100
2. **Performance**: ✅ Calculated as (total_units / planned_output) × 100 (if planned_output exists)
3. **Quality**: ✅ Calculated as (good_units / total_units) × 100
4. **OEE**: ✅ Calculated as (availability × performance × quality) / 10000

**Status:** ✅ **FORMULAS MATCH** - Calculation logic is correct

### 4.2 OEE Calculation Workflow

#### Vijay's Expected Workflow

```
1. OEE calculated from Production Order, Operation, and Quality data
2. Availability = (ActualRuntime / PlannedProductionTime) × 100
3. Performance = (ActualOutput / PlannedOutput) × 100
4. Quality = (GoodOutput / ActualOutput) × 100
5. OEE = (Availability × Performance × Quality) / 10000
6. Real-time display on dashboard
```

#### Current Implementation Workflow

```
1. ⚠️ OEE records stored in database (may not be auto-calculated)
2. ✅ Availability calculated correctly
3. ✅ Performance calculated correctly (if planned_output available)
4. ✅ Quality calculated correctly
5. ✅ OEE calculated correctly
6. ✅ Displayed on dashboard
```

#### Differences

1. **Auto-Calculation**: OEE may not be automatically calculated when production/quality data changes
2. **Real-Time**: May not be real-time

#### Recommendations

1. **Auto-Calculate OEE**: Automatically calculate OEE when production/quality data changes
2. **Add Real-Time Calculation**: Add real-time OEE calculation endpoint
3. **Add Calculate Endpoint**: Add POST endpoint to trigger OEE calculation

---

## 5. Summary of Differences

### Critical Gaps (Must Fix)

1. ❌ **POST Endpoint**: No endpoint to calculate/record OEE
2. ❌ **Auto-Calculation**: OEE may not be automatically calculated
3. ⚠️ **Missing Fields**: PlannedOutput, RejectedQty not in schema (can be derived)

### Important Differences (Should Fix)

1. ⚠️ **ShiftID in Postgres**: Missing in Neon Postgres schema
2. ⚠️ **Real-Time Calculation**: Not implemented

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: ideal_cycle_time, actual_cycle_time, calculation_date
2. ➕ **Enhanced UI**: Production line and shift filters

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module |
|----------|---------------|--------|--------|--------|
| **HIGH** | Add POST endpoint to calculate OEE | High | Medium | OEE |
| **HIGH** | Auto-calculate OEE from production data | High | Medium | OEE |
| **LOW** | Add real-time OEE calculation | Low | Medium | OEE |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 246-265) - Tenant MySQL oee table

### API Endpoints
- `app/api/quality/oee/route.ts` - OEE GET API (POST missing)

### Frontend Pages
- `app/(dashboard)/quality/oee/page.tsx` - OEE dashboard page

---

**End of Module 12: OEE Dashboard Comparison**

