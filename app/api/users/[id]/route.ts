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
    mfaPin: u.mfa_pin,
    status: u.status,
    createdAt: u.created_at,
    lastLogin: u.last_login,
  };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Only admins can update users
    if (!requireRole(user, ['super_admin', 'tenant_admin'])) {
      return forbiddenResponse('Only admins can update users');
    }

    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const body = await request.json();
    const updated = await saasDb.updateUser(params.id, body);

    if (!updated) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: mapUserResponse(updated),
      message: 'User updated successfully',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to update user',
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Only admins can delete users
    if (!requireRole(user, ['super_admin', 'tenant_admin'])) {
      return forbiddenResponse('Only admins can delete users');
    }

    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    // Check if user exists and get their role
    const userToDelete = await saasDb.getUserById(params.id);
    if (!userToDelete) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Prevent deletion of super_admin users
    if (userToDelete.role === 'super_admin') {
      return NextResponse.json(
        { success: false, message: 'Super Admin users cannot be deleted' },
        { status: 403 }
      );
    }

    // Prevent self-deletion
    if (userToDelete.email === user.email) {
      return NextResponse.json(
        { success: false, message: 'You cannot delete your own account' },
        { status: 403 }
      );
    }

    await saasDb.deleteUser(params.id);

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to delete user',
    }, { status: 500 });
  }
}

