# Notification Improvements Checklist

## Overview
This document identifies all places in the application where API responses contain detailed error information but only show simple toast messages. These should be converted to persistent notifications (like the material shortage notification) to provide better user experience.

---

## ✅ Completed
1. **Production Orders - Start Production** (`app/(dashboard)/production/orders/page.tsx`)
   - **Status**: ✅ DONE
   - **Issue**: Material shortage errors showed only toast
   - **Solution**: Converted to persistent notification showing all materials with shortages
   - **Details**: Shows material code, material order ID, and shortage quantity for each material

---

## 🔍 High Priority - Detailed Error Information Available

### 1. **BOM Management - Overlapping Recipe Error**
   - **File**: `app/(dashboard)/inventory/products/page.tsx` (BOM modal)
   - **API**: `POST /api/bom`
   - **Current**: Shows toast with message only
   - **Available Data**: 
     - `conflictingRecipe` object with:
       - `bomId`
       - `recipeId`
       - `effectiveDate`
       - `expiryDate`
   - **Improvement**: Show notification with conflicting recipe details
   - **Line**: ~221-228

### 2. **Material Orders - Issue Material**
   - **File**: `app/(dashboard)/production/material-orders/page.tsx`
   - **API**: `PUT /api/production/material-orders/[id]`
   - **Current**: Shows toast "Failed to issue material"
   - **Potential Issues**:
     - Inventory shortage after issue
     - Low stock warnings
     - Shortage flag updates
   - **Improvement**: Show notification if shortage detected after issue
   - **Line**: ~175-184

### 3. **Sales Orders - Release Order**
   - **File**: `app/(dashboard)/orders/sales-orders/page.tsx`
   - **API**: `PUT /api/orders/sales-orders/[id]` (status: 'released')
   - **Current**: Shows toast with success message
   - **Available Data**: 
     - `productionOrder` object
     - `materialOrdersCreated` array with shortage flags
   - **Improvement**: Show notification if any material orders have shortages
   - **Line**: ~158-164

### 4. **Database Connection Errors (Super Admin)**
   - **File**: `app/(dashboard)/super-admin/tenants/page.tsx`
   - **API**: `POST /api/setup/test-connection`
   - **Current**: Shows toast with error message
   - **Available Data**:
     - `errorCode` (ECONNREFUSED, ER_ACCESS_DENIED_ERROR, ER_BAD_DB_ERROR, etc.)
     - Detailed error messages for different failure types
   - **Improvement**: Show notification with error code and troubleshooting tips
   - **Lines**: ~108, ~292

### 5. **Schema Creation Errors (Super Admin)**
   - **File**: `app/(dashboard)/super-admin/tenants/page.tsx`
   - **API**: `POST /api/setup/init-tenant-db`
   - **Current**: Shows toast with error message
   - **Available Data**:
     - `tables` array with creation status
     - `createdTables` count
     - `errors` array (if migration route)
   - **Improvement**: Show notification with table creation details
   - **Line**: ~151

### 6. **Data Seeding Errors (Super Admin)**
   - **File**: `app/(dashboard)/super-admin/tenants/page.tsx`
   - **API**: `POST /api/setup/seed-tenant-data`
   - **Current**: Shows toast with error message
   - **Available Data**:
     - `seeded` object with counts (products, inventory)
     - `errors` array with specific item failures
   - **Improvement**: Show notification with seeding results and any errors
   - **Line**: ~187

---

## 🔍 Medium Priority - Validation & Constraint Errors

### 7. **User Management - Duplicate Email**
   - **File**: `app/(dashboard)/user-management/page.tsx`
   - **API**: `POST /api/users`
   - **Current**: Shows toast "Email already exists" (409 status)
   - **Improvement**: Show notification with suggestion to use different email
   - **Line**: ~182

### 8. **Product/BOM - Duplicate BOM Entry**
   - **File**: `app/(dashboard)/inventory/products/page.tsx`
   - **API**: `POST /api/bom`
   - **Current**: Shows toast "BOM item already exists"
   - **Available Data**: Could include existing BOM details
   - **Improvement**: Show notification with existing BOM information
   - **Line**: ~221

### 9. **Quality Inspection - Defect Breakdown Validation**
   - **File**: `app/(dashboard)/quality/inspection/page.tsx`
   - **Current**: Shows toast "Defect breakdown must equal Failed Qty"
   - **Improvement**: Show notification with breakdown showing what's missing/extra
   - **Line**: ~156

