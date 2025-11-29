import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';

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

    const locations: any = await db.query(
      'SELECT DISTINCT location FROM delivery_locations ORDER BY location'
    );

    const locationList = locations.map((row: any) => row.location);

    return NextResponse.json({
      success: true,
      data: locationList,
      source: dbType,
    });
  } catch (error: any) {
    console.error('Fetch locations error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch locations',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { tenantId, location } = await request.json();

    if (!tenantId || !location) {
      return NextResponse.json(
        { success: false, message: 'Tenant ID and location are required' },
        { status: 400 }
      );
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

    // Check if location exists (database-specific LOWER function)
    const existing: any = await db.query(
      'SELECT * FROM delivery_locations WHERE LOWER(location) = LOWER(?)',
      [location]
    );

    if (Array.isArray(existing) && existing.length === 0) {
      await db.query(
        'INSERT INTO delivery_locations (location) VALUES (?)',
        [location]
      );
    } else if (Array.isArray(existing) && existing.length > 0) {
      // Increment usage count if location exists
      await db.query(
        'UPDATE delivery_locations SET usage_count = usage_count + 1 WHERE LOWER(location) = LOWER(?)',
        [location]
      );
    }

    const allLocations: any = await db.query(
      'SELECT DISTINCT location FROM delivery_locations ORDER BY location'
    );

    return NextResponse.json({
      success: true,
      data: allLocations.map((row: any) => row.location),
      message: 'Location saved',
    });
  } catch (error: any) {
    console.error('Save location error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to save location' },
      { status: 500 }
    );
  }
}

