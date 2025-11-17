# Wondersys Digital Factory ERP - Complete Product Requirements Document (PRD)

## 📋 Document Information
- **Project Name:** Wondersys Digital Factory ERP
- **Version:** 1.0.0
- **Date:** November 17, 2024
- **Purpose:** Complete UI/UX specification for AI-assisted development using V0/Cursor
- **Target:** Fully functional demo with realistic data and workflows

---

## 🎯 Executive Summary

Wondersys ERP is a multi-tenant, web-based manufacturing ERP system designed for bottle production facilities. The system manages end-to-end operations from customer orders through production, quality control, and shipping, with real-time SCADA integration for production monitoring.

### Key Features
- **Multi-tenant Architecture:** Separate databases per tenant
- **Three User Levels:** Super Admin (Wondersys), Tenant Admin, Operators/Viewers
- **Complete Order-to-Cash Flow:** Customer Order → Sales → Production → Quality → Shipping
- **Real-time Production Tracking:** Mock SCADA simulator with live data updates
- **Comprehensive Traceability:** Unique Bottle ID tracking across lifecycle
- **OEE Dashboard:** Real-time Overall Equipment Effectiveness monitoring
- **Material Management:** Automated BOM-based material requirement calculation
- **Quality & SPC:** Statistical Process Control with control charts
- **Preventive Maintenance:** Production blocking during maintenance windows

---

## 🏗️ System Architecture Overview

### Technology Stack
```
Frontend:
- React 18+ with TypeScript
- Ant Design UI Components
- Tailwind CSS for custom styling
- Recharts for data visualization
- React Router for navigation
- Zustand for state management
- React Query for API calls

Backend (Simulated for Demo):
- JSON files simulating SQL database
- Mock API layer with realistic delays
- LocalStorage for session management

Database Structure:
- Tenant isolation via separate JSON data files
- Each tenant = separate data store
```

### User Roles & Access Matrix

| Feature/Screen | Super Admin | Tenant Admin | Operator | Viewer |
|----------------|-------------|--------------|----------|--------|
| Tenant Management | ✅ | ❌ | ❌ | ❌ |
| User Management (All Tenants) | ✅ | ❌ | ❌ | ❌ |
| User Management (Own Tenant) | ❌ | ✅ | ❌ | ❌ |
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Customer Orders (Create/Edit) | ✅ | ✅ | ✅ | ❌ |
| Customer Orders (View) | ✅ | ✅ | ✅ | ✅ |
| Sales Orders | ✅ | ✅ | ✅ | ✅ |
| Production Orders | ✅ | ✅ | ✅ | ✅ |
| Material Orders (Create/Approve) | ✅ | ✅ | ❌ | ❌ |
| Material Orders (View) | ✅ | ✅ | ✅ | ✅ |
| Inventory Management | ✅ | ✅ | ❌ | ❌ |
| Product Master / BOM | ✅ | ✅ | ❌ | ❌ |
| Quality Inspection | ✅ | ✅ | ✅ | ❌ |
| OEE Dashboard | ✅ | ✅ | ✅ | ✅ |
| SPC Monitoring | ✅ | ✅ | ✅ | ✅ |
| Traceability | ✅ | ✅ | ✅ | ✅ |
| Shipping | ✅ | ✅ | ✅ | ❌ |
| Maintenance | ✅ | ✅ | ❌ | ❌ |
| SOP Library | ✅ | ✅ | ✅ | ✅ |
| Reports | ✅ | ✅ | ✅ | ✅ |
| Settings | ✅ | ✅ | ❌ | ❌ |
| Audit Log | ✅ | ✅ | ❌ | ❌ |

---

## 🎨 UI/UX Design System

### Color Palette
```css
/* Primary Colors */
--primary: #1890ff;          /* Ant Design Blue - Primary actions */
--primary-hover: #40a9ff;    /* Hover state */
--primary-active: #096dd9;   /* Active state */

/* Status Colors */
--success: #52c41a;          /* Completed, Approved, Available */
--warning: #faad14;          /* Pending, Low Stock */
--error: #f5222d;            /* Failed, Critical, Rejected */
--info: #13c2c2;             /* Information, In Progress */

/* Neutral Colors */
--gray-50: #fafafa;          /* Background */
--gray-100: #f5f5f5;         /* Card background */
--gray-200: #e8e8e8;         /* Border */
--gray-400: #bfbfbf;         /* Disabled text */
--gray-600: #595959;         /* Secondary text */
--gray-800: #262626;         /* Primary text */

/* Semantic Colors */
--bg-primary: #ffffff;
--bg-secondary: #fafafa;
--text-primary: #262626;
--text-secondary: #595959;
--border: #d9d9d9;
```

