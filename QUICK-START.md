# 🚀 Quick Start Guide - Your ERP is Ready!

## ✅ Current Status:
- ✅ SAAS Database (Neon) initialized with `tenants` and `users` tables
- ✅ Auto-generated IDs working (TNT-001, USR-001, etc.)
- ✅ All APIs JWT-protected
- ✅ All code pushed to GitHub
- ✅ Vercel deployment in progress

---

## 📋 Next Steps (Do These Now):

### Step 1: Wait for Vercel Deployment (1-2 minutes)
Check your Vercel dashboard or wait for the deployment to complete.

---

### Step 2: Migrate Demo Data (Create Tenants & Users)

**Visit this URL in your browser:**
```
https://erp-theta-lovat.vercel.app/api/setup/migrate-demo-data
```

**Expected Result:**
```json
{
  "success": true,
  "message": "Demo data migrated successfully",
  "migrated": {
    "tenants": 2,
    "users": 7,
    "errors": []
  }
}
```

**What this creates:**
- ✅ Tenant: `TNT-001` - AcmePlastics
- ✅ Tenant: `TNT-002` - GlobalManufacturing  
- ✅ User: `USR-001` - Super Admin
- ✅ User: `USR-002` - AcmePlastics Admin
- ✅ User: `USR-003` - AcmePlastics Operator 1
- ✅ User: `USR-004` - AcmePlastics Operator 2
- ✅ User: `USR-005` - AcmePlastics Viewer
- ✅ User: `USR-006` - GlobalManufacturing Admin
- ✅ User: `USR-007` - GlobalManufacturing Operator

---

### Step 3: Seed Tenant Data (Products & Inventory)

**Visit this URL in your browser (replace TNT-001 with your actual tenant ID):**
```
https://erp-theta-lovat.vercel.app/api/setup/seed-tenant-data?tenantId=TNT-001
```

**What this creates:**
- ✅ 5 sample products (Orange/Blue/Green/Clear bottles in 500ml and 1000ml)
- ✅ 4 sample inventory items (PET Resin, Caps, Labels, Ink)
- ✅ Safe to run multiple times (won't create duplicates)

**Expected Result:**
```json
{
  "success": true,
  "message": "Tenant data seeded successfully",
  "seeded": {
    "products": 5,
    "inventory": 4,
    "errors": []
  }
}
```

**Note:** You need to know your tenant ID (TNT-001, TNT-002, etc.). Check it in Super Admin → Tenant Management after migration.

---

### Step 4: Initialize Tenant MySQL Database

**Option A: Via Super Admin UI (Easiest)**

1. **Login as Super Admin:**
   - URL: `https://erp-theta-lovat.vercel.app/login`
   - Email: `superadmin@wondersys.com`
   - Password: `Wonder@123`
   - OTP: `123456`

2. **Go to Tenant Management:**
   - Click **"Super Admin"** in sidebar
   - Click **"Tenant Management"**

3. **Initialize AcmePlastics Database:**
   - Find **"AcmePlastics"** in the table
   - Click **"Test Connection"** button (validates MySQL)
   - Click **"Create Database Schema"** button (creates 17 tables)

**Option B: Via API (curl/Postman)**

```bash
curl -X POST https://erp-theta-lovat.vercel.app/api/setup/init-tenant-db \
  -H "Content-Type: application/json" \
  -d '{
    "dbHost": "sql12.freesqldatabase.com",
    "dbName": "sql12808213",
    "dbUsername": "sql12808213",
    "dbPassword": "zPsGEkK21z",
    "dbPort": 3306
  }'
```

**This creates 17 tables in MySQL:**
- customer_orders, sales_orders, production_orders
- material_orders, inventory, products, bom
- quality_inspections, shipping_schedules
- oee_monitoring, spc_monitoring
- bottle_traceability, maintenance_schedules
- sop_library, users, audit_log, delivery_locations

---

### Step 5: Test Login & Create Data

**Test as Super Admin:**
1. Login: `superadmin@wondersys.com` / `Wonder@123` / OTP: `123456`
2. Should see Dashboard ✅
3. Go to **Super Admin → Tenant Management**
4. Should see 2 tenants listed ✅

**Test as Tenant Admin:**
1. Login: `admin@acmeplastics.com` / `Acme@123` / OTP: `123456`
2. Go to **Orders → Customer Orders**
3. Click **"+ New Order"**
4. Fill form and create order
5. Should save to MySQL database ✅

---

## 🎯 Demo User Credentials:

| Role | Email | Password | OTP | Access |
|------|-------|----------|-----|--------|
| **Super Admin** | `superadmin@wondersys.com` | `Wonder@123` | `123456` | All tenants |
| **Tenant Admin** | `admin@acmeplastics.com` | `Acme@123` | `123456` | AcmePlastics only |
| **Operator** | `operator1@acmeplastics.com` | `Oper@123` | `123456` | AcmePlastics (create/edit) |
| **Viewer** | `viewer@acmeplastics.com` | `View@123` | `123456` | AcmePlastics (read-only) |

---

## ✅ Verification Checklist:

After completing all steps, verify:

- [ ] Can login as Super Admin
- [ ] Can see 2 tenants in Tenant Management
- [ ] Can see 7 users in User Management
- [ ] Can login as Tenant Admin
- [ ] Can create a Customer Order (saves to MySQL)
- [ ] Can view orders in table
- [ ] All APIs return data from database (not JSON)

---

## 🐛 Troubleshooting:

**If migration fails:**
- Check Vercel logs: Dashboard → Your Project → Logs
- Ensure all environment variables are set in Vercel
- Try running migration again (it's safe to run multiple times)

**If MySQL connection fails:**
- Verify credentials are correct
- Free MySQL hosts may have connection limits
- Try "Test Connection" button first

**If login fails:**
- Check browser console for errors
- Clear localStorage and try again
- Verify users were migrated successfully

---

## 🎉 You're All Set!

Once you complete these 4 steps, your ERP system is fully functional with:
- ✅ Multi-tenant architecture
- ✅ Database-driven (no JSON files)
- ✅ JWT-protected APIs
- ✅ Auto-generated IDs
- ✅ Real MySQL data storage

**Start with Step 2: Visit the migrate-demo-data URL!**
