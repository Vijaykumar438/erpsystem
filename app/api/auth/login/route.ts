import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';

const useDatabase = process.env.POSTGRES_URL ? true : false;

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!useDatabase) {
      return NextResponse.json(
        { success: false, message: 'Database not configured' },
        { status: 500 }
      );
    }

    // Find user by email from database
    const user = await saasDb.getUserByEmail(email);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password. Please try again.' },
        { status: 401 }
      );
    }

    // Check if user is active
    if (user.status !== 'active') {
      return NextResponse.json(
        { success: false, message: 'Your account has been locked. Please contact administrator.' },
        { status: 403 }
      );
    }

    // Verify password (in demo mode, plain text comparison)
    if (user.password !== password) {
      return NextResponse.json(
        { success: false, message: 'Invalid email or password. Please try again.' },
        { status: 401 }
      );
    }

    // Get tenant info if user has tenantId
    let tenantName = 'Wondersys';
    const userTenantId = user.tenant_id;
    
    if (userTenantId) {
      const tenant = await saasDb.getTenant(userTenantId);
      if (tenant) {
        tenantName = tenant.tenant_name;
      }
    }

    // Store email in temporary session for OTP verification
    // In production, you would send actual OTP via email/SMS
    return NextResponse.json({
      success: true,
      requiresOtp: true,
      message: `OTP sent to ${email}`,
      email,
      tenantName,
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { success: false, message: 'Unable to connect. Please check your internet connection.' },
      { status: 500 }
    );
  }
}