### Typography
```css
/* Font Family */
font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;

/* Font Sizes */
--text-xs: 12px;      /* Table cells, labels */
--text-sm: 14px;      /* Body text, form inputs */
--text-base: 16px;    /* Default */
--text-lg: 18px;      /* Card titles */
--text-xl: 20px;      /* Section headings */
--text-2xl: 24px;     /* Page titles */
--text-3xl: 30px;     /* Dashboard metrics */

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Layout Structure
```
┌─────────────────────────────────────────────────────────────────┐
│ HEADER (64px height, fixed)                                     │
│ [Logo] Wondersys ERP    [Tenant▼] [Notifications 🔔3]  [User▼] │
└─────────────────────────────────────────────────────────────────┘
┌──────────┬──────────────────────────────────────────────────────┐
│ SIDEBAR  │ BREADCRUMB (48px height)                            │
│ (240px)  │ Home > Orders > Customer Orders                      │
│          ├──────────────────────────────────────────────────────┤
│ [MENU]   │                                                      │
│ • Home   │ MAIN CONTENT AREA                                   │
│ • Orders │ (Scrollable, padding: 24px)                         │
│   - Cust │                                                      │
│   - Sale │                                                      │
│ • Prod   │                                                      │
│ • Inv    │                                                      │
│ • Qual   │                                                      │
│ • Ship   │                                                      │
│ • Maint  │                                                      │
│ • SOP    │                                                      │
│ • Rpt    │                                                      │
│          │                                                      │
└──────────┴──────────────────────────────────────────────────────┘
```

### Sidebar Menu Structure
```
📊 Dashboard

📋 Orders
  ├─ Customer Orders
  ├─ Sales Orders
  └─ Shipping Schedule

🏭 Production
  ├─ Production Orders
  ├─ Material Orders
  └─ Operations & Performance

📦 Inventory
  ├─ Inventory Management
  ├─ Product Master / BOM
  └─ Reorder Module

✅ Quality
  ├─ Quality Inspection
  ├─ SPC Monitoring
  └─ OEE Dashboard

🔍 Traceability

🔧 Maintenance
  └─ Preventive Maintenance

📚 SOP Library

📈 Reports
  ├─ Production Report
  ├─ Quality Report
  ├─ Inventory Report
  └─ OEE Report

🎯 Process Flow

⚙️ Settings (Admin only)

👥 User Management (Admin only)

🏢 Tenant Management (Super Admin only)

