# Comprehensive Tutorial System Plan for ERP Application

## Overview
Implement an interactive tutorial/onboarding system that provides detailed explanations for every page, feature, dropdown, and action in the ERP system. Users can toggle "Tutorial Mode" to see contextual help and step-by-step guidance.

---

## Architecture Design

### 1. **Global Tutorial State Management**
- **Location**: `lib/store/tutorialStore.ts`
- **Technology**: Zustand store
- **State**:
  ```typescript
  {
    isTutorialMode: boolean;
    currentPage: string;
    currentStep: number;
    completedTutorials: string[];
    showTutorialOverlay: boolean;
  }
  ```

### 2. **Tutorial Toggle Component**
- **Location**: `components/tutorial/TutorialToggle.tsx`
- **Placement**: Header (top right, next to notifications)
- **Features**:
  - Toggle switch: "Tutorial Mode ON/OFF"
  - Visual indicator when active
  - Remembers user preference (localStorage)

### 3. **Tutorial Overlay System**
- **Location**: `components/tutorial/TutorialOverlay.tsx`
- **Features**:
  - Overlay that dims the background
  - Highlight specific elements with tooltips
  - Step-by-step navigation (Next/Previous/Skip)
  - Progress indicator
  - Close/Dismiss button

### 4. **Tutorial Content System**
- **Location**: `lib/tutorials/` (directory with tutorial definitions)
- **Structure**: Each page has its own tutorial definition file
- **Format**: JSON/TypeScript objects with structured content

### 5. **Tutorial Content Structure**
```typescript
interface TutorialStep {
  id: string;
  target: string; // CSS selector or element ID
  title: string;
  description: string;
  details: string[];
  actions: string[];
  edgeCases: string[];
  dataSource?: {
    dropdown?: string;
    api?: string;
    table?: string;
  };
  position: 'top' | 'bottom' | 'left' | 'right' | 'center';
}
```

---

## Complete Menu Items & Tutorial Coverage

### **1. Dashboard** (`/dashboard`)
**Tutorial Steps:**
1. **Overview Card**: Explain what the dashboard shows
2. **KPI Cards**: Explain each metric (Orders, Production, OEE, Inventory)
3. **Production Trend Chart**: Explain the 4 lines (Planned, Produced, Good, Rejected)
4. **Top Products Section**: How products are ranked
5. **Low Stock Alerts**: What triggers alerts, how to resolve
6. **Recent Orders**: What orders are shown
7. **Active Production Orders**: Status tracking
8. **Auto-refresh**: How data updates (30s interval)

**Edge Cases:**
- What if no data exists?
- What if tenant is not selected (super admin)?
- What if API fails?

---

### **2. Orders Module**

#### **2.1 Customer Orders** (`/orders/customer-orders`)
**Tutorial Steps:**
1. **Page Purpose**: What customer orders are
2. **Table Columns**: Explain each column (Order ID, Customer, Product, Quantity, Status)
3. **Create Order Button**: How to create new orders
4. **Form Fields**:
   - Customer Name: Free text input
   - Product Code: Dropdown from Products table (`/api/products`)
   - Quantity: Number input
   - Price: Auto-calculated or manual
   - Tax: In Rupees (₹), not percentage
   - Delivery Location: 3-100 characters
   - Delivery Date: Date picker
5. **Status Workflow**: draft → submitted → approved → in_production → completed
6. **Edit/Delete Actions**: How to modify orders
7. **Filtering/Sorting**: Table capabilities

**Data Sources:**
- Products dropdown: `/api/products?tenantId=...`
- If empty: Add products in Product Master/BOM page

**Edge Cases:**
- No products available → Link to Product Master
- Invalid delivery location length
- Tax calculation errors

---

#### **2.2 Sales Orders** (`/orders/sales-orders`)
**Tutorial Steps:**
1. **Page Purpose**: Sales orders from customer orders
2. **Table Columns**: SO ID, Customer Order, Product, Quantity, Manufacturing Plant, Due Date, Priority, Status
3. **Create Sales Order**: From customer order
4. **Form Fields**:
   - Customer Order: Dropdown from Customer Orders (`/api/orders/customer-orders`)
   - Product: Auto-filled from customer order
   - Manufacturing Plant: Dropdown (Plant 1, Plant 2, etc.)
   - Due Date: Date picker
   - Priority: Dropdown (High, Normal, Low)
   - Transport Mode: Dropdown
