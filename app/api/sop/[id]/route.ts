import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getFile, deleteFile, extractFileNameFromPath } from '@/lib/utils/file-storage';
import mysql from 'mysql2/promise';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const [sops]: any = await connection.execute(
      'SELECT * FROM sop_library WHERE sop_id = ?',
      [params.id]
    );

    if (!sops || sops.length === 0) {
      return NextResponse.json(
        { success: false, message: 'SOP not found' },
        { status: 404 }
      );
    }

    const sop = sops[0];
    const filePathOrUrl = sop.file_path;
    
    // If it's a blob URL, redirect to it or fetch it
    if (filePathOrUrl.startsWith('http://') || filePathOrUrl.startsWith('https://')) {
      // For blob storage, we can redirect to the URL or fetch and return
      // Option 1: Redirect (simpler, but file opens in new tab)
      // return NextResponse.redirect(filePathOrUrl);
      
      // Option 2: Fetch and return (allows inline viewing)
      try {
        const fileBuffer = await getFile(filePathOrUrl);
        const fileName = sop.file_name || extractFileNameFromPath(filePathOrUrl);
        const isPdf = fileName.toLowerCase().endsWith('.pdf');
        const contentType = isPdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        
        return new NextResponse(new Uint8Array(fileBuffer), {
          headers: {
            'Content-Type': contentType,
            'Content-Disposition': `inline; filename="${fileName}"`,
            'Content-Length': fileBuffer.length.toString(),
          },
        });
      } catch (error) {
        // If fetch fails, redirect to the URL
        return NextResponse.redirect(filePathOrUrl);
      }
    }
    
    // Local file storage
    const storedFileName = extractFileNameFromPath(filePathOrUrl);
    const fileBuffer = await getFile(storedFileName);
    
    // Determine content type based on file extension
    const fileName = sop.file_name || storedFileName;
    const isPdf = fileName.toLowerCase().endsWith('.pdf');
    const contentType = isPdf ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    // Return file with appropriate headers
    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch (error: any) {
    console.error('Get SOP file error:', error);
    if (error.message === 'File not found') {
      return NextResponse.json(
        { success: false, message: 'File not found on server' },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to retrieve file' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get SOP info before deleting to get file path
    const [sops]: any = await connection.execute(
      'SELECT file_path FROM sop_library WHERE sop_id = ?',
      [params.id]
    );

    if (!sops || sops.length === 0) {
      return NextResponse.json(
        { success: false, message: 'SOP not found' },
        { status: 404 }
      );
    }

    const sop = sops[0];
    const storedFileName = extractFileNameFromPath(sop.file_path);

    // Delete from database
    const [result]: any = await connection.execute(
      'DELETE FROM sop_library WHERE sop_id = ?',
      [params.id]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'SOP not found' },
        { status: 404 }
      );
    }

    // Delete file from disk
    try {
      await deleteFile(storedFileName);
    } catch (fileError) {
      console.error('Error deleting file from disk:', fileError);
      // Continue even if file deletion fails
    }

    return NextResponse.json({
      success: true,
      message: 'SOP deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete SOP error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete SOP' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}

