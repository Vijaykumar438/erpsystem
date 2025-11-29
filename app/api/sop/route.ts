import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapSOPResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';
import {
  validateFileType,
  validateFileSize,
  saveFile,
  generateUniqueFileName,
  extractFileNameFromPath,
} from '@/lib/utils/file-storage';

export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    const sops: any = await db.query(
      'SELECT * FROM sop_library ORDER BY uploaded_at DESC'
    );

    // Map snake_case to camelCase - handle null/undefined safely
    const mappedSOPs = (sops || []).map((sop: any) => {
      try {
        return mapSOPResponse(sop);
      } catch (error) {
        console.error('Error mapping SOP response:', error, sop);
        // Return a safe fallback
        return {
          sopId: sop.sop_id || sop.sopId || '',
          sopCode: sop.sop_code || sop.sopCode || '',
          title: sop.title || '',
          category: sop.category || 'general',
          linkedEntity: sop.linked_entity || sop.linkedEntity || null,
          version: sop.version || '1.0',
          fileName: sop.file_name || sop.fileName || '',
          filePath: sop.file_path || sop.filePath || '',
          fileSize: sop.file_size ? parseInt(sop.file_size) : sop.fileSize || undefined,
          description: sop.description || null,
          status: sop.status || 'active',
          uploadedBy: sop.uploaded_by || sop.uploadedBy || '',
          uploadedAt: sop.uploaded_at || sop.uploadedAt || new Date().toISOString(),
          lastUpdated: sop.last_updated || sop.lastUpdated || null,
        };
      }
    });

    return NextResponse.json({
      success: true,
      data: mappedSOPs,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch SOPs error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch SOPs',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let savedFileName: string | null = null;
  
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Parse FormData
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const tenantId = formData.get('tenantId')?.toString() || user.tenantId || request.nextUrl.searchParams.get('tenantId');
    
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    // Validate file
    if (!file) {
      return NextResponse.json({
        success: false,
        message: 'File is required',
      }, { status: 400 });
    }

    // Validate file type (PDF and DOCX only)
    if (!validateFileType(file.name, file.type)) {
      return NextResponse.json({
        success: false,
        message: 'Invalid file type. Only PDF and DOCX files are allowed.',
      }, { status: 400 });
    }

    // Validate file size (10MB max)
    if (!validateFileSize(file.size)) {
      return NextResponse.json({
        success: false,
        message: 'File size exceeds 10MB limit',
      }, { status: 400 });
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    // Generate unique filename to avoid conflicts
    const uniqueFileName = generateUniqueFileName(file.name);
    
    // Save file to storage (Vercel Blob or local filesystem)
    const filePathOrUrl = await saveFile(file, uniqueFileName);
    savedFileName = filePathOrUrl; // Store the path/URL for cleanup if needed

    // Extract form data
    const sopCode = formData.get('sopCode')?.toString() || null;
    const title = formData.get('title')?.toString() || null;
    const category = formData.get('category')?.toString() || null;
    const linkedEntity = formData.get('linkedEntity')?.toString() || null;
    const version = formData.get('version')?.toString() || '1.0';
    const description = formData.get('description')?.toString() || null;
    const status = formData.get('status')?.toString() || 'active';
    const uploadedBy = formData.get('uploadedBy')?.toString() || user.email;

    // Validate required fields
    if (!sopCode || !title || !category) {
      // Clean up saved file if validation fails
      if (savedFileName) {
        const { deleteFile } = await import('@/lib/utils/file-storage');
        await deleteFile(savedFileName);
      }
      return NextResponse.json({
        success: false,
        message: 'SOP Code, Title, and Category are required',
      }, { status: 400 });
    }

    // Check if SOP code already exists
    const existing: any = await db.query(
      'SELECT sop_id FROM sop_library WHERE sop_code = ?',
      [sopCode]
    );

    if (existing && existing.length > 0) {
      // Clean up saved file if SOP code already exists
      if (savedFileName) {
        const { deleteFile } = await import('@/lib/utils/file-storage');
        await deleteFile(savedFileName);
      }
      return NextResponse.json({
        success: false,
        message: `SOP Code "${sopCode}" already exists. Please use a different code or update the version.`,
      }, { status: 409 });
    }

    // Generate unique SOP ID
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8);
    const sopId = `SOP-${tenantId}-${timestamp}-${random}`;

    // Store in database
    await db.query(
      `INSERT INTO sop_library (
        sop_id, sop_code, title, category, linked_entity, version,
        file_name, file_path, file_size, description, status, uploaded_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sopId,
        sopCode,
        title,
        category,
        linkedEntity,
        version,
        file.name, // Original filename
        filePathOrUrl, // Stored file path or blob URL
        file.size,
        description,
        status,
        uploadedBy,
      ]
    );

    // Translate LIMIT for SQL Server
    const { translateQuery } = await import('@/lib/db/query-translator');
    const dbType = detectDatabaseType(config.dbPort);
    const selectQuery = translateQuery(
      'SELECT * FROM sop_library WHERE sop_code = ? ORDER BY uploaded_at DESC LIMIT 1',
      dbType
    );
    const newSOP: any = await db.query(selectQuery, [sopCode]);

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: uploadedBy || user.email,
      action: 'CREATE',
      entityType: 'SOP',
      entityId: sopCode,
      newValue: serializeForAudit(newSOP[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapSOPResponse(newSOP[0]),
      message: 'SOP uploaded successfully',
    });
  } catch (error: any) {
    console.error('Upload SOP error:', error);
    
    // Clean up saved file if database operation failed
    if (savedFileName) {
      try {
        const { deleteFile } = await import('@/lib/utils/file-storage');
        await deleteFile(savedFileName);
      } catch (cleanupError) {
        console.error('Error cleaning up file:', cleanupError);
      }
    }
    
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to upload SOP' },
      { status: 500 }
    );
  }
}

