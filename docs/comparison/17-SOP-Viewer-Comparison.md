# Module 17: SOP Viewer / Admin Upload - Detailed Comparison

**Date:** 2025-01-17  
**Module:** SOP Viewer / Admin Upload  
**Status:** Comparison Complete

---

## Executive Summary

This document provides a detailed comparison between Vijay's documentation requirements and the current implementation for the SOP Viewer / Admin Upload module. This module manages Standard Operating Procedure documents with version control, allowing admins to upload SOPs and operators to view relevant SOPs.

### Key Findings Summary

- ✅ **Database Schema**: Mostly matches, with some extra fields and minor differences
- ✅ **API Endpoints**: CRUD operations implemented with file upload/download
- ✅ **Frontend Pages**: Well implemented with upload, view, and download functionality
- ⚠️ **Business Logic**: Status field uses string instead of boolean, but functionally equivalent
- ✅ **Auto-Calculations**: All auto-calculated fields implemented

---

## 1. Database Schema Comparison

### 1.1 Table: SOP

#### Vijay's Expected Schema (from ERD Documentation)

**Table Name:** `SOP`

| Column Name | Data Type | Key | Description |
|-------------|-----------|-----|-------------|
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

#### Current Implementation Schema

**Location:** `lib/db/tenant-db.ts` (MySQL tenant database)

**Table Name:** `sop_library`

```sql
CREATE TABLE IF NOT EXISTS sop_library (
  sop_id VARCHAR(50) PRIMARY KEY,
  sop_code VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(200) NOT NULL,
  category VARCHAR(50) NOT NULL,
  linked_entity VARCHAR(100),
  version VARCHAR(20) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INT,
  description TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  uploaded_by VARCHAR(150) NOT NULL,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_updated TIMESTAMP NULL
)
```

#### Column-by-Column Comparison

| Column | Vijay Expected | Current Implementation | Match Status | Notes |
|--------|----------------|----------------------|--------------|-------|
| SOPID | VARCHAR(50) PK | sop_id VARCHAR(50) PK | ✅ Match | Same |
| SOPName | VARCHAR(255) | title VARCHAR(200) | ⚠️ **DIFFERENT** | Different name and length |
| Category | VARCHAR(100) | category VARCHAR(50) | ⚠️ **DIFFERENT** | Shorter length (50 vs 100) |
| Version | VARCHAR(20) | version VARCHAR(20) | ✅ Match | Same |
| UploadedBy | VARCHAR(100) | uploaded_by VARCHAR(150) | ✅ Match | Longer length (acceptable) |
| UploadDate | DATE | uploaded_at TIMESTAMP | ⚠️ **DIFFERENT** | TIMESTAMP instead of DATE (more precise) |
| FilePath | VARCHAR(500) | file_path VARCHAR(500) | ✅ Match | Same |
| IsActive | BOOLEAN | status VARCHAR(20) | ⚠️ **DIFFERENT** | String instead of boolean (functionally equivalent) |

#### Extra Columns in Current Implementation

| Column | Type | Purpose | Notes |
|--------|------|---------|-------|
| sop_code | VARCHAR(50) UNIQUE | SOP code identifier | ⚠️ Extra - not in Vijay's spec |
| linked_entity | VARCHAR(100) | Link to entity (station, product) | ⚠️ Extra - not in Vijay's spec |
| file_name | VARCHAR(255) | Original filename | ⚠️ Extra - not in Vijay's spec |
| file_size | INT | File size in bytes | ⚠️ Extra - not in Vijay's spec |
| description | TEXT | SOP description | ⚠️ Extra - not in Vijay's spec |
| last_updated | TIMESTAMP | Last update timestamp | ⚠️ Extra - not in Vijay's spec |

#### Schema Differences Summary

**Missing:**
- None (all required fields present)

**Different:**
- ⚠️ `SOPName` vs `title`: Different field name (functionally equivalent)
- ⚠️ `Category` length: Expected VARCHAR(100), Current VARCHAR(50)
- ⚠️ `UploadDate` vs `uploaded_at`: DATE vs TIMESTAMP (TIMESTAMP is more precise)
- ⚠️ `IsActive` vs `status`: BOOLEAN vs VARCHAR(20) (functionally equivalent, uses 'active'/'inactive')

**Extra:**
- ⚠️ `sop_code` - Extra identifier field
- ⚠️ `linked_entity` - Links SOP to specific entity
- ⚠️ `file_name` - Stores original filename
- ⚠️ `file_size` - Stores file size
- ⚠️ `description` - SOP description
- ⚠️ `last_updated` - Last update timestamp

#### Recommendations

