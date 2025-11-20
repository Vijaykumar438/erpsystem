# Notification System Design Documentation

**Status:** PAUSED - Design Only  
**Date:** 2024  
**Purpose:** Complete design documentation for future notification system implementation

---

## Overview

This document describes the planned notification system for the ERP application. The system will provide real-time notifications for various events such as low stock alerts, production delays, quality alerts, and more.

**Implementation Status:** Design phase only - implementation paused until further notice.

---

## System Architecture

### Components

1. **Database Layer**
   - `notifications` table for storing notifications
   - Indexes for efficient querying

2. **API Layer**
   - REST endpoints for fetching and managing notifications
   - Real-time updates via polling or WebSocket (future)

3. **Service Layer**
   - Notification creation service
   - Notification delivery logic
   - Integration with user preferences

4. **UI Layer**
   - Header notification badge and dropdown
   - Notifications page for viewing all notifications
   - Real-time updates

---

## Database Schema

### Notifications Table

```sql
CREATE TABLE notifications (
  notification_id VARCHAR(50) PRIMARY KEY,
  user_id VARCHAR(50),
  tenant_id VARCHAR(50),
  type ENUM('error', 'warning', 'info', 'success') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  entity_type VARCHAR(50),  -- e.g., 'ProductionOrder', 'Inventory', 'Quality'
  entity_id VARCHAR(50),     -- ID of the related entity
  is_read BOOLEAN DEFAULT FALSE,
  action_url VARCHAR(255),   -- Optional: URL to navigate when clicked
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_tenant (user_id, tenant_id),
  INDEX idx_unread (user_id, tenant_id, is_read),
  INDEX idx_created_at (created_at),
  INDEX idx_entity (entity_type, entity_id)
);
```

**Fields:**
- `notification_id`: Unique identifier (e.g., `NOTIF-20241108-001`)
- `user_id`: Target user (NULL for tenant-wide notifications)
- `tenant_id`: Tenant scope
- `type`: Notification severity/type
- `title`: Short title
- `message`: Detailed message
- `entity_type`: Type of related entity (for navigation)
- `entity_id`: ID of related entity (for navigation)
- `is_read`: Read status
- `action_url`: Optional URL to navigate when notification is clicked
- `created_at`: Timestamp

---

## API Endpoints

### GET /api/notifications

**Purpose:** Fetch notifications for current user

