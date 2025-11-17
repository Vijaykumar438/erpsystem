# 🔍 Comprehensive ERP System Audit

## Overview
This document tracks all pages, forms, CRUD operations, and API integrations to ensure consistency and completeness.

---

## 📋 Menu Structure & Pages

### 1. Dashboard (`/dashboard`)
- **Status**: ✅ Fixed
- **APIs Used**: 
  - `/api/orders/customer-orders?tenantId=...`
  - `/api/production/orders?tenantId=...`
  - `/api/inventory?tenantId=...`
  - `/api/quality/oee?tenantId=...`
  - `/api/products?tenantId=...`
- **CRUD Operations**: Read only (displays data)
- **Forms**: None
- **Product Dropdowns**: None (displays product names in tables)

---

### 2. Orders Module

#### 2.1 Customer Orders (`/orders/customer-orders`)
- **Status**: ✅ Fixed
- **APIs Used**:
  - GET `/api/orders/customer-orders?tenantId=...`
  - POST `/api/orders/customer-orders`
  - PUT `/api/orders/customer-orders/[id]?tenantId=...`
  - DELETE `/api/orders/customer-orders/[id]?tenantId=...`
  - GET `/api/products?tenantId=...`
  - GET `/api/delivery-locations?tenantId=...`
  - POST `/api/delivery-locations`
- **CRUD Operations**: ✅ Create, Read, Update, Delete
- **Forms**: 
  - Create/Edit Customer Order Form
    - Customer Name (Input)
    - Order Date (DatePicker)
    - Delivery Date (DatePicker)
    - Delivery Location (AutoComplete) ✅
    - Product (Select) ✅ Uses `/api/products`
    - Quantity (InputNumber)
    - Price (InputNumber, auto-filled from product)
    - Tax (InputNumber, in ₹)
    - Total (InputNumber, auto-calculated)
    - Payment Terms (Input)
    - Internal Notes (TextArea)
- **Product Dropdown**: ✅ Working - Uses same API as other pages

#### 2.2 Sales Orders (`/orders/sales-orders`)
- **Status**: ✅ Fixed
- **APIs Used**:
  - GET `/api/orders/sales-orders?tenantId=...`
  - POST `/api/orders/sales-orders`
  - PUT `/api/orders/sales-orders/[id]?tenantId=...`
  - DELETE `/api/orders/sales-orders/[id]?tenantId=...`
  - GET `/api/orders/customer-orders?tenantId=...`
  - GET `/api/products?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update, Delete
- **Forms**:
  - Create/Edit Sales Order Form
    - Customer Order (Select) ✅
    - Product (Select) ✅ Uses `/api/products`
    - Product Description (Input)
    - Quantity (InputNumber)
    - Due Date (DatePicker)
    - Manufacturing Plant (Select)
    - Transport Mode (Select)
    - Priority (Select)
    - Production Notes (TextArea)
- **Product Dropdown**: ✅ Fixed - Now uses same API

#### 2.3 Shipping (`/orders/shipping`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/orders/shipping?tenantId=...`
  - POST `/api/orders/shipping`
  - PUT `/api/orders/shipping/[id]?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update
- **Forms**:
  - Create/Edit Shipping Schedule Form
    - Sales Order (Select)
    - Dispatch Date (DatePicker)
    - Vehicle Number (Input)
    - Driver Name (Input)
    - Driver Contact (Input)
    - Quantity (InputNumber)
    - Destination (Input)
    - Shipping Notes (TextArea)
- **Product Dropdowns**: None (uses Sales Order which has product)

---

### 3. Production Module

#### 3.1 Production Orders (`/production/orders`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/production/orders?tenantId=...`
  - POST `/api/production/orders`
  - PUT `/api/production/orders/[id]?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update
- **Forms**:
  - Create/Edit Production Order Form
    - Sales Order (Select)
    - Product (Select) ✅ Uses `/api/products`
    - Planned Qty (InputNumber)
    - Produced Qty (InputNumber)
    - Good Count (InputNumber)
    - Reject Count (InputNumber)
    - Start Date (DatePicker)
    - End Date (DatePicker)
    - Tact Time (InputNumber)
    - Production Line (Input)
    - Priority (Select)
    - Notes (TextArea)
- **Product Dropdown**: ✅ Should work (needs verification)

#### 3.2 Material Orders (`/production/material-orders`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/production/material-orders?tenantId=...`
  - POST `/api/production/material-orders`
  - PUT `/api/production/material-orders/[id]?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update
- **Forms**:
  - Create/Edit Material Order Form
    - Production Order (Select)
    - Material Code (Select/Input)
    - Material Description (Input)
    - Quantity Required (InputNumber)
    - Quantity Issued (InputNumber)
    - Issue Date (DatePicker)
- **Product Dropdowns**: None (uses materials from inventory)

---

### 4. Inventory Module

#### 4.1 Products (`/inventory/products`)
- **Status**: ✅ Fixed
- **APIs Used**:
  - GET `/api/products?tenantId=...`
  - POST `/api/products`
  - PUT `/api/products/[id]?tenantId=...`
  - DELETE `/api/products/[id]?tenantId=...`
  - GET `/api/bom?tenantId=...`
  - POST `/api/bom`
  - GET `/api/inventory?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update, Delete
