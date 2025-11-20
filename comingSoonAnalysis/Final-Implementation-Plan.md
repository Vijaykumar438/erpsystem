# Final Implementation Plan - Coming Soon Features

**Status:** Ready for Implementation  
**Date:** 2024  
**Purpose:** Consolidated implementation plan for all placeholder features based on stakeholder feedback

---

## Executive Summary

This document consolidates the final implementation plan for all "coming soon" placeholder features in the ERP application. Based on stakeholder feedback, the following phases are approved for implementation:

- ✅ **Phase 1:** View Details Implementation (4 modules)
- ✅ **Phase 2:** Settings Persistence
- ✅ **Phase 3:** Login Page - Forgot Password Text Update
- ⏸️ **Phase 4:** Notification System (Paused - Design documentation only)
- ❌ **Phase 5:** Quick Wins (Removed - Not needed)

---

## Phase 1: View Details Implementation

**Priority:** P1 - High  
**Estimated Time:** 8-12 hours  
**Dependencies:** None

### 1.1 Production Orders - View Details

**File:** `app/(dashboard)/production/orders/page.tsx`  
**Line:** 246  
**API Status:** ✅ GET endpoint exists

**Tasks:**
1. Add state management for detail view
2. Create handleViewDetails function
3. Create detail modal component with all fields
4. Update action menu onClick handler (replace "coming soon" message)
5. Test with various order statuses

**Fields to Display:**
- Basic Information: PO ID, Sales Order ID, Product Code/Name, Status, Priority
- Production Metrics: Planned Qty, Produced Qty, Good Count, Reject Count, Progress, TACT Time, Actual Cycle Time
- Schedule: Start Date, End Date, Production Line, Shift ID, Operator Name
- Notes: Production Notes
- Audit: Created By, Created At, Last Updated

**Reference:** Use Tenant Management View Details implementation as template

**Acceptance Criteria:**
- [ ] Clicking "View Details" opens modal (not "coming soon" message)
- [ ] All production order fields displayed in organized sections
- [ ] Progress bar shows correct percentage
- [ ] Edit button appears in modal footer when status allows
- [ ] Modal closes properly

---

### 1.2 Sales Orders - View Details

**File:** `app/(dashboard)/orders/sales-orders/page.tsx`  
**Line:** 219  
**API Status:** ✅ GET endpoint exists

**Tasks:**
1. Add state management for detail view
2. Create handleViewDetails function
3. Create detail modal component with sales order fields
4. Update action menu onClick handler (replace "coming soon" message)
5. Test with various order statuses

**Fields to Display:**
- Basic Information: Sales Order ID, Customer Order ID, Product Code/Description, Status, Priority
- Order Details: Quantity, Manufacturing Plant, Due Date, Transport Mode
- Approval: Approved By, Approval Date (if approved)
- Notes: Production Notes
- Audit: Created By, Created At, Last Updated

**Acceptance Criteria:**
- [ ] Clicking "View Details" opens modal (not "coming soon" message)
- [ ] All sales order fields displayed
- [ ] Approval information shown when available
- [ ] Edit button appears when status allows

---

### 1.3 Customer Orders - View Details

**File:** `app/(dashboard)/orders/customer-orders/page.tsx`  
**Line:** 226  
**API Status:** ✅ GET endpoint exists

**Tasks:**
1. Add state management for detail view
2. Create handleViewDetails function
3. Create detail modal component with customer order fields
4. Update action menu onClick handler (replace "coming soon" message)
5. Test with various order statuses

**Fields to Display:**
- Basic Information: Customer Order ID, Customer Name, Product Code/Name, Status
- Order Details: Order Date, Delivery Date, Delivery Location, Quantity, Price per unit, Tax, Total (highlighted)
- Payment: Payment Terms
- Notes: Internal Notes
- Audit: Created By, Created At, Last Updated

**Acceptance Criteria:**
- [ ] Clicking "View Details" opens modal (not "coming soon" message)
- [ ] All customer order fields displayed
- [ ] Total amount highlighted
- [ ] Payment terms displayed

