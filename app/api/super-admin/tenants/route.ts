import { NextRequest, NextResponse } from 'next/server';
import tenantsData from '@/lib/data/tenants.json';
import { Tenant } from '@/lib/types';
import { saasDb } from '@/lib/db/saas-db';

// Fallback to in-memory storage if database not configured
let tenants: Tenant[] = [...tenantsData] as Tenant[];

// Check if using real database
const useDatabase = process.env.POSTGRES_URL ? true : false;

export async function GET(request: NextRequest) {
  try {
    if (useDatabase) {
      // Use Vercel Postgres
      const dbTenants = await saasDb.getTenants();
      return NextResponse.json({
        success: true,
        data: dbTenants,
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
    // Fallback to JSON on database error
    return NextResponse.json({
      success: true,
      data: tenants,
      source: 'json-fallback',
    });
  }
}

export async function POST(request: NextRequest) {
  try {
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
        data: saved,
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

