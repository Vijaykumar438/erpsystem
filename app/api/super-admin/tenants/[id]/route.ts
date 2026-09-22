import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import { authenticate, unauthorizedResponse, forbiddenResponse, requireRole, canAccessTenant } from '@/lib/utils/auth-middleware';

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

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Allow users to view their own tenant details, but keep write access admin-only below.
    if (!canAccessTenant(user, params.id)) {
      return forbiddenResponse();
    }

    if (useDatabase) {
      const tenant = await saasDb.getTenant(params.id);
      
      if (!tenant) {
        return NextResponse.json(
          { success: false, message: 'Tenant not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: mapTenantResponse(tenant),
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Database not configured',
    }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch tenant',
    }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let savedLogoUrl: string | null = null;
  let oldLogoUrl: string | null = null;
  
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Only super_admin can update tenants
    if (!requireRole(user, ['super_admin'])) {
      return forbiddenResponse();
    }

    // Get existing tenant to check for old logo
    const existingTenant = await saasDb.getTenant(params.id);
    if (existingTenant) {
      oldLogoUrl = existingTenant.logo_url;
    }

    // Check if request is FormData (with logo) or JSON
    const contentType = request.headers.get('content-type') || '';
    let body: any;
    let logoUrl: string | null | undefined = undefined;

    if (contentType.includes('multipart/form-data')) {
      // Handle FormData with logo upload
      const formData = await request.formData();
      const logoFile = formData.get('logo') as File | null;
      const removeLogo = formData.get('removeLogo')?.toString() === 'true';
      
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
        status: formData.get('status')?.toString(),
      };

      // Handle logo removal
      if (removeLogo) {
        logoUrl = null; // Explicitly set to null for removal
        // Delete old logo if exists
        if (oldLogoUrl) {
          try {
            const { deleteLogoFile } = await import('@/lib/utils/logo-storage');
            await deleteLogoFile(oldLogoUrl);
          } catch (cleanupError) {
            console.error('Error deleting old logo:', cleanupError);
          }
        }
      }
      // Handle logo upload if provided
      else if (logoFile && logoFile.size > 0) {
        const { 
          validateLogoFileType, 
          validateLogoFileSize, 
          generateUniqueLogoFileName, 
          saveLogoFile,
          deleteLogoFile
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

        // Generate unique filename
        const uniqueFileName = generateUniqueLogoFileName(logoFile.name, params.id);
        
        // Save new logo file
        logoUrl = await saveLogoFile(logoFile, uniqueFileName);
        savedLogoUrl = logoUrl;
        
        // Delete old logo if exists
        if (oldLogoUrl) {
          try {
            await deleteLogoFile(oldLogoUrl);
          } catch (cleanupError) {
            console.error('Error deleting old logo:', cleanupError);
          }
        }
      } else {
        // No logo change, keep existing
        logoUrl = undefined; // Don't update logo_url field
      }
    } else {
      // Handle JSON request (backward compatibility)
      body = await request.json();
      logoUrl = body.logoUrl !== undefined ? body.logoUrl : undefined;
      
      // If explicitly setting to null, delete old logo
      if (logoUrl === null && oldLogoUrl) {
        try {
          const { deleteLogoFile } = await import('@/lib/utils/logo-storage');
          await deleteLogoFile(oldLogoUrl);
        } catch (cleanupError) {
          console.error('Error deleting old logo:', cleanupError);
        }
      }
    }

    if (useDatabase) {
      // Only include logoUrl in update if it was explicitly set
      const updateData = { ...body };
      if (logoUrl !== undefined) {
        updateData.logoUrl = logoUrl;
      }
      
      const updated = await saasDb.updateTenant(params.id, updateData);
      
      return NextResponse.json({
        success: true,
        data: mapTenantResponse(updated),
        message: 'Tenant updated successfully',
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Database not configured',
    }, { status: 500 });
  } catch (error: any) {
    console.error('Update tenant error:', error);
    
    // Clean up uploaded logo if error occurred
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
      message: error.message || 'Failed to update tenant',
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Only super_admin can delete tenants
    if (!requireRole(user, ['super_admin'])) {
      return forbiddenResponse();
    }

    if (useDatabase) {
      await saasDb.deleteTenant(params.id);

      return NextResponse.json({
        success: true,
        message: 'Tenant deleted successfully',
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Database not configured',
    }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to delete tenant',
    }, { status: 500 });
  }
}