5. **Status Workflow**: pending → approved → released → completed
6. **Auto-Approval**: When status changes to "released", auto-creates Production Order
7. **Approved By/Approval Date**: Auto-set when released

**Data Sources:**
- Customer Orders: `/api/orders/customer-orders?tenantId=...`
- If empty: Create customer orders first

**Edge Cases:**
- No customer orders available
- Production order auto-creation failure
- Material order generation

---

#### **2.3 Shipping Schedule** (`/orders/shipping`)
**Tutorial Steps:**
1. **Page Purpose**: Track shipments and deliveries
2. **Table Columns**: Shipping ID, Sales Order, Customer Order, Product, Quantity, Destination, Status
3. **Create Shipping**: Link to sales order
4. **Form Fields**:
   - Sales Order: Dropdown from Sales Orders (`/api/orders/sales-orders`)
   - Customer Order: Auto-filled
   - Product Code: Auto-filled
   - Expected Delivery Date: Date picker
   - Vehicle Number: Text input
   - Driver Name/Contact: Text inputs
   - Bottle IDs Shipped: Multi-select tags (from Traceability API)
   - Dispatch Now: Checkbox (auto-sets status to "in_transit")
5. **Status Workflow**: planned → in_transit → delivered
6. **Auto-timestamps**: `dispatched_at` and `delivered_at` auto-set

**Data Sources:**
- Sales Orders: `/api/orders/sales-orders?tenantId=...`
- Bottle IDs: `/api/traceability?tenantId=...`
- If empty: Create sales orders first

**Edge Cases:**
- No sales orders available
- No bottle IDs available (production not started)
- Delivery date in the past

---

### **3. Production Module**

#### **3.1 Production Orders** (`/production/orders`)
**Tutorial Steps:**
1. **Page Purpose**: Manage production orders
2. **Table Columns**: PO ID, Sales Order, Product, Planned Qty, Produced Qty, Status, Shift ID, Operator
3. **Create Production Order**: From sales order or manually
4. **Form Fields**:
   - Sales Order: Dropdown from Sales Orders (`/api/orders/sales-orders`)
   - Product: Auto-filled or manual selection
   - Planned Quantity: Number input
   - Production Schedule: Date range picker (Start/End)
   - TACT Time: Minutes input (decimal format, e.g., 0.5 = 30 seconds)
   - Priority: Dropdown
   - Shift ID: Dropdown (Shift A, B, C - static shifts)
   - Operator Name: Text input
   - Actual Cycle Time: Only when editing
   - Production Notes: Text area
5. **Status Workflow**: draft → scheduled → in_progress → quality_check → completed
6. **Auto-Material Orders**: When created, auto-generates Material Orders from BOM
7. **Production Blocking**: Cannot start if material shortages exist
8. **Material Shortage Detection**: Shows warnings

**Data Sources:**
- Sales Orders: `/api/orders/sales-orders?tenantId=...`
- Products: `/api/products?tenantId=...`
- BOM: `/api/bom?tenantId=...` (for auto-material generation)
- If empty: Create sales orders and products first

**Edge Cases:**
- No sales orders available
- No BOM configured → Material orders not generated
- Material shortages → Production blocked
- Invalid date ranges

---

#### **3.2 Material Orders** (`/production/material-orders`)
**Tutorial Steps:**
1. **Page Purpose**: Manage material requirements and issuance
2. **Table Columns**: MO ID, PO ID, Material, Unit, Required, Issued, Shortage, Status
3. **Auto-Generate Button**: Generate from Production Order
4. **Auto-Generate Modal**:
   - Production Order Dropdown: From Production Orders (`/api/production/orders`)
   - Filter: Only active orders (not completed/cancelled)
   - How it works: Explains BOM lookup, quantity calculation, shortage detection
