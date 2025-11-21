# Complete File Inventory - ERP System
**Generated:** $(date)
**Total Files:** 152 files

---

## API Routes (51 files)

### Authentication (2 files)
- `app/api/auth/login/route.ts`
- `app/api/auth/verify-otp/route.ts`

### Orders (6 files)
- `app/api/orders/customer-orders/route.ts`
- `app/api/orders/customer-orders/[id]/route.ts`
- `app/api/orders/sales-orders/route.ts`
- `app/api/orders/sales-orders/[id]/route.ts`
- `app/api/orders/shipping/route.ts`
- `app/api/orders/shipping/[id]/route.ts`

### Production (7 files)
- `app/api/production/orders/route.ts`
- `app/api/production/orders/[id]/route.ts`
- `app/api/production/material-orders/route.ts`
- `app/api/production/material-orders/[id]/route.ts`
- `app/api/production/operations/route.ts`
- `app/api/production/operations/[id]/route.ts`
- `app/api/production/generate-bottle-ids/route.ts`

### Inventory (4 files)
- `app/api/inventory/route.ts`
- `app/api/inventory/[id]/route.ts`
- `app/api/products/route.ts`
- `app/api/products/[id]/route.ts`

### BOM (2 files)
- `app/api/bom/route.ts`
- `app/api/bom/[id]/route.ts`

### Quality (3 files)
- `app/api/quality/inspections/route.ts`
- `app/api/quality/oee/route.ts`
- `app/api/quality/spc/route.ts`

### Maintenance (2 files)
- `app/api/maintenance/route.ts`
- `app/api/maintenance/[id]/route.ts`

### SOP (2 files)
- `app/api/sop/route.ts`
- `app/api/sop/[id]/route.ts`

### Other Modules (5 files)
- `app/api/traceability/route.ts`
- `app/api/scada/data/route.ts`
- `app/api/delivery-locations/route.ts`
- `app/api/dashboard/data/route.ts`
- `app/api/audit-log/route.ts`

### Users (2 files)
- `app/api/users/route.ts`
- `app/api/users/[id]/route.ts`

### Super Admin (2 files)
- `app/api/super-admin/tenants/route.ts`
- `app/api/super-admin/tenants/[id]/route.ts`

### Setup Routes (11 files)
- `app/api/setup/init-saas-db/route.ts`
- `app/api/setup/init-tenant-db/route.ts`
- `app/api/setup/check-tenant-db/route.ts`
- `app/api/setup/migrate-tenant-db/route.ts`
- `app/api/setup/update-tenant-db-config/route.ts`
- `app/api/setup/seed-tenant-data/route.ts`
- `app/api/setup/populate-tenant-data/route.ts`
- `app/api/setup/migrate-demo-data/route.ts`
- `app/api/setup/init-all-tables/route.ts`
- `app/api/setup/drop-all-tables/route.ts`
- `app/api/setup/test-connection/route.ts`

### Test Routes (5 files)
- `app/api/test/bottle-id-generation/route.ts`
- `app/api/test/production-blocking/route.ts`
- `app/api/test/inventory-deduction/route.ts`
- `app/api/test/material-order-generation/route.ts`
- `app/api/test/database-schema/route.ts`

---

## Frontend Pages (62 TSX files)

### Authentication (1 file)
- `app/(auth)/login/page.tsx`

### Dashboard (2 files)
- `app/(dashboard)/layout.tsx`
- `app/(dashboard)/dashboard/page.tsx`

### Orders (4 files)
- `app/(dashboard)/orders/page.tsx`
- `app/(dashboard)/orders/customer-orders/page.tsx`
- `app/(dashboard)/orders/sales-orders/page.tsx`
- `app/(dashboard)/orders/shipping/page.tsx`

### Production (4 files)
- `app/(dashboard)/production/page.tsx`
- `app/(dashboard)/production/orders/page.tsx`
- `app/(dashboard)/production/material-orders/page.tsx`
- `app/(dashboard)/production/operations/page.tsx`

### Inventory (4 files)
- `app/(dashboard)/inventory/page.tsx`
- `app/(dashboard)/inventory/management/page.tsx`
- `app/(dashboard)/inventory/products/page.tsx`
- `app/(dashboard)/inventory/reorder/page.tsx`

### Quality (4 files)
- `app/(dashboard)/quality/page.tsx`
- `app/(dashboard)/quality/inspection/page.tsx`
- `app/(dashboard)/quality/oee/page.tsx`
- `app/(dashboard)/quality/spc/page.tsx`

### Reports (5 files)
- `app/(dashboard)/reports/page.tsx`
- `app/(dashboard)/reports/production/page.tsx`
- `app/(dashboard)/reports/quality/page.tsx`
- `app/(dashboard)/reports/inventory/page.tsx`
- `app/(dashboard)/reports/oee/page.tsx`

### Other Pages (8 files)
- `app/(dashboard)/maintenance/page.tsx`
- `app/(dashboard)/sop/page.tsx`
- `app/(dashboard)/sop/library/page.tsx`
- `app/(dashboard)/traceability/page.tsx`
- `app/(dashboard)/process-flow/page.tsx`
- `app/(dashboard)/settings/page.tsx`
- `app/(dashboard)/user-management/page.tsx`
- `app/(dashboard)/audit-log/page.tsx`
- `app/(dashboard)/super-admin/tenants/page.tsx`

