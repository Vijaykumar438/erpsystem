# Module 16: Preventive Maintenance - Detailed Comparison

**Date:** 2025-01-17  
**Module:** Preventive Maintenance  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the Preventive Maintenance module. This module schedules and tracks preventive maintenance activities for production equipment, blocks production orders during active maintenance windows, and maintains maintenance history.

### Key Findings Summary

- ✅ **Database Schema**: Mostly matches, but missing `DowntimeImpact` column
- ✅ **API Endpoints**: CRUD operations implemented
- ✅ **Frontend Pages**: Well implemented with all fields
- ⚠️ **Business Logic**: Missing `DowntimeImpact` auto-calculation and production blocking functionality
- ⚠️ **Auto-Calculations**: `DowntimeImpact` not calculated

---

## 1. Database Schema Comparison

### 1.1 Table: PreventiveMaintenance

#### Vijay's Expected Schema (from ERD Documentation)

**Table Name:** `PreventiveMaintenance`

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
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

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (MySQL tenant database)

**Table Name:** `maintenance`

```sql
CREATE TABLE IF NOT EXISTS maintenance (
  maintenance_id VARCHAR(50) PRIMARY KEY,
  equipment_id VARCHAR(50),
  equipment_name VARCHAR(100) NOT NULL,
  maintenance_type VARCHAR(50) NOT NULL,
  planned_start_date DATETIME,
  planned_end_date DATETIME,
  actual_start_date DATETIME,
  actual_end_date DATETIME,
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  estimated_duration INT,
  description TEXT,
  assigned_technician VARCHAR(100),
  status VARCHAR(50) NOT NULL DEFAULT 'scheduled',
  created_by VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| MaintenanceID | VARCHAR(50) PK | maintenance_id VARCHAR(50) PK | ✅ Match | Same |
| EquipmentID | VARCHAR(50) | equipment_id VARCHAR(50) | ✅ Match | Same |
| EquipmentName | VARCHAR(255) | equipment_name VARCHAR(100) | ⚠️ **DIFFERENT** | Shorter length (100 vs 255) |
| MaintenanceType | VARCHAR(50) | maintenance_type VARCHAR(50) | ✅ Match | Same |
| PlannedStartDate | DATETIME | planned_start_date DATETIME | ✅ Match | Same |
| PlannedEndDate | DATETIME | planned_end_date DATETIME | ✅ Match | Same |
| ActualStartDate | DATETIME | actual_start_date DATETIME | ✅ Match | Same |
| ActualEndDate | DATETIME | actual_end_date DATETIME | ✅ Match | Same |
| PerformedBy | VARCHAR(100) | assigned_technician VARCHAR(100) | ✅ Match | Same field, different name |
| Status | VARCHAR(50) | status VARCHAR(50) | ✅ Match | Same |
| DowntimeImpact | INT | ❌ **MISSING** | ❌ Missing | Should be auto-calculated |

#### Extra Columns in Current Implementation

| Column | Type | Purpose | Notes |
|--------|------|---------|-------|
| start_date | DATETIME | Actual start date | ⚠️ Extra - may be redundant with actual_start_date |
| end_date | DATETIME | Actual end date | ⚠️ Extra - may be redundant with actual_end_date |
| estimated_duration | INT | Estimated duration in hours | ⚠️ Extra - not in Vijay's spec |
| description | TEXT | Maintenance description | ⚠️ Extra - not in Vijay's spec |
| created_by | VARCHAR(150) | Audit field | ✅ Extra - for audit trail |
| created_at | TIMESTAMP | Audit field | ✅ Extra - for audit trail |
| completed_at | DATETIME | Completion timestamp | ⚠️ Extra - not in Vijay's spec |

#### Schema Differences Summary

**Missing:**
- ❌ `DowntimeImpact` (INT) - Should be auto-calculated from ActualStartDate to ActualEndDate

**Different:**
- ⚠️ `EquipmentName` length: Expected VARCHAR(255), Current VARCHAR(100)
- ⚠️ `PerformedBy` vs `assigned_technician`: Same field, different name (acceptable)

**Extra:**
- ⚠️ `start_date` and `end_date` - May be redundant with `actual_start_date` and `actual_end_date`
- ⚠️ `estimated_duration` - Not in Vijay's spec
- ⚠️ `description` - Not in Vijay's spec
- ⚠️ `completed_at` - Not in Vijay's spec
- ✅ `created_by`, `created_at` - Audit fields (acceptable)

#### Recommendations

1. **Add DowntimeImpact Column**: Add `downtime_impact INT` column to calculate downtime in minutes
2. **Increase EquipmentName Length**: Consider increasing `equipment_name` from VARCHAR(100) to VARCHAR(255) to match Vijay's spec
3. **Clarify start_date/end_date**: Determine if `start_date` and `end_date` are redundant or serve a different purpose than `actual_start_date` and `actual_end_date`
4. **Keep Extra Fields**: The extra fields (`description`, `estimated_duration`, `completed_at`, audit fields) are useful and can be kept

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Schedule preventive maintenance
- Track maintenance completion
- Calculate production impact (DowntimeImpact)
- Block production orders during active maintenance windows

### 2.2 Current Implementation

**Location:** `app/api/maintenance/route.ts`

#### Current API Endpoints

**Implemented:**
- ✅ `GET /api/maintenance` - Fetch all maintenance schedules
- ✅ `POST /api/maintenance` - Create new maintenance schedule
- ✅ `PUT /api/maintenance/[maintenanceId]` - Update maintenance schedule
- ✅ `DELETE /api/maintenance/[maintenanceId]` - Delete maintenance schedule

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/maintenance | ✅ Yes | ✅ Yes | ✅ Match |
| POST /api/maintenance | ✅ Yes | ✅ Yes | ✅ Match |
| PUT /api/maintenance/[id] | ✅ Yes | ✅ Yes | ✅ Match |
| DELETE /api/maintenance/[id] | ✅ Yes | ✅ Yes | ✅ Match |
| Calculate DowntimeImpact | ✅ Yes | ❌ No | ❌ Missing |
| Block Production | ✅ Yes | ⚠️ Partial | ⚠️ Partial |

#### Missing Features

1. **DowntimeImpact Calculation**: Not calculated in API
2. **Production Blocking**: No explicit logic to block production orders during maintenance
3. **Maintenance Status Updates**: Status changes may not automatically update `actual_start_date` and `actual_end_date`

#### Code Analysis

**Current POST Implementation:**
```typescript
// Current implementation accepts all fields but doesn't calculate DowntimeImpact
const maintenanceData = {
  maintenanceId,
  equipmentId,
  equipmentName,
  maintenanceType,
  plannedStartDate,
  plannedEndDate,
  actualStartDate,
  actualEndDate,
  startDate,
  endDate,
  estimatedDuration,
  description,
  assignedTechnician,
  status,
  createdBy,
};
```

**Expected Implementation:**
```typescript
// Should calculate DowntimeImpact when actual dates are provided
if (actualStartDate && actualEndDate) {
  const downtimeMinutes = calculateDowntime(actualStartDate, actualEndDate);
  maintenanceData.downtimeImpact = downtimeMinutes;
}
```

#### Recommendations

1. **Add DowntimeImpact Calculation**: Calculate `downtime_impact` in minutes when `actual_start_date` and `actual_end_date` are provided
2. **Add Production Blocking Logic**: Check for active production orders when scheduling maintenance and block them
3. **Auto-Update Actual Dates**: Automatically set `actual_start_date` when status changes to "in_progress" and `actual_end_date` when status changes to "completed"
4. **Add Maintenance Conflict Detection**: Check for overlapping maintenance schedules for the same equipment

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- MaintenanceID (auto-generated)
- EquipmentID (user entry)
- EquipmentName (user entry)
- MaintenanceType (user entry) - Preventive/Corrective/Breakdown
- PlannedStartDate (user entry)
- PlannedEndDate (user entry)
- ActualStartDate (user entry)
- ActualEndDate (user entry)
- PerformedBy (user entry) - Technician name
- Status (default: Scheduled) - Scheduled/In-Progress/Completed
- DowntimeImpact (auto-calculated) - Production downtime in minutes

**Actions Expected:**
- Schedule preventive maintenance
- Track maintenance completion
- Calculate production impact
- Block production orders during active maintenance windows

### 3.2 Current Implementation

**Location:** `app/(dashboard)/maintenance/page.tsx`

#### Current Features

**Implemented:**
- ✅ MaintenanceID auto-generation
- ✅ EquipmentID input (optional)
- ✅ EquipmentName input (required, dropdown)
- ✅ MaintenanceType input (required, dropdown: Preventive/Corrective/Predictive)
- ✅ PlannedStartDate input (optional)
- ✅ PlannedEndDate input (optional)
- ✅ ActualStartDate input (disabled, set when status changes)
- ✅ ActualEndDate input (disabled, set when status changes)
- ✅ startDate input (required) - Actual start date
- ✅ endDate input (auto-calculated from startDate + duration)
- ✅ estimatedDuration input (required, in hours)
- ✅ description input (required)
- ✅ assignedTechnician input (optional) - Maps to PerformedBy
- ✅ status input (required, dropdown: Scheduled/In-Progress/Completed/Cancelled)
- ✅ CRUD operations (Create, Read, Update, Delete)
- ✅ Active maintenance alert
- ✅ Duration auto-calculation (endDate = startDate + duration)

**Missing Features:**
- ❌ DowntimeImpact display (not shown in UI)
- ❌ DowntimeImpact calculation
- ⚠️ Production blocking (mentioned in alert but not implemented)

#### Frontend Comparison Table

| Feature | Vijay Expected | Current Implementation | Status |
|---------|----------------|----------------------|--------|
| MaintenanceID | ✅ Auto-generated | ✅ Auto-generated | ✅ Match |
| EquipmentID | ✅ User entry | ✅ User entry (optional) | ✅ Match |
| EquipmentName | ✅ User entry | ✅ User entry (required, dropdown) | ✅ Match |
| MaintenanceType | ✅ User entry | ✅ User entry (required, dropdown) | ✅ Match |
| PlannedStartDate | ✅ User entry | ✅ User entry (optional) | ✅ Match |
| PlannedEndDate | ✅ User entry | ✅ User entry (optional) | ✅ Match |
| ActualStartDate | ✅ User entry | ✅ Disabled (auto-set) | ⚠️ Partial |
| ActualEndDate | ✅ User entry | ✅ Disabled (auto-set) | ⚠️ Partial |
| PerformedBy | ✅ User entry | ✅ User entry (assignedTechnician) | ✅ Match |
| Status | ✅ Default: Scheduled | ✅ Default: Scheduled | ✅ Match |
| DowntimeImpact | ✅ Auto-calculated | ❌ Not displayed | ❌ Missing |
| Schedule maintenance | ✅ Yes | ✅ Yes | ✅ Match |
| Track completion | ✅ Yes | ✅ Yes | ✅ Match |
| Calculate production impact | ✅ Yes | ❌ No | ❌ Missing |
| Block production | ✅ Yes | ⚠️ Alert only | ⚠️ Partial |

#### Code Analysis

**Current Form Fields:**
```typescript
// Current implementation has all fields except DowntimeImpact
<Form.Item name="equipmentId" label="Equipment ID" />
<Form.Item name="equipmentName" label="Equipment/Line" required />
<Form.Item name="maintenanceType" label="Maintenance Type" required />
<Form.Item name="plannedStartDate" label="Planned Start Date" />
<Form.Item name="plannedEndDate" label="Planned End Date" />
<Form.Item name="startDate" label="Actual Start Date & Time" required />
<Form.Item name="estimatedDuration" label="Duration (hours)" required />
<Form.Item name="endDate" label="Actual End Date & Time" disabled />
<Form.Item name="actualStartDate" label="Actual Start Date" disabled />
<Form.Item name="actualEndDate" label="Actual End Date" disabled />
<Form.Item name="description" label="Maintenance Description" required />
<Form.Item name="assignedTechnician" label="Assigned Technician" />
<Form.Item name="status" label="Status" />
```

**Missing:**
- ❌ DowntimeImpact display field

#### Recommendations

1. **Add DowntimeImpact Display**: Show calculated downtime impact in minutes when actual dates are provided
2. **Add Production Blocking UI**: Show which production orders are blocked during maintenance
3. **Auto-Update Actual Dates**: Automatically set actual dates when status changes
4. **Add Maintenance History View**: Show maintenance history for equipment

---

## 4. Business Logic Comparison

### 4.1 Expected Business Logic (from Vijay's Documentation)

1. **Auto-calculate DowntimeImpact**: Calculate downtime in minutes from ActualStartDate to ActualEndDate
2. **Block Production**: Prevent production orders during active maintenance windows
3. **Maintain History**: Keep complete maintenance history for all equipment
4. **Support Three Types**: Support Preventive, Corrective, and Breakdown maintenance types

### 4.2 Current Implementation

**Location:** `app/(dashboard)/maintenance/page.tsx` and `app/api/maintenance/route.ts`

#### Current Business Logic

**Implemented:**
- ✅ MaintenanceID auto-generation
- ✅ Status workflow (Scheduled → In-Progress → Completed)
- ✅ Duration calculation (endDate = startDate + duration)
- ✅ Equipment selection
- ✅ Maintenance type selection
- ✅ CRUD operations

**Missing:**
- ❌ DowntimeImpact calculation
- ❌ Production blocking logic
- ❌ Automatic actual date updates on status change
- ❌ Maintenance conflict detection

#### Business Logic Comparison Table

| Logic | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| Auto-calculate DowntimeImpact | ✅ Yes | ❌ No | ❌ Missing |
| Block Production | ✅ Yes | ⚠️ Alert only | ⚠️ Partial |
| Maintain History | ✅ Yes | ✅ Yes | ✅ Match |
| Support Three Types | ✅ Yes | ✅ Yes (Preventive/Corrective/Predictive) | ✅ Match |
| Auto-update Actual Dates | ✅ Yes | ❌ No | ❌ Missing |
| Maintenance Conflict Detection | ⚠️ Implied | ❌ No | ❌ Missing |

#### Recommendations

1. **Implement DowntimeImpact Calculation**:
   ```typescript
   function calculateDowntimeImpact(actualStartDate: Date, actualEndDate: Date): number {
     const diffMs = actualEndDate.getTime() - actualStartDate.getTime();
     return Math.round(diffMs / (1000 * 60)); // Convert to minutes
   }
   ```

2. **Implement Production Blocking**:
   - Check for active production orders when scheduling maintenance
   - Block production orders that overlap with maintenance window
   - Show blocked orders in UI

3. **Auto-Update Actual Dates**:
   - Set `actual_start_date` when status changes to "in_progress"
   - Set `actual_end_date` when status changes to "completed"
   - Calculate `downtime_impact` when both actual dates are set

4. **Add Maintenance Conflict Detection**:
   - Check for overlapping maintenance schedules for the same equipment
   - Prevent scheduling conflicting maintenance
   - Show conflict warnings

---

## 5. Field-Level Comparison

### 5.1 Expected Fields vs Current Implementation

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| MaintenanceID | Auto-generated | ✅ Auto-generated | ✅ Match |
| EquipmentID | User entry | ✅ User entry (optional) | ✅ Match |
| EquipmentName | User entry | ✅ User entry (required) | ✅ Match |
| MaintenanceType | User entry | ✅ User entry (required) | ✅ Match |
| PlannedStartDate | User entry | ✅ User entry (optional) | ✅ Match |
| PlannedEndDate | User entry | ✅ User entry (optional) | ✅ Match |
| ActualStartDate | User entry | ⚠️ Disabled (auto-set) | ⚠️ Partial |
| ActualEndDate | User entry | ⚠️ Disabled (auto-set) | ⚠️ Partial |
| PerformedBy | User entry | ✅ User entry (assignedTechnician) | ✅ Match |
| Status | Default: Scheduled | ✅ Default: Scheduled | ✅ Match |
| DowntimeImpact | Auto-calculated | ❌ Not implemented | ❌ Missing |

### 5.2 Extra Fields in Current Implementation

| Field | Purpose | Should Keep? |
|-------|---------|--------------|
| start_date | Actual start date | ⚠️ May be redundant |
| end_date | Actual end date | ⚠️ May be redundant |
| estimated_duration | Estimated duration in hours | ✅ Yes (useful) |
| description | Maintenance description | ✅ Yes (useful) |
| created_by | Audit field | ✅ Yes (for audit) |
| created_at | Audit field | ✅ Yes (for audit) |
| completed_at | Completion timestamp | ✅ Yes (useful) |

---

## 6. Data Flow Comparison

### 6.1 Expected Data Flow

1. User schedules maintenance with planned dates
2. System blocks production orders during maintenance window
3. User starts maintenance (status → In-Progress)
4. System sets ActualStartDate
5. User completes maintenance (status → Completed)
6. System sets ActualEndDate
7. System calculates DowntimeImpact
8. System unblocks production orders

### 6.2 Current Data Flow

1. User schedules maintenance with start date and duration
2. System calculates end date (startDate + duration)
3. System shows alert about production blocking (but doesn't actually block)
4. User can manually set status to In-Progress or Completed
5. System doesn't automatically update actual dates
6. System doesn't calculate DowntimeImpact

**Gap:** Missing automatic date updates, DowntimeImpact calculation, and actual production blocking.

---

## 7. Critical Gaps and Recommendations

### 7.1 Critical Gaps

1. **Missing DowntimeImpact Calculation**: Cannot calculate production downtime impact
2. **Missing Production Blocking**: Production orders are not actually blocked during maintenance
3. **Missing Auto-Date Updates**: Actual dates are not automatically set when status changes
4. **Missing DowntimeImpact Display**: Downtime impact is not shown in UI

### 7.2 Recommendations

#### High Priority

1. **Add DowntimeImpact Column**: Add `downtime_impact INT` column to database
2. **Implement DowntimeImpact Calculation**: Calculate downtime in minutes when actual dates are provided
3. **Add DowntimeImpact Display**: Show calculated downtime impact in UI
4. **Implement Production Blocking**: Actually block production orders during maintenance windows

#### Medium Priority

5. **Auto-Update Actual Dates**: Automatically set actual dates when status changes
6. **Add Maintenance Conflict Detection**: Prevent overlapping maintenance schedules
7. **Increase EquipmentName Length**: Consider increasing from VARCHAR(100) to VARCHAR(255)

#### Low Priority

8. **Clarify start_date/end_date**: Determine if these are redundant or serve a different purpose
9. **Add Maintenance History View**: Show maintenance history for equipment

---

## 8. Implementation Notes

### 8.1 Database Changes Required

```sql
-- Add DowntimeImpact column
ALTER TABLE maintenance 
ADD COLUMN downtime_impact INT;