5. **Manual Create**: Create material order manually
6. **Form Fields**:
   - Production Order: Dropdown
   - Material Code: Dropdown from Inventory (`/api/inventory`)
   - Material Name/Description: Auto-filled
   - Quantity Required: Number input
   - Unit of Measure: Auto-filled
7. **Issue Material**: Button to issue materials
8. **Auto-Inventory Deduction**: When issued, inventory is auto-deducted
9. **Shortage Detection**: Red highlighting, shortage flag
10. **Low Stock Recalculation**: After issue, recalculates low stock flags

**Data Sources:**
- Production Orders: `/api/production/orders?tenantId=...`
- Inventory: `/api/inventory?tenantId=...`
- If empty: Create production orders and inventory items first

**Edge Cases:**
- No production orders available
- No inventory items available → Link to Inventory Management
- Material shortage → Cannot issue
- Inventory deduction failure

---

#### **3.3 Operations** (`/production/operations`)
**Tutorial Steps:**
1. **Page Purpose**: Track individual operations/processes
2. **Table Columns**: Operation ID, Production Order, Station, Operator, Cycle Times, Status
3. **Create Operation**: Link to production order
4. **Form Fields**:
   - Production Order: Dropdown from Production Orders
   - Station ID: Text input
   - Operator Name: Text input
   - Start/End Time: DateTime pickers
   - Planned Cycle Time: Seconds
   - Actual Cycle Time: Seconds
   - Downtime Minutes: Number input
5. **Cycle Time Comparison**: Visual comparison chart
6. **Status Tracking**: active → completed

**Data Sources:**
- Production Orders: `/api/production/orders?tenantId=...`
- If empty: Create production orders first

**Edge Cases:**
- No production orders available
- Invalid time ranges
- Negative cycle times

---

### **4. Inventory Module**

#### **4.1 Inventory Management** (`/inventory/management`)
**Tutorial Steps:**
1. **Page Purpose**: Manage raw materials and inventory
2. **Table Columns**: Material Code, Description, Category, Available Qty, Reorder Level, Max Stock, Unit, Status
3. **Add Material Button**: Create new inventory item
4. **Form Fields**:
   - Material Code: Text input (unique)
   - Material Description: Text input
   - Category: Dropdown (Raw Material, Component, etc.)
   - Available Quantity: Number input
   - Reorder Level: Number input
   - Max Stock Level: Number input
   - Unit of Measure: Dropdown (kg, pcs, liters, etc.)
   - Supplier Name: Text input
   - Lead Time Days: Number input
   - Cost Per Unit: Number input
5. **Auto-Calculated Fields** (read-only):
   - Low Stock Flag: Auto-calculated (available <= reorder level)
   - Shortage Qty: Auto-calculated
   - Suggested Order Qty: Auto-calculated (max stock - available)
   - Consumption Rate: Auto-calculated from material order history (last 30 days)
6. **Low Stock Alerts**: Visual indicators (red/yellow tags)
7. **Edit/Delete Actions**: Modify inventory items
8. **Auto-Updates**: When material orders are issued, inventory auto-updates

**Data Sources:**
- All data from `/api/inventory?tenantId=...`
- Consumption rate calculated from `/api/production/material-orders`

**Edge Cases:**
- Duplicate material codes
- Negative quantities
- Reorder level > Max stock level
- Consumption rate calculation (no history)

---

#### **4.2 Product Master / BOM** (`/inventory/products`)
**Tutorial Steps:**
1. **Page Purpose**: Manage products and Bill of Materials
2. **Two Sections**: Products table and BOM Configuration
3. **Products Table**:
   - Product Code, Name, Description, Price, Status
   - BOM Items count
   - Actions: Edit, Delete, BOM button
4. **Add Product Form**:
   - Product Code: Text input (unique)
   - Product Name: Text input
   - Description: Text area
   - Standard Price: Number input
   - Status: Dropdown (active/inactive)
