# Phase 10: Testing & Validation Guide

**Created:** 2025-01-17  
**Purpose:** Comprehensive testing guide for all implemented features

---

## 🧪 PHASE 10: TESTING & VALIDATION

### Task 10.1: Test Database Schema Creation

#### Prerequisites:
1. Access to tenant MySQL database
2. JWT authentication token
3. Valid tenant ID

#### Test Steps:

**Step 1: Check Current Database Status**
```bash
GET /api/setup/check-tenant-db?tenantId=TNT-001
Authorization: Bearer <JWT_TOKEN>
```

**Expected Response:**
```json
{
  "success": true,
  "status": "complete" | "incomplete",
  "health": "healthy" | "missing_tables",
  "summary": {
    "totalTables": 20,
    "requiredTables": 20,
    "createdTables": 20,
    "missingTables": 0,
    "extraTables": 0
  },
  "tables": {
    "required": [...],
    "missing": [],
    "created": [...],
    "extra": []
  }
}
```

**Step 2: Drop All Tables (Manual)**
- Connect to MySQL database
- Drop all tables manually or use migration endpoint

**Step 3: Initialize Database**
```bash
POST /api/setup/init-tenant-db
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "tenantId": "TNT-001"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Tenant database initialized successfully",
  "tenantId": "TNT-001",
  "tables": [...20 tables...],
  "tableCount": 20,
  "verification": {
    "status": "complete",
    "allTablesCreated": true,
    "createdCount": 20,
    "requiredCount": 20
  }
}
```

**Step 4: Verify All Tables Exist**
```bash
GET /api/setup/check-tenant-db?tenantId=TNT-001
```

**Step 5: Verify All Columns Exist**
- Manually check each table structure
- Or use migration endpoint to verify

**Verification Checklist:**
- [ ] All 20 tables created
- [ ] All columns exist in each table
- [ ] Data types match ERD
- [ ] Primary keys set correctly
- [ ] Foreign keys (if any) set correctly
- [ ] Default values set correctly

---

### Task 10.2: Test Material Order Auto-Generation

#### Prerequisites:
1. Valid tenant with initialized database
2. Products seeded in database
3. BOM/Recipe data for products
4. Inventory data

#### Test Steps:

**Step 1: Create Production Order**
```bash
POST /api/production/orders
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "salesOrderId": "SO-001",
  "productCode": "PROD-001",
  "plannedQty": 100,
  "startDate": "2025-01-20T00:00:00",
  "endDate": "2025-01-25T00:00:00",
  "tactTime": 30,
  "productionLine": "Line-1",
  "priority": "normal",
  "status": "draft"
}
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "productionOrderId": "PO-001",
    ...
  },
  "materialOrders": [
    {
      "materialOrderId": "MO-001",
      "materialCode": "MAT-001",
      "quantityRequired": 500,
      "shortageFlag": false
    },
    ...
  ]
}
```

**Step 2: Verify Material Orders Created**
```bash
GET /api/production/material-orders?tenantId=TNT-001&productionOrderId=PO-001
```

**Verification Checklist:**
- [ ] Material Orders auto-created for each BOM component
- [ ] Quantities calculated correctly (PlannedQty × Recipe Qty)
- [ ] Shortage flags set correctly based on inventory
- [ ] Material names and units populated

**Step 3: Test Shortage Detection**
- Create Production Order with insufficient inventory
- Verify `shortageFlag = true` in Material Orders
- Verify `shortageQty` calculated correctly

---

### Task 10.3: Test Inventory Auto-Deduction

#### Prerequisites:
1. Material Order created
2. Inventory with sufficient stock
3. Material Order status = "draft"

#### Test Steps:

**Step 1: Check Initial Inventory**
```bash
GET /api/inventory?tenantId=TNT-001&materialCode=MAT-001
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "materialCode": "MAT-001",
    "availableQty": 1000,
    ...
  }
}
```

**Step 2: Issue Material Order**
```bash
PUT /api/production/material-orders/MO-001?tenantId=TNT-001
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "status": "issued",
  "quantityIssued": 500,
  "issuedBy": "operator@example.com"
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Material order updated and inventory deducted",
  "data": {
    "materialOrderId": "MO-001",
    "status": "issued",
    "quantityIssued": 500,
    ...
  }
}
```

**Step 3: Verify Inventory Deducted**
```bash
GET /api/inventory?tenantId=TNT-001&materialCode=MAT-001
```

**Expected Response:**
```json
{
  "success": true,
  "data": {
    "materialCode": "MAT-001",
    "availableQty": 500,  // Reduced from 1000
    "lowStockFlag": true,  // If below reorder level
    "shortageQty": 0,
    "suggestedOrderQty": 500  // If maxStockLevel set
  }
}
```

**Verification Checklist:**
- [ ] Inventory `availableQty` deducted correctly
- [ ] `lowStockFlag` updated if below reorder level
- [ ] `shortageQty` calculated correctly
- [ ] `suggestedOrderQty` calculated correctly
- [ ] `lastUpdated` and `updatedBy` set correctly

---

### Task 10.4: Test Production Blocking

#### Prerequisites:
1. Production Order created
2. Material Orders with `shortageFlag = true`

#### Test Steps:

**Step 1: Try to Start Production with Shortage**
```bash
PUT /api/production/orders/PO-001?tenantId=TNT-001
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "status": "in_progress"
}
```

