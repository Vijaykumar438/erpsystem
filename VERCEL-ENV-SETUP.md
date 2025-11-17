# 🔐 Vercel Environment Variables Setup

## ⚠️ IMPORTANT: Add These to Vercel Dashboard

Your Neon database credentials need to be added to **Vercel's Environment Variables** for production deployment.

## 📋 Steps to Add Environment Variables in Vercel:

1. **Go to Vercel Dashboard:**
   - Visit: https://vercel.com/dashboard
   - Select your project: `erp`

2. **Navigate to Settings:**
   - Click on your project
   - Go to **Settings** tab
   - Click **Environment Variables** in the left sidebar

3. **Add Each Variable:**
   Click **Add New** and add these one by one:

### Required Variables (Copy-Paste These):

```
POSTGRES_URL=postgresql://neondb_owner:npg_UmnCp29EHPOk@ep-wispy-truth-a12kvzsy-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

```
POSTGRES_URL_NON_POOLING=postgresql://neondb_owner:npg_UmnCp29EHPOk@ep-wispy-truth-a12kvzsy.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

```
POSTGRES_USER=neondb_owner
```

```
POSTGRES_HOST=ep-wispy-truth-a12kvzsy-pooler.ap-southeast-1.aws.neon.tech
```

```
POSTGRES_PASSWORD=npg_UmnCp29EHPOk
```

```
POSTGRES_DATABASE=neondb
```

```
POSTGRES_URL_NO_SSL=postgresql://neondb_owner:npg_UmnCp29EHPOk@ep-wispy-truth-a12kvzsy-pooler.ap-southeast-1.aws.neon.tech/neondb
```

```
POSTGRES_PRISMA_URL=postgresql://neondb_owner:npg_UmnCp29EHPOk@ep-wispy-truth-a12kvzsy-pooler.ap-southeast-1.aws.neon.tech/neondb?connect_timeout=15&sslmode=require
```

### Optional (if using Neon Auth):

```
DATABASE_URL=postgresql://neondb_owner:npg_UmnCp29EHPOk@ep-wispy-truth-a12kvzsy-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

```
DATABASE_URL_UNPOOLED=postgresql://neondb_owner:npg_UmnCp29EHPOk@ep-wispy-truth-a12kvzsy.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

4. **Set Environment:**
   - For each variable, select **Production**, **Preview**, and **Development**
   - Click **Save**

5. **Redeploy:**
   - After adding all variables, go to **Deployments** tab
   - Click **...** (three dots) on the latest deployment
   - Click **Redeploy**

## ✅ Verification:

After redeploying, visit:
```
https://erp-theta-lovat.vercel.app/api/setup/init-saas-db
```

You should see:
```json
{
  "success": true,
  "message": "SAAS database initialized successfully",
  "info": {
    "tables": ["tenants", "users"],
    "status": "active"
  }
}
```

## 🔒 Security Note:

- ✅ `.env.local` is in `.gitignore` - won't be committed
- ✅ Never commit credentials to git
- ✅ Vercel environment variables are encrypted at rest
- ✅ Each environment (Production/Preview/Development) can have different values