5. **BOM Configuration Modal**:
   - Current BOM Items Table: Shows all BOM items for selected product
   - Add BOM Item Form:
     - **Material Dropdown**: From Inventory (`/api/inventory`)
       - If empty: Warning banner with link to Inventory Management
       - Shows: Material Description (Material Code)
       - Searchable
     - Quantity Per Unit: Number input
     - Component Description: Auto-filled from inventory
     - Recipe ID: Optional text input
     - Effective Date: Date picker (optional)
     - Expiry Date: Date picker (optional)
     - Active Recipe: Checkbox
6. **Recipe Versioning**: 
   - Prevents overlapping active recipes
   - Date range validation
   - Active/inactive management
7. **BOM Auto-Generation**: When production order created, uses active BOM

**Data Sources:**
- Products: `/api/products?tenantId=...`
- BOM: `/api/bom?tenantId=...`
- Inventory: `/api/inventory?tenantId=...` (for Material dropdown)
- If empty: Add inventory items first

**Edge Cases:**
- No materials in inventory → Warning banner
- Overlapping active recipes → Error message
- Duplicate product codes
- Invalid date ranges

---

#### **4.3 Reorder Module** (`/inventory/reorder`)
**Tutorial Steps:**
1. **Page Purpose**: View and manage reorder suggestions
2. **Low Stock Items**: List of items below reorder level
3. **Shortage Items**: Items with shortages
4. **Suggested Orders**: Based on consumption rate and max stock
5. **Reorder Actions**: Create purchase orders or material orders

**Data Sources:**
- Inventory: `/api/inventory?tenantId=...`
- Material Orders: `/api/production/material-orders?tenantId=...`

**Edge Cases:**
- No low stock items
- Consumption rate not calculated yet

---

### **5. Quality Module**

#### **5.1 Quality Inspection** (`/quality/inspection`)
**Tutorial Steps:**
1. **Page Purpose**: Record quality inspections
2. **Table Columns**: Quality ID, Production Order, Bottle ID, Inspector, Passed/Failed, Result
3. **Create Inspection Form**:
   - Production Order: Dropdown from Production Orders
   - Bottle ID: AutoComplete from Traceability (`/api/traceability`)
   - Inspection Date: Date picker
   - Inspector: Text input
   - Inspected Quantity: Number input
   - Passed/Failed: Number inputs
   - Pass Rate: Auto-calculated
   - Quality Checks:
     - Cap Tightness: Dropdown
     - Ball Count: Number input
     - Ball Color Match: Checkbox
     - Leak Test: Dropdown
     - Visual Defects: Number input
     - Visual Defects Text: Text area
     - Dimension Issues: Number input
     - Weight Deviation: Number input
     - Cap Defects: Number input
     - Label Issues: Number input
     - Other Defects: Number input
     - Other Description: Text area
   - Inspection Result: Dropdown (Pass/Fail)
   - Rejection Reason: Text area (if failed)
   - Approved for Shipping: Checkbox
   - Remarks: Text area
   - Disposition: Dropdown
4. **Status**: completed (default)

**Data Sources:**
- Production Orders: `/api/production/orders?tenantId=...`
- Bottle IDs: `/api/traceability?tenantId=...`
- If empty: Create production orders and generate bottle IDs first

**Edge Cases:**
- No production orders available
- No bottle IDs available
- Invalid pass rate calculations

---

#### **5.2 SPC Monitoring** (`/quality/spc`)
**Tutorial Steps:**
1. **Page Purpose**: Statistical Process Control monitoring
2. **Control Charts**: X-bar, R-chart, etc.
3. **Table Columns**: SPC ID, Production Order, Parameter, UCL, LCL, Mean, Out of Control
4. **Control Limits**: Upper Control Limit (UCL), Lower Control Limit (LCL)
5. **Out of Control Detection**: Red dots on chart
6. **Control Chart Type**: X-bar, R-chart, etc.
7. **Data Points**: Shows process variation over time

**Data Sources:**
- SPC Data: `/api/quality/spc?tenantId=...`
- Production Orders: `/api/production/orders?tenantId=...`

**Edge Cases:**
- No SPC data available
- All points in control
- Multiple out-of-control points