📋 Audit Log (Admin only)
```

---

## 🔐 Authentication & User Management

### 1.1 Login Screen

**URL:** `/login`

**Layout:**
```
┌─────────────────────────────────────────────┐
│                                              │
│            [Wondersys Logo]                  │
│                                              │
│     Digital Factory ERP System               │
│                                              │
│  ┌─────────────────────────────────────┐   │
│  │  Email Address                      │   │
│  │  [________________________] *       │   │
│  │                                      │   │
│  │  Password                           │   │
│  │  [________________________] * 👁    │   │
│  │                                      │   │
│  │  [ ] Remember me    Forgot Password?│   │
│  │                                      │   │
│  │  [     Login      ]                 │   │
│  └─────────────────────────────────────┘   │
│                                              │
│  Need help? Contact: support@wondersys.com  │
│                                              │
└─────────────────────────────────────────────┘
```

**Fields & Validations:**

| Field | Type | Required | Validation | Error Messages |
|-------|------|----------|------------|----------------|
| Email | text | Yes | Email format | "Please enter a valid email address" |
| Password | password | Yes | Min 6 chars | "Password must be at least 6 characters" |
| Remember Me | checkbox | No | - | - |

**Interaction Flow:**

1. User enters email and password
2. Click "Login" button
3. Frontend validates:
   - Email format correct
   - Password not empty
4. API call: `POST /api/auth/login`
   ```json
   {
     "email": "admin@acmeplastics.com",
     "password": "Acme@123"
   }
   ```
5. Backend validates credentials
6. If valid → Show OTP verification modal
7. If invalid → Show error: "Invalid email or password"

**Error Scenarios:**
- Empty email: "Email is required"
- Invalid email format: "Please enter a valid email address"
- Empty password: "Password is required"
- Wrong credentials: "Invalid email or password. Please try again."
- Account locked: "Your account has been locked. Please contact administrator."
- Network error: "Unable to connect. Please check your internet connection."

---

### 1.2 OTP Verification Modal

**Appears after successful login credential validation**

**Layout:**
```
┌─────────────────────────────────────┐
│  🔒 Two-Factor Authentication      │
│                                     │
│  Enter the 6-digit code sent to    │
│  admin@acmeplastics.com            │
│                                     │
│  [ ][ ][ ][ ][ ][ ]                │
│                                     │
│  Code expires in: 02:47            │
│                                     │
│  Didn't receive? [Resend Code]    │
│                                     │
│  [Cancel]        [Verify]         │
└─────────────────────────────────────┘
```

**Interaction Flow:**

1. Modal appears automatically after login validation
2. User enters 6-digit OTP
3. Auto-submits when 6 digits entered OR click "Verify"
4. For demo: Hardcoded OTP = **123456** (always accepts)
5. API call: `POST /api/auth/verify-otp`
   ```json
   {
     "email": "admin@acmeplastics.com",
     "otp": "123456"
   }
   ```
6. Success → Redirect to Dashboard
7. Failure → Show error with attempt counter

**OTP Validation:**
- Must be exactly 6 digits
- Hardcoded: "123456" always succeeds
- Max 3 attempts
- After 3 failed attempts: "Too many failed attempts. Please contact support@wondersys.com"
- Timer: 3 minutes countdown

**Error Messages:**
- Wrong OTP (Attempt 1/3): "Invalid code. Please try again. 2 attempts remaining."
- Wrong OTP (Attempt 2/3): "Invalid code. Please try again. 1 attempt remaining."
- Wrong OTP (Attempt 3/3): "Too many failed attempts. Please contact support at support@wondersys.com"
- Expired OTP: "Code has expired. Please request a new code."

**Resend Code Flow:**
1. Click "Resend Code"
2. Button disabled for 30 seconds
3. Show success message: "New code sent to your email"
4. Reset timer to 3:00

---

### 1.3 Header Component (After Login)

**Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│ [Logo] Wondersys ERP    [Tenant▼] [🔔 3] [Process Flow] [👤▼] │
└────────────────────────────────────────────────────────────────┘
```

**Components:**

**1. Logo & Branding (Left)**
- Wondersys logo (40x40px)
- Text: "Wondersys ERP" (font-size: 18px, font-weight: 600)
- Clickable → Redirects to Dashboard

**2. Tenant Selector (Center-Left)** - Only visible to Super Admin
```
[🏢 AcmePlastics ▼]

Dropdown options:
┌─────────────────────────────┐
│ 🏢 AcmePlastics     [Active]│
│ 🏢 GlobalManufacturing      │
│ ──────────────────────────  │
│ ➕ Add New Tenant           │
└─────────────────────────────┘
```

**3. Notifications Bell (Center-Right)**
```
[🔔 3]  ← Badge shows unread count

Dropdown (320px width):
┌─────────────────────────────────────────┐
│ Notifications (3 unread)  [Mark all read]│
├─────────────────────────────────────────┤
│ 🔴 Low Stock Alert                      │
│ Ball-Orange below reorder level         │
│ 2 minutes ago                          │
├─────────────────────────────────────────┤
│ 🟡 Production Delay                     │
│ PO-003 delayed by 2 hours              │
│ 15 minutes ago                         │
├─────────────────────────────────────────┤
│ 🟢 Quality Alert                        │
│ High rejection rate in PO-005 (15%)    │
│ 1 hour ago                             │
├─────────────────────────────────────────┤
│ [View All Notifications]                │
└─────────────────────────────────────────┘
```

**Notification Types:**
- 🔴 Critical: Low stock (< 50% of reorder level)
- 🟡 Warning: Production delays, material shortages
- 🟢 Success: Order completed
- 🔵 Info: Maintenance scheduled
- 🟠 Quality: High rejection rates

**4. Process Flow Button**
```
[📊 Process Flow]
```
- Redirects to Process Flow Visualizer page
- Shows badge if any active production orders

**5. User Profile Dropdown (Right)**
```
[👤 John Doe ▼]

Dropdown:
┌──────────────────────────────┐
│ 👤 John Doe                  │
│ 📧 admin@acmeplastics.com    │
│ 🏷️ Tenant Admin              │
├──────────────────────────────┤
│ ⚙️ Settings                  │
│ 👤 Profile                   │
│ 🔔 Notifications             │
│ 📋 Audit Log                 │
├──────────────────────────────┤
│ 🚪 Logout                    │
└──────────────────────────────┘
```

