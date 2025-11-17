import { NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import tenantsData from '@/lib/data/tenants.json';
import usersData from '@/lib/data/users.json';

async function migrateData() {
  try {
    const results = {
      tenants: 0,
      users: 0,
      errors: [] as string[],
    };

    // Migrate tenants
    for (const tenant of tenantsData) {
      try {
        await saasDb.createTenant({
          tenantId: tenant.tenantId,
          tenantName: tenant.tenantName,
          email: tenant.email,
          contactPerson: tenant.contactPerson,
          phone: tenant.phone,
          dbHost: tenant.dbHost,
          dbName: tenant.dbName,
          dbUsername: tenant.dbUsername,
          dbPassword: tenant.dbPassword,
          dbPort: 3306,
          status: tenant.status,
          createdBy: tenant.createdBy,
        });
        results.tenants++;
      } catch (error: any) {
        results.errors.push(`Tenant ${tenant.tenantId}: ${error.message}`);
      }
    }

    // Migrate users
    for (const user of usersData) {
      try {
        await saasDb.createUser({
          userId: user.userId,
          tenantId: user.tenantId,
          fullName: user.fullName,
          email: user.email,
          password: user.password,
          role: user.role,
          status: user.status,
        });
        results.users++;
      } catch (error: any) {
        results.errors.push(`User ${user.userId}: ${error.message}`);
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