---

#### **5.3 OEE Dashboard** (`/quality/oee`)
**Tutorial Steps:**
1. **Page Purpose**: Overall Equipment Effectiveness monitoring
2. **OEE Components**: Availability, Performance, Quality
3. **OEE Calculation**: Availability × Performance × Quality
4. **KPI Cards**: Average OEE, Availability, Performance, Quality
5. **Shift Filter**: Filter by Shift ID
6. **OEE Trend Chart**: 7-day trend
7. **Production Orders Table**: Linked OEE data
8. **Color Coding**: Green (≥85%), Yellow (70-84%), Red (<70%)

**Data Sources:**
- OEE Data: `/api/quality/oee?tenantId=...`
- Production Orders: `/api/production/orders?tenantId=...`
- SCADA Data: `/api/scada/data?tenantId=...` (for real-time data)

**Edge Cases:**
- No OEE data available
- No shifts available
- SCADA system not connected

---

### **6. Traceability** (`/traceability`)
**Tutorial Steps:**
1. **Page Purpose**: Track individual bottles through entire lifecycle
2. **Bottle ID Search**: Search by Bottle ID
3. **Timeline View**: Shows complete lifecycle
4. **Details Shown**:
   - Bottle ID: Unique identifier
   - Production Order: Link to production order
   - Materials Used: JSON array of material order IDs (clickable)
   - Production Date: When bottle was produced
   - Shift ID: Production shift
   - Operator Name: Who produced it
   - Quality Inspection: Link to inspection
   - Shipment Date: When shipped
   - Traceability Status: current status
5. **Materials Used Collapse**: Expandable list of material orders
6. **Timeline Steps**: Production Start → Quality Check → Shipped → Delivered

**Data Sources:**
- Traceability: `/api/traceability?tenantId=...`
- Production Orders: `/api/production/orders?tenantId=...`
- Material Orders: `/api/production/material-orders?tenantId=...`

**Edge Cases:**
- Bottle ID not found
- Incomplete traceability data
- Materials Used JSON parsing

---

### **7. Maintenance** (`/maintenance`)
**Tutorial Steps:**
1. **Page Purpose**: Preventive maintenance scheduling
2. **Table Columns**: Maintenance ID, Equipment, Type, Planned Dates, Actual Dates, Status
3. **Create Maintenance Form**:
   - Equipment ID: Text input
   - Equipment Name: Text input
   - Maintenance Type: Dropdown (Preventive, Corrective, etc.)
   - Planned Start Date: Date picker
   - Planned End Date: Date picker
   - Start Date: Date picker
   - End Date: Date picker
   - Estimated Duration: Number input (hours)
   - Description: Text area
   - Assigned Technician: Text input
   - Status: Dropdown
4. **Status Workflow**: scheduled → in_progress → completed
5. **Auto-Timestamps**:
   - `actual_start_date`: Auto-set when status → "in_progress"
   - `actual_end_date`: Auto-set when status → "completed"
   - `completed_at`: Auto-set when status → "completed"

**Data Sources:**
- Maintenance: `/api/maintenance?tenantId=...`

**Edge Cases:**
- Planned dates in the past
- End date before start date
- Status transitions

---

### **8. SOP Library** (`/sop/library`)
**Tutorial Steps:**
1. **Page Purpose**: Standard Operating Procedures library
2. **Table Columns**: SOP Code, Title, Category, Version, Status
3. **Upload SOP Form**:
   - SOP Code: Text input
   - Title: Text input
   - Category: Dropdown
   - Linked Entity: Text input (optional)
   - Version: Text input (default: 1.0)
   - File Name: Text input
   - File Path: Text input (or file upload)
   - File Size: Number input
   - Description: Text area
   - Status: Dropdown (active/inactive)
4. **File Management**: Upload, view, download SOPs
5. **Versioning**: Track SOP versions

**Data Sources:**
- SOPs: `/api/sop?tenantId=...`

**Edge Cases:**
- File upload failures
- Duplicate SOP codes
- Version conflicts

---

