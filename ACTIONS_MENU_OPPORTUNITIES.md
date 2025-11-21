# Actions Menu Opportunities - Analysis & Recommendations

## 📋 Overview
This document lists all opportunities to add or enhance Actions menus (3-dot dropdown menus) across the ERP application, with focus on status updates and quick actions.

---

## ✅ Already Implemented
1. **Customer Orders** - ✅ Has Actions menu with Status Update submenu (just completed)

---

## 🎯 High Priority - Status Updates Needed

### 1. **Sales Orders** (`app/(dashboard)/orders/sales-orders/page.tsx`)
**Current State:** Has Actions menu but NO status update options
**Statuses:** `pending`, `approved`, `released`, `in_production`, `completed`, `cancelled`
**Opportunities:**
- ✅ Add "Update Status" submenu with workflow-based transitions:
  - `pending` → `approved`, `released`, `cancelled`
  - `approved` → `released`, `cancelled`
  - `released` → `in_production`, `completed`, `cancelled`
  - `in_production` → `completed`, `cancelled`
  - `completed` → (no options - cannot change)
  - `cancelled` → (no options - cannot change)
- ✅ Add "View Details" (if not present)
- ✅ Keep existing Edit/Delete with proper status-based disabling

**Impact:** High - Sales orders are critical workflow step

---

### 2. **Production Orders** (`app/(dashboard)/production/orders/page.tsx`)
**Current State:** Has Actions menu with some status actions (Start, Pause, Move to Quality) but NO comprehensive status update submenu
**Statuses:** `draft`, `scheduled`, `blocked`, `in_progress`, `quality_check`, `completed`, `cancelled`
**Opportunities:**
- ✅ Add "Update Status" submenu with all valid transitions:
  - `draft` → `scheduled`, `cancelled`
  - `scheduled` → `in_progress`, `blocked`, `cancelled`
  - `blocked` → `scheduled`, `cancelled`
  - `in_progress` → `quality_check`, `cancelled`
  - `quality_check` → `completed`, `in_progress` (rework)
  - `completed` → (no options - cannot change)
  - `cancelled` → (no options - cannot change)