**Query Parameters:**
- `tenantId` (required): Tenant ID
- `unreadOnly` (optional): Boolean - only return unread notifications
- `limit` (optional): Number - limit results (default: 50)
- `offset` (optional): Number - pagination offset

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "notificationId": "NOTIF-20241108-001",
      "type": "error",
      "title": "Low Stock Alert",
      "message": "Material MAT-BALL-ORG is below reorder level",
      "entityType": "Inventory",
      "entityId": "MAT-BALL-ORG",
      "actionUrl": "/inventory/management",
      "isRead": false,
      "createdAt": "2024-11-08T10:30:00Z",
      "relativeTime": "2 minutes ago"
    }
  ],
  "unreadCount": 5,
  "total": 25
}
```

---

### PUT /api/notifications

**Purpose:** Mark notifications as read

**Request Body:**
```json
{
  "notificationIds": ["NOTIF-20241108-001", "NOTIF-20241108-002"],
  "markAllRead": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "Notifications marked as read",
  "updatedCount": 2
}
```

---

### DELETE /api/notifications/[id]

**Purpose:** Delete a notification

**Response:**
```json
{
  "success": true,
  "message": "Notification deleted"
}
```

---

## Notification Service

### File: `lib/utils/notification-service.ts`

**Purpose:** Centralized service for creating notifications

**Functions:**

#### 1. createNotification()
```typescript
async function createNotification(params: {
  userId?: string;
  tenantId: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  actionUrl?: string;
}): Promise<string> // Returns notification ID
```

#### 2. createLowStockNotification()
```typescript
async function createLowStockNotification(
  materialCode: string,
  materialName: string,
  currentQty: number,
  reorderLevel: number,
  tenantId: string
): Promise<string>
```

**Example:**
- Type: `error`
- Title: "Low Stock Alert"
- Message: "Material MAT-BALL-ORG (Ball-Orange) is below reorder level. Current: 50, Reorder Level: 100"
- Entity: Inventory
- Action URL: `/inventory/management`

---

#### 3. createProductionDelayNotification()
```typescript
async function createProductionDelayNotification(
  productionOrderId: string,
  delayHours: number,
  tenantId: string
): Promise<string>
```

**Example:**
- Type: `warning`
- Title: "Production Delay"
- Message: "Production Order PO-003 is delayed by 2 hours"
- Entity: ProductionOrder
- Action URL: `/production/orders`

---

#### 4. createQualityAlertNotification()
```typescript
async function createQualityAlertNotification(
  productionOrderId: string,
  rejectionRate: number,
  threshold: number,
  tenantId: string
): Promise<string>
```

**Example:**
- Type: `warning`
- Title: "Quality Alert"
- Message: "High rejection rate in PO-005 (15% - above 10% threshold)"
- Entity: ProductionOrder
- Action URL: `/production/orders`

---

#### 5. createMaterialShortageNotification()
```typescript
async function createMaterialShortageNotification(
  productionOrderId: string,
  shortMaterials: Array<{materialCode: string, shortageQty: number}>,
  tenantId: string
): Promise<string>
```

---

#### 6. createProductionCompletedNotification()
```typescript
async function createProductionCompletedNotification(
  productionOrderId: string,
  producedQty: number,
  tenantId: string
): Promise<string>
```

**Example:**
- Type: `success`
- Title: "Production Completed"
- Message: "Production Order PO-001 completed. Produced: 1,000 units"
- Entity: ProductionOrder
- Action URL: `/production/orders`

---

## Integration Points

### 1. Inventory Management

**Location:** `app/(dashboard)/inventory/management/page.tsx`

**Trigger:** When inventory item falls below reorder level

**Code:**
```typescript
// In inventory update logic
if (newQty < item.reorderLevel) {
  await createLowStockNotification(
    item.materialCode,
    item.materialDescription,
    newQty,
    item.reorderLevel,
    tenantId
  );
}
```

---

### 2. Production Orders

**Location:** `app/api/production/orders/[id]/route.ts`

**Triggers:**
- Production delay detected
- Material shortage detected
- Production completed

**Code:**
```typescript
// Check for delays
const delayHours = calculateDelay(productionOrder);
if (delayHours > 0) {
  await createProductionDelayNotification(
    productionOrderId,
    delayHours,
    tenantId
  );
}

// Check for material shortages
if (shortMaterials.length > 0) {
  await createMaterialShortageNotification(
    productionOrderId,
    shortMaterials,
    tenantId
  );
}
```

---

### 3. Quality Inspection

**Location:** `app/api/quality/inspection/route.ts`

**Trigger:** When rejection rate exceeds threshold

**Code:**
```typescript
const rejectionRate = (failed / inspectedQty) * 100;
if (rejectionRate > 10) { // 10% threshold
  await createQualityAlertNotification(
    productionOrderId,
    rejectionRate,
    10,
    tenantId
  );
}
```

---

## UI Components

### 1. Header Notification Badge

**Location:** `components/layout/Header.tsx`

**Features:**
- Badge showing unread count
- Dropdown showing recent notifications
- "Mark all read" functionality
- "View All" link to notifications page

**Implementation:**
```typescript
const [notifications, setNotifications] = useState([]);
const [unreadCount, setUnreadCount] = useState(0);

useEffect(() => {
  fetchNotifications();
  const interval = setInterval(fetchNotifications, 30000); // Refresh every 30s
  return () => clearInterval(interval);
}, [session]);

