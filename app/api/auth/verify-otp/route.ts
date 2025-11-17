import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import { generateToken } from '@/lib/utils/jwt';

// Demo OTP is always 123456
const DEMO_OTP = '123456';

const useDatabase = process.env.POSTGRES_URL ? true : false;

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

    if (!useDatabase) {
      return NextResponse.json(
        { success: false, message: 'Database not configured' },
        { status: 500 }
      );
    }

    // Find user from database
    const dbUser = await saasDb.getUserByEmail(email);

    if (!dbUser) {
      return NextResponse.json(
        { success: false, message: 'User not found.' },
        { status: 404 }
      );
    }

    // Get tenant info
    let tenantName = 'Wondersys';
    const userTenantId = dbUser.tenant_id;
    
    if (userTenantId) {
      const tenant = await saasDb.getTenant(userTenantId);
      if (tenant) {
        tenantName = tenant.tenant_name;
      }
    }

    // Generate JWT token
    const token = generateToken({
      userId: dbUser.user_id,
      email: dbUser.email,
      role: dbUser.role,
      tenantId: userTenantId || undefined,
      tenantName,
    });

    // Create session
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 8); // 8 hours

    const session = {
      user: {
        userId: dbUser.user_id,
        email: dbUser.email,
        fullName: dbUser.full_name,
        role: dbUser.role,
        tenantId: userTenantId || undefined,
        tenantName,
      },
      token, // JWT token
      expiresAt: expiresAt.toISOString(),
    };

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

