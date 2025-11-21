# Module 11: SPC Monitoring - Detailed Comparison

**Date:** 2025-01-17  
**Module:** SPC Monitoring  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the SPC Monitoring module. This module tracks process parameters to ensure they stay within control limits.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with some differences
- ✅ **API Endpoints**: Fully implemented with GET operations
- ✅ **Frontend Pages**: Well implemented with control charts
- ⚠️ **Business Logic**: OutOfControl calculation implemented
- ⚠️ **SCADA Integration**: MeasuredValue not auto-read from SCADA
- ⚠️ **POST Endpoint**: Missing create/update endpoint

---

## 1. Database Schema Comparison

### 1.1 Table: SPCMonitoring

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
| SPCID | VARCHAR(50) | PK | Unique SPC record (SPC-XXXX) |
| ProductionOrderID | VARCHAR(50) | FK | Reference to ProductionOrder |
| CharacteristicName | VARCHAR(100) | - | What is being measured |
| MeasuredValue | DECIMAL(10,3) | - | Measured value |
| UCL | DECIMAL(10,3) | - | Upper Control Limit |
| LCL | DECIMAL(10,3) | - | Lower Control Limit |
| Target | DECIMAL(10,3) | - | Target value |
| MeasurementTime | DATETIME | - | Auto-filled timestamp |
| OutOfControl | BOOLEAN | - | TRUE if outside limits |
| ControlChartType | VARCHAR(50) | - | X-bar/R-chart/p-chart |

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 268-284)

**Note:** SPC table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

