# Module 09: Operation / Performance - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Operation / Performance  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Operation / Performance module. This module tracks real-time production performance at each station.

### Key Findings Summary

- ✅ **Database Schema**: Mostly aligned with some differences
- ✅ **API Endpoints**: Fully implemented with CRUD operations
- ✅ **Frontend Pages**: Well implemented with all expected fields
- ⚠️ **SCADA Integration**: Cycle time and downtime not auto-read from SCADA
- ⚠️ **Status Auto-Update**: Status not auto-updated from SCADA

---

## 1. Database Schema Comparison

### 1.1 Table: Operation

#### Vijay's Expected Schema (from ERD Documentation)

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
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

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (lines 393-407)

**Tenant MySQL:**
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
)
```

**Note:** Operations table is stored in tenant MySQL databases only. Only `tenants` and `users` tables are in Neon Postgres (SAAS DB).

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| OperationID | VARCHAR(50) PK | operation_id VARCHAR(50) PK | ✅ Match | Same |
| ProductionOrderID | VARCHAR(50) FK | production_order_id VARCHAR(50) | ✅ Match | Same |
| StationID | VARCHAR(50) | station_id VARCHAR(50) | ✅ Match | Same |
| OperatorName | VARCHAR(100) | operator_name VARCHAR(100) | ✅ Match | Same |
| StartTime | DATETIME | start_time DATETIME | ✅ Match | Same |
| EndTime | DATETIME | end_time DATETIME | ✅ Match | Same |
| PlannedCycleTime | INT | planned_cycle_time DECIMAL(6,2) | ⚠️ **DIFFERENT** | INT vs DECIMAL (more precise) |
| ActualCycleTime | INT | actual_cycle_time DECIMAL(6,2) | ⚠️ **DIFFERENT** | INT vs DECIMAL (more precise) |
| Status | VARCHAR(50) | status VARCHAR(50) | ✅ Match | Same |
| DowntimeMinutes | INT | downtime_minutes INT | ✅ Match | Same |
| - | - | created_at TIMESTAMP | ➕ **EXTRA** | Audit field |

#### Differences Analysis

1. **Cycle Time Type**: Vijay expects INT (seconds), implementation uses DECIMAL(6,2) which allows fractional seconds (more precise).

#### Recommendations
2. **Document Cycle Time Type**: DECIMAL is more precise than INT, document this choice

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Push operation data to OEE calculations
- Track station performance
- Auto-read cycle time from SCADA
- Auto-read downtime from StationDown tag
- Auto-update status from SCADA

### 2.2 Current Implementation

**Location:** `app/api/production/operations/route.ts`

#### Endpoint: GET `/api/production/operations`

**Current Implementation:**
- ✅ Lists all operations
- ✅ Optional filter by productionOrderId
- ✅ Filters by tenant_id
- ✅ Orders by created_at DESC
- ✅ Maps snake_case to camelCase

#### Endpoint: POST `/api/production/operations`

**Current Implementation:**
- ✅ Creates new operation record
- ✅ Auto-generates OperationID (OP-XXX format)
- ✅ Logs operation details
- ❌ Does NOT auto-read cycle time from SCADA
- ❌ Does NOT auto-read downtime from SCADA
- ❌ Does NOT auto-update status from SCADA

#### Missing Features

1. **SCADA Integration**: Cycle time and downtime not auto-read from SCADA
2. **Status Auto-Update**: Status not auto-updated from SCADA
3. **OEE Data Push**: May not automatically push to OEE calculations

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/production/operations | List operations | ✅ Implemented | ✅ Match |
| POST /api/production/operations | Create operation | ✅ Implemented | ✅ Match |
| PUT /api/production/operations/[id] | Update operation | ⚠️ Exists, needs verification | ⚠️ Partial |
| POST /api/production/operations/sync-scada | Sync with SCADA | ❌ Not found | ❌ Missing |

#### Recommendations

1. **Add SCADA Integration**: Read cycle time and downtime from SCADA tags
2. **Auto-Update Status**: Update status from SCADA StationStatus tag
3. **Auto-Push to OEE**: Automatically push operation data to OEE calculations

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- OperationID (auto-generated)
- ProductionOrderID (auto from Production Order)
- StationID (user entry / auto)
- OperatorName (user entry)
- StartTime (auto / SCADA)
- EndTime (auto / SCADA)
- PlannedCycleTime (from Production Order TACT)
- ActualCycleTime (auto / SCADA)
- Status (SCADA real-time / user entry)
- DowntimeMinutes (auto / SCADA StationDown tag)

**Actions Expected:**
- Push operation data to OEE calculations
- Track station performance

### 3.2 Current Implementation

**Location:** `app/(dashboard)/production/operations/page.tsx`

#### Form Fields Comparison

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| OperationID | Auto-generated | ✅ Auto-generated (OP-XXX) | ✅ Match |
| ProductionOrderID | Auto from Production Order | ✅ Dropdown selection | ⚠️ **DIFFERENT** - User selects |
| StationID | User entry / auto | ✅ User entry | ✅ Match |
| OperatorName | User entry | ✅ User entry | ✅ Match |
| StartTime | Auto / SCADA | ✅ User entry (DatePicker) | ⚠️ **DIFFERENT** - User enters |
| EndTime | Auto / SCADA | ✅ User entry (DatePicker) | ⚠️ **DIFFERENT** - User enters |
| PlannedCycleTime | From Production Order TACT | ✅ User entry | ⚠️ **DIFFERENT** - User enters |
| ActualCycleTime | Auto / SCADA | ✅ User entry | ⚠️ **DIFFERENT** - Not from SCADA |
| Status | SCADA real-time | ✅ User entry (dropdown) | ⚠️ **DIFFERENT** - Not from SCADA |
| DowntimeMinutes | Auto / SCADA | ✅ User entry | ⚠️ **DIFFERENT** - Not from SCADA |

#### UI Components

**Current Implementation Has:**
- ✅ Table with all operations
- ✅ Create button
- ✅ Edit button
- ✅ Delete button
- ✅ Form modal (create/edit)
- ✅ Production order dropdown
- ❌ **MISSING**: SCADA integration for auto-updates
- ❌ **MISSING**: Real-time status updates

#### User Actions

| Action | Vijay Expected | Current Implementation | Status |
|--------|----------------|----------------------|--------|
| Push data to OEE | ✅ | ⚠️ May not be automatic | ⚠️ Partial |
| Track station performance | ✅ | ✅ Manual tracking | ⚠️ Partial |
| Auto-read from SCADA | ✅ | ❌ Not implemented | ❌ Missing |

#### Recommendations

1. **Add SCADA Integration**: Auto-read cycle time, downtime, and status from SCADA
2. **Auto-Fill from Production Order**: When ProductionOrderID is selected, auto-fill PlannedCycleTime from TACTTime
3. **Real-Time Updates**: Add real-time status updates from SCADA
4. **Auto-Push to OEE**: Automatically push operation data to OEE calculations

---

## 4. Business Logic & Workflows Comparison

### 4.1 Auto-Calculated / Auto-Filled Data

#### Vijay's Expected Auto-Fields

1. **Cycle Time**: Auto-read from SCADA
2. **Downtime**: Auto-read from StationDown tag
3. **Status**: Auto-updated from SCADA
4. **PlannedCycleTime**: From Production Order TACT

#### Current Implementation

1. **Cycle Time**: ❌ User entry (not from SCADA)
2. **Downtime**: ❌ User entry (not from SCADA)
3. **Status**: ❌ User entry (not from SCADA)
4. **PlannedCycleTime**: ⚠️ User entry (not auto from Production Order)

### 4.2 Operation Creation Workflow

#### Vijay's Expected Workflow

```
1. Operation created when production starts
2. StationID and OperatorName entered
3. StartTime auto-set or from SCADA
4. PlannedCycleTime from Production Order TACT
5. ActualCycleTime auto-read from SCADA
6. Status auto-updated from SCADA
7. DowntimeMinutes auto-read from StationDown tag
8. Data pushed to OEE calculations
```

#### Current Implementation Workflow

```
1. User manually creates operation
2. User selects ProductionOrderID
3. User enters StationID, OperatorName
4. User enters StartTime, EndTime manually
5. User enters PlannedCycleTime, ActualCycleTime manually
6. User selects Status manually
7. User enters DowntimeMinutes manually
8. ⚠️ May not push to OEE automatically
```

#### Differences

1. **Manual vs Auto**: Implementation is fully manual, Vijay expects SCADA integration
2. **OEE Integration**: May not be automatic

#### Recommendations

1. **Implement SCADA Integration**: Read cycle time, downtime, and status from SCADA tags
2. **Auto-Fill from Production Order**: Auto-fill PlannedCycleTime from Production Order TACTTime
3. **Auto-Push to OEE**: Automatically push operation data to OEE calculations
4. **Real-Time Updates**: Add real-time status updates from SCADA

---

## 5. Summary of Differences

### Critical Gaps (Must Fix)

1. ❌ **SCADA Integration**: Cycle time, downtime, and status not auto-read from SCADA
3. ❌ **Auto-Push to OEE**: May not be automatic

### Important Differences (Should Fix)

1. ⚠️ **Auto-Fill from Production Order**: PlannedCycleTime not auto-filled
2. ⚠️ **Real-Time Updates**: Status not updated in real-time

### Minor Differences (Nice to Have)

1. ➕ **Additional Fields**: created_at
2. ⚠️ **Cycle Time Type**: DECIMAL instead of INT (more precise, acceptable)

---

## 7. Recommendations Priority Matrix

| Priority | Recommendation | Impact | Effort | Module |
|----------|---------------|--------|--------|--------|
| **HIGH** | Implement SCADA integration for cycle time/downtime | High | High | Operation |
| **MEDIUM** | Auto-fill PlannedCycleTime from Production Order | Medium | Low | Operation |
| **MEDIUM** | Auto-push operation data to OEE | Medium | Low | Operation |
| **LOW** | Add real-time status updates | Low | Medium | Operation |

---

## 8. Code References

### Database Schema
- `lib/db/tenant-db.ts` (lines 393-407) - Tenant MySQL operations table

### API Endpoints
- `app/api/production/operations/route.ts` - Operations CRUD API

### Frontend Pages
- `app/(dashboard)/production/operations/page.tsx` - Operations page

---

**End of Module 09: Operation / Performance Comparison**

