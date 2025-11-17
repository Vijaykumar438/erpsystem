import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse } from '@/lib/utils/auth-middleware';

// BOM data comes from tenant MySQL (will work when MySQL is accessible)
export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // TODO: Query from tenant MySQL when connection works
    return NextResponse.json({
      success: true,
      data: [], // Empty until tenant MySQL is connected
      message: 'BOM data will load from tenant database when MySQL is configured',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch BOMs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // TODO: Insert into tenant MySQL when connection works
    return NextResponse.json({
      success: false,
      message: 'BOM creation will work when tenant MySQL database is accessible',
    }, { status: 503 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to add BOM item' },
      { status: 500 }
    );
  }
}