**Logout Flow:**
1. Click "Logout"
2. Show confirmation: "Are you sure you want to logout?"
3. Clear session storage
4. Redirect to `/login`

---

## 📊 Dashboard (Home Screen)

### 2.1 Dashboard Overview

**URL:** `/dashboard`
**Access:** All Users

**Layout:**
```
┌────────────────────────────────────────────────────────────────┐
│ Dashboard                                    [Date Filter ▼]   │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌──────────┐│
│ │  📦         │ │  📋         │ │  🏭         │ │  ✅      ││
│ │  Inventory  │ │  Orders     │ │  Production │ │  OEE     ││
│ │  Items      │ │  In Progress│ │  Active     │ │          ││
│ │  245        │ │  23         │ │  8          │ │  87.5%   ││
│ │  ↑ 5%      │ │  ↓ 12%     │ │  ↑ 3%      │ │  ↑ 2.3%  ││
│ └─────────────┘ └─────────────┘ └─────────────┘ └──────────┘│
│                                                                 │
│ ┌─────────────────────────────┐ ┌──────────────────────────┐ │
│ │ 📈 Production Trend         │ │ 🍾 Top Products          │ │
│ │                             │ │                          │ │
│ │ [Line Chart - 7 days]       │ │ 1. BOTTLE-ORANGE-500ML  │ │
│ │                             │ │    2,450 units (35%)    │ │
│ │                             │ │ 2. BOTTLE-BLUE-500ML    │ │
│ │                             │ │    1,890 units (27%)    │ │
│ │                             │ │ 3. BOTTLE-GREEN-500ML   │ │
│ │                             │ │    1,340 units (19%)    │ │
│ └─────────────────────────────┘ └──────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────┐ ┌──────────────────────────┐ │
│ │ 🔴 Low Stock Alerts         │ │ 📦 Recent Orders         │ │
│ │                             │ │                          │ │
│ │ • Ball-Green (150/200) 🔴  │ │ CO-234 | AcmeCorp       │ │
│ │ • Cap-Green (150/200) 🔴   │ │ CO-235 | TechPlast      │ │
│ │ • Ball-Blue (280/200) 🟡   │ │ CO-236 | GlobalMfg      │ │
│ │                             │ │                          │ │
│ │ [View Reorder Module]       │ │ [View All Orders]       │ │
│ └─────────────────────────────┘ └──────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐│
│ │ ⏱️ Active Production Orders                                 ││
│ │                                                             ││
│ │ ┌─────────────────────────────────────────────────────────┐││
│ │ │ PO-ID  Product            Planned Progress  Status  ETA ││
│ │ ├─────────────────────────────────────────────────────────┤││
│ │ │ PO-015 BOTTLE-ORANGE-500 1000    850/1000  85% ▓▓▓▓▓░ 2h││
│ │ │ PO-016 BOTTLE-BLUE-500   500     320/500   64% ▓▓▓▓░░ 4h││
│ │ │ PO-017 BOTTLE-GREEN-500  750     125/750   17% ▓▓░░░░ 8h││
│ │ └─────────────────────────────────────────────────────────┘││
│ │                                                             ││
│ └─────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────┘
```

**Date Filter Options:**
```
[📅 Last 7 Days ▼]

Dropdown:
├─ Today
├─ Yesterday
├─ Last 7 Days  ← Default
├─ Last 30 Days
├─ This Month
├─ Last Month
├─ Custom Range → Opens date picker
```

---

### 2.2 KPI Cards (Top Row)

**Card 1: Inventory Items**
```json
{
  "title": "Inventory Items",
  "value": 245,
  "unit": "items",
  "trend": "+5%",
  "trendDirection": "up",
  "icon": "📦",
  "color": "#52c41a",
  "description": "Total materials in stock",
  "clickAction": "Navigate to Inventory Management"
}
```

**Calculation:**
- Count of all materials in Inventory table where AvailableQty > 0

**Card 2: Orders In Progress**
```json
{
  "title": "Orders In Progress",
  "value": 23,
  "unit": "orders",
  "trend": "-12%",
  "trendDirection": "down",
  "icon": "📋",
  "color": "#1890ff",
  "description": "Active customer orders",
  "clickAction": "Navigate to Customer Orders"
}
```

**Calculation:**
- Count of Customer Orders where Status IN ('Submitted', 'Approved', 'In Production')