1. **Consider Renaming**: Consider renaming `title` to `sop_name` to match Vijay's spec (optional, current name is acceptable)
2. **Increase Category Length**: Consider increasing `category` from VARCHAR(50) to VARCHAR(100) to match Vijay's spec
3. **Keep Extra Fields**: The extra fields (`sop_code`, `linked_entity`, `file_name`, `file_size`, `description`, `last_updated`) are useful and can be kept
4. **Status Field**: Current implementation uses string status ('active'/'inactive') which is functionally equivalent to boolean `IsActive`

---

## 2. API Endpoints Comparison

### 2.1 Expected Endpoints (from Vijay's Documentation)

Based on Application Screens documentation:
- Upload SOP document
- Display SOP list for operators
- Download SOP files
- View SOP files
- Version control

### 2.2 Current Implementation

**Location:** `app/api/sop/route.ts` and `app/api/sop/[sopId]/route.ts`

#### Current API Endpoints

**Implemented:**
- ✅ `GET /api/sop` - Fetch all SOPs
- ✅ `POST /api/sop` - Upload new SOP document (with file upload)
- ✅ `GET /api/sop/[sopId]` - Download/view specific SOP file
- ✅ `DELETE /api/sop/[sopId]` - Delete SOP

#### API Comparison Table

| Endpoint | Vijay Expected | Current Implementation | Status |
|----------|----------------|----------------------|--------|
| GET /api/sop | ✅ Yes | ✅ Yes | ✅ Match |
| POST /api/sop | ✅ Yes (upload) | ✅ Yes (with file upload) | ✅ Match |
| GET /api/sop/[id] | ✅ Yes (download) | ✅ Yes (download/view) | ✅ Match |
| DELETE /api/sop/[id] | ⚠️ Implied | ✅ Yes | ✅ Match |
| Version control | ✅ Yes | ⚠️ Partial (version field exists) | ⚠️ Partial |

#### Missing Features

1. **Version History**: No explicit version history tracking (version field exists but no history view)
2. **Update Version**: No explicit endpoint to update/create new version

#### Code Analysis

**Current POST Implementation:**
```typescript
// Current implementation handles file upload with validation
- Validates file type (PDF, DOCX only)
- Validates file size (10MB max)
- Saves file to storage (Vercel Blob or local)
- Stores metadata in database
- Checks for duplicate SOP codes
```

**Expected Implementation:**
```typescript
// Should support version control
- Track version history
- Allow creating new versions
- Maintain version relationships
```

#### Recommendations

1. **Add Version History**: Implement version history tracking to show all versions of an SOP
2. **Add Version Update Endpoint**: Add endpoint to create new version of existing SOP
3. **Add Version Comparison**: Allow comparing different versions of an SOP

---

## 3. Frontend Pages Comparison

### 3.1 Expected Frontend (from Vijay's Documentation)

**Fields Expected:**
- SOPID (auto-generated)
- SOPName (user entry)
- Category (user entry) - Production/Quality/Safety
- Version (user entry)
- UploadedBy (auto from current user)
- UploadDate (auto timestamp)
- FilePath (auto storage location)
- IsActive (user entry/auto)

**Actions Expected:**
- Upload SOP document
- Display SOP list for operators
- Download SOP files
- View SOP files

### 3.2 Current Implementation

**Location:** `app/(dashboard)/sop/library/page.tsx`

#### Current Features

**Implemented:**
- ✅ SOPID auto-generation
- ✅ SOPName input (as `title`, required)
- ✅ Category input (required, dropdown: Station/Operation, Product, General, Maintenance)
- ✅ Version input (required, default: 1.0)
- ✅ UploadedBy auto-filled (from current user)
- ✅ UploadDate auto-set (as `uploaded_at`, timestamp)
- ✅ FilePath auto-generated (file storage location)
- ✅ Status input (as `status`, dropdown: Active/Inactive, maps to IsActive)
- ✅ File upload (PDF, DOCX only, max 10MB)
- ✅ File validation (type and size)
- ✅ SOP list display
- ✅ View SOP (opens in new tab)
- ✅ Download SOP
- ✅ Delete SOP
- ✅ Category filtering
- ✅ Extra fields: sopCode, linkedEntity, description

**Missing Features:**
- ⚠️ Version history view (version field exists but no history)
- ⚠️ Version comparison (not implemented)

#### Frontend Comparison Table