- **Forms**:
  - Create/Edit Product Form
    - Product Code (Input)
    - Product Name (Input)
    - Description (TextArea)
    - Standard Price (InputNumber)
    - Status (Select)
  - BOM Configuration Form
    - Product (Auto-selected)
    - Material Code (Select from inventory)
    - Quantity Per Unit (InputNumber)
- **Product Dropdowns**: None (this IS the product management page)

#### 4.2 Inventory Management (`/inventory/management`)
- **Status**: ✅ Fixed
- **APIs Used**:
  - GET `/api/inventory?tenantId=...`
  - POST `/api/inventory`
  - PUT `/api/inventory/[id]?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update
- **Forms**:
  - Create/Edit Inventory Form
    - Material Code (Input)
    - Material Description (Input)
    - Category (Select)
    - Unit of Measure (Select)
    - Available Quantity (InputNumber)
    - Reorder Level (InputNumber)
    - Supplier Name (Input)
    - Lead Time Days (InputNumber)
    - Cost Per Unit (InputNumber)
- **Product Dropdowns**: None (this is for materials, not products)

#### 4.3 Reorder (`/inventory/reorder`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: 
  - GET `/api/inventory?tenantId=...`
- **CRUD Operations**: Read only
- **Forms**: None
- **Product Dropdowns**: None

---

### 5. Quality Module

#### 5.1 Quality Inspection (`/quality/inspection`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/quality/inspections?tenantId=...`
  - POST `/api/quality/inspections`
- **CRUD Operations**: ✅ Create, Read
- **Forms**:
  - Create Quality Inspection Form
    - Production Order (Select)
    - Inspection Date (DatePicker)
    - Inspector (Input)
    - Inspected Qty (InputNumber)
    - Passed (InputNumber)
    - Failed (InputNumber)
    - Visual Defects (InputNumber)
    - Dimension Issues (InputNumber)
    - Weight Deviation (InputNumber)
    - Cap Defects (InputNumber)
    - Label Issues (InputNumber)
    - Other Defects (InputNumber)
    - Other Description (Input)
    - Remarks (TextArea)
    - Disposition (Select)
- **Product Dropdowns**: None (uses Production Order which has product)

#### 5.2 OEE Monitoring (`/quality/oee`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/quality/oee?tenantId=...`
- **CRUD Operations**: Read only
- **Forms**: None
- **Product Dropdowns**: None (displays product names in table)

#### 5.3 SPC Monitoring (`/quality/spc`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/quality/spc?tenantId=...`
- **CRUD Operations**: Read only
- **Forms**: None
- **Product Dropdowns**: None

---

### 6. Traceability (`/traceability`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/traceability?tenantId=...`
- **CRUD Operations**: Read only
- **Forms**: None
- **Product Dropdowns**: None (displays product codes)

---