- ✅ Keep existing Start/Pause/Move to Quality actions (they're good)
- ✅ Add "View Details" if not present

**Impact:** High - Production orders are core to operations

---

### 3. **Shipping Schedules** (`app/(dashboard)/orders/shipping/page.tsx`)
**Current State:** Has Actions menu with "Dispatch Now" action but NO status update submenu
**Statuses:** `draft`, `planned`, `in_transit`, `delivered`
**Opportunities:**
- ✅ Add "Update Status" submenu:
  - `draft` → `planned`, `cancelled` (if cancelled exists)
  - `planned` → `in_transit`, `delivered`, `cancelled`
  - `in_transit` → `delivered`
  - `delivered` → (no options - cannot change)
- ✅ Keep existing "Dispatch Now" action (maps to `in_transit`)
- ✅ Add "Mark as Delivered" quick action

**Impact:** Medium-High - Shipping is important for order fulfillment

---

### 4. **Material Orders** (`app/(dashboard)/production/material-orders/page.tsx`)
**Current State:** Has simple "Issue Material" button, NO Actions menu
**Statuses:** `draft`, `shortage`, `partial`, `issued`
**Opportunities:**
- ✅ **Create Actions menu** with:
  - "View Details"
  - "Update Status" submenu:
    - `draft` → `shortage`, `partial`, `issued`
    - `shortage` → `partial`, `issued`
    - `partial` → `issued`
    - `issued` → (no options - cannot change)
  - "Issue Material" (keep existing functionality)
  - "Delete" (if applicable)

**Impact:** Medium - Material orders need better management

---

### 5. **Maintenance** (`app/(dashboard)/maintenance/page.tsx`)
**Current State:** Has Actions menu but NO status update options
**Statuses:** `scheduled`, `in_progress`, `completed`, `cancelled`
**Opportunities:**
- ✅ Add "Update Status" submenu:
  - `scheduled` → `in_progress`, `completed`, `cancelled`
  - `in_progress` → `completed`, `cancelled`
  - `completed` → (no options - cannot change)
  - `cancelled` → (no options - cannot change)
- ✅ Add "View Details" if not present
- ✅ Keep existing Edit/Delete with status-based disabling

**Impact:** Medium - Maintenance tracking is important

---

## 🔧 Medium Priority - Enhancements & New Menus

### 6. **Quality Inspections** (`app/(dashboard)/quality/inspection/page.tsx`)
**Current State:** NO Actions menu visible
**Statuses:** Based on pass/fail rates (may have `pending`, `passed`, `failed`, `approved`)
**Opportunities:**
- ✅ **Create Actions menu** with:
  - "View Details"
  - "Edit Inspection" (if allowed)
  - "Approve/Reject" quick actions
  - "Update Status" if status field exists
  - "Delete" (if applicable)

**Impact:** Medium - Quality is critical but less frequent

---

### 7. **Production Operations** (`app/(dashboard)/production/operations/page.tsx`)
**Current State:** Has Actions menu with Edit/Delete only
**Statuses:** `pending`, `in_progress`, `completed`
**Opportunities:**
- ✅ Add "Update Status" submenu:
  - `pending` → `in_progress`, `completed`, `cancelled`
  - `in_progress` → `completed`, `cancelled`
  - `completed` → (no options - cannot change)
- ✅ Add "View Details" if not present
- ✅ Keep existing Edit/Delete

**Impact:** Medium - Operations tracking is useful

---

### 8. **Inventory Management** (`app/(dashboard)/inventory/management/page.tsx`)
**Current State:** Has Actions menu
**Statuses:** May have `active`, `inactive`, `low_stock`, `out_of_stock`
**Opportunities:**
- ✅ Add "Update Status" submenu if status field exists
- ✅ Add "Quick Actions" submenu:
  - "Mark as Low Stock"
  - "Mark as Out of Stock"
  - "Adjust Quantity" (quick modal)
  - "View History"
- ✅ Keep existing Edit/Delete

**Impact:** Medium - Inventory management is important

---

## 📦 Lower Priority - Nice to Have

### 9. **Products** (`app/(dashboard)/inventory/products/page.tsx`)
**Current State:** Has buttons (BOM, Edit, Delete) but NO Actions menu
**Statuses:** `active`, `inactive`
**Opportunities:**
- ✅ **Convert to Actions menu** with:
  - "View Details"
  - "Update Status" submenu:
    - `active` → `inactive`
    - `inactive` → `active`
  - "Manage BOM" (keep existing)
  - "Edit Product"
  - "Delete Product"

**Impact:** Low-Medium - Products are master data, less frequent changes

---

### 10. **SOP Library** (`app/(dashboard)/sop/library/page.tsx`)
**Current State:** Has buttons (View, Download, Delete) but NO Actions menu
**Statuses:** `active`, `inactive`
**Opportunities:**
- ✅ **Convert to Actions menu** with:
  - "View SOP"
  - "Download SOP"
  - "Update Status" submenu:
    - `active` → `inactive`
    - `inactive` → `active`
  - "Edit SOP" (if applicable)
  - "Delete SOP"

**Impact:** Low - SOPs are reference documents

---

### 11. **User Management** (`app/(dashboard)/user-management/page.tsx`)
**Current State:** Has Actions menu
**Statuses:** `active`, `inactive`, `suspended`
**Opportunities:**
- ✅ Add "Update Status" submenu:
  - `active` → `inactive`, `suspended`
  - `inactive` → `active`, `suspended`
  - `suspended` → `active`, `inactive`
- ✅ Add "Reset Password" quick action
- ✅ Add "View Activity" (if audit log integration)
- ✅ Keep existing Edit/Delete

**Impact:** Low-Medium - User management is admin function

---

### 12. **Tenant Management** (`app/(dashboard)/super-admin/tenants/page.tsx`)
**Current State:** Has comprehensive Actions menu
**Statuses:** `active`, `inactive`, `suspended`
**Opportunities:**
- ✅ Add "Update Status" submenu:
  - `active` → `inactive`, `suspended`
  - `inactive` → `active`, `suspended`
  - `suspended` → `active`, `inactive`
- ✅ Current menu is already good, just add status updates

**Impact:** Low - Super admin function, less frequent

---

## 📊 Summary by Priority

### High Priority (Implement First)
1. Sales Orders - Status updates
2. Production Orders - Status updates (enhance existing)
3. Shipping Schedules - Status updates
4. Material Orders - Create Actions menu + Status updates
5. Maintenance - Status updates

### Medium Priority
6. Quality Inspections - Create Actions menu
7. Production Operations - Status updates
8. Inventory Management - Status updates + Quick actions

### Lower Priority
9. Products - Convert to Actions menu + Status updates
10. SOP Library - Convert to Actions menu + Status updates
11. User Management - Status updates + Quick actions
12. Tenant Management - Status updates

---

## 🎨 Design Pattern (To Follow)

All Actions menus should follow this pattern:

```
Actions Menu (3 dots)
├── View Details
├── Edit [Entity]
├── ───────────────── (divider)
├── Update Status (submenu)
│   ├── Status Option 1
│   ├── Status Option 2
│   └── Status Option 3
├── ───────────────── (divider)
├── [Quick Action 1] (if applicable)
├── [Quick Action 2] (if applicable)
├── ───────────────── (divider)
└── Delete [Entity] (danger, with status-based disabling)
```

**Rules:**
- ✅ Status updates based on current state (workflow-based)
- ✅ Completed/final statuses cannot be changed
- ✅ Confirmation dialog for status changes
- ✅ Success/error messages
- ✅ Disable actions based on status
- ✅ Format status labels properly (e.g., "In Production" not "in_production")

---

## 📝 Implementation Notes

1. **Status Transitions:** Define valid transitions per entity type
2. **API Support:** Ensure PUT endpoints support status updates
3. **Audit Logging:** Status changes should be logged
4. **Validation:** Prevent invalid status transitions
5. **User Feedback:** Clear messages for success/failure
6. **Confirmation:** Modal confirmation for status changes

---

## ✅ Ready for Approval

Please review this list and approve which items to implement. I recommend starting with **High Priority** items (1-5) as they have the most impact on workflow efficiency.

