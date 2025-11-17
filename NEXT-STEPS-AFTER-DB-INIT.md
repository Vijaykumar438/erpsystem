# 🎯 Next Steps After Database Initialization

## ✅ Step 1: Migrate Demo Data (Create Tenants & Users)

Visit this URL in your browser:
```
https://erp-theta-lovat.vercel.app/api/setup/migrate-demo-data
```

**What this does:**
- Creates 2 demo tenants (AcmePlastics, GlobalManufacturing)
- Creates 7 demo users (Super Admin, Tenant Admins, Operators, Viewers)
- Auto-generates tenant IDs (TNT-001, TNT-002, etc.)
- Auto-generates user IDs (USR-001, USR-002, etc.)

**Expected Response:**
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

---

## ✅ Step 2: Initialize Tenant MySQL Database

You have 2 options:

### Option A: Via Browser (POST request)
Use a tool like Postman or curl:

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

### Option B: Via Super Admin UI (Recommended)
1. Login as Super Admin:
   - Email: `superadmin@wondersys.com`
   - Password: `Wonder@123`
   - OTP: `123456`

2. Go to **Super Admin** → **Tenant Management**

3. Find the tenant (AcmePlastics) and click:
   - **"Test Connection"** button (validates MySQL credentials)
   - **"Create Database Schema"** button (creates all 17 tables)

**What this creates:**
- 17 tenant-level tables in MySQL:
  - customer_orders
  - sales_orders
  - production_orders
  - material_orders
  - inventory
  - products
  - bom
  - quality_inspections
  - shipping_schedules
  - oee_monitoring
  - spc_monitoring
  - bottle_traceability
  - maintenance_schedules
  - sop_library
  - users (tenant-level)
  - audit_log
  - delivery_locations

---

## ✅ Step 3: Test Login

### Test as Super Admin:
1. Visit: `https://erp-theta-lovat.vercel.app/login`
2. Login:
   - Email: `superadmin@wondersys.com`
   - Password: `Wonder@123`
   - OTP: `123456`
3. Should redirect to Dashboard ✅

### Test as Tenant Admin:
1. Login:
   - Email: `admin@acmeplastics.com`
   - Password: `Acme@123`
   - OTP: `123456`
2. Should see tenant-specific data ✅

---

## 📋 Demo User Credentials

### Super Admin:
- Email: `superadmin@wondersys.com`
- Password: `Wonder@123`
- OTP: `123456`
- Access: All tenants, User Management, Tenant Management

### Tenant Admin (AcmePlastics):
- Email: `admin@acmeplastics.com`
- Password: `Acme@123`
- OTP: `123456`
- Access: AcmePlastics tenant data only

### Operator (AcmePlastics):
- Email: `operator1@acmeplastics.com`
- Password: `Oper@123`
- OTP: `123456`
- Access: Create/Edit operations for AcmePlastics

### Viewer (AcmePlastics):
- Email: `viewer@acmeplastics.com`
- Password: `View@123`
- OTP: `123456`
- Access: Read-only for AcmePlastics

---

## 🎉 You're Ready!

After completing these steps:
- ✅ SAAS database (Neon) has tenants and users
- ✅ Tenant MySQL database has all tables
- ✅ You can login and use the application
- ✅ All APIs are JWT-protected
- ✅ All data comes from databases (no JSON files)

---

## 🔍 Verify Everything Works

1. **Check Tenants:**
   - Login as Super Admin
   - Go to Super Admin → Tenant Management
   - Should see 2 tenants listed

2. **Check Users:**
   - Go to User Management
   - Should see 7 users listed

3. **Test Tenant Data:**
   - Login as Tenant Admin
   - Try creating a Customer Order
   - Should save to MySQL database

---

## 🐛 Troubleshooting

**If migration fails:**
- Check Vercel logs for errors
- Ensure all environment variables are set in Vercel
- Try running migration again (it's idempotent)

**If MySQL connection fails:**
- Verify MySQL credentials are correct
- Check if MySQL host allows connections from Vercel IPs
- Free MySQL hosts may have connection limits

**If login fails:**
- Check Vercel logs for JWT errors
- Ensure database has users migrated
- Try clearing browser localStorage and login again

