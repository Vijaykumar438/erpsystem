import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { saasDb } from '@/lib/db/saas-db';
import { TenantDataGenerator } from '@/lib/data/generators/tenant-data-generator';

// Populate tenant with comprehensive test data
export async function POST(request: NextRequest) {
  let connection;
  try {
    // Verify authentication - only super_admin can populate data
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json(
        { success: false, message: 'Only super admin can populate tenant data' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { tenantId, clearExisting = false, months: monthsParam } = body;

    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    // Parse and validate months parameter
    let months = 6; // Default to 6 months
    if (monthsParam !== undefined && monthsParam !== null) {
      const parsed = typeof monthsParam === 'number' ? monthsParam : parseInt(String(monthsParam), 10);
      if (!isNaN(parsed) && [6, 12, 18].includes(parsed)) {
        months = parsed;
      } else {
        return NextResponse.json({
          success: false,
          message: 'Months must be 6, 12, or 18',
        }, { status: 400 });
      }
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Verify tenant exists
    const tenant = await saasDb.getTenant(tenantId);
    if (!tenant) {
      return NextResponse.json({
        success: false,
        message: 'Tenant not found',
      }, { status: 404 });
    }

    // Get tenant database config
    const config = await getTenantDbConfig(tenantId);
    connection = await getTenantDb(config);

    // Initialize generator with months parameter
    const generator = new TenantDataGenerator(connection, tenantId, months);

    // Clear existing data if requested
    if (clearExisting) {
      await generator.clearAllData();
    }

    // Generate all data
    const result = await generator.generateAllData();

    // Calculate total records generated
    const totalGenerated = Object.values(result).reduce((sum: number, val: any) => {
      if (typeof val === 'number') return sum + val;
      return sum;
    }, 0);

    const successMessage = `Successfully populated ${totalGenerated} records across all modules.`;

    return NextResponse.json({
      success: totalGenerated > 0,
      message: successMessage,
      data: result,
      status: {
        totalGenerated,
      },
    }, { status: totalGenerated === 0 ? 500 : 200 });
  } catch (error: any) {
    console.error('Populate tenant data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to populate tenant data',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    }, { status: 500 });
  } finally {
    // Connection pooling handles cleanup automatically
  }
}

