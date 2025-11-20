import fs from 'fs/promises';
import path from 'path';
import { put, head, del } from '@vercel/blob';

// Check if Vercel Blob is configured
const USE_BLOB_STORAGE = !!process.env.BLOB_READ_WRITE_TOKEN;

// Determine upload directory based on environment (fallback for local storage)
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV;
const UPLOADS_DIR = isVercel 
  ? path.join('/tmp', 'uploads', 'sop-files')  // Vercel: ephemeral storage
  : path.join(process.cwd(), 'uploads', 'sop-files');  // Traditional server: persistent storage

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
];

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

/**
 * Ensure the uploads directory exists (only for local storage)
 */
export async function ensureUploadsDir(): Promise<void> {
  if (USE_BLOB_STORAGE) {
    // No need to create directory for blob storage
    return;
  }
  
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  } catch (error: any) {
    console.error('Error creating uploads directory:', error);
    if (error.code === 'EACCES' || error.code === 'EROFS') {
      throw new Error('File system is read-only. This may be a serverless environment limitation.');
    }
    throw new Error(`Failed to create uploads directory: ${error.message}`);
  }
}

/**
 * Validate file type
 */
export function validateFileType(fileName: string, mimeType?: string): boolean {
  const ext = path.extname(fileName).toLowerCase();
  
  // Check extension
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return false;
  }
  
  // Check MIME type if provided
  if (mimeType && !ALLOWED_MIME_TYPES.includes(mimeType)) {
    return false;
  }
  
  return true;
}

/**
 * Validate file size
 */
export function validateFileSize(size: number): boolean {
  return size <= MAX_FILE_SIZE;
}

/**
 * Generate a unique filename to avoid conflicts
 */
export function generateUniqueFileName(originalName: string): string {
  const ext = path.extname(originalName);
  const baseName = path.basename(originalName, ext);
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `sop-files/${baseName}_${timestamp}_${random}${ext}`;
}

/**
 * Save file to storage (Vercel Blob or local filesystem)
 * Returns the file path/URL for storage in database
 */
export async function saveFile(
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
      console.error('Error uploading to Vercel Blob:', error);
      throw new Error(`Failed to upload file to blob storage: ${error.message}`);
    }
  } else {
    // Use local filesystem storage
    await ensureUploadsDir();
    
    const filePath = path.join(UPLOADS_DIR, path.basename(fileName));
    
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
 * Get file from storage (Vercel Blob or local filesystem)
 */
export async function getFile(fileNameOrUrl: string): Promise<Buffer> {
  if (USE_BLOB_STORAGE) {
    // If it's a URL, fetch from blob storage
    if (fileNameOrUrl.startsWith('http://') || fileNameOrUrl.startsWith('https://')) {
      try {
        const response = await fetch(fileNameOrUrl);
        if (!response.ok) {
          throw new Error('File not found');
        }
        const arrayBuffer = await response.arrayBuffer();
        return Buffer.from(arrayBuffer);
      } catch (error) {
        throw new Error('File not found');
      }
    } else {
      // If it's just a filename, construct the URL
      // Note: This assumes the blob URL format, you may need to adjust
      throw new Error('Blob URL required for blob storage');
    }
  } else {
    // Use local filesystem storage
    const filePath = path.join(UPLOADS_DIR, path.basename(fileNameOrUrl));
    
    try {
      const file = await fs.readFile(filePath);
      return file;
    } catch (error) {
      throw new Error('File not found');
    }
  }
}

/**
 * Delete file from storage (Vercel Blob or local filesystem)
 */
export async function deleteFile(fileNameOrUrl: string): Promise<void> {
  if (USE_BLOB_STORAGE) {
    // Delete from Vercel Blob
    if (fileNameOrUrl.startsWith('http://') || fileNameOrUrl.startsWith('https://')) {
      try {
        await del(fileNameOrUrl);
      } catch (error: any) {
        console.warn('Error deleting file from blob storage:', error);
        // File might not exist, that's okay
      }
    } else {
      console.warn('Cannot delete blob file without URL:', fileNameOrUrl);
    }
  } else {
    // Delete from local filesystem
    const filePath = path.join(UPLOADS_DIR, path.basename(fileNameOrUrl));
    
    try {
      await fs.unlink(filePath);
    } catch (error) {
      // File might not exist, that's okay
      console.warn('File not found for deletion:', filePath);
    }
  }
}

/**
 * Extract filename from file path/URL stored in database
 */
export function extractFileNameFromPath(filePathOrUrl: string): string {
  // If it's a URL (blob storage), extract the filename from the URL
  if (filePathOrUrl.startsWith('http://') || filePathOrUrl.startsWith('https://')) {
    try {
      const url = new URL(filePathOrUrl);
      return path.basename(url.pathname);
    } catch {
      return path.basename(filePathOrUrl);
    }
  }
  
  // If it's already just a filename, return it
  if (!filePathOrUrl.includes('/') && !filePathOrUrl.includes('\\')) {
    return filePathOrUrl;
  }
  
  // Extract filename from path
  return path.basename(filePathOrUrl);
}