**Expected Response (Error):**
```json
{
  "success": false,
  "message": "Cannot start production: Material shortage detected",
  "shortages": [
    {
      "materialCode": "MAT-001",
      "materialName": "Material 1",
      "requiredQty": 500,
      "availableQty": 200,
      "shortageQty": 300
    }
  ]
}
```

**Step 2: Resolve Shortage**
- Add inventory or update Material Orders
- Set `shortageFlag = false`

**Step 3: Retry Starting Production**
```bash
PUT /api/production/orders/PO-001?tenantId=TNT-001
{
  "status": "in_progress"
}
```

**Expected Response (Success):**
```json
{
  "success": true,
  "message": "Production order updated successfully",
  "data": {
    "productionOrderId": "PO-001",
    "status": "in_progress",
    ...
  }
}
```

**Verification Checklist:**
- [ ] Production blocked when shortages exist
- [ ] Error message lists all shortages
- [ ] Production can start after shortages resolved
- [ ] Status changes correctly

---

### Task 10.5: Test BottleID Generation

#### Prerequisites:
1. Production Order in "in_progress" or "completed" status
2. Material Orders linked to Production Order

#### Test Steps:

**Step 1: Generate BottleIDs**
```bash
POST /api/production/generate-bottle-ids
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "tenantId": "TNT-001",
  "productionOrderId": "PO-001",
  "quantity": 100
}
```

**Expected Response:**
```json
{
  "success": true,
  "message": "100 BottleIDs generated successfully",
  "bottleIds": [
    "BOT-20250117-0001",
    "BOT-20250117-0002",
    ...
  ],
  "traceabilityRecords": 100
}
```

**Step 2: Verify Traceability Records**
```bash
GET /api/traceability?tenantId=TNT-001&productionOrderId=PO-001
```

**Expected Response:**
```json
{
  "success": true,
  "data": [
    {
      "bottleId": "BOT-20250117-0001",
      "productionOrderId": "PO-001",
      "productCode": "PROD-001",
      "materialsUsed": "[\"MO-001\", \"MO-002\"]",
      "productionDate": "2025-01-17",
      "shiftId": "SHIFT-A",
      "operatorName": "John Doe",
      ...
    },
    ...
  ]
}
```

**Verification Checklist:**
- [ ] BottleIDs generated in format: `BOT-YYYYMMDD-SEQ`
- [ ] Traceability records created for each BottleID
- [ ] `materialsUsed` populated with Material Order IDs (JSON array)
- [ ] `productionDate` set correctly
- [ ] All fields populated correctly

---

## 📋 COMPREHENSIVE TEST CHECKLIST

### Database Schema Tests:
- [ ] All 20 tables created successfully
- [ ] All columns exist with correct data types
- [ ] Primary keys set correctly
- [ ] Default values work correctly
- [ ] NULL constraints work correctly

### API Endpoint Tests:
- [ ] All GET endpoints return data correctly
- [ ] All POST endpoints create records correctly
- [ ] All PUT endpoints update records correctly
- [ ] All DELETE endpoints delete records correctly
- [ ] Authentication works on all endpoints
- [ ] Tenant isolation works correctly

### Business Logic Tests:
- [ ] Material Orders auto-generated from Production Orders
- [ ] Inventory auto-deducted on Material Order issue
- [ ] Shortage detection works correctly
- [ ] Production blocking works correctly
- [ ] Low stock flags calculated correctly
- [ ] Consumption rate calculated correctly
- [ ] Recipe versioning works correctly
- [ ] Sales Order auto-approval works
- [ ] Production Order auto-created from Sales Order
- [ ] BottleID generation works correctly

### Frontend Tests:
- [ ] All forms submit correctly
- [ ] All tables display data correctly
- [ ] All validations work correctly
- [ ] All auto-calculations work correctly
- [ ] All dropdowns populate correctly
- [ ] All date pickers work correctly
- [ ] All status changes work correctly

### Integration Tests:
- [ ] Sales Order → Production Order flow works
- [ ] Production Order → Material Order flow works
- [ ] Material Order → Inventory deduction works
- [ ] Production Order → BottleID generation works
- [ ] BottleID → Quality Inspection works
- [ ] Quality Inspection → Shipping works

---

## 🚀 QUICK TEST COMMANDS

### Test Database Status:
```bash
curl -X GET "https://your-domain.com/api/setup/check-tenant-db?tenantId=TNT-001" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Test Database Initialization:
```bash
curl -X POST "https://your-domain.com/api/setup/init-tenant-db" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tenantId": "TNT-001"}'
```

### Test Database Migration:
```bash
curl -X POST "https://your-domain.com/api/setup/migrate-tenant-db" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tenantId": "TNT-001"}'
```

---

## 📝 TEST RESULTS TEMPLATE

For each test, document:
1. **Test Name:** Task 10.X - Description
2. **Test Date:** YYYY-MM-DD
3. **Test Environment:** Development/Staging/Production
4. **Prerequisites:** What was needed
5. **Test Steps:** What was done
6. **Expected Result:** What should happen
7. **Actual Result:** What actually happened
8. **Status:** ✅ Pass / ❌ Fail
9. **Notes:** Any observations or issues

---

**Ready for testing!** 🧪

