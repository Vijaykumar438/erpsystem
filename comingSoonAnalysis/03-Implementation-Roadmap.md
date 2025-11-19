# Implementation Roadmap

**Generated:** Manual Analysis  
**Date:** 2024

This document provides a prioritized roadmap for implementing all placeholder and non-functional features identified in the comprehensive analysis.

---

## Priority Levels

- **P0 - Critical:** Security issues, blocking user workflows
- **P1 - High:** High user impact, frequently used features
- **P2 - Medium:** Important but not blocking
- **P3 - Low:** Nice-to-have, can be deferred

---

## Implementation Roadmap

### Phase 1: View Details Implementation (P1 - High Priority)

**Estimated Time:** 8-12 hours  
**Dependencies:** None  
**Impact:** High - Improves user experience across 4 major modules

#### 1.1 Production Orders - View Details
- **Priority:** P1
- **Complexity:** Medium
- **Time:** 2-3 hours
- **Dependencies:** None
- **API Status:** ✅ GET endpoint exists
- **Reference:** Use Tenant Management View Details as template

**Tasks:**
1. Add state management for detail view
2. Create handleViewDetails function
3. Create detail modal component with all fields
4. Update action menu onClick handler
5. Test with various order statuses

**Acceptance Criteria:**
- [ ] Clicking "View Details" opens modal
- [ ] All production order fields displayed
- [ ] Progress bar shows correct percentage
- [ ] Edit button appears when status allows
- [ ] Modal closes properly

---

#### 1.2 Sales Orders - View Details
- **Priority:** P1
- **Complexity:** Medium
- **Time:** 2-3 hours
- **Dependencies:** None
- **API Status:** ✅ GET endpoint exists

**Tasks:**
1. Add state management for detail view
2. Create handleViewDetails function
3. Create detail modal component with sales order fields
4. Update action menu onClick handler
5. Test with various order statuses

**Acceptance Criteria:**
- [ ] Clicking "View Details" opens modal
- [ ] All sales order fields displayed
- [ ] Approval information shown when available
- [ ] Edit button appears when status allows

---

#### 1.3 Customer Orders - View Details
- **Priority:** P1
- **Complexity:** Medium
- **Time:** 2-3 hours
- **Dependencies:** None
- **API Status:** ✅ GET endpoint exists

**Tasks:**
1. Add state management for detail view
2. Create handleViewDetails function
3. Create detail modal component with customer order fields
4. Update action menu onClick handler
5. Test with various order statuses

**Acceptance Criteria:**
- [ ] Clicking "View Details" opens modal
- [ ] All customer order fields displayed
- [ ] Total amount highlighted
- [ ] Payment terms displayed

---

#### 1.4 Shipping Schedule - View Details
- **Priority:** P1
- **Complexity:** Medium-High
- **Time:** 3-4 hours
- **Dependencies:** Create GET API endpoint first
- **API Status:** ❌ GET endpoint missing

**Tasks:**
1. **Create GET API endpoint:**
   - File: `app/api/orders/shipping/[id]/route.ts`
   - Add GET method
   - Fetch shipment by shipping_id
   - Return mapped response
2. Add state management for detail view
3. Create handleViewDetails function
4. Create detail modal component with shipping fields
5. Update action menu onClick handler
6. Test with various shipment statuses

**Acceptance Criteria:**
- [ ] GET API endpoint returns shipment data
- [ ] Clicking "View Details" opens modal
- [ ] All shipping fields displayed
- [ ] Bottle IDs shown as tags
- [ ] Dispatch/delivery times shown when available

---

### Phase 2: Settings Persistence (P2 - Medium Priority)

**Estimated Time:** 4-5 hours  
**Dependencies:** None  
**Impact:** Medium - Improves user experience, settings persist across sessions

#### 2.1 Settings - Save Functionality
- **Priority:** P2
- **Complexity:** Medium
- **Time:** 4-5 hours
- **Dependencies:** None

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

2. **Create API Endpoints:**
   - File: `app/api/users/preferences/route.ts`
   - GET: Load user preferences
   - POST: Save user preferences

3. **Update Settings Page:**
   - Load preferences on mount
   - Update handleSave to call API
   - Handle errors properly

4. **Integrate with Notification System:**
   - Check preferences before sending notifications
   - Respect email notification preferences

**Acceptance Criteria:**
- [ ] Settings load from database on page load
- [ ] Settings save to database on submit
- [ ] Settings persist across sessions
- [ ] Notification preferences affect notification system
- [ ] Error handling works properly

---

### Phase 4: Notification System (P2 - Medium Priority) - PAUSED

**Status:** PAUSED - Documentation Only  
**Note:** Implementation paused. See `04-Notification-System-Design.md` for detailed design documentation.

**Estimated Time:** 6-8 hours (when implemented)  
**Dependencies:** None  
**Impact:** Medium - Enhances system usability

**Documentation:** See `04-Notification-System-Design.md` for complete system design and implementation plan.

---

## Implementation Timeline

### Week 1: View Details (High Impact)
- Day 1-2: Production Orders View Details
- Day 3: Sales Orders View Details
- Day 4: Customer Orders View Details
- Day 5: Shipping Schedule View Details + API endpoint

**Deliverable:** All View Details features functional

---

### Week 2: Settings Persistence
- Day 1-2: Database table and API setup
- Day 3-4: Settings page integration
- Day 5: Testing and bug fixes

**Deliverable:** Settings persist across sessions

---

## Dependencies Graph

```
View Details (Phase 1)
  └─ No dependencies

Settings (Phase 2)
  └─ No dependencies

Notifications (Phase 4) - PAUSED
  └─ No dependencies
  └─ Can integrate with Settings preferences
  └─ See documentation: 04-Notification-System-Design.md
```

---

## Risk Assessment

### Low Risk
- View Details implementation (well-defined, similar patterns exist)

### Medium Risk
- Settings persistence (requires database migration)

### High Risk
- Notification system (complex, requires integration across modules)

---

## Testing Strategy

### Unit Tests
- API endpoints
- Notification service functions (when Phase 4 implemented)

### Integration Tests
- View Details modals with various data
- Settings save/load flow
- Notification creation and display (when Phase 4 implemented - paused)

### Manual Testing
- User workflows
- UI/UX validation
- Cross-browser testing

---

## Success Metrics

### Phase 1 (View Details)
- [ ] 4 modules have functional View Details
- [ ] 0 "coming soon" messages in order modules
- [ ] User satisfaction with detail views

### Phase 2 (Settings)
- [ ] Settings persist across sessions
- [ ] Notification preferences applied
- [ ] 0 mock save functions

### Phase 4 (Notifications) - PAUSED
- [ ] Real-time notifications displayed
- [ ] Notification creation for key events
- [ ] User can mark as read

---

## Estimated Total Effort

- **Phase 1:** 8-12 hours
- **Phase 2:** 4-5 hours
- **Phase 4 (Paused):** 6-8 hours (when implemented)

**Total Active Implementation:** 12-17 hours (approximately 2-3 days full-time work)

---

## Next Steps

1. **Review and Approve Roadmap**
   - Stakeholder review
   - Priority adjustments if needed
   - Timeline confirmation

2. **Set Up Development Environment**
   - Create feature branches
   - Set up testing environment

3. **Begin Phase 1 Implementation**
   - Start with Production Orders View Details
   - Use Tenant Management as reference
   - Test thoroughly before moving to next module

4. **Track Progress**
   - Update roadmap as tasks complete
   - Document any blockers
   - Adjust timeline as needed

---

**Last Updated:** 2024  
**Status:** Ready for Implementation

