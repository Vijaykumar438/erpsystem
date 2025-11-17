import { NextResponse } from 'next/server';
import { sql } from '@vercel/postgres';

export async function POST() {
  try {
    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 400 });
    }

    // Drop all tables in Neon
    await sql`DROP TABLE IF EXISTS delivery_locations CASCADE`;
    await sql`DROP TABLE IF EXISTS audit_log CASCADE`;
    await sql`DROP TABLE IF EXISTS users CASCADE`;
    await sql`DROP TABLE IF EXISTS tenants CASCADE`;

    return NextResponse.json({
      success: true,
      message: 'All tables dropped successfully. Database is clean.',
    });
  } catch (error: any) {
    console.error('Drop tables error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to drop tables',
    }, { status: 500 });
  }
}