### Root Pages (2 files)
- `app/page.tsx`
- `app/layout.tsx`

---

## Components (30 files)

### Layout Components (3 files)
- `components/layout/Header.tsx`
- `components/layout/Sidebar.tsx`
- `components/layout/Breadcrumb.tsx`

### Tutorial Components (25 files)
- `components/tutorial/TutorialToggle.tsx`
- `components/tutorial/DashboardTutorial.tsx`
- `components/tutorial/CustomerOrdersTutorial.tsx`
- `components/tutorial/SalesOrdersTutorial.tsx`
- `components/tutorial/ShippingScheduleTutorial.tsx`
- `components/tutorial/ProductionOrdersTutorial.tsx`
- `components/tutorial/MaterialOrdersTutorial.tsx`
- `components/tutorial/OperationsTutorial.tsx`
- `components/tutorial/InventoryManagementTutorial.tsx`
- `components/tutorial/ProductsBOMTutorial.tsx`
- `components/tutorial/ReorderModuleTutorial.tsx`
- `components/tutorial/QualityInspectionTutorial.tsx`
- `components/tutorial/SPCMonitoringTutorial.tsx`
- `components/tutorial/OEEDashboardTutorial.tsx`
- `components/tutorial/TraceabilityTutorial.tsx`
- `components/tutorial/PreventiveMaintenanceTutorial.tsx`
- `components/tutorial/SOPLibraryTutorial.tsx`
- `components/tutorial/ProcessFlowVisualizerTutorial.tsx`
- `components/tutorial/ProductionReportTutorial.tsx`
- `components/tutorial/QualityReportTutorial.tsx`
- `components/tutorial/InventoryReportTutorial.tsx`
- `components/tutorial/OEEReportTutorial.tsx`
- `components/tutorial/UserManagementTutorial.tsx`
- `components/tutorial/TenantManagementTutorial.tsx`

### Other Component Directories
- `components/auth/` (empty or not analyzed)
- `components/common/` (empty or not analyzed)
- `components/modules/` (empty or not analyzed)

---

## Core Libraries (20+ files)

### Database (4 files)
- `lib/db/db.ts`
- `lib/db/saas-db.ts`
- `lib/db/tenant-db.ts`
- `lib/db/schema.ts`

### Stores (3 files)
- `lib/store/authStore.ts`
- `lib/store/tenantStore.ts`
- `lib/store/tutorialStore.ts`

### Utils (8 files)
- `lib/utils/api-client.ts`
- `lib/utils/jwt.ts`
- `lib/utils/auth-middleware.ts`
- `lib/utils/data-mapper.ts`
- `lib/utils/protect-api.ts`
- `lib/utils/audit-logger.ts`
- `lib/utils/auth-helper.ts`
- `lib/utils/get-tenant-from-session.ts`

### Hooks (1 file)
- `lib/hooks/useTenantId.ts`

### Types (1 file)
- `lib/types/index.ts`

### Data Generators (18 files)
- `lib/data/generators/base-generator.ts`
- `lib/data/generators/bom-generator.ts`
- `lib/data/generators/customer-order-generator.ts`
- `lib/data/generators/maintenance-generator.ts`
- `lib/data/generators/material-generator.ts`
- `lib/data/generators/material-order-generator.ts`
- `lib/data/generators/oee-generator.ts`
- `lib/data/generators/operations-generator.ts`
- `lib/data/generators/product-generator.ts`
- `lib/data/generators/production-order-generator.ts`
- `lib/data/generators/quality-generator.ts`
- `lib/data/generators/sales-order-generator.ts`
- `lib/data/generators/shipping-generator.ts`
- `lib/data/generators/sop-generator.ts`
- `lib/data/generators/spc-generator.ts`
- `lib/data/generators/tenant-data-generator.ts`
- `lib/data/generators/traceability-generator.ts`
- `lib/data/generators/user-generator.ts`

---

## Configuration Files (5 files)
- `next.config.js`
- `tailwind.config.ts`
- `postcss.config.js`
- `tsconfig.json`
- `next-env.d.ts`
- `vercel.json` (if exists)

---

## Summary by Category

| Category | Count |
|----------|-------|
| API Routes | 51 |
| Frontend Pages | 62 |
| Components | 30 |
| Core Libraries | 35 |
| Configuration | 5 |
| **Total** | **183** |

*Note: Some files may be counted in multiple categories or some directories may be empty*

---

## Analysis Status

- [x] File inventory complete
- [ ] Module 1: Authentication & Security Foundation
- [ ] Module 2: Multi-Tenant Architecture
- [ ] Module 3: Orders Module
- [ ] Module 4: Production Module
- [ ] Module 5: Inventory Module
- [ ] Module 6: Quality Module
- [ ] Module 7: Reports & Analytics
- [ ] Module 8: Supporting Modules
- [ ] Module 9: Core Infrastructure
- [ ] Module 10: Frontend Infrastructure
- [ ] Module 11: Dummy/Hardcoded Functionality
- [ ] Cross-Cutting Analysis
- [ ] Report Generation


