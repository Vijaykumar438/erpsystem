import { NextRequest, NextResponse } from 'next/server';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb, seedInitialData } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';

// Seed initial data for a tenant (raw materials, stations, and shifts)
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const { tenantId } = await request.json();

    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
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

    // Use the seedInitialData function which seeds all three: raw materials, stations, and shifts
    const seedingResult = await seedInitialData(db, dbType);

    const totalSeeded = seedingResult.rawMaterials + seedingResult.stations + seedingResult.shifts;
    const hasErrors = seedingResult.errors.length > 0;

    // Build success message
    const parts: string[] = [];
    if (seedingResult.rawMaterials > 0) {
      parts.push(`${seedingResult.rawMaterials} raw material(s)`);
    }
    if (seedingResult.stations > 0) {
      parts.push(`${seedingResult.stations} station(s)`);
    }
    if (seedingResult.shifts > 0) {
      parts.push(`${seedingResult.shifts} shift(s)`);
    }

    let successMessage = '';
    if (totalSeeded > 0) {
      successMessage = `Successfully seeded ${parts.join(', ')}.`;
      if (seedingResult.errors.length > 0) {
        successMessage += ` ${seedingResult.errors.length} error(s) occurred.`;
      }
    } else {
      // Check if data already exists by querying counts
      const materialsCount: any = await db.query('SELECT COUNT(*) as count FROM inventory WHERE material_code IN (?, ?, ?, ?, ?)', 
        ['BTL-EMPTY', 'BALL-GREEN', 'BALL-BLUE', 'BALL-ORANGE', 'CAP-STD']);
      const stationsCount: any = await db.query('SELECT COUNT(*) as count FROM stations');
      const shiftsCount: any = await db.query('SELECT COUNT(*) as count FROM shifts');
      
      const matCount = Array.isArray(materialsCount) && materialsCount.length > 0 
        ? (materialsCount[0]?.count ?? materialsCount[0]?.[''] ?? 0) : 0;
      const stnCount = Array.isArray(stationsCount) && stationsCount.length > 0 
        ? (stationsCount[0]?.count ?? stationsCount[0]?.[''] ?? 0) : 0;
      const shfCount = Array.isArray(shiftsCount) && shiftsCount.length > 0 
        ? (shiftsCount[0]?.count ?? shiftsCount[0]?.[''] ?? 0) : 0;

      if (matCount >= 5 && stnCount >= 6 && shfCount >= 3) {
        successMessage = 'All initial data already exists (5 raw materials, 6 stations, 3 shifts). No new data seeded.';
      } else {
        successMessage = 'No new data was seeded.';
        if (seedingResult.errors.length > 0) {
          successMessage += ` Errors: ${seedingResult.errors.join('; ')}`;
        }
      }
    }

    return NextResponse.json({
      success: !hasErrors || totalSeeded > 0,
      message: successMessage,
      seeded: {
        rawMaterials: seedingResult.rawMaterials,
        stations: seedingResult.stations,
        shifts: seedingResult.shifts,
        errors: seedingResult.errors,
      },
      status: {
        total: {
          rawMaterials: 5,
          stations: 6,
          shifts: 3,
        },
        seeded: {
          rawMaterials: seedingResult.rawMaterials,
          stations: seedingResult.stations,
          shifts: seedingResult.shifts,
        },
        errors: seedingResult.errors.length,
      },
    }, { status: hasErrors && totalSeeded === 0 ? 500 : 200 });
  } catch (error: any) {
    console.error('Seed tenant data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to seed tenant data',
    }, { status: 500 });
  }
}

// Allow GET for browser access (with authentication)
export async function GET(request: NextRequest) {
  // Verify authentication
  const user = authenticate(request);
  if (!user) {
    return unauthorizedResponse();
  }

  const tenantId = request.nextUrl.searchParams.get('tenantId');
  if (!tenantId) {
    return NextResponse.json({
      success: false,
      message: 'Tenant ID is required as query parameter (e.g., ?tenantId=TNT-001)',
    }, { status: 400 });
  }

  // Create a POST request body and call POST handler
  const postRequest = new NextRequest(request.url, {
    method: 'POST',
    headers: request.headers,
    body: JSON.stringify({ tenantId }),
  });

  return POST(postRequest);
}

