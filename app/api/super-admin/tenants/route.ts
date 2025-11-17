import { NextRequest, NextResponse } from 'next/server';
import tenantsData from '@/lib/data/tenants.json';
import { Tenant } from '@/lib/types';
import { saasDb } from '@/lib/db/saas-db';
import { authenticate, unauthorizedResponse, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';

// Fallback to in-memory storage if database not configured
let tenants: Tenant[] = [...tenantsData] as Tenant[];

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

    if (useDatabase) {
      // Use Vercel Postgres
      const dbTenants = await saasDb.getTenants();
      
      // Map snake_case to camelCase
      const mappedTenants = dbTenants.map(mapTenantResponse);

      return NextResponse.json({
        success: true,
        data: mappedTenants,
        source: 'database',
      });
    }
    
    // Fallback to JSON
    return NextResponse.json({
      success: true,
      data: tenants,
      source: 'json',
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

    const body = await request.json();

    // Validate required fields
    if (!body.tenantName || !body.email) {
      return NextResponse.json(
        { success: false, message: 'Tenant name and email are required' },
        { status: 400 }
      );
    }

    // Generate tenant ID
    const existingCount = useDatabase ? 
      (await saasDb.getTenants()).length : 
      tenants.length;
    const tenantId = `TNT-${String(existingCount + 1).padStart(3, '0')}`;

    const newTenant = {
      tenantId,
      tenantName: body.tenantName,
      email: body.email,
      contactPerson: body.contactPerson,
      phone: body.phone,
      dbHost: body.dbHost || 'localhost',
      dbName: body.dbName,
      dbUsername: body.dbUsername,
      dbPassword: body.dbPassword,
      dbPort: body.dbPort || 3306,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
      createdBy: body.createdBy,
    };

    if (useDatabase) {
      // Save to Vercel Postgres
      const saved = await saasDb.createTenant(newTenant);
      
      return NextResponse.json({
        success: true,
        data: mapTenantResponse(saved),
        message: `Tenant '${body.tenantName}' created successfully`,
        source: 'database',
      });
    }

    // Fallback to JSON
    tenants.push(newTenant as Tenant);
    return NextResponse.json({
      success: true,
      data: newTenant,
      message: `Tenant '${body.tenantName}' created successfully`,
      source: 'json',
    });
  } catch (error) {
    console.error('Create tenant error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create tenant' },
      { status: 500 }
    );
  }
}

