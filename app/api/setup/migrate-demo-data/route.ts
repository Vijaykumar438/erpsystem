import { NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';

// Hardcoded seed data (since JSON files deleted)
const tenantsData = [
  {
    tenantName: "AcmePlastics",
    email: "admin@acmeplastics.com",
    contactPerson: "John Doe",
    phone: "+1-234-567-8900",
    dbHost: "sql12.freesqldatabase.com",
    dbName: "sql12808213",
    dbUsername: "sql12808213",
    dbPassword: "zPsGEkK21z",
    dbPort: 1433,
    status: "active",
    createdBy: "superadmin@wondersys.com",
  },
  {
    tenantName: "GlobalManufacturing",
    email: "admin@globalmfg.com",
    contactPerson: "Jane Smith",
    phone: "+1-234-567-8901",
    dbHost: "localhost",
    dbName: "global_erp_db",
    dbUsername: "global_admin",
    dbPassword: "SecurePass@456",
    dbPort: 1433,
    status: "active",
    createdBy: "superadmin@wondersys.com",
  },
];

const usersData = [
  { fullName: "Super Admin", email: "superadmin@wondersys.com", password: "Wonder@123", role: "super_admin", status: "active", tenantId: null },
  { fullName: "John Doe", email: "admin@acmeplastics.com", password: "Acme@123", role: "tenant_admin", status: "active", tenantId: null }, // Will update after tenant created
  { fullName: "Jane Smith", email: "operator1@acmeplastics.com", password: "Oper@123", role: "operator", status: "active", tenantId: null },
  { fullName: "Bob Johnson", email: "operator2@acmeplastics.com", password: "Oper@123", role: "operator", status: "active", tenantId: null },
  { fullName: "Alice Brown", email: "viewer@acmeplastics.com", password: "View@123", role: "viewer", status: "active", tenantId: null },
  { fullName: "Mike Wilson", email: "admin@globalmfg.com", password: "Global@123", role: "tenant_admin", status: "active", tenantId: null },
  { fullName: "Sarah Davis", email: "operator@globalmfg.com", password: "Oper@123", role: "operator", status: "active", tenantId: null },
];

async function migrateData() {
  try {
    const results = {
      tenants: 0,
      users: 0,
      errors: [] as string[],
    };

    // Migrate tenants (ID auto-generated)
    const createdTenants: any[] = [];
    for (const tenant of tenantsData) {
      try {
        const created = await saasDb.createTenant(tenant);
        createdTenants.push(created);
        results.tenants++;
      } catch (error: any) {
        results.errors.push(`Tenant ${tenant.email}: ${error.message}`);
      }
    }

    // Migrate users (ID auto-generated, link to tenants)
    for (const user of usersData) {
      try {
        // Find tenant ID for tenant admins/operators
        let tenantId = null;
        if (user.email.includes('@acmeplastics.com')) {
          const acmeTenant = createdTenants.find(t => t.email === 'admin@acmeplastics.com');
          tenantId = acmeTenant?.tenant_id || null;
        } else if (user.email.includes('@globalmfg.com')) {
          const globalTenant = createdTenants.find(t => t.email === 'admin@globalmfg.com');
          tenantId = globalTenant?.tenant_id || null;
        }

        await saasDb.createUser({
          tenantId,
          fullName: user.fullName,
          email: user.email,
          password: user.password,
          role: user.role,
          status: user.status,
        });
        results.users++;
      } catch (error: any) {
        results.errors.push(`User ${user.email}: ${error.message}`);
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Demo data migrated successfully',
      migrated: results,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message,
    }, { status: 500 });
  }
}

// Allow both GET and POST for browser access
export async function GET() {
  return migrateData();
}

export async function POST() {
  return migrateData();
}

