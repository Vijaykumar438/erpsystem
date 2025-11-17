import { NextRequest, NextResponse } from 'next/server';
import users from '@/lib/data/users.json';
import tenants from '@/lib/data/tenants.json';

// Demo OTP is always 123456
const DEMO_OTP = '123456';

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

    // Verify OTP (in demo, always accept 123456)
    if (otp !== DEMO_OTP) {
      return NextResponse.json(
        { success: false, message: 'Invalid code. Please try again.' },
        { status: 401 }
      );
    }

    // Find user
    const user = users.find((u) => u.email === email);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    // Get tenant info
    let tenantName = 'Wondersys';
    if (user.tenantId) {
      const tenant = tenants.find((t) => t.tenantId === user.tenantId);
      if (tenant) {
        tenantName = tenant.tenantName;
      }
    }

    // Create session
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 8); // 8 hours session

    const session = {
      user: {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        tenantId: user.tenantId || undefined,
        tenantName,
      },
      token: `demo-token-${user.userId}-${Date.now()}`,
      expiresAt: expiresAt.toISOString(),
    };

    // Update last login
    // In production, this would update the database

    return NextResponse.json({
      success: true,
      session,
      message: 'Login successful',
    });
  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { success: false, message: 'Verification failed. Please try again.' },
      { status: 500 }
    );
  }
}