| Feature | Vijay Expected | Current Implementation | Status |
|---------|----------------|----------------------|--------|
| SOPID | ✅ Auto-generated | ✅ Auto-generated | ✅ Match |
| SOPName | ✅ User entry | ✅ User entry (as `title`) | ✅ Match |
| Category | ✅ User entry | ✅ User entry (required, dropdown) | ✅ Match |
| Version | ✅ User entry | ✅ User entry (required) | ✅ Match |
| UploadedBy | ✅ Auto from current user | ✅ Auto from current user | ✅ Match |
| UploadDate | ✅ Auto timestamp | ✅ Auto timestamp | ✅ Match |
| FilePath | ✅ Auto storage location | ✅ Auto storage location | ✅ Match |
| IsActive | ✅ User entry/auto | ✅ User entry (as `status`) | ✅ Match |
| Upload SOP | ✅ Yes | ✅ Yes | ✅ Match |
| Display SOP list | ✅ Yes | ✅ Yes | ✅ Match |
| Download SOP | ✅ Yes | ✅ Yes | ✅ Match |
| View SOP | ✅ Yes | ✅ Yes | ✅ Match |
| Version history | ⚠️ Implied | ❌ No | ❌ Missing |
| Version comparison | ⚠️ Implied | ❌ No | ❌ Missing |

#### Code Analysis

**Current Form Fields:**
```typescript
// Current implementation has all required fields plus extras
<Form.Item name="title" label="SOP Title" required />
<Form.Item name="sopCode" label="SOP Code" required />
<Form.Item name="category" label="Category" required />
<Form.Item name="linkedEntity" label="Linked To (Optional)" />
<Form.Item name="version" label="Version" required />
<Form.Item name="description" label="Description" />
<Form.Item name="status" label="Status" />
<Upload component for file upload />
```

**Expected Fields:**
- All present, with some extra fields (sopCode, linkedEntity, description)

#### Recommendations

1. **Add Version History View**: Show all versions of an SOP with ability to view/download specific versions
2. **Add Version Comparison**: Allow comparing different versions side-by-side
3. **Add Version Creation**: Allow creating new version from existing SOP
4. **Consider Renaming**: Consider renaming `title` to `SOP Name` in UI to match Vijay's spec (optional)

---

## 4. Business Logic Comparison

### 4.1 Expected Business Logic (from Vijay's Documentation)

1. **Auto-generate SOPID**: Automatically generate unique SOP ID
2. **Auto-fill UploadedBy**: Automatically fill from current user
3. **Auto-set UploadDate**: Automatically set to current timestamp
4. **Auto-generate FilePath**: Automatically generate file storage location
5. **Version Control**: Maintain version history for compliance
6. **File Management**: Support PDF/DOC file upload and download
7. **Access Control**: All users can view active SOPs

### 4.2 Current Implementation

**Location:** `app/(dashboard)/sop/library/page.tsx` and `app/api/sop/route.ts`

#### Current Business Logic

**Implemented:**
- ✅ SOPID auto-generation (format: `SOP-{tenantId}-{timestamp}-{random}`)
- ✅ UploadedBy auto-filled (from current user session)
- ✅ UploadDate auto-set (as `uploaded_at`, TIMESTAMP)
- ✅ FilePath auto-generated (saved to Vercel Blob or local storage)
- ✅ File validation (PDF, DOCX only, max 10MB)
- ✅ File upload and storage
- ✅ File download and view
- ✅ Duplicate SOP code checking
- ✅ Status management (active/inactive)
- ✅ Category filtering

**Missing:**
- ⚠️ Version history tracking (version field exists but no history view)
- ⚠️ Version relationships (no linking between versions)

#### Business Logic Comparison Table

| Logic | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| Auto-generate SOPID | ✅ Yes | ✅ Yes | ✅ Match |
| Auto-fill UploadedBy | ✅ Yes | ✅ Yes | ✅ Match |
| Auto-set UploadDate | ✅ Yes | ✅ Yes | ✅ Match |
| Auto-generate FilePath | ✅ Yes | ✅ Yes | ✅ Match |
| Version Control | ✅ Yes | ⚠️ Partial (version field exists) | ⚠️ Partial |
| File Management | ✅ Yes (PDF/DOC) | ✅ Yes (PDF/DOCX) | ✅ Match |
| Access Control | ✅ Yes (view active SOPs) | ✅ Yes (filter by status) | ✅ Match |

#### Recommendations

1. **Implement Version History**: Track all versions of an SOP and show version history
2. **Add Version Relationships**: Link versions together to show version lineage
3. **Add Version Creation**: Allow creating new version from existing SOP
4. **Add Version Comparison**: Allow comparing different versions

---

## 5. Field-Level Comparison

### 5.1 Expected Fields vs Current Implementation

| Field | Vijay Expected | Current Implementation | Status |
|-------|----------------|----------------------|--------|
| SOPID | Auto-generated | ✅ Auto-generated (sop_id) | ✅ Match |
| SOPName | User entry | ✅ User entry (title) | ✅ Match |
| Category | User entry | ✅ User entry (category) | ✅ Match |
| Version | User entry | ✅ User entry (version) | ✅ Match |
| UploadedBy | Auto from current user | ✅ Auto from current user (uploaded_by) | ✅ Match |
| UploadDate | Auto timestamp | ✅ Auto timestamp (uploaded_at) | ✅ Match |
| FilePath | Auto storage location | ✅ Auto storage location (file_path) | ✅ Match |
| IsActive | User entry/auto | ✅ User entry (status: active/inactive) | ✅ Match |

