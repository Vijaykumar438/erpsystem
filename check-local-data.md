# Local Data Check Guide

## Issue: No Data Showing in Local Environment

### Understanding the Data Architecture:

1. **SAAS Database (Neon PostgreSQL)** - Stores:
   - Tenant records (tenant_id, tenant_name, db credentials)
   - Super admin users
   - Tenant configurations

2. **Tenant MySQL Database** - Stores:
   - All operational data (orders, inventory, products, etc.)
   - Each tenant has its own MySQL database

### Steps to Check:

#### Step 1: Check if you're logged in
- Open browser DevTools (F12)
- Go to Application → Local Storage
- Check for `wondersys-auth-storage` key
- If missing, you need to login first

#### Step 2: Check if tenant is selected (for super_admin)
- Check for `wondersys-tenant-storage` in Local Storage
- If `selectedTenantId` is null, select a tenant from the dropdown in header

#### Step 3: Check if tenant records exist in Neon DB
- The SAAS database is initialized (tables exist)
- But tenant records might not exist yet
- You need to create a tenant first OR the data exists in production but not locally

#### Step 4: Check if tenant MySQL database has data
- Even if tenant exists in Neon DB, the MySQL database might be empty
- Tables exist but no rows of data

### Solution:

**Option 1: If you have tenant data in production but not locally**

The tenant records in Neon DB are shared (same database), so if you created tenants in production, they should appear locally too. But you need to:
1. Login locally
2. Select the tenant from dropdown

**Option 2: If tenant MySQL database is empty**

The tenant MySQL database might have tables but no data. You need to:
1. Seed initial data using `/api/setup/seed-tenant-data`
2. Or manually add data through the UI

**Option 3: Create new tenant locally**

1. Login as super_admin
2. Go to Super Admin → Tenant Management
3. Create a new tenant with MySQL credentials
4. Initialize the tenant database
5. Seed initial data