-- Consider increasing EquipmentName length
ALTER TABLE maintenance 
MODIFY COLUMN equipment_name VARCHAR(255);
```

### 8.2 API Changes Required

1. Add DowntimeImpact calculation in POST/PUT endpoints
2. Add production blocking logic
3. Auto-update actual dates on status change

### 8.3 Frontend Changes Required

1. Add DowntimeImpact display field
2. Show blocked production orders
3. Auto-update actual dates when status changes

---

## 9. Summary

### 9.1 What Matches

- ✅ All core fields present (except DowntimeImpact)
- ✅ CRUD operations implemented
- ✅ Maintenance type support (Preventive/Corrective/Predictive)
- ✅ Status workflow
- ✅ Equipment tracking

### 9.2 What's Missing

- ❌ DowntimeImpact calculation
- ❌ DowntimeImpact display
- ❌ Production blocking (actual implementation)
- ❌ Auto-update actual dates on status change

### 9.3 What's Different

- ⚠️ EquipmentName length: Expected VARCHAR(255), Current VARCHAR(100)
- ⚠️ PerformedBy vs assignedTechnician: Same field, different name (acceptable)
- ⚠️ Extra fields: description, estimated_duration, completed_at (useful additions)

### 9.4 Overall Assessment

**Status:** ⚠️ **MOSTLY MATCHES** with **CRITICAL GAP**

The current implementation has all the core fields and functionality, but is missing the critical `DowntimeImpact` calculation and display. Production blocking is mentioned but not fully implemented. The implementation is close to Vijay's requirements but needs the DowntimeImpact feature to be complete.

---

**Next Steps:**
1. Add `downtime_impact` column to database
2. Implement DowntimeImpact calculation in API
3. Add DowntimeImpact display in frontend
4. Implement actual production blocking logic
5. Auto-update actual dates when status changes