**Card 3: Production Active**
```json
{
  "title": "Production Active",
  "value": 8,
  "unit": "orders",
  "trend": "+3%",
  "trendDirection": "up",
  "icon": "🏭",
  "color": "#13c2c2",
  "description": "Currently producing",
  "clickAction": "Navigate to Production Orders"
}
```

**Calculation:**
- Count of Production Orders where Status = 'In Progress'

**Card 4: OEE**
```json
{
  "title": "Overall Equipment Effectiveness",
  "value": 87.5,
  "unit": "%",
  "trend": "+2.3%",
  "trendDirection": "up",
  "icon": "✅",
  "color": "#52c41a",
  "description": "Average OEE today",
  "clickAction": "Navigate to OEE Dashboard"
}
```

**Calculation:**
- Average of OEE.OEEValue for all records in selected date range

**Color Coding for Trends:**
- Up arrow (↑) + Green: Positive trend
- Down arrow (↓) + Red: Negative trend
- Neutral (→) + Gray: No change

---

### 2.3 Production Trend Chart

**Chart Type:** Line Chart (Recharts)

**Data Structure:**
```json
{
  "chartData": [
    { "date": "Nov 11", "planned": 1200, "produced": 1150, "good": 1100, "rejected": 50 },
    { "date": "Nov 12", "planned": 1500, "produced": 1480, "good": 1420, "rejected": 60 },
    { "date": "Nov 13", "planned": 1300, "produced": 1250, "good": 1200, "rejected": 50 },
    { "date": "Nov 14", "planned": 1400, "produced": 1390, "good": 1350, "rejected": 40 },
    { "date": "Nov 15", "planned": 1600, "produced": 1550, "good": 1500, "rejected": 50 },
    { "date": "Nov 16", "planned": 1800, "produced": 1750, "good": 1680, "rejected": 70 },
    { "date": "Nov 17", "planned": 1700, "produced": 850, "good": 820, "rejected": 30 }
  ]
}
```

