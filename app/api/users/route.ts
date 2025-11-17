import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';

const useDatabase = process.env.POSTGRES_URL ? true : false;

export async function GET(request: NextRequest) {
  try {
    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const tenantId = request.nextUrl.searchParams.get('tenantId');
    const users = await saasDb.getUsers(tenantId || undefined);

    return NextResponse.json({
      success: true,
      data: users,
      source: 'database',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch users',
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const body = await request.json();

    // Check for duplicate email
    const existing = await saasDb.getUserByEmail(body.email);
    if (existing) {
      return NextResponse.json(
        { success: false, message: 'Email already exists' },
        { status: 409 }
      );
    }

    // Generate user ID
    const allUsers = await saasDb.getUsers();
    const userId = `USR-${String(allUsers.length + 1).padStart(3, '0')}`;

    const newUser = await saasDb.createUser({
      userId,
      tenantId: body.tenantId || null,
      fullName: body.fullName,
      email: body.email,
      password: body.password,
      role: body.role,
      status: body.status || 'active',
    });

    return NextResponse.json({
      success: true,
      data: newUser,
      message: 'User created successfully',
    });
  } catch (error: any) {
    console.error('Create user error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to create user',
    }, { status: 500 });
  }
}