### 5.2 Extra Fields in Current Implementation

| Field | Purpose | Should Keep? |
|-------|---------|--------------|
| sop_code | SOP code identifier | ✅ Yes (useful for identification) |
| linked_entity | Link to entity (station, product) | ✅ Yes (useful for organization) |
| file_name | Original filename | ✅ Yes (useful for display) |
| file_size | File size in bytes | ✅ Yes (useful for display) |
| description | SOP description | ✅ Yes (useful for context) |
| last_updated | Last update timestamp | ✅ Yes (useful for tracking) |

---

## 6. Data Flow Comparison

### 6.1 Expected Data Flow

1. Admin uploads SOP document (PDF/DOC)
2. System auto-generates SOPID
3. System auto-fills UploadedBy from current user
4. System auto-sets UploadDate to current timestamp
5. System auto-generates FilePath
6. System stores file and metadata
7. Operators can view/download active SOPs
8. System maintains version history

### 6.2 Current Data Flow

1. Admin uploads SOP document (PDF/DOCX)
2. System validates file type and size
3. System auto-generates SOPID
4. System auto-fills UploadedBy from current user
5. System auto-sets UploadDate to current timestamp
6. System saves file to storage (Vercel Blob or local)
7. System auto-generates FilePath
8. System stores metadata in database
9. System checks for duplicate SOP codes
10. Operators can view/download SOPs filtered by status

**Gap:** Missing explicit version history tracking and version relationships.

---

## 7. Critical Gaps and Recommendations

### 7.1 Critical Gaps

1. **Missing Version History**: No explicit version history view or tracking
2. **Missing Version Relationships**: No linking between versions of the same SOP
3. **Missing Version Comparison**: Cannot compare different versions

### 7.2 Recommendations

#### High Priority

1. **Add Version History View**: 
   - Show all versions of an SOP
   - Display version number, upload date, uploaded by
   - Allow viewing/downloading specific versions

2. **Add Version Relationships**:
   - Link versions together
   - Show version lineage
   - Track which version is current

#### Medium Priority

3. **Add Version Creation**:
   - Allow creating new version from existing SOP
   - Auto-increment version number
   - Maintain relationship to previous version

4. **Add Version Comparison**:
   - Allow comparing different versions side-by-side
   - Highlight differences between versions

#### Low Priority

5. **Consider Field Renaming**: Consider renaming `title` to `SOP Name` in UI (optional)
6. **Increase Category Length**: Consider increasing `category` from VARCHAR(50) to VARCHAR(100)

---

## 8. Implementation Notes

### 8.1 Database Considerations

- Current schema is mostly aligned with Vijay's spec
- Extra fields are useful and should be kept
- Consider adding version history table if version tracking is needed

### 8.2 API Considerations

- Current API endpoints cover all required functionality
- Consider adding version history endpoint
- Consider adding version comparison endpoint

### 8.3 Frontend Considerations

- Current UI is well implemented
- Add version history view
- Add version comparison view
- Consider renaming `title` to `SOP Name` in UI (optional)

---

## 9. Summary

### 9.1 What Matches

- ✅ All core fields present
- ✅ CRUD operations implemented
- ✅ File upload/download functionality
- ✅ Auto-calculated fields (SOPID, UploadedBy, UploadDate, FilePath)
- ✅ Status management (active/inactive)
- ✅ Category support

### 9.2 What's Missing

- ⚠️ Version history view (version field exists but no history)
- ⚠️ Version relationships (no linking between versions)
- ⚠️ Version comparison (not implemented)

### 9.3 What's Different

- ⚠️ `SOPName` vs `title`: Different field name (functionally equivalent)
- ⚠️ `Category` length: Expected VARCHAR(100), Current VARCHAR(50)
- ⚠️ `UploadDate` vs `uploaded_at`: DATE vs TIMESTAMP (TIMESTAMP is more precise)
- ⚠️ `IsActive` vs `status`: BOOLEAN vs VARCHAR(20) (functionally equivalent)
- ⚠️ Extra fields: sop_code, linked_entity, file_name, file_size, description, last_updated (useful additions)

### 9.4 Overall Assessment

**Status:** ✅ **MOSTLY MATCHES** with **MINOR GAPS**

The current implementation has all the core fields and functionality required by Vijay's documentation. The main gap is the lack of explicit version history tracking and version relationships, though the version field exists. The implementation is functionally complete for basic SOP management, but could be enhanced with version history features.

---

**Next Steps:**
1. Review this comparison with the development team
2. Prioritize implementation of version history view
3. Design version relationship structure
4. Implement version comparison functionality
5. Consider field renaming and length adjustments (optional)