**Chart Configuration:**
- X-axis: Date
- Y-axis: Quantity
- Lines:
  - Planned (Dashed, Gray, #bfbfbf)
  - Produced (Solid, Blue, #1890ff)
  - Good (Solid, Green, #52c41a)
  - Rejected (Solid, Red, #f5222d)
- Legend: Bottom
- Tooltip: Show all values on hover
- Grid: Horizontal lines only

---

### 2.4 Top Products Widget

**Data Structure:**
```json
{
  "topProducts": [
    {
      "rank": 1,
      "productCode": "BOTTLE-ORANGE-500ML",
      "productName": "Orange Bottle 500ml",
      "quantity": 2450,
      "percentage": 35,
      "trend": "up"
    },
    {
      "rank": 2,
      "productCode": "BOTTLE-BLUE-500ML",
      "productName": "Blue Bottle 500ml",
      "quantity": 1890,
      "percentage": 27,
      "trend": "stable"
    },
    {
      "rank": 3,
      "productCode": "BOTTLE-GREEN-500ML",
      "productName": "Green Bottle 500ml",
      "quantity": 1340,
      "percentage": 19,
      "trend": "up"
    }
  ]
}
```

**Display:**
```
🥇 1. BOTTLE-ORANGE-500ML
      2,450 units (35%) ↑

🥈 2. BOTTLE-BLUE-500ML
      1,890 units (27%) →

🥉 3. BOTTLE-GREEN-500ML
      1,340 units (19%) ↑
```

**Calculation:**
- Sum ProductionOrder.ProducedQty GROUP BY ProductCode
- For selected date range
- Order by total DESC
- Take top 3

---

### 2.5 Low Stock Alerts Widget

**Data Structure:**
```json
{
  "lowStockItems": [
    {
      "materialCode": "MAT-BALL-GRN",
      "materialName": "Ball-Green",
      "availableQty": 150,
      "reorderLevel": 200,
      "percentage": 75,
      "severity": "critical",
      "color": "#f5222d"
    },
    {
      "materialCode": "MAT-CAP-GRN",
      "materialName": "Cap-Green",
      "availableQty": 150,
      "reorderLevel": 200,
      "percentage": 75,
      "severity": "critical",
      "color": "#f5222d"
    },
    {
      "materialCode": "MAT-BALL-BLU",
      "materialName": "Ball-Blue",
      "availableQty": 280,
      "reorderLevel": 200,
      "percentage": 140,
      "severity": "warning",
      "color": "#faad14"
    }
  ]
}
```

**Display:**
```
🔴 Ball-Green (150/200) - 75% stock
🔴 Cap-Green (150/200) - 75% stock
🟡 Ball-Blue (280/200) - Adequate

[View Reorder Module]  ← Button
```

**Severity Levels:**
- 🔴 Critical: AvailableQty < (ReorderLevel * 0.5) - Red
- 🟡 Warning: AvailableQty < ReorderLevel - Orange
- 🟢 Adequate: AvailableQty >= ReorderLevel - Green

**Calculation:**
- Query Inventory WHERE AvailableQty < ReorderLevel
- Order by (AvailableQty / ReorderLevel) ASC
- Take top 5

---

### 2.6 Recent Orders Widget

**Data Structure:**
```json
{
  "recentOrders": [
    {
      "orderId": "CO-234",
      "customerName": "AcmeCorp",
      "orderDate": "2024-11-17T10:30:00Z",
      "status": "Approved",
      "totalValue": 15000,
      "badge": "success"
    },
    {
      "orderId": "CO-235",
      "customerName": "TechPlast Industries",
      "orderDate": "2024-11-17T09:15:00Z",
      "status": "In Production",
      "totalValue": 22000,
      "badge": "processing"
    },
    {
      "orderId": "CO-236",
      "customerName": "GlobalMfg Ltd",
      "orderDate": "2024-11-17T08:45:00Z",
      "status": "Pending",
      "totalValue": 18500,
      "badge": "warning"
    }
  ]
}
```

**Display:**
```
┌────────────────────────────────────────┐
│ CO-234 | AcmeCorp          [Approved] │
│ $15,000 | 2 hours ago                 │
├────────────────────────────────────────┤
│ CO-235 | TechPlast     [In Production]│
│ $22,000 | 3 hours ago                 │
├────────────────────────────────────────┤
│ CO-236 | GlobalMfg Ltd     [Pending]  │
│ $18,500 | 4 hours ago                 │
└────────────────────────────────────────┘

[View All Orders]
```

**Calculation:**
- SELECT * FROM CustomerOrder ORDER BY OrderDate DESC LIMIT 5

---

### 2.7 Active Production Orders Widget

**Data Structure:**
```json
{
  "activeProduction": [
    {
      "productionOrderId": "PO-015",
      "productCode": "BOTTLE-ORANGE-500ML",
      "productName": "Orange Bottle 500ml",
      "plannedQty": 1000,
      "producedQty": 850,
      "progressPercentage": 85,
      "status": "In Progress",
      "estimatedCompletion": "2024-11-17T16:30:00Z",
      "remainingHours": 2
    },
    {
      "productionOrderId": "PO-016",
      "productCode": "BOTTLE-BLUE-500ML",
      "productName": "Blue Bottle 500ml",
      "plannedQty": 500,
      "producedQty": 320,
      "progressPercentage": 64,
      "status": "In Progress",
      "estimatedCompletion": "2024-11-17T18:45:00Z",
      "remainingHours": 4
    }
  ]
}
```

**Display with Progress Bars:**
```
┌───────────────────────────────────────────────────────────┐
│ PO-ID  │ Product           │ Progress  │ Status  │ ETA   │
├───────────────────────────────────────────────────────────┤
│ PO-015 │ BOTTLE-ORANGE-500 │ 850/1000  │ ⚡      │ 2h    │
│        │                   │ ▓▓▓▓▓░░░ 85%        │       │
├───────────────────────────────────────────────────────────┤
│ PO-016 │ BOTTLE-BLUE-500   │ 320/500   │ ⚡      │ 4h    │
│        │                   │ ▓▓▓▓░░░░ 64%        │       │
└───────────────────────────────────────────────────────────┘
```

**Progress Bar Colors:**
- 0-33%: Red (#f5222d)
- 34-66%: Orange (#faad14)
- 67-100%: Green (#52c41a)

**Calculation:**
- SELECT * FROM ProductionOrder WHERE Status = 'In Progress'
- ORDER BY StartDate DESC

---

## 🏢 Super Admin Module

### 3.1 Tenant Management Screen

**URL:** `/super-admin/tenants`
**Access:** Super Admin Only

**Page Title:** Tenant Management

**Action Buttons (Top Right):**
```
[🔍 Search...] [Filter ▼] [+ Add Tenant]
```

**Main Table:**
```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│ Tenant ID │ Name              │ Email            │ Created    │ Status │ Users │ ⚙️  │
├──────────────────────────────────────────────────────────────────────────────────────┤
│ TNT-001   │ AcmePlastics      │admin@acme.com    │ 2024-10-15 │ ✅    │ 4     │ ⋮   │
│ TNT-002   │ GlobalManufacturing│admin@global.com │ 2024-11-01 │ ✅    │ 2     │ ⋮   │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

**Table Columns:**

| Column | Width | Sortable | Filterable | Description |
|--------|-------|----------|------------|-------------|
| Tenant ID | 120px | Yes | Yes | Auto-generated: TNT-XXX |
| Name | 200px | Yes | Yes | Company/tenant name |
| Email | 200px | Yes | Yes | Primary contact email |
| Created Date | 120px | Yes | Yes | Date format: YYYY-MM-DD |
| Status | 100px | No | Yes | Active/Inactive badge |
| Users | 80px | Yes | No | Count of users in tenant |
| Actions | 60px | No | No | Dropdown menu (⋮) |

**Actions Dropdown (⋮):**
```
├─ 👁️ View Details
├─ ✏️ Edit Tenant
├─ 👥 Manage Users
├─ 🔌 Test DB Connection
├─ 🗑️ Delete Tenant (Red color)
```

**Status Badges:**
- ✅ Active: Green badge (#52c41a)
- ⏸️ Inactive: Gray badge (#bfbfbf)

---

### 3.2 Add Tenant Modal

**Triggered by:** Click "[+ Add Tenant]" button

**Modal Size:** 800px width

**Layout:**
```
┌────────────────────────────────────────────────────────────┐
│ Add New Tenant                                       [✕]   │
├────────────────────────────────────────────────────────────┤
│                                                             │
│ Basic Information                                           │
│ ──────────────────────────────────────────────────────────│
│                                                             │
│ Tenant Name *                                              │
│ [_______________________________________________]          │
│                                                             │
│ Primary Contact Email *                                    │
│ [_______________________________________________]          │
│                                                             │
│ Contact Person Name                                        │
│ [_______________________________________________]          │
│                                                             │
│ Phone Number                                               │
│ [_______________________________________________]          │
│                                                             │
│ Database Configuration                                      │
│ ──────────────────────────────────────────────────────────│
│                                                             │
│ Database Host/IP *                                         │
│ [_______________________________________________]          │
│                                                             │
│ Database Name *                                            │
│ [_______________________________________________]          │
│                                                             │
│ Database Username *                                        │
│ [_______________________________________________]          │
│                                                             │
│ Database Password *                                        │
│ [_______________________________________________] 👁️       │
│                                                             │
│ [ ] Test connection before saving                          │
│                                                             │
│ Status                                                      │
│ ○ Active  ○ Inactive                                       │
│                                                             │
├────────────────────────────────────────────────────────────┤
│                              [Cancel]  [Create Tenant]     │
└────────────────────────────────────────────────────────────┘
```

**Field Specifications:**

| Field | Type | Required | Validation | Default |
|-------|------|----------|------------|---------|
| Tenant Name | text | Yes | 3-100 chars, alphanumeric + spaces | - |
| Email | email | Yes | Valid email format | - |
| Contact Person | text | No | 3-100 chars | - |
| Phone | tel | No | 10-15 digits | - |
| DB Host | text | Yes | Valid IP or hostname | localhost |
| DB Name | text | Yes | Alphanumeric, no spaces | - |
| DB Username | text | Yes | 3-50 chars | - |
| DB Password | password | Yes | Min 8 chars | - |
| Status | radio | Yes | Active/Inactive | Active |

**Validation Rules:**

1. **Tenant Name:**
   - Required
   - Min 3, Max 100 characters
   - Unique (check against existing tenants)
   - Error: "Tenant name already exists"

2. **Email:**
   - Required
   - Valid email format
   - Unique
   - Error: "Email already registered"

3. **Database Configuration:**
   - All fields required
   - Test connection validates before save
   - Error: "Unable to connect to database. Please check configuration."

**Interaction Flow:**

1. User clicks "+ Add Tenant"
2. Modal opens with empty form
3. User fills in required fields
4. If "Test connection" checked:
   - Click "Create Tenant"
   - Show loading spinner
   - Attempt DB connection
   - If success: Proceed to create
   - If fail: Show error, don't create
5. If not checked: Create directly
6. API call: `POST /api/super-admin/tenants`
   ```json
   {
     "tenantName": "AcmePlastics",
     "email": "admin@acmeplastics.com",
     "contactPerson": "John Doe",
     "phone": "+1234567890",
     "dbConfig": {
       "host": "192.168.1.100",
       "database": "acme_erp_db",
       "username": "acme_admin",
       "password": "SecurePass@123"
     },
     "status": "active"
   }
   ```
7. Success response:
   ```json
   {
     "success": true,
     "tenantId": "TNT-003",
     "message": "Tenant created successfully"
   }
   ```
8. Show success notification: "Tenant 'AcmePlastics' created successfully"
9. Close modal
10. Refresh tenant table
11. Auto-navigate to "Manage Users" for new tenant

**Error Handling:**
- Duplicate tenant name: "Tenant name 'AcmePlastics' already exists"
- Duplicate email: "Email 'admin@acme.com' is already registered"
- DB connection failed: "Unable to connect to database at 192.168.1.100. Please verify configuration."
- Network error: "Failed to create tenant. Please try again."

---

### 3.3 Manage Users (Per Tenant)

**URL:** `/super-admin/tenants/:tenantId/users`
**Access:** Super Admin

**Page Layout:**
```
┌────────────────────────────────────────────────────────────────────┐
│ ← Back to Tenants                                                  │
│                                                                     │
│ Manage Users - AcmePlastics                                        │
│                                                                     │
│ [🔍 Search...] [Filter by Role ▼] [+ Add User]                   │
│                                                                     │
│ ┌─────────────────────────────────────────────────────────────────┐│
│ │ Name         │ Email             │ Role       │ Status │ ⚙️     ││
│ ├─────────────────────────────────────────────────────────────────┤│
│ │ John Doe     │ admin@acme.com    │ Admin      │ ✅    │ ⋮      ││
│ │ Jane Smith   │ operator1@acme.com│ Operator   │ ✅    │ ⋮      ││
│ │ Bob Johnson  │ operator2@acme.com│ Operator   │ ✅    │ ⋮      ││
│ │ Alice Brown  │ viewer@acme.com   │ Viewer     │ ⏸️    │ ⋮      ││
│ └─────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────┘
```

**Actions Dropdown (⋮):**
```
├─ ✏️ Edit User
├─ 🔑 Reset Password
├─ ⏸️ Deactivate User (or ✅ Activate if inactive)
├─ 🗑️ Delete User (Red)
```

---

### 3.4 Add User Modal (Super Admin)

**Layout:**
```
┌──────────────────────────────────────────────┐
│ Add User to AcmePlastics               [✕]  │
├──────────────────────────────────────────────┤
│                                               │
│ Full Name *                                  │
│ [_____________________________]             │
│                                               │
│ Email Address *                              │
│ [_____________________________]             │
│                                               │
│ Role *                                       │
│ [▼ Select Role           ]                  │
│   ├─ Tenant Admin                            │
│   ├─ Operator                                │
│   └─ Viewer                                  │
│                                               │
│ Password *                                   │
│ [_____________________________] 👁️          │
│ ℹ️ Min 8 characters, 1 uppercase, 1 number  │
│                                               │
│ Confirm Password *                           │
│ [_____________________________] 👁️          │
│                                               │
│ [ ] Send welcome email with credentials      │
│                                               │
│ Status                                       │
│ ○ Active  ○ Inactive                         │
│                                               │
├──────────────────────────────────────────────┤
│                     [Cancel]  [Add User]     │
└──────────────────────────────────────────────┘
```

**Field Validations:**

| Field | Validation | Error Message |
|-------|------------|---------------|
| Full Name | 3-100 chars | "Name must be 3-100 characters" |
| Email | Valid format, unique | "Email already exists" |
| Role | Required selection | "Please select a role" |
| Password | Min 8, 1 uppercase, 1 number, 1 special | "Password must contain at least 8 characters, 1 uppercase, 1 number, and 1 special character" |
| Confirm Password | Must match password | "Passwords do not match" |

**API Call:**
```json
POST /api/super-admin/tenants/:tenantId/users

{
  "fullName": "John Doe",
  "email": "admin@acmeplastics.com",
  "role": "tenant_admin",
  "password": "Acme@123",
  "sendWelcomeEmail": true,
  "status": "active"
}
```

**Success Response:**
```json
{
  "success": true,
  "userId": "USR-001",
  "message": "User added successfully",
  "credentials": {
    "email": "admin@acmeplastics.com",
    "tempPassword": "Acme@123",
    "otp": "123456"
  }
}
```

---

This is getting quite long. Let me continue in the next file with the detailed specifications for:
- Customer Orders
- Sales Orders
- Production Orders
- Material Orders
- Inventory Management
- Product Master/BOM
- Quality, OEE, SPC
- Traceability
- Reports
- And all remaining modules

Should I continue creating the remaining sections?
