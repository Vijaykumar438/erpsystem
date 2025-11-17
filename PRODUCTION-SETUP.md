# Production Setup on Vercel

## ⚠️ First-Time Setup Required

Your app is deployed but the database needs initialization.

### Step 1: Initialize SAAS Database
Visit this URL in your browser:
```
https://erp-theta-lovat.vercel.app/api/setup/init-saas-db
```

Expected response:
```json
{"success":true,"message":"SAAS database initialized successfully"}
```

### Step 2: Migrate Demo Users & Tenants
Visit this URL:
```
https://erp-theta-lovat.vercel.app/api/setup/migrate-demo-data
```

Expected response:
```json
{"success":true,"message":"Demo data migrated successfully","migrated":{"tenants":2,"users":7,"errors":[]}}
```

### Step 3: Configure Tenant MySQL
Visit this URL:
```
https://erp-theta-lovat.vercel.app/api/setup/update-tenant-db-config
```

Method: POST
Body:
```json
{
  "tenantId": "TNT-001",
  "dbHost": "sql12.freesqldatabase.com",
  "dbName": "sql12808213",
  "dbUsername": "sql12808213",
  "dbPassword": "zPsGEkK21z",
  "dbPort": 3306
}
```

Use browser console or curl:
```bash
curl -X POST https://erp-theta-lovat.vercel.app/api/setup/update-tenant-db-config \
  -H "Content-Type: application/json" \
  -d '{
    "tenantId": "TNT-001",
    "dbHost": "sql12.freesqldatabase.com",
    "dbName": "sql12808213",
    "dbUsername": "sql12808213",
    "dbPassword": "zPsGEkK21z",
    "dbPort": 3306
  }'
```

### Step 4: Test Login
Now try logging in:
- Email: superadmin@wondersys.com
- Password: Wonder@123
- OTP: 123456

## ✅ Done!

After these steps, your production app will be fully functional!

