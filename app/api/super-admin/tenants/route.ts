import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import { authenticate, unauthorizedResponse, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';

// Check if using real database
const useDatabase = process.env.POSTGRES_URL ? true : false;

// Helper to map snake_case to camelCase
function mapTenantResponse(t: any) {
  return {
    tenantId: t.tenant_id,
    tenantName: t.tenant_name,
    email: t.email,
    contactPerson: t.contact_person,
    phone: t.phone,
    mfaPin: t.mfa_pin,
    dbHost: t.db_host,
    dbName: t.db_name,
    dbUsername: t.db_username,
    dbPassword: t.db_password,
    dbPort: t.db_port,
    status: t.status,
    logoUrl: t.logo_url,
    createdAt: t.created_at,
    createdBy: t.created_by,
    lastUpdated: t.last_updated,
  };
}

export async function GET(request: NextRequest) {
  try {
    // Verify JWT authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse('Please login to access this resource');
    }

    // Only super_admin can list all tenants
    if (!requireRole(user, ['super_admin'])) {
      return forbiddenResponse('Only super admin can access tenant management');
    }

    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Use Vercel Postgres
    const dbTenants = await saasDb.getTenants();
    
    // Map snake_case to camelCase
    const mappedTenants = dbTenants.map(mapTenantResponse);

    return NextResponse.json({
      success: true,
      data: mappedTenants,
      source: 'database',
    });
  } catch (error) {
    console.error('Fetch tenants error:', error);
    return NextResponse.json({
      success: false,
      message: 'Failed to fetch tenants',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  let savedLogoUrl: string | null = null;
  
  try {
    // Verify JWT authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse('Please login to create tenants');
    }

    // Only super_admin can create tenants
    if (!requireRole(user, ['super_admin'])) {
      return forbiddenResponse('Only super admin can create tenants');
    }

    // Check if request is FormData (with logo) or JSON
    const contentType = request.headers.get('content-type') || '';
    let body: any;
    let logoUrl: string | null = null;

    if (contentType.includes('multipart/form-data')) {
      // Handle FormData with logo upload
      const formData = await request.formData();
      const logoFile = formData.get('logo') as File | null;
      
      // Extract other form fields
      body = {
        tenantName: formData.get('tenantName')?.toString(),
        email: formData.get('email')?.toString(),
        contactPerson: formData.get('contactPerson')?.toString(),
        phone: formData.get('phone')?.toString(),
        mfaPin: formData.get('mfaPin')?.toString(),
        dbHost: formData.get('dbHost')?.toString(),
        dbName: formData.get('dbName')?.toString(),
        dbUsername: formData.get('dbUsername')?.toString(),
        dbPassword: formData.get('dbPassword')?.toString(),
        dbPort: formData.get('dbPort') ? parseInt(formData.get('dbPort')!.toString()) : 1433,
        status: formData.get('status')?.toString() || 'active',
        createdBy: formData.get('createdBy')?.toString(),
      };

      // Handle logo upload if provided
      if (logoFile && logoFile.size > 0) {
        const { 
          validateLogoFileType, 
          validateLogoFileSize, 
          generateUniqueLogoFileName, 
          saveLogoFile 
        } = await import('@/lib/utils/logo-storage');
        
        // Validate logo file
        if (!validateLogoFileType(logoFile.name, logoFile.type)) {
          return NextResponse.json({
            success: false,
            message: 'Invalid logo file type. Only PNG, JPG, and SVG files are allowed.',
          }, { status: 400 });
        }

        if (!validateLogoFileSize(logoFile.size)) {
          return NextResponse.json({
            success: false,
            message: 'Logo file size exceeds 5MB limit',
          }, { status: 400 });
        }

        // Generate unique filename (we'll use a temporary tenant ID for now)
        const tempTenantId = `TEMP-${Date.now()}`;
        const uniqueFileName = generateUniqueLogoFileName(logoFile.name, tempTenantId);
        
        // Save logo file
        logoUrl = await saveLogoFile(logoFile, uniqueFileName);
        savedLogoUrl = logoUrl;
      }
    } else {
      // Handle JSON request (backward compatibility)
      body = await request.json();
      logoUrl = body.logoUrl || null;
    }

    // Validate required fields
    if (!body.tenantName || !body.email) {
      // Clean up uploaded logo if validation fails
      if (savedLogoUrl) {
        try {
          const { deleteLogoFile } = await import('@/lib/utils/logo-storage');
          await deleteLogoFile(savedLogoUrl);
        } catch (cleanupError) {
          console.error('Error cleaning up logo:', cleanupError);
        }
      }
      return NextResponse.json(
        { success: false, message: 'Tenant name and email are required' },
        { status: 400 }
      );
    }

    if (!useDatabase) {
      // Clean up uploaded logo if database is not configured
      if (savedLogoUrl) {
        try {
          const { deleteLogoFile } = await import('@/lib/utils/logo-storage');
          await deleteLogoFile(savedLogoUrl);
        } catch (cleanupError) {
          console.error('Error cleaning up logo:', cleanupError);
        }
      }
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Save to Vercel Postgres (ID auto-generated by database)
    const saved = await saasDb.createTenant({
      tenantName: body.tenantName,
      email: body.email,
      contactPerson: body.contactPerson,
      phone: body.phone,
      mfaPin: body.mfaPin,
      dbHost: body.dbHost,
      dbName: body.dbName,
      dbUsername: body.dbUsername,
      dbPassword: body.dbPassword,
      dbPort: body.dbPort || 1433,
      status: body.status || 'active',
      logoUrl: logoUrl,
      createdBy: body.createdBy,
    });
    
    return NextResponse.json({
      success: true,
      data: mapTenantResponse(saved),
      message: `Tenant '${body.tenantName}' created successfully`,
      source: 'database',
    });
  } catch (error: any) {
    console.error('Create tenant error:', error);
    
    // Clean up uploaded logo if error occurred
    if (savedLogoUrl) {
      try {
        const { deleteLogoFile } = await import('@/lib/utils/logo-storage');
        await deleteLogoFile(savedLogoUrl);
      } catch (cleanupError) {
        console.error('Error cleaning up logo:', cleanupError);
      }
    }
    
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create tenant' },
      { status: 500 }
    );
  }
}