const fetchNotifications = async () => {
  const response = await api.get(`/api/notifications?tenantId=${tenantId}&limit=10`);
  const data = await response.json();
  if (data.success) {
    setNotifications(data.data);
    setUnreadCount(data.unreadCount);
  }
};
```

---

### 2. Notifications Page

**Location:** `app/(dashboard)/notifications/page.tsx`

**Features:**
- List all notifications
- Filter by type (error, warning, info, success)
- Filter by read/unread status
- Mark as read/unread
- Delete notifications
- Navigate to related entity on click
- Pagination

**Layout:**
- Left sidebar: Filters
- Main area: Notification list
- Each notification: Type icon, title, message, time, actions

---

## User Preferences Integration

**Location:** Settings page preferences

**Integration:**
- Check user preferences before creating notifications
- Respect "Enable Notifications" setting
- Respect "Email Notifications" setting
- Respect "Low Stock Alerts" setting
- Respect "Production Alerts" setting

**Code:**
```typescript
// In notification service
const userPrefs = await getUserPreferences(userId, tenantId);
if (!userPrefs.notificationsEnabled) {
  return; // Don't create notification
}

if (type === 'error' && !userPrefs.lowStockAlerts) {
  return; // Don't create low stock alert
}

// Create notification
// If email notifications enabled, also send email
if (userPrefs.emailNotificationsEnabled) {
  await sendEmailNotification(notification);
}
```

---

## Real-Time Updates

### Current Approach: Polling

**Implementation:**
- Header component polls every 30 seconds
- Notifications page polls every 60 seconds
- Manual refresh button available

### Future Enhancement: WebSocket

**Potential Implementation:**
- WebSocket connection for real-time updates
- Server pushes notifications to clients
- Reduces polling overhead
- Better user experience

---

## Notification Types and Examples

### Error Notifications
- Low stock alerts
- Material shortages
- Critical production issues

### Warning Notifications
- Production delays
- Quality alerts (high rejection rate)
- Approaching deadlines

### Info Notifications
- Production started
- Order status changes
- System updates

### Success Notifications
- Production completed
- Quality passed
- Order approved

---

## Implementation Checklist

When implementation begins:

### Phase 1: Database & API
- [ ] Create notifications table
- [ ] Create GET /api/notifications endpoint
- [ ] Create PUT /api/notifications endpoint
- [ ] Create DELETE /api/notifications/[id] endpoint
- [ ] Test API endpoints

### Phase 2: Notification Service
- [ ] Create notification-service.ts
- [ ] Implement createNotification()
- [ ] Implement specific notification creators
- [ ] Test notification creation

### Phase 3: UI Components
- [ ] Update Header component
- [ ] Create Notifications page
- [ ] Implement notification dropdown
- [ ] Implement mark as read functionality
- [ ] Test UI components

### Phase 4: Integration
- [ ] Integrate with Inventory Management
- [ ] Integrate with Production Orders
- [ ] Integrate with Quality Inspection
- [ ] Integrate with User Preferences
- [ ] Test end-to-end flows

### Phase 5: Testing & Polish
- [ ] Unit tests
- [ ] Integration tests
- [ ] Manual testing
- [ ] Performance testing
- [ ] Documentation

---

## Estimated Implementation Time

**Total:** 6-8 hours

- Database & API: 2 hours
- Notification Service: 2 hours
- UI Components: 2 hours
- Integration: 1-2 hours
- Testing: 1 hour

---

## Future Enhancements

1. **Email Notifications**
   - Send email when notification created
   - Email digest (daily/weekly summary)

2. **Push Notifications**
   - Browser push notifications
   - Mobile app push notifications

3. **Notification Rules**
   - User-defined notification rules
   - Custom thresholds
   - Notification grouping

4. **Notification History**
   - Archive old notifications
   - Search functionality
   - Export notifications

5. **WebSocket Real-Time**
   - Replace polling with WebSocket
   - Instant notification delivery

---

## Notes

- Implementation is paused until further notice
- This design document should be reviewed before implementation
- All integration points should be tested thoroughly
- User preferences must be respected
- Performance should be considered (indexes, pagination, etc.)

---

**Last Updated:** 2024  
**Status:** Design Complete - Awaiting Implementation Approval


