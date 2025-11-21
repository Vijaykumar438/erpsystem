# Dummy/Hardcoded Functionality Report
**Generated:** Comprehensive Principal-Level Analysis

---

## Executive Summary

This report documents all dummy, hardcoded, or non-functional features found across the application. These are features that appear functional but are either hardcoded, UI-only, or incomplete implementations.

---

## DUMMY-001: Hardcoded OTP - Security Bypass
**Severity:** CRITICAL  
**Category:** Authentication, Dummy Functionality  
**File:** `app/api/auth/verify-otp/route.ts:6,15`  
**Lines:** 6, 15  
**Description:** OTP is hardcoded to '123456'. Any user can bypass OTP verification by entering this code.  
**Code:**
```typescript
const DEMO_OTP = '123456';
// ...
if (otp !== DEMO_OTP) {
  return NextResponse.json(...);
}
```
**Current Behavior:**
- Always accepts OTP '123456'
- No actual OTP generation or storage
- No expiration
- No rate limiting
- Documented in UI (login page line 194)

**Expected Production Behavior:**
- Generate random 6-digit OTP
- Store OTP in database with expiration (e.g., 5 minutes)
- Send OTP via email/SMS
- Rate limit OTP attempts
- Invalidate OTP after use

**Security Impact:**
- Complete bypass of two-factor authentication
- Any attacker can login with any email/password if they know OTP is 123456
- No actual security from OTP mechanism

**Testing Impact:**
- Cannot properly test OTP functionality
- Cannot test OTP expiration
- Cannot test invalid OTP handling

**User Experience Impact:**
- Confusing for users (OTP shown in demo credentials)
- Users might think OTP is working when it's not

**Fix Recommendation:**
- Implement real OTP generation (use crypto.randomInt or library)
- Store OTP in database with expiration timestamp
- Send OTP via email service (SendGrid, AWS SES, etc.)
- Add rate limiting (5 attempts per 15 minutes)
- Remove OTP from UI demo credentials display
- Add OTP expiration check

---

## DUMMY-002: Notification Toggles in Settings - UI Only
**Severity:** MEDIUM  
**Category:** Dummy Functionality, User Experience  
**File:** `app/(dashboard)/settings/page.tsx:32-43`  
**Lines:** 32-43  
**Description:** Settings page has notification toggles (Enable Notifications, Email Notifications, Low Stock Alerts, Production Alerts) but they don't actually work. Save function is a mock that just shows success message.  
**Code:**
```typescript
const handleSave = async (values: any) => {
  setLoading(true);
  try {
    // Mock save
    await new Promise(resolve => setTimeout(resolve, 1000));
    message.success('Settings saved successfully');
  } catch (error) {
    message.error('Failed to save settings');
  } finally {
    setLoading(false);
  }
};
```
**Current Behavior:**
- Toggles appear functional
- Save button shows loading and success message
- No actual API call
- No data persisted
- Settings reset on page refresh

**Expected Production Behavior:**
- Save settings to database (user preferences table)
- Load settings from database on page load
- Actually send notifications based on settings
- Respect notification preferences in notification system

**User Experience Impact:**
- Users think notifications are configured
- Settings don't persist
- Confusing when notifications don't work
- Poor user experience

**Testing Impact:**
- Cannot test notification preferences
- Cannot verify settings persistence

**Fix Recommendation:**
- Create API endpoint: `POST /api/users/preferences`
- Create database table: `user_preferences`
- Store settings per user
- Load settings on page load
- Integrate with notification system
- Remove mock save, implement real API call

---

## DUMMY-003: "Forgot Password?" Link - Non-Functional
**Severity:** LOW  
**Category:** Dummy Functionality, User Experience  
**File:** `app/(auth)/login/page.tsx:160`  
**Line:** 160  
**Description:** "Forgot Password?" link exists in UI but has no functionality (href="#").  
**Code:**
```typescript
<a href="#" className="text-blue-600 hover:text-blue-700">
  Forgot Password?
</a>
```
**Current Behavior:**
- Link appears clickable
- Does nothing when clicked
- No password reset functionality

**Expected Production Behavior:**
- Open password reset modal or navigate to reset page
- Send reset link via email
- Allow user to reset password with secure token

**User Experience Impact:**
- Users cannot reset forgotten passwords
- Poor user experience
- Security risk if users share passwords

**Fix Recommendation:**
- Implement password reset flow
- Create reset password page
- Send reset link via email
- Use secure tokens with expiration
- Require current password for change

---

## DUMMY-004: "View Details" Actions - Non-Functional
**Severity:** LOW  
**Category:** Dummy Functionality, User Experience  
**Files:** Multiple frontend pages  
**Description:** Many "View Details" menu items in action dropdowns show "View details coming soon" message instead of actual functionality.  
**Examples:**
- `app/(dashboard)/orders/customer-orders/page.tsx:226`
- `app/(dashboard)/orders/sales-orders/page.tsx:219`
- `app/(dashboard)/orders/shipping/page.tsx:251`

**Code:**
```typescript
{
  key: 'view',
  icon: <EyeOutlined />,
  label: 'View Details',
  onClick: () => message.info('View details coming soon'),
}
```
**Current Behavior:**
- Menu item appears functional
- Shows "coming soon" message
- No actual detail view

**Expected Production Behavior:**
- Open detail modal or navigate to detail page
- Show full record details
- Allow editing from detail view

**User Experience Impact:**
- Users expect detail view but get placeholder
- Poor user experience
- Incomplete functionality

**Fix Recommendation:**
- Implement detail views for all entities
- Create detail modals or pages
- Show all fields with proper formatting
- Add edit functionality from detail view

---

## DUMMY-005: Header Notifications - Hidden/Non-Functional
**Severity:** LOW  
**Category:** Dummy Functionality  
**File:** `components/layout/Header.tsx`  
**Description:** Header has notifications icon but notifications are hidden or non-functional.  
**Current Behavior:**
- Notification icon exists
- Notifications hidden or empty
- No actual notification system

**Expected Production Behavior:**
- Show real notifications
- Display alerts, updates, system messages
- Mark as read/unread
- Notification center with history

**Fix Recommendation:**
- Implement notification system
- Create notifications table
- Show real-time notifications
- Add notification preferences

---

## Summary

**Total Dummy Functionalities Found:** 5
- **CRITICAL:** 1 (DUMMY-001 - Hardcoded OTP)
- **MEDIUM:** 1 (DUMMY-002 - Notification toggles)
- **LOW:** 3 (Forgot password, View details, Notifications)

**Key Areas:**
1. Hardcoded OTP (CRITICAL security issue)
2. Notification toggles (UI only)
3. Forgot password (non-functional)
4. View details (placeholders)
5. Header notifications (hidden)

**Production Readiness:**
- OTP system: 0% (hardcoded)
- Notification preferences: 0% (mock)
- Password reset: 0% (non-functional)
- Detail views: 20% (placeholders)
- Notifications: 0% (hidden)

---