### **9. Process Flow** (`/process-flow`)
**Tutorial Steps:**
1. **Page Purpose**: Visualize order flow through system
2. **Flow Diagram**: Interactive nodes showing order progression
3. **Nodes**: Customer Order → Sales Order → Production Order → Material Orders → Quality → Shipping
4. **Status Colors**: Different colors for different statuses
5. **Clickable Nodes**: Click to view order details
6. **Progress Tracking**: Visual progress indicator

**Data Sources:**
- All order types from respective APIs

**Edge Cases:**
- Orders stuck in workflow
- Missing links between orders

---

### **10. Reports Module**

#### **10.1 Production Report** (`/reports/production`)
**Tutorial Steps:**
1. **Page Purpose**: Production analytics and reports
2. **Date Range Filter**: Select date range
3. **Metrics**: Total Orders, Completed, In Progress, Cancelled
4. **Charts**:
   - Daily Production Trend: Bar chart (Planned vs Produced)
   - Production by Product: Pie chart
   - Efficiency Trend: Line chart
5. **Export Options**: Download as PDF/Excel

**Data Sources:**
- Production Orders: `/api/production/orders?tenantId=...`

---

#### **10.2 Quality Report** (`/reports/quality`)
**Tutorial Steps:**
1. **Page Purpose**: Quality analytics
2. **Metrics**: Total Inspections, Pass Rate, Rejection Rate
3. **Charts**: Defect analysis, rejection reasons
4. **Date Range Filter**: Filter by date

**Data Sources:**
- Quality Inspections: `/api/quality/inspections?tenantId=...`

---

#### **10.3 Inventory Report** (`/reports/inventory`)
**Tutorial Steps:**
1. **Page Purpose**: Inventory analytics
2. **Metrics**: Total Items, Low Stock Count, Total Value
3. **Charts**: Stock levels, consumption trends
4. **Filters**: Category, status

**Data Sources:**
- Inventory: `/api/inventory?tenantId=...`

---

#### **10.4 OEE Report** (`/reports/oee`)
**Tutorial Steps:**
1. **Page Purpose**: OEE analytics
2. **Period Filter**: Last 7/30/90 days
3. **Metrics**: Average OEE, Availability, Performance, Quality
4. **Charts**: OEE trend, component breakdown, downtime analysis

**Data Sources:**
- OEE Data: `/api/quality/oee?tenantId=...`

---

### **11. Admin Modules**

#### **11.1 User Management** (`/user-management`)
**Tutorial Steps:**
1. **Page Purpose**: Manage users and roles
2. **Table Columns**: Name, Email, Role, Status, Actions
3. **Create User Form**:
   - Full Name: Text input
   - Email: Email input
   - Password: Password input (required for create)
   - Role: Dropdown (super_admin, tenant_admin, user)
   - Status: Dropdown (active/inactive)
4. **Edit User**: Can change password (optional field)
5. **Reset Password**: Modal to reset password (admin only)
6. **Delete User**: Cannot delete super_admin or self
7. **Role Permissions**: Explain each role's permissions

**Data Sources:**
- Users: `/api/users?tenantId=...` (SAAS-level, Neon DB)

**Edge Cases:**
- Cannot delete super_admin
- Cannot delete self
- Duplicate emails

---

#### **11.2 Settings** (`/settings`)
**Tutorial Steps:**
1. **Page Purpose**: System settings and configuration
2. **Settings Categories**: General, Notifications, Integrations
3. **Configuration Options**: Various system settings

**Data Sources:**
- Settings: Stored in database or config files

---

#### **11.3 Audit Log** (`/audit-log`)
**Tutorial Steps:**
1. **Page Purpose**: Track all system actions
2. **Table Columns**: Timestamp, User, Action, Entity, Details
3. **Filters**: Date range, user, action type
4. **Export**: Download audit logs

**Data Sources:**
- Audit Logs: From database

---

