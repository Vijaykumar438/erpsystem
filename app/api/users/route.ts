import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import { authenticate, unauthorizedResponse, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';

const useDatabase = process.env.POSTGRES_URL ? true : false;

// Helper to map snake_case to camelCase
function mapUserResponse(u: any) {
  return {
    userId: u.user_id,
    tenantId: u.tenant_id,
    fullName: u.full_name,
    email: u.email,
    password: u.password,
    role: u.role,
    status: u.status,
    createdAt: u.created_at,
    lastLogin: u.last_login,
  };
}

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Only admins can list users
    if (!requireRole(user, ['super_admin', 'tenant_admin'])) {
      return forbiddenResponse('Only admins can view users');
    }

    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Super admin sees all, tenant admin sees only their tenant's users
    const tenantId = user.role === 'super_admin' 
      ? request.nextUrl.searchParams.get('tenantId') || undefined
      : user.tenantId;
    
    const dbUsers = await saasDb.getUsers(tenantId);

    return NextResponse.json({
      success: true,
      data: dbUsers.map(mapUserResponse),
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
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Only admins can create users
    if (!requireRole(user, ['super_admin', 'tenant_admin'])) {
      return forbiddenResponse('Only admins can create users');
    }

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
      data: mapUserResponse(newUser),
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

