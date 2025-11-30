import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';
import { authenticate, unauthorizedResponse, requireRole } from '@/lib/utils/auth-middleware';

/**
 * Migration endpoint to add logo_url column to tenants table
 * This is a one-time migration for existing databases
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse('Please login to run migration');
    }

    // Only super_admin can run migrations
    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json({
        success: false,
        message: 'Only super admin can run migrations',
      }, { status: 403 });
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'POSTGRES_URL not configured',
      }, { status: 500 });
    }

    // Check if column already exists
    const columnExists = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'tenants' 
      AND column_name = 'logo_url'
    `;

    if (columnExists.rows.length > 0) {
      return NextResponse.json({
        success: true,
        message: 'logo_url column already exists',
        migrated: false,
      });
    }

    // Add the column
    await sql`ALTER TABLE tenants ADD COLUMN logo_url VARCHAR(500)`;

    return NextResponse.json({
      success: true,
      message: 'logo_url column added successfully',
      migrated: true,
    });
  } catch (error: any) {
    console.error('Migration error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to migrate database',
    }, { status: 500 });
  }
}

// GET endpoint to check migration status
export async function GET() {
  try {
    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'POSTGRES_URL not configured',
      }, { status: 500 });
    }

    // Check if column exists
    const columnExists = await sql`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'tenants' 
      AND column_name = 'logo_url'
    `;

    return NextResponse.json({
      success: true,
      columnExists: columnExists.rows.length > 0,
      message: columnExists.rows.length > 0 
        ? 'logo_url column exists' 
        : 'logo_url column does not exist - run POST to migrate',
    });
  } catch (error: any) {
    console.error('Check migration status error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to check migration status',
    }, { status: 500 });
  }
}

