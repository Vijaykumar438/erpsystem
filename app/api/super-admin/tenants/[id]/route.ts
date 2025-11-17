import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import { authenticate, unauthorizedResponse, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';

const useDatabase = process.env.POSTGRES_URL ? true : false;

// Helper to map snake_case to camelCase
function mapTenantResponse(t: any) {
  return {
    tenantId: t.tenant_id,
    tenantName: t.tenant_name,
    email: t.email,
    contactPerson: t.contact_person,
    phone: t.phone,
    dbHost: t.db_host,
    dbName: t.db_name,
    dbUsername: t.db_username,
    dbPassword: t.db_password,
    dbPort: t.db_port,
    status: t.status,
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

    // Only super_admin can view tenants
    if (!requireRole(user, ['super_admin'])) {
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

    const body = await request.json();

    if (useDatabase) {
      const updated = await saasDb.updateTenant(params.id, body);
      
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

