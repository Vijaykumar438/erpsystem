import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

// Setup endpoint - no JWT required (for initial configuration)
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
        db_port = ${dbPort || 3306},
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

