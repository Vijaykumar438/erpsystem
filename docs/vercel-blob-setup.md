# Vercel Blob Storage Setup Guide

This guide explains how to set up Vercel Blob Storage for persistent file storage in the SOP Library.

## Why Vercel Blob Storage?

- ✅ **Persistent storage** - Files persist across deployments
- ✅ **No filesystem limitations** - Works perfectly with serverless functions
- ✅ **CDN delivery** - Fast file access globally
- ✅ **Automatic scaling** - Handles any volume of files
- ✅ **Simple integration** - Built for Vercel/Next.js

## Setup Steps

### 1. Create Blob Store in Vercel

1. Go to your Vercel Dashboard: https://vercel.com/dashboard
2. Select your project
3. Go to **Storage** tab
4. Click **Create Database**
5. Select **Blob** under "Create New"
6. Name your store (e.g., "sop-files" or "wondersys-blob")
7. Click **Create**

### 2. Get the Access Token

After creating the Blob store:

1. In the Storage tab, click on your Blob store
2. Go to **Settings** → **Environment Variables**
3. Copy the `BLOB_READ_WRITE_TOKEN` value

### 3. Add Environment Variable to Vercel

1. In Vercel Dashboard → Your Project → **Settings** → **Environment Variables**
2. Add a new variable:
   - **Name**: `BLOB_READ_WRITE_TOKEN`
   - **Value**: Paste the token from step 2
   - **Environment**: Select all (Production, Preview, Development)
3. Click **Save**

### 4. Add Environment Variable Locally (Optional)

For local development, add to `.env.local`:

```bash
BLOB_READ_WRITE_TOKEN=your_token_here
```

Or use Vercel CLI to pull environment variables:

```bash
npx vercel env pull
```

### 5. Redeploy

After adding the environment variable:

1. Go to **Deployments** tab in Vercel
2. Click **Redeploy** on the latest deployment
3. Or push a new commit to trigger automatic deployment

## How It Works

The application automatically detects if `BLOB_READ_WRITE_TOKEN` is set:

- **With token**: Uses Vercel Blob Storage (persistent, production-ready)
- **Without token**: Falls back to local filesystem (works locally, ephemeral on Vercel)

## File Storage Behavior

### With Vercel Blob (Recommended for Production)

- Files are stored in Vercel Blob Storage
- Database stores the blob URL (e.g., `https://xxx.public.blob.vercel-storage.com/...`)
- Files persist across deployments
- Files are accessible via public URLs

### Without Vercel Blob (Local Development)

- Files stored in `uploads/sop-files/` (local) or `/tmp/uploads/sop-files/` (Vercel)
- Database stores the file path
- Files are ephemeral on Vercel (cleared between invocations)
- Works fine for local development

## Testing

1. Upload an SOP file through the UI
2. Check the database - `file_path` should contain either:
   - A blob URL (if using Vercel Blob): `https://xxx.public.blob.vercel-storage.com/...`
   - A file path (if using local storage): `sop-files/filename_xxx.pdf`
3. Try viewing/downloading the file - it should work in both cases

## Troubleshooting

### "Failed to upload file to blob storage"

- Check that `BLOB_READ_WRITE_TOKEN` is set in Vercel environment variables
- Verify the token is correct
- Make sure you've redeployed after adding the variable

### Files not persisting

- If using local storage on Vercel, files will be ephemeral
- Switch to Vercel Blob Storage for persistence

### File upload works but download fails

- Check that the blob URL is stored correctly in the database
- Verify the blob URL is accessible (try opening it in a browser)

## Cost

Vercel Blob Storage pricing:
- **Free tier**: 1 GB storage, 100 GB bandwidth/month
- **Pro tier**: $0.15/GB storage, $0.15/GB bandwidth
- See: https://vercel.com/pricing

## Migration from Local Storage

If you have existing files in local storage:

1. Files will continue to work (fallback mode)
2. New uploads will use Blob Storage (if configured)
3. Old files can be manually migrated if needed

## Additional Resources

- [Vercel Blob Documentation](https://vercel.com/docs/storage/vercel-blob)
- [Vercel Blob API Reference](https://vercel.com/docs/storage/vercel-blob/quickstart)

