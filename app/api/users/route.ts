import { NextRequest, NextResponse } from 'next/server';
import usersData from '@/lib/data/users.json';
import { User } from '@/lib/types';

// In-memory storage for demo
let users: User[] = [...usersData] as User[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: users,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check for duplicate email
    if (users.find((u) => u.email === body.email)) {
      return NextResponse.json(
        { success: false, message: 'Email already exists' },
        { status: 409 }
      );
    }

    // Generate user ID
    const userId = `USR-${String(users.length + 1).padStart(3, '0')}`;

    const newUser: User = {
      userId: userId,
      tenantId: body.tenantId,
      fullName: body.fullName,
      email: body.email,
      password: body.password,
      role: body.role,
      status: body.status || 'active',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);

    return NextResponse.json({
      success: true,
      data: newUser,
      message: 'User created successfully',
    });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create user' },
      { status: 500 }
    );
  }
}

