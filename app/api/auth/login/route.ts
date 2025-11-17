import { NextRequest, NextResponse } from 'next/server';
import users from '@/lib/data/users.json';
import tenants from '@/lib/data/tenants.json';
import { saasDb } from '@/lib/db/saas-db';

const useDatabase = process.env.POSTGRES_URL ? true : false;

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // Find user by email
    let user;
    if (useDatabase) {
      user = await saasDb.getUserByEmail(email);
    } else {
      user = users.find((u) => u.email === email);
    }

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
    const userTenantId = (user as any).tenant_id || user.tenantId;
    
    if (userTenantId) {
      if (useDatabase) {
        const tenant = await saasDb.getTenant(userTenantId);
        if (tenant) {
          tenantName = tenant.tenant_name || tenant.tenantName;
        }
      } else {
        const tenant = tenants.find((t) => t.tenantId === userTenantId);
        if (tenant) {
          tenantName = tenant.tenantName;
        }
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

