# Wondersys ERP - Complete Documentation

> **Comprehensive technical and non-technical handover documentation with detailed Mermaid diagrams**

## 📚 Documentation Index

### 🏗️ Architecture & Overview
- **[00 - Architecture Overview](./00-architecture-overview.md)** - Complete E2E application flow, system architecture, data flow, and integration points

### 🔐 Authentication & Authorization
- **[01 - Authentication](./01-authentication.md)** - Login flow, OTP verification, JWT tokens, session management, role-based access control

### 📦 Orders Module
- **[02.1 - Customer Orders](./02-orders/customer-orders.md)** - Customer order creation, status transitions, data flow
- **[02.2 - Sales Orders](./02-orders/sales-orders.md)** - Sales order management, auto-production order creation, approval workflow
- **[02.3 - Shipping](./02-orders/shipping.md)** - Shipping schedules, dispatch tracking, delivery management

### 🏭 Production Module
- **[03.1 - Production Orders](./03-production/production-orders.md)** - Production order lifecycle, status transitions, production blocking
- **[03.2 - Material Orders](./03-production/material-orders.md)** - Material order generation, inventory deduction, shortage detection
- **[03.3 - Operations](./03-production/operations.md)** - Production operations, station management, cycle time tracking

### 📊 Inventory Module
- **[04.1 - Inventory Management](./04-inventory/inventory-management.md)** - Inventory tracking, stock levels, reorder calculations
- **[04.2 - Products](./04-inventory/products.md)** - Product master data, product management
- **[04.3 - Reorder](./04-inventory/reorder.md)** - Reorder level management, automatic reorder suggestions

### ✅ Quality Module
- **[05.1 - Quality Inspections](./05-quality/inspections.md)** - Quality inspection workflow, defect tracking, disposition management
- **[05.2 - OEE](./05-quality/oee.md)** - Overall Equipment Effectiveness calculation and monitoring

### 🔍 Traceability
- **[06 - Traceability](./06-traceability.md)** - Q-number traceability tracking, reverse hierarchy, upstream order linkage

### 🔧 Maintenance
- **[07 - Maintenance](./07-maintenance.md)** - Preventive maintenance scheduling, maintenance tracking

### 📋 SOP Library
- **[08 - SOP Library](./08-sop.md)** - Standard Operating Procedures management, document upload, versioning

### 📈 Reports
- **[09 - Reports](./09-reports.md)** - Inventory reports, production reports, quality reports, OEE reports

### 👑 Super Admin
- **[10 - Super Admin](./10-super-admin.md)** - Tenant management, multi-tenant architecture, tenant configuration

### 📊 Dashboard
- **[11 - Dashboard](./11-dashboard.md)** - KPI dashboard, real-time metrics, data aggregation

### 🧩 BOM Management
- **[12 - BOM](./12-bom.md)** - Bill of Materials, recipe management, component tracking

### 🔄 Process Flow
- **[13 - Process Flow](./13-process-flow.md)** - Visual process flow, order-to-cash visualization

---

## 🎯 Quick Navigation by Use Case

### Order-to-Cash Flow
1. [Customer Orders](./02-orders/customer-orders.md) → 
2. [Sales Orders](./02-orders/sales-orders.md) → 
3. [Production Orders](./03-production/production-orders.md) → 
4. [Material Orders](./03-production/material-orders.md) → 
5. [Quality Inspections](./05-quality/inspections.md) → 
6. [Shipping](./02-orders/shipping.md)

### Current Operational Rules
- Each sales order can have only one active shipping record and therefore one traceability/shipping ID.
- A single production order cannot exceed 6 bottles.
- Materials must be fully issued before production or operation start is allowed.
- Traceability IDs are normalized to the Q-number format, e.g. `Q1`, `Q2`, `Q56`.

### Production Workflow
1. [Production Orders](./03-production/production-orders.md) → 
2. [Material Orders](./03-production/material-orders.md) → 
3. [Inventory Deduction](./04-inventory/inventory-management.md) → 
4. [Traceability IDs](./06-traceability.md) → 
5. [Quality Inspection](./05-quality/inspections.md) → 
6. [Shipping](./02-orders/shipping.md) → 
7. [OEE Calculation](./05-quality/oee.md)

### Inventory Management
1. [Inventory Management](./04-inventory/inventory-management.md) → 
2. [Reorder Management](./04-inventory/reorder.md) → 
3. [Material Orders](./03-production/material-orders.md) → 
4. [Inventory Deduction](./03-production/material-orders.md)

---

## 📖 Documentation Standards

All documentation follows these principles:
- **Mermaid-first**: Maximum diagrams, minimal text
- **Code-based**: All flows strictly based on actual codebase
- **Granular**: Detailed state transitions, data flows, and API interactions
- **Visual**: Flowcharts, state diagrams, sequence diagrams, ERD, UML
- **Complete**: Covers all edge cases, error handling, and business rules

---

## 🔗 Related Resources

- [Architecture Overview](./00-architecture-overview.md) - Start here for complete system understanding
- [Database Schema](./database-schema.md) - Complete database schema documentation (SQL Server 2022)
- [Database ERD](./database-erd.puml) - Entity Relationship Diagram (PlantUML)
- [Database UML Diagrams](./database-uml-diagrams.md) - Feature-based UML class diagrams
- [API Endpoints](./00-architecture-overview.md#api-architecture) - Complete API reference

## 🗄️ Database Architecture

- **SAAS Database:** Neon PostgreSQL (tenant/user management)
- **Tenant Databases:** SQL Server 2022 (one database per tenant, port 1433)
- **Connection Package:** `mssql` (version 12.1.1)
- **Total Tables:** 2 in SAAS DB, 20 in each tenant DB

---


