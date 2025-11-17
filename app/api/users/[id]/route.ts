import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';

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

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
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
    if (!useDatabase) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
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

