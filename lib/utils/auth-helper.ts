import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';

// Extract tenantId from session/cookies/headers
export function getTenantIdFromRequest(request: NextRequest): string | null {
  try {
    // Try from query params first
    const queryTenantId = request.nextUrl.searchParams.get('tenantId');
    if (queryTenantId) return queryTenantId;

    // Try from headers
    const headerTenantId = request.headers.get('x-tenant-id');
    if (headerTenantId) return headerTenantId;

    // Default for testing
    return 'TNT-001';
  } catch (error) {
    return null;
  }
}

// Check if database is configured
export function isDatabaseConfigured(): boolean {
  return !!process.env.POSTGRES_URL;
}

