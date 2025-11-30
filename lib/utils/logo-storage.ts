import fs from 'fs/promises';
import path from 'path';
import { put, del } from '@vercel/blob';

// Check if Vercel Blob is configured
const USE_BLOB_STORAGE = !!process.env.BLOB_READ_WRITE_TOKEN;

// Determine upload directory based on environment (fallback for local storage)
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV;
const LOGO_UPLOADS_DIR = isVercel 
  ? path.join('/tmp', 'uploads', 'tenant-logos')  // Vercel: ephemeral storage
  : path.join(process.cwd(), 'uploads', 'tenant-logos');  // Traditional server: persistent storage

const MAX_LOGO_SIZE = 5 * 1024 * 1024; // 5MB in bytes

// Allowed MIME types for logos
const ALLOWED_LOGO_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/svg+xml',
];

// Allowed file extensions for logos
const ALLOWED_LOGO_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.svg'];

/**
 * Ensure the uploads directory exists (only for local storage)
 */
export async function ensureLogoUploadsDir(): Promise<void> {
  if (USE_BLOB_STORAGE) {
    // No need to create directory for blob storage
    return;
  }
  
  try {
    await fs.mkdir(LOGO_UPLOADS_DIR, { recursive: true });
  } catch (error: any) {
    console.error('Error creating logo uploads directory:', error);
    if (error.code === 'EACCES' || error.code === 'EROFS') {
      throw new Error('File system is read-only. This may be a serverless environment limitation.');
    }
    throw new Error(`Failed to create logo uploads directory: ${error.message}`);
  }
}

/**
 * Validate logo file type
 */
export function validateLogoFileType(fileName: string, mimeType?: string): boolean {
  const ext = path.extname(fileName).toLowerCase();
  
  // Check extension
  if (!ALLOWED_LOGO_EXTENSIONS.includes(ext)) {
    return false;
  }
  
  // Check MIME type if provided
  if (mimeType && !ALLOWED_LOGO_MIME_TYPES.includes(mimeType)) {
    return false;
  }
  
  return true;
}

/**
 * Validate logo file size
 */
export function validateLogoFileSize(size: number): boolean {
  return size <= MAX_LOGO_SIZE;
}

/**
 * Generate a unique filename for logo to avoid conflicts
 */
export function generateUniqueLogoFileName(originalName: string, tenantId: string): string {
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `tenant-logos/${tenantId}_${baseName}_${timestamp}_${random}${ext}`;
}

/**
 * Save logo file to storage (Vercel Blob or local filesystem)
 * Returns the file path/URL for storage in database
 */
export async function saveLogoFile(
  file: File | Buffer,
  fileName: string
): Promise<string> {
  if (USE_BLOB_STORAGE) {
    // Use Vercel Blob Storage
    try {
      let blob: any;
      
      if (file instanceof File) {
        blob = await put(fileName, file, {
          access: 'public',
          addRandomSuffix: false, // We already generate unique names
        });
      } else {
        // Convert Buffer to Uint8Array for Blob
        const uint8Array = new Uint8Array(file);
        const blobData = new Blob([uint8Array]);
        blob = await put(fileName, blobData, {
          access: 'public',
          addRandomSuffix: false,
        });
      }
      
      // Return the URL for storage in database
      return blob.url;
    } catch (error: any) {
      console.error('Error uploading logo to Vercel Blob:', error);
      throw new Error(`Failed to upload logo to blob storage: ${error.message}`);
    }
  } else {
    // Use local filesystem storage
    await ensureLogoUploadsDir();
    
    const filePath = path.join(LOGO_UPLOADS_DIR, path.basename(fileName));
    
    if (file instanceof File) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      await fs.writeFile(filePath, buffer);
    } else {
      await fs.writeFile(filePath, file);
    }
    
    return filePath;
  }
}

/**
 * Delete logo file from storage (Vercel Blob or local filesystem)
 */
export async function deleteLogoFile(fileNameOrUrl: string): Promise<void> {
  if (USE_BLOB_STORAGE) {
    // Delete from Vercel Blob
    if (fileNameOrUrl.startsWith('http://') || fileNameOrUrl.startsWith('https://')) {
      try {
        await del(fileNameOrUrl);
      } catch (error: any) {
        console.warn('Error deleting logo from blob storage:', error);
        // File might not exist, that's okay
      }
    } else {
      console.warn('Cannot delete blob logo without URL:', fileNameOrUrl);
    }
  } else {
    // Delete from local filesystem
    const filePath = path.join(LOGO_UPLOADS_DIR, path.basename(fileNameOrUrl));
    
    try {
      await fs.unlink(filePath);
    } catch (error) {
      // File might not exist, that's okay
      console.warn('Logo file not found for deletion:', filePath);
    }
  }
}