### 7. Maintenance (`/maintenance`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/maintenance?tenantId=...`
  - POST `/api/maintenance`
  - PUT `/api/maintenance/[id]?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update
- **Forms**:
  - Create/Edit Maintenance Form
    - Equipment Name (Input)
    - Maintenance Type (Select)
    - Start Date (DatePicker)
    - End Date (DatePicker)
    - Estimated Duration (InputNumber)
    - Description (TextArea)
    - Assigned Technician (Input)
    - Status (Select)
- **Product Dropdowns**: None

---

### 8. SOP Library (`/sop/library`)
- **Status**: ⚠️ Needs Review
- **APIs Used**:
  - GET `/api/sop?tenantId=...`
  - POST `/api/sop`
- **CRUD Operations**: ✅ Create, Read
- **Forms**:
  - Upload SOP Form
    - SOP Code (Input)
    - Title (Input)
    - Category (Select)
    - Linked Entity (Input)
    - Version (Input)
    - File Upload
    - Description (TextArea)
- **Product Dropdowns**: None

---

### 9. Reports Module

#### 9.1 Production Reports (`/reports/production`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: Multiple (aggregates data)
- **CRUD Operations**: Read only
- **Forms**: Filters only
- **Product Dropdowns**: None

#### 9.2 Quality Reports (`/reports/quality`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: Multiple (aggregates data)
- **CRUD Operations**: Read only
- **Forms**: Filters only
- **Product Dropdowns**: None

#### 9.3 Inventory Reports (`/reports/inventory`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: Multiple (aggregates data)
- **CRUD Operations**: Read only
- **Forms**: Filters only
- **Product Dropdowns**: None

#### 9.4 OEE Reports (`/reports/oee`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: Multiple (aggregates data)
- **CRUD Operations**: Read only
- **Forms**: Filters only
- **Product Dropdowns**: None

---

### 10. Admin Module

#### 10.1 User Management (`/user-management`)
- **Status**: ✅ Fixed (SAAS-level)
- **APIs Used**:
  - GET `/api/users?tenantId=...`
  - POST `/api/users`
  - PUT `/api/users/[id]`
  - DELETE `/api/users/[id]`
- **CRUD Operations**: ✅ Create, Read, Update, Delete
- **Forms**:
  - Create/Edit User Form
    - Full Name (Input)
    - Email (Input)
    - Password (Input)
    - Role (Select)
    - Status (Select)
    - Tenant (Select, for super_admin)
- **Product Dropdowns**: None

#### 10.2 Tenant Management (`/super-admin/tenants`)
- **Status**: ✅ Fixed (SAAS-level)
- **APIs Used**:
  - GET `/api/super-admin/tenants`
  - POST `/api/super-admin/tenants`
  - PUT `/api/super-admin/tenants/[id]`
  - DELETE `/api/super-admin/tenants/[id]`
  - GET `/api/setup/test-connection?tenantId=...`
  - POST `/api/setup/init-tenant-db?tenantId=...`
- **CRUD Operations**: ✅ Create, Read, Update, Delete
- **Forms**:
  - Create/Edit Tenant Form
    - Tenant Name (Input)
    - Email (Input)
    - Contact Person (Input)
    - Phone (Input)
    - DB Host (Input)
    - DB Name (Input)
    - DB Username (Input)
    - DB Password (Input)
    - DB Port (InputNumber)
    - Status (Select)
- **Product Dropdowns**: None

#### 10.3 Settings (`/settings`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: TBD
- **CRUD Operations**: TBD
- **Forms**: TBD
- **Product Dropdowns**: None

#### 10.4 Audit Log (`/audit-log`)
- **Status**: ⚠️ Needs Review
- **APIs Used**: TBD
- **CRUD Operations**: Read only
- **Forms**: None
- **Product Dropdowns**: None

---

## 🔧 Common Patterns to Fix

### Pattern 1: API Client Usage
**Issue**: Some pages use `fetch()` directly instead of `api` client
**Fix**: Replace all `fetch()` with `api.get()`, `api.post()`, `api.put()`, `api.delete()`

### Pattern 2: Tenant ID Handling
**Issue**: Missing `tenantId` in API calls or not using `selectedTenantId` for super_admin
**Fix**: 
```typescript
const tenantId = session?.user?.role === 'super_admin' 
  ? selectedTenantId 
  : session?.user?.tenantId;

if (!tenantId) {
  message.warning('Please select a tenant');
  return;
}

const response = await api.get(`/api/endpoint?tenantId=${tenantId}`);
```

### Pattern 3: Product Dropdown Consistency
**Issue**: Product dropdowns not working in some forms
**Fix**: All product dropdowns should:
1. Use `fetchProducts()` that includes `tenantId`
2. Use same API: `/api/products?tenantId=${tenantId}`
3. Use same format: `{ value: p.productCode, label: \`${p.productName} (${p.productCode})\` }`

---

## ✅ Pages Fixed
1. ✅ Customer Orders
2. ✅ Sales Orders
3. ✅ Inventory Management
4. ✅ Products
5. ✅ User Management
6. ✅ Tenant Management

## ⚠️ Pages Needing Review
1. ⚠️ Shipping
2. ⚠️ Production Orders
3. ⚠️ Material Orders
4. ⚠️ Quality Inspection
5. ⚠️ OEE Monitoring
6. ⚠️ SPC Monitoring
7. ⚠️ Traceability
8. ⚠️ Maintenance
9. ⚠️ SOP Library
10. ⚠️ All Reports Pages
11. ⚠️ Settings
12. ⚠️ Audit Log
13. ⚠️ Reorder

---

## 📊 Summary Statistics
- **Total Pages**: 24
- **Pages Fixed**: 6
- **Pages Needing Review**: 18
- **Total Forms**: ~20
- **Total CRUD Operations**: ~50+
- **Product Dropdowns**: 3 (Customer Orders, Sales Orders, Production Orders)

---

## 🎯 Next Steps
1. Fix all remaining pages to use `api` client
2. Add `tenantId` to all API calls
3. Add `selectedTenantId` support for super_admin
4. Test all product dropdowns
5. Test all CRUD operations
6. Verify all forms work correctly