---

### 1.4 Shipping Schedule - View Details

**File:** `app/(dashboard)/orders/shipping/page.tsx`  
**Line:** 251  
**API Status:** ❌ GET endpoint missing (needs to be created first)

**Tasks:**
1. **Create GET API endpoint:**
   - File: `app/api/orders/shipping/[id]/route.ts`
   - Add GET method
   - Fetch shipment by shipping_id
   - Return mapped response using `mapShippingScheduleResponse`
   - Follow pattern from `app/api/orders/sales-orders/[id]/route.ts`
2. Add state management for detail view
3. Create handleViewDetails function
4. Create detail modal component with shipping fields
5. Update action menu onClick handler (replace "coming soon" message)
6. Test with various shipment statuses

**Fields to Display:**
- Basic Information: Shipping ID, Sales Order ID, Customer Order ID, Product Code, Status, Quantity
- Schedule: Dispatch Date/Time, Expected Delivery Date/Time, Actual Dispatch Time, Actual Delivery Time
- Vehicle & Driver: Vehicle Number, Driver Name, Driver Contact
- Destination: Full destination address
- Bottle IDs: List of all bottle IDs shipped (display as tags)
- Notes: Shipping Notes
- Audit: Created By, Created At

**Acceptance Criteria:**
- [ ] GET API endpoint returns shipment data
- [ ] Clicking "View Details" opens modal (not "coming soon" message)
- [ ] All shipping fields displayed
- [ ] Bottle IDs shown as tags
- [ ] Dispatch/delivery times shown when available

---

## Phase 2: Settings Persistence

**Priority:** P2 - Medium  
**Estimated Time:** 4-5 hours  
**Dependencies:** None

### 2.1 Settings - Save Functionality

**File:** `app/(dashboard)/settings/page.tsx`  
**Lines:** 32-43

**Tasks:**

1. **Create Database Table:**
   ```sql
   CREATE TABLE user_preferences (
     preference_id VARCHAR(50) PRIMARY KEY,
     user_id VARCHAR(50) NOT NULL,
     tenant_id VARCHAR(50),
     company_name VARCHAR(255),
     timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
     date_format VARCHAR(20) DEFAULT 'DD/MM/YYYY',
     currency VARCHAR(10) DEFAULT 'INR',
     notifications_enabled BOOLEAN DEFAULT TRUE,
     email_notifications_enabled BOOLEAN DEFAULT TRUE,
     low_stock_alerts_enabled BOOLEAN DEFAULT TRUE,
     production_alerts_enabled BOOLEAN DEFAULT TRUE,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     UNIQUE KEY unique_user_prefs (user_id, tenant_id)
   );
   ```

2. **Create API Endpoint:**
   - File: `app/api/users/preferences/route.ts`
   - GET: Load user preferences for current user
   - POST: Save/update user preferences
   - Use authentication middleware
   - Handle tenant isolation

3. **Update Settings Page:**
   - Load preferences on mount (replace hardcoded values)
   - Update handleSave to call API (replace mock setTimeout)
   - Handle loading states
   - Handle errors properly
   - Show success/error messages

4. **Database Migration:**
   - Add table creation to schema initialization
   - Test with existing tenants

**Acceptance Criteria:**
- [ ] Settings load from database on page load
- [ ] Settings save to database on submit (not mock)
- [ ] Settings persist across sessions
- [ ] Error handling works properly
- [ ] Loading states displayed during save/load

**Note:** Notification preferences integration will be done when notification system is implemented (Phase 4).

---

## Phase 3: Login Page - Forgot Password Text Update

**Priority:** P3 - Low  
**Estimated Time:** 15 minutes  
**Dependencies:** None

### 3.1 Update Forgot Password Link

**File:** `app/(auth)/login/page.tsx`  
**Line:** 160

**Tasks:**
1. Remove or comment out existing "Forgot Password?" link (line 160)
2. Add informational text below login button directing users to contact admin
3. Include email link: contact@wondersysautomation.com