#### **11.4 Tenant Management** (Super Admin) (`/super-admin/tenants`)
**Tutorial Steps:**
1. **Page Purpose**: Manage tenants (multi-tenant system)
2. **Table Columns**: Tenant ID, Name, Status, Database Config, Actions
3. **Create Tenant Form**:
   - Tenant Name: Text input
   - Database Host: Text input
   - Database Port: Number input
   - Database Username: Text input
   - Database Password: Password input
   - Database Name: Text input
4. **Actions**:
   - View Details: Show full tenant info
   - Test Connection: Test MySQL connection
   - Create Schema: Initialize tenant database (20 tables)
   - Seed Data: Add initial product/inventory data
   - Manage Users: Navigate to user management
5. **Database Initialization**: Explains the 20-table schema
6. **Connection Testing**: Real-time connection validation

**Data Sources:**
- Tenants: `/api/super-admin/tenants` (SAAS-level, Neon DB)
- Database Setup: `/api/setup/init-tenant-db`
- Data Seeding: `/api/setup/seed-tenant-data`

**Edge Cases:**
- Invalid database credentials
- Connection timeout
- Schema creation failures
- Duplicate tenant IDs

---

## Implementation Plan

### **Phase 1: Core Infrastructure** (Week 1)
1. ✅ Create `lib/store/tutorialStore.ts` - Zustand store
2. ✅ Create `components/tutorial/TutorialToggle.tsx` - Toggle component
3. ✅ Create `components/tutorial/TutorialOverlay.tsx` - Overlay system
4. ✅ Create `components/tutorial/TutorialTooltip.tsx` - Tooltip component
5. ✅ Create `lib/tutorials/types.ts` - TypeScript interfaces
6. ✅ Add toggle to Header component

### **Phase 2: Tutorial Content System** (Week 1-2)
1. ✅ Create `lib/tutorials/` directory structure
2. ✅ Create tutorial definition files for each page:
   - `dashboard.ts`
   - `customer-orders.ts`
   - `sales-orders.ts`
   - `shipping.ts`
   - `production-orders.ts`
   - `material-orders.ts`
   - `operations.ts`
   - `inventory-management.ts`
   - `products-bom.ts`
   - `reorder.ts`
   - `quality-inspection.ts`
   - `spc.ts`
   - `oee.ts`
   - `traceability.ts`
   - `maintenance.ts`
   - `sop.ts`
   - `process-flow.ts`
   - `reports-production.ts`
   - `reports-quality.ts`
   - `reports-inventory.ts`
   - `reports-oee.ts`
   - `user-management.ts`
   - `settings.ts`
   - `audit-log.ts`
   - `tenant-management.ts`

### **Phase 3: Tutorial Integration** (Week 2)
1. ✅ Create `components/tutorial/TutorialProvider.tsx` - Context provider
2. ✅ Integrate tutorial system into dashboard layout
3. ✅ Add tutorial hooks: `useTutorial`, `useTutorialStep`
4. ✅ Create tutorial navigation (Next/Previous/Skip)

### **Phase 4: Page-Specific Tutorials** (Week 2-3)
1. ✅ Implement tutorials for each page
2. ✅ Add element highlighting
3. ✅ Add tooltips and explanations
4. ✅ Add data source explanations
5. ✅ Add edge case warnings

### **Phase 5: Advanced Features** (Week 3)
1. ✅ Progress tracking (localStorage)
2. ✅ Tutorial completion badges
3. ✅ Skip tutorial option
4. ✅ Tutorial search/filter
5. ✅ Export tutorial content

### **Phase 6: Testing & Refinement** (Week 4)
1. ✅ Test all tutorials
2. ✅ Fix positioning issues
3. ✅ Improve tooltip placement
4. ✅ Add animations
5. ✅ User feedback collection

---

## Technical Implementation Details

### **1. Tutorial Store Structure**
```typescript
interface TutorialState {
  isTutorialMode: boolean;
  currentPage: string;
  currentStep: number;
  totalSteps: number;
  completedTutorials: Set<string>;
  showOverlay: boolean;
  highlightedElement: string | null;
  
  // Actions
  toggleTutorialMode: () => void;
  startTutorial: (page: string) => void;
  nextStep: () => void;
  previousStep: () => void;
  skipTutorial: () => void;
  completeTutorial: (page: string) => void;
  highlightElement: (selector: string) => void;
  clearHighlight: () => void;
}
```

