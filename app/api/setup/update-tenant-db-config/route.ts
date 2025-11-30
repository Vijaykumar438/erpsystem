import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

// Setup endpoint - configures TNT-001 with provided SQL Server credentials
export async function GET() {
  try {
    // Hardcoded for TNT-001 setup (for browser access)
    await sql`
      UPDATE tenants SET
        db_host = 'sql12.freesqldatabase.com',
        db_name = 'sql12808213',
        db_username = 'sql12808213',
        db_password = 'zPsGEkK21z',
        db_port = 1433,
        last_updated = CURRENT_TIMESTAMP
      WHERE tenant_id = 'TNT-001'
    `;

    return NextResponse.json({
      success: true,
      message: 'Tenant TNT-001 configured with SQL Server database',
      config: {
        host: 'sql12.freesqldatabase.com',
        database: 'sql12808213',
        port: 1433,
      },
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message,
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { tenantId, dbHost, dbName, dbUsername, dbPassword, dbPort } = await request.json();

    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    await sql`
      UPDATE tenants SET
        db_host = ${dbHost},
        db_name = ${dbName},
        db_username = ${dbUsername},
        db_password = ${dbPassword},
        db_port = ${dbPort || 1433},
        last_updated = CURRENT_TIMESTAMP
      WHERE tenant_id = ${tenantId}
    `;

    return NextResponse.json({
      success: true,
      message: `Tenant ${tenantId} database configuration updated`,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message,
    }, { status: 500 });
  }
}

