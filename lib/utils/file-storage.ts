import fs from 'fs/promises';
import path from 'path';
import os from 'os';

// Use /tmp on Vercel (serverless functions have read-only filesystem except /tmp)
// NOTE: /tmp is ephemeral - files are cleared between function invocations
// For production, use cloud storage (Vercel Blob, AWS S3, Cloudinary, etc.)
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV;
const UPLOADS_DIR = isVercel 
  ? path.join('/tmp', 'uploads', 'sop-files')
  : path.join(process.cwd(), 'uploads', 'sop-files');

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
];

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['.pdf', '.docx'];

/**
 * Ensure the uploads directory exists
 */
export async function ensureUploadsDir(): Promise<void> {
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  } catch (error: any) {
    console.error('Error creating uploads directory:', error);
    // Provide more helpful error message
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
  return `${baseName}_${timestamp}_${random}${ext}`;
}

/**
 * Save file to disk
 */
export async function saveFile(
  file: File | Buffer,
  fileName: string
): Promise<string> {
  await ensureUploadsDir();
  
  const filePath = path.join(UPLOADS_DIR, fileName);
  
  if (file instanceof File) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    await fs.writeFile(filePath, buffer);
  } else {
    await fs.writeFile(filePath, file);
  }
  
  return filePath;
}

/**
 * Get file from disk
 */
export async function getFile(fileName: string): Promise<Buffer> {
  const filePath = path.join(UPLOADS_DIR, fileName);
  
  try {
    const file = await fs.readFile(filePath);
    return file;
  } catch (error) {
    throw new Error('File not found');
  }
}

/**
 * Delete file from disk
 */
export async function deleteFile(fileName: string): Promise<void> {
  const filePath = path.join(UPLOADS_DIR, fileName);
  
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // File might not exist, that's okay
    console.warn('File not found for deletion:', filePath);
  }
}

/**
 * Extract filename from file path stored in database
 */
export function extractFileNameFromPath(filePath: string): string {
  // If it's already just a filename, return it
  if (!filePath.includes('/') && !filePath.includes('\\')) {
    return filePath;
  }
  
  // Extract filename from path
  return path.basename(filePath);
}