### **2. Tutorial Definition Example**
```typescript
// lib/tutorials/dashboard.ts
export const dashboardTutorial: TutorialDefinition = {
  page: '/dashboard',
  title: 'Dashboard Tutorial',
  description: 'Learn how to use the ERP Dashboard',
  steps: [
    {
      id: 'overview',
      target: '.dashboard-header',
      title: 'Dashboard Overview',
      description: 'The dashboard provides a real-time overview of your ERP system.',
      details: [
        'Shows KPIs: Orders, Production, OEE, Inventory',
        'Auto-refreshes every 30 seconds',
        'Data comes from multiple database tables',
      ],
      actions: [
        'Click on KPI cards to navigate to detailed pages',
        'Hover over charts for detailed tooltips',
      ],
      edgeCases: [
        'If no data: Shows empty state with helpful messages',
        'If tenant not selected (super admin): Shows tenant selection prompt',
      ],
      dataSource: {
        api: '/api/dashboard/data',
        tables: ['customer_orders', 'production_orders', 'inventory', 'oee_monitoring'],
      },
      position: 'bottom',
    },
    {
      id: 'kpi-cards',
      target: '.kpi-cards',
      title: 'KPI Cards',
      description: 'Key Performance Indicators show important metrics at a glance.',
      details: [
        'Inventory Items: Count of active inventory items',
        'Orders In Progress: Orders in submitted/approved/in_production status',
        'Production Active: Number of active production orders',
        'OEE (Live): Real-time Overall Equipment Effectiveness',
      ],
      position: 'right',
    },
    // ... more steps
  ],
};
```

### **3. Tutorial Overlay Component**
```typescript
// components/tutorial/TutorialOverlay.tsx
- Dims background (backdrop)
- Highlights target element with border/glow
- Shows tooltip with step information
- Navigation buttons (Previous/Next/Skip)
- Progress bar
- Close button
```

### **4. Integration Points**
- **Header**: Toggle switch
- **Layout**: Tutorial provider wrapper
- **Each Page**: Tutorial content definition
- **LocalStorage**: Save tutorial preferences and completion status

---

## User Experience Flow

1. **User clicks "Tutorial Mode" toggle** → System enters tutorial mode
2. **User navigates to any page** → Tutorial overlay appears automatically
3. **Step-by-step guidance** → Highlights elements, shows explanations
4. **User can navigate** → Next/Previous/Skip buttons
5. **Progress tracking** → Shows "Step X of Y"
6. **Completion** → Marks tutorial as complete, saves to localStorage
7. **Future visits** → Option to replay tutorial or skip

---

## Content Requirements for Each Tutorial

For every page, the tutorial should explain:

1. **Page Purpose**: What this page does
2. **Table/List Columns**: What each column means
3. **Form Fields**: 
   - What each field is for
   - Where data comes from (API endpoint)
   - What happens if dropdown is empty
   - How to add data if missing
4. **Actions/Buttons**: What each button does
5. **Workflows**: Step-by-step processes
6. **Edge Cases**: What can go wrong and how to handle
7. **Data Sources**: Which APIs/tables provide data
8. **Auto-calculations**: What fields are auto-calculated
9. **Status Workflows**: How statuses change
10. **Related Pages**: Links to related functionality

---

## Success Metrics

- ✅ All 25+ pages have comprehensive tutorials
- ✅ Every dropdown explains data source
- ✅ Every form field has explanation
- ✅ Every action has context
- ✅ Edge cases are documented
- ✅ User can complete tutorial in < 5 minutes per page
- ✅ Tutorial mode is toggleable and non-intrusive

---

## Next Steps

1. Review and approve this plan
2. Start Phase 1: Core Infrastructure
3. Create tutorial content for each page
4. Test and refine
5. Deploy and gather user feedback

---

**Estimated Total Implementation Time**: 3-4 weeks
**Priority**: High (Significant UX improvement)
**Complexity**: Medium-High (Requires careful UI/UX design)