**Tenant MySQL:**
```sql
CREATE TABLE IF NOT EXISTS spc (
  spc_id VARCHAR(50) PRIMARY KEY,
  production_order_id VARCHAR(50),
  parameter_id VARCHAR(50) NOT NULL,
  parameter_name VARCHAR(100) NOT NULL,
  target_value DECIMAL(10,2) NOT NULL,
  ucl DECIMAL(10,2) NOT NULL,
  lcl DECIMAL(10,2) NOT NULL,
  recorded_value DECIMAL(10,2) NOT NULL,
  out_of_control BOOLEAN DEFAULT FALSE,
  control_chart_type VARCHAR(50),
  status VARCHAR(50) NOT NULL,
  measured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  measured_by VARCHAR(150)
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| SPCID | VARCHAR(50) PK | spc_id VARCHAR(50) PK | ✅ Match | Same |
| ProductionOrderID | VARCHAR(50) FK | production_order_id VARCHAR(50) | ✅ Match | Same |
| CharacteristicName | VARCHAR(100) | parameter_name VARCHAR(100) | ✅ Match | Same (different name) |
| MeasuredValue | DECIMAL(10,3) | recorded_value DECIMAL(10,2) | ⚠️ **DIFFERENT** | DECIMAL(10,3) vs DECIMAL(10,2) |
| UCL | DECIMAL(10,3) | ucl DECIMAL(10,2) | ⚠️ **DIFFERENT** | DECIMAL(10,3) vs DECIMAL(10,2) |
| LCL | DECIMAL(10,3) | lcl DECIMAL(10,2) | ⚠️ **DIFFERENT** | DECIMAL(10,3) vs DECIMAL(10,2) |
| Target | DECIMAL(10,3) | target_value DECIMAL(10,2) | ⚠️ **DIFFERENT** | DECIMAL(10,3) vs DECIMAL(10,2) |
| MeasurementTime | DATETIME | measured_at TIMESTAMP | ✅ Match | Same (different name) |
| OutOfControl | BOOLEAN | out_of_control BOOLEAN | ✅ Match | Same |
| ControlChartType | VARCHAR(50) | control_chart_type VARCHAR(50) | ✅ Match | Same |
| - | - | tenant_id VARCHAR(50) | ➕ **EXTRA** | Multi-tenant support |
| - | - | parameter_id VARCHAR(50) | ➕ **EXTRA** | Parameter identifier |
| - | - | status VARCHAR(50) | ➕ **EXTRA** | Status field |
| - | - | measured_by VARCHAR(150) | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **Decimal Precision**: Vijay expects DECIMAL(10,3), implementation uses DECIMAL(10,2). Less precise but acceptable for most use cases.

2. **Additional Fields**: Implementation has parameter_id, status, measured_by which are useful.

#### Recommendations

1. **Consider Decimal Precision**: DECIMAL(10,2) is acceptable but DECIMAL(10,3) is more precise (optional)
2. **Keep Additional Fields**: The extra fields are beneficial

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Plot SPC control chart by ControlChartType
- Trigger alerts when OutOfControl is TRUE

### 2.2 Current Implementation

**Location:** `app/api/quality/spc/route.ts`

#### Endpoint: GET `/api/quality/spc`

**Current Implementation:**
- ✅ Lists all SPC records
- ✅ Filters by tenant_id
- ✅ Orders by measured_at DESC
- ✅ Maps snake_case to camelCase
- ❌ Does NOT have POST endpoint to create SPC records
- ❌ Does NOT trigger alerts when OutOfControl

#### Missing Features

1. **POST Endpoint**: No endpoint to create/record SPC measurements
2. **Alert System**: Not triggering alerts when OutOfControl = TRUE
3. **SCADA Integration**: MeasuredValue not auto-read from SCADA

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/quality/spc | List SPC records | ✅ Implemented | ✅ Match |
| POST /api/quality/spc | Record measurement | ❌ Not found | ❌ Missing |
| GET /api/quality/spc/chart | Plot control chart | ⚠️ Frontend handles | ⚠️ Partial |
| POST /api/quality/spc/alerts | Trigger alerts | ❌ Not found | ❌ Missing |

#### Recommendations

1. **Add POST Endpoint**: Create endpoint to record SPC measurements
2. **Add Alert System**: Trigger alerts when OutOfControl = TRUE
3. **Add SCADA Integration**: Auto-read MeasuredValue from SCADA when available

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- SPCID (auto-generated)
- ProductionOrderID (auto from Production Order)
- CharacteristicName (user entry)
- MeasuredValue (user entry / SCADA)
- UCL (auto from config)
- LCL (auto from config)
- Target (auto from config)
- MeasurementTime (auto timestamp)
- OutOfControl (auto-calculated)
- ControlChartType (user entry / config)

**Actions Expected:**
- Plot SPC control chart by ControlChartType
- Trigger alerts when OutOfControl is TRUE

### 3.2 Current Implementation

**Location:** `app/(dashboard)/quality/spc/page.tsx`

#### UI Components

**Current Implementation Has:**
- ✅ Table with all SPC records
- ✅ Control chart visualization (LineChart with UCL/LCL lines)
- ✅ Parameter selection dropdown
- ✅ Status indicators (in control, warning, out of control)
- ✅ Statistics cards (in control count, warning count, out of control count)
- ❌ **MISSING**: Create/record measurement form
- ❌ **MISSING**: Alert notifications when OutOfControl

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Plot control chart | ✅ | ✅ Implemented | ✅ Match |
| Trigger alerts | ✅ | ❌ Not implemented | ❌ Missing |
| Record measurement | ✅ | ❌ Not implemented | ❌ Missing |

#### Recommendations

1. **Add Create Form**: Add form to record new SPC measurements
2. **Add Alert System**: Show alerts/notifications when OutOfControl = TRUE
3. **Add SCADA Integration**: Auto-read MeasuredValue from SCADA when available

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Fields

1. **UCL, LCL, Target**: Auto-loaded from configuration
2. **OutOfControl**: Auto-determined (TRUE if MeasuredValue outside UCL/LCL)
3. **MeasurementTime**: Auto-set

#### Current Implementation

1. **UCL, LCL, Target**: ⚠️ Stored in database (may not be from config)
2. **OutOfControl**: ✅ Auto-calculated
3. **MeasurementTime**: ✅ Auto-set (measured_at)

### 4.2 SPC Recording Workflow

#### Vijay's Expected Workflow

```
1. User selects CharacteristicName
2. MeasuredValue read from SCADA or entered
3. UCL, LCL, Target loaded from configuration
4. System calculates OutOfControl (TRUE if outside limits)
5. System plots control chart
6. If OutOfControl = TRUE, trigger alert
```

#### Current Implementation Workflow

```
1. ❌ No form to record measurements
2. ❌ MeasuredValue not from SCADA
3. ⚠️ UCL, LCL, Target stored in database (may not be from config)
4. ✅ OutOfControl calculated (in MySQL)
5. ✅ Control chart plotted
6. ❌ Alerts not triggered
```

#### Differences

1. **No Create Form**: Cannot record new measurements from UI
2. **SCADA Integration**: Not implemented
3. **Alert System**: Not implemented

#### Recommendations

1. **Add Create Form**: Add form to record SPC measurements
2. **Add SCADA Integration**: Auto-read MeasuredValue from SCADA
3. **Add Alert System**: Trigger alerts when OutOfControl = TRUE
4. **Add Configuration**: Store UCL, LCL, Target in configuration table

---

## 5. Summary of Differences

### Critical Gaps (Must Fix)

1. ❌ **Missing Fields in Postgres**: OutOfControl, ControlChartType
2. ❌ **POST Endpoint**: No endpoint to create SPC records
3. ❌ **Alert System**: Not triggering alerts when OutOfControl

### Important Differences (Should Fix)

1. ⚠️ **SCADA Integration**: MeasuredValue not auto-read from SCADA
2. ⚠️ **Decimal Precision**: DECIMAL(10,2) vs DECIMAL(10,3)

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: parameter_id, status, measured_by

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module |
|----------|---------------|--------|--------|--------|
| **HIGH** | Add POST endpoint to create SPC records | High | Low | SPC |
| **MEDIUM** | Add alert system for OutOfControl | Medium | Medium | SPC |
| **MEDIUM** | Add SCADA integration | Medium | High | SPC |
| **LOW** | Consider DECIMAL(10,3) precision | Low | Low | SPC |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 268-284) - Tenant MySQL spc table

### API Endpoints
- `app/api/quality/spc/route.ts` - SPC GET API (POST missing)

### Frontend Pages
- `app/(dashboard)/quality/spc/page.tsx` - SPC monitoring page

---

**End of Module 11: SPC Monitoring Comparison**

