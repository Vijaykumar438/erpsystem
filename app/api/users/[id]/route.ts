import { NextRequest, NextResponse } from 'next/server';
import usersData from '@/lib/data/users.json';
import { User } from '@/lib/types';

// In-memory storage for demo
let users: User[] = [...usersData] as User[];

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const index = users.findIndex((u) => u.userId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    users[index] = {
      ...users[index],
      ...body,
    };

    return NextResponse.json({
      success: true,
      data: users[index],
      message: 'User updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update user' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = users.findIndex((u) => u.userId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    users = users.filter((u) => u.userId !== params.id);

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete user' },
      { status: 500 }
    );
  }
}

