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

2. **BOM Management - Overlapping Recipe Error** (`app/(dashboard)/inventory/products/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Overlapping recipe errors showed only toast, and had bug checking wrong property name
   - **Solution**: Converted to persistent notification showing conflicting recipe details
   - **Details**: Shows BOM ID, Recipe ID, Effective Date, and Expiry Date of conflicting recipe
   - **Validation**: See `01-BOM-Overlapping-Recipe-VALIDATION.md`
   - **Bug Fix**: Fixed `conflictingRecipes` (plural) → `conflictingRecipe` (singular)

3. **Material Orders - Issue Material** (`app/(dashboard)/production/material-orders/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: No notification when shortage detected after issuing material
   - **Solution**: Added warning notification when shortageFlag is true after issue
   - **Details**: Shows material code, description, required/issued/remaining quantities, and suggestion to check inventory
   - **Validation**: See `02-Material-Orders-Issue-VALIDATION.md`

4. **Sales Orders - Release Order** (`app/(dashboard)/orders/sales-orders/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: No notification when material shortages detected after releasing sales order
   - **Solution**: Added warning notification showing materials with shortages when sales order is released
   - **Details**: Shows list of materials with shortages (code, order ID, quantity required) and suggestion to resolve before production
   - **API Change**: Modified API to return full materialOrders array with shortage details
   - **Validation**: See `03-Sales-Orders-Release-VALIDATION.md`

5. **Database Connection Errors (Super Admin)** (`app/(dashboard)/super-admin/tenants/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Connection errors showed only generic toast message
   - **Solution**: Added error notification with error code and specific troubleshooting tips based on error type
   - **Details**: Shows error message, error code (ECONNREFUSED, ER_ACCESS_DENIED_ERROR, etc.), and actionable troubleshooting tips
   - **Helper Function**: Created reusable `showConnectionErrorNotification` function used in both test locations
   - **Validation**: See `04-Database-Connection-Errors-VALIDATION.md`

6. **Schema Creation Errors (Super Admin)** (`app/(dashboard)/super-admin/tenants/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Schema creation errors showed only generic toast message
   - **Solution**: Added error notification showing detailed table creation status
   - **Details**: Shows created tables (green checkmarks), missing tables (red X marks), progress (X of Y tables), and helpful suggestions
   - **Two Notification Types**: Partial failure (with table lists) and generic error (with error code)
   - **Validation**: See `05-Schema-Creation-Errors-VALIDATION.md`

7. **Data Seeding Errors (Super Admin)** (`app/(dashboard)/super-admin/tenants/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Seeding errors were not displayed, only success counts shown
   - **Solution**: Added warning notification when seeding completes with errors
   - **Details**: Shows successfully seeded counts (products, inventory) and list of all errors with details
   - **Two Scenarios**: Partial success with errors (warning notification) and complete success (success toast)
   - **Validation**: See `06-Data-Seeding-Errors-VALIDATION.md`

8. **User Management - Duplicate Email** (`app/(dashboard)/user-management/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Duplicate email errors showed only generic toast message
   - **Solution**: Added warning notification with helpful suggestions when duplicate email detected
   - **Details**: Shows error message and actionable suggestions (use different email, check existing user, etc.)
   - **Detection**: Checks both HTTP 409 status and message content
   - **Validation**: See `07-User-Management-Duplicate-Email-VALIDATION.md`

9. **Product/BOM - Duplicate BOM Entry** (`app/(dashboard)/inventory/products/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Duplicate BOM entry errors showed only generic toast message
   - **Solution**: Added warning notification showing existing BOM details when duplicate detected
   - **Details**: Shows BOM ID, product code, material code, quantity, status, dates, recipe ID, and suggestion to edit existing or use different material
   - **API Change**: Modified API to return existingBOM object with all relevant details
   - **Validation**: See `08-Duplicate-BOM-Entry-VALIDATION.md`

10. **Quality Inspection - Defect Breakdown Validation** (`app/(dashboard)/quality/inspection/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Defect breakdown validation showed only generic toast message
   - **Solution**: Added error notification showing detailed defect breakdown when totals don't match
   - **Details**: Shows all 6 defect types with values, total defects, failed quantity, difference (over/under), and specific suggestion to adjust
   - **Validation Type**: Client-side validation before submission
   - **Validation**: See `09-Quality-Inspection-Defect-Breakdown-VALIDATION.md`

11. **Inventory Management - Low Stock Warnings** (`app/(dashboard)/inventory/management/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Low stock warnings were not shown after inventory updates
   - **Solution**: Added warning notification when low stock detected after create/update
   - **Details**: Shows material code, description, available quantity, reorder level, shortage quantity, suggested order quantity, and suggestion to create purchase order
   - **API**: Both `POST /api/inventory` and `PUT /api/inventory/[id]` return low stock data
   - **Validation**: See `10-Inventory-Management-Low-Stock-VALIDATION.md`

12. **Production Operations - Status Change Errors** (`app/(dashboard)/production/operations/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Error messages showed only generic toast without details
   - **Solution**: Added error notification with status code, error type, and troubleshooting tips
   - **Details**: Shows error message, HTTP status code, error type (Validation/Not Found/Server Error/Duplicate Entry/Reference Error), operation ID (if editing), and context-specific troubleshooting tips
   - **Error Types Handled**: 400 (Validation), 404 (Not Found), 500 (Server Error with sub-types for database issues, duplicates, foreign keys)
   - **Validation**: See `11-Production-Operations-Status-Change-Errors-VALIDATION.md`

13. **Shipping - Dispatch Errors** (`app/(dashboard)/orders/shipping/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Dispatch errors showed only generic toast without details
   - **Solution**: Added error notification with status code, error type, shipment details, and troubleshooting tips
   - **Details**: Shows error message, HTTP status code, error type (Validation/Not Found/Server Error/Duplicate Entry/Reference Error), shipment ID, sales order ID, customer order ID, and context-specific troubleshooting tips
   - **Error Types Handled**: 400 (Validation), 404 (Not Found), 500 (Server Error with sub-types for database issues, duplicates, foreign keys)
   - **Validation**: See `12-Shipping-Dispatch-Errors-VALIDATION.md`

14. **Customer Orders - Approval/Rejection Errors** (`app/(dashboard)/orders/customer-orders/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Approval/rejection errors showed only generic toast without details
   - **Solution**: Added error notification with status code, error type, order details, status change context, and troubleshooting tips
   - **Details**: Shows error message, HTTP status code, error type (Validation/Not Found/Server Error/Duplicate Entry/Reference Error), order ID, customer name, status change context (previous/new status), and context-specific troubleshooting tips
   - **Special Feature**: Detects approval/rejection status changes and shows specific messaging
   - **Error Types Handled**: 400 (Validation), 404 (Not Found), 500 (Server Error with sub-types for database issues, duplicates, foreign keys)
   - **Validation**: See `13-Customer-Orders-Approval-Rejection-Errors-VALIDATION.md`

15. **SOP Library - Upload Errors** (`app/(dashboard)/sop/library/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Upload errors showed only generic toast without file details
   - **Solution**: Added error notification with status code, error type, file details, and troubleshooting tips
   - **Details**: Shows error message, HTTP status code, error type (Validation/Not Found/Server Error/Duplicate Entry/File Error), file name, file size (formatted), file type, MIME type, SOP code, title, and context-specific troubleshooting tips
   - **Special Feature**: Displays file information (name, size, type) in error notifications
   - **Error Types Handled**: 400 (Validation), 404 (Not Found), 500 (Server Error with sub-types for database issues, duplicates, file errors)
   - **Validation**: See `14-SOP-Library-Upload-Errors-VALIDATION.md`

16. **Maintenance - Schedule Conflicts** (`app/(dashboard)/maintenance/page.tsx`)
   - **Status**: ✅ DONE & VALIDATED
   - **Issue**: Maintenance errors showed only generic toast without details, no schedule conflict detection
   - **Solution**: Added error notification with status code, error type, maintenance details, schedule conflict detection, and troubleshooting tips
   - **Details**: Shows error message, HTTP status code, error type (Validation/Not Found/Server Error/Duplicate Entry/Schedule Conflict/Reference Error), maintenance ID, equipment ID/name, planned start/end dates, assigned technician, maintenance type, and context-specific troubleshooting tips
   - **Special Feature**: Detects schedule conflicts from error messages and shows specific conflict details section with equipment and schedule information
   - **Error Types Handled**: 400 (Validation), 404 (Not Found), 500 (Server Error with sub-types for database issues, duplicates, schedule conflicts, foreign keys)
   - **Validation**: See `15-Maintenance-Schedule-Conflicts-VALIDATION.md`

---

## 📋 Pending Items (Equal Priority)

**All items completed!** 🎉

---

## ✅ Validation Process

**CRITICAL**: After implementing each notification, you MUST:

1. **Read the actual API response** - Check what data is actually returned
2. **Test the error scenario** - Manually trigger the error condition
3. **Verify the notification appears** - Check it shows at top right
4. **Verify all data is displayed** - Ensure all available details are shown
5. **Verify it doesn't auto-close** - Check duration: 0
6. **Verify user can close it** - Test the close button
7. **Check for edge cases** - Empty arrays, null values, etc.
8. **Verify no console errors** - Check browser console
9. **Test with real data** - Use actual API responses, not assumptions

**NO HALLUCINATION** - Only implement what actually exists in the API response.
**NO AUTO-PATTERNS** - Each implementation is unique and must be validated manually.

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

- ✅ Completed: 16
- 🔄 In Progress: 0
- ⏳ Pending: 0

Last Updated: [Current Date]

