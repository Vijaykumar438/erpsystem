import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';
import { generateToken } from '@/lib/utils/jwt';

const useDatabase = process.env.POSTGRES_URL ? true : false;

export async function POST(request: NextRequest) {
  try {
    const { email, otp } = await request.json();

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

    // Look up tenant info and MFA PIN
    let expectedPin: string = '123456'; // fallback default
    let tenantName = 'Wondersys';
    const userTenantId = dbUser.tenant_id;

    if (userTenantId) {
      // Tenant user: get MFA PIN and name from tenant record
      const tenant = await saasDb.getTenant(userTenantId);
      if (tenant) {
        tenantName = tenant.tenant_name;
        if (tenant.mfa_pin) {
          expectedPin = tenant.mfa_pin;
        }
      }
    } else {
      // Super admin (no tenant): use user-level MFA PIN
      if (dbUser.mfa_pin) {
        expectedPin = dbUser.mfa_pin;
      }
    }

    // Verify MFA PIN
    if (otp !== expectedPin) {
      return NextResponse.json(
        { success: false, message: 'Invalid MFA PIN. Please try again.' },
        { status: 401 }
      );
    }

    // Generate JWT token
    const token = generateToken({
      userId: dbUser.user_id,
      email: dbUser.email,
      role: dbUser.role,
      tenantId: userTenantId,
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
        tenantId: userTenantId,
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
    console.error('MFA verification error:', error);
    return NextResponse.json(
      { success: false, message: 'Verification failed. Please try again.' },
      { status: 500 }
    );
  }
}