**Implementation:**
```typescript
// Remove this:
<a href="#" className="text-blue-600 hover:text-blue-700">
  Forgot Password?
</a>

// Add this below the login button:
<div className="text-center text-sm text-gray-600 mt-4">
  Forgot your password? Please contact your administrator at{' '}
  <a 
    href="mailto:contact@wondersysautomation.com" 
    className="text-blue-600 hover:text-blue-700"
  >
    contact@wondersysautomation.com
  </a>
</div>
```

**Acceptance Criteria:**
- [ ] Old "Forgot Password?" link removed
- [ ] New text appears below login button
- [ ] Email link works (opens email client)
- [ ] Text is clear and user-friendly

---

## Phase 4: Notification System - PAUSED

**Status:** ⏸️ PAUSED  
**Documentation:** See `04-Notification-System-Design.md` for complete design

**Note:** Implementation is paused. Complete design documentation is available in `04-Notification-System-Design.md` for future implementation.

---

## Implementation Order

### Recommended Sequence:

1. **Phase 1.1** - Production Orders View Details (2-3 hours)
2. **Phase 1.2** - Sales Orders View Details (2-3 hours)
3. **Phase 1.3** - Customer Orders View Details (2-3 hours)
4. **Phase 1.4** - Shipping Schedule View Details + API (3-4 hours)
5. **Phase 3** - Login Page Text Update (15 minutes)
6. **Phase 2** - Settings Persistence (4-5 hours)

**Total Active Implementation Time:** 13-18 hours

---

## Testing Strategy

### For Each View Details Implementation:
1. Test with various order statuses
2. Test with missing optional fields
3. Test modal open/close
4. Test edit button visibility based on status
5. Test API error handling
6. Test with different user roles

### For Settings Persistence:
1. Test save functionality
2. Test load on page refresh
3. Test with multiple users
4. Test error handling
5. Test tenant isolation

### For Login Page Update:
1. Test text display
2. Test email link functionality
3. Test responsive design

---

## Success Criteria

### Phase 1 Complete When:
- [ ] All 4 "View Details" actions open modals (no "coming soon" messages)
- [ ] All fields displayed correctly
- [ ] Edit functionality works from detail view
- [ ] No console errors
- [ ] All tests pass

### Phase 2 Complete When:
- [ ] Settings save to database
- [ ] Settings load from database
- [ ] Settings persist across sessions
- [ ] No mock functions remain

### Phase 3 Complete When:
- [ ] Old link removed
- [ ] New text displayed
- [ ] Email link functional

---

## Files to Modify

### Phase 1:
- `app/(dashboard)/production/orders/page.tsx`
- `app/(dashboard)/orders/sales-orders/page.tsx`
- `app/(dashboard)/orders/customer-orders/page.tsx`
- `app/(dashboard)/orders/shipping/page.tsx`
- `app/api/orders/shipping/[id]/route.ts` (create GET method)

### Phase 2:
- `app/(dashboard)/settings/page.tsx`
- `app/api/users/preferences/route.ts` (create new file)
- `lib/db/schema.ts` or `lib/db/tenant-db.ts` (add table creation)

### Phase 3:
- `app/(auth)/login/page.tsx`

---

## Dependencies

- **Phase 1:** No dependencies
- **Phase 2:** No dependencies
- **Phase 3:** No dependencies

All phases can be implemented independently.

---

## Notes

1. **Reference Implementation:** Use Tenant Management's View Details (`app/(dashboard)/super-admin/tenants/page.tsx`) as a reference for View Details modals.

2. **API Patterns:** Follow existing API patterns in the codebase for consistency.

3. **Error Handling:** Ensure proper error handling and user feedback for all operations.

4. **Testing:** Test thoroughly before marking as complete.

5. **Documentation:** Update any relevant documentation after implementation.

---

## Ready for Implementation

**Status:** ✅ Ready  
**Approved By:** Stakeholder  
**Implementation Command:** "Go ahead and implement this"

When you're ready to implement, simply say "go ahead and implement this" and I will proceed with the implementation following this plan exactly.

---

**Last Updated:** 2024  
**Version:** Final