---

## 🔍 Low Priority - General Error Improvements

### 10. **Inventory Management - Low Stock Warnings**
   - **File**: `app/(dashboard)/inventory/management/page.tsx`
   - **API**: `PUT /api/inventory/[id]`
   - **Current**: Shows toast on save
   - **Available Data**: `low_stock_flag`, `shortage_qty`, `suggested_order_qty`
   - **Improvement**: Show notification if low stock detected after update
   - **Line**: ~101

### 11. **Production Operations - Status Change Errors**
   - **File**: `app/(dashboard)/production/operations/page.tsx`
   - **Current**: Shows toast "Failed to save operation"
   - **Improvement**: Show notification with specific validation errors if available
   - **Line**: ~152

### 12. **Shipping - Dispatch Errors**
   - **File**: `app/(dashboard)/orders/shipping/page.tsx`
   - **API**: `PUT /api/orders/shipping/[id]` (status: 'dispatched')
   - **Current**: Shows toast "Failed to dispatch shipment"
   - **Improvement**: Show notification with specific dispatch issues
   - **Line**: ~173

### 13. **Customer Orders - Approval/Rejection Errors**
   - **File**: `app/(dashboard)/orders/customer-orders/page.tsx`
   - **Current**: Shows toast on status change
   - **Improvement**: Show notification with validation details if approval fails
   - **Line**: ~147

### 14. **SOP Library - Upload Errors**
   - **File**: `app/(dashboard)/sop/library/page.tsx`
   - **API**: `POST /api/sop`
   - **Current**: Shows toast "Upload failed"
   - **Improvement**: Show notification with file validation errors (size, type, etc.)
   - **Line**: ~97

### 15. **Maintenance - Schedule Conflicts**
   - **File**: `app/(dashboard)/maintenance/page.tsx`
   - **Current**: Shows toast "Operation failed"
   - **Improvement**: Show notification if schedule conflicts detected
   - **Line**: ~157

---

## 📋 Implementation Pattern

For each item, follow this pattern:

```typescript
// 1. Import notification
import { notification } from 'antd';

// 2. Create helper function (if reusable)
const showDetailedErrorNotification = (errorData: any) => {
  notification.error({
    message: 'Error Title',
    description: (
      <div>
        {/* Detailed error information */}
      </div>
    ),
    placement: 'topRight',
    duration: 0, // Don't auto-close
    style: { width: 500 },
  });
};

// 3. Replace message.error with notification
if (data.error === 'SPECIFIC_ERROR' && data.details) {
  showDetailedErrorNotification(data);
} else {
  message.error(data.message || 'Generic error');
}
```

---

## 🎯 Priority Summary

### Phase 1 (High Priority - Detailed Data Available)
- BOM Overlapping Recipe Error
- Material Orders Issue Material
- Sales Orders Release with Shortages
- Database Connection Errors
- Schema Creation Errors
- Data Seeding Errors

### Phase 2 (Medium Priority - Validation Errors)
- User Duplicate Email
- BOM Duplicate Entry
- Quality Inspection Validation

### Phase 3 (Low Priority - General Improvements)
- Inventory Low Stock Warnings
- Production Operations Errors
- Shipping Dispatch Errors
- Customer Orders Approval Errors
- SOP Upload Errors
- Maintenance Schedule Conflicts

---

## 📝 Notes

1. **Consistency**: All notifications should:
   - Appear at top right
   - Not auto-close (duration: 0)
   - Have close button
   - Show detailed information in scrollable list if needed
   - Use appropriate notification type (error, warning, info)

2. **Error Codes**: Check for specific error codes in API responses:
   - `PRODUCTION_BLOCKED` ✅ (done)
   - `CONFLICTING_RECIPE` (BOM)
   - `DUPLICATE_ENTRY` (various)
   - `VALIDATION_ERROR` (various)
   - Database error codes (ECONNREFUSED, etc.)

3. **Testing**: After implementation, test each scenario to ensure:
   - Notification appears correctly
   - All details are visible
   - User can close notification
   - Multiple notifications stack properly

---

## 🔄 Status Tracking

- ✅ Completed: 1
- 🔄 In Progress: 0
- ⏳ Pending: 15

Last Updated: [Current Date]

