// Get tenantId from authenticated user session
// This should be called server-side from API routes

export function getTenantIdFromHeaders(headers: Headers): string | null {
  // In a real app, you'd decode JWT token or read from session cookie
  // For now, get from header that frontend sets
  const tenantId = headers.get('x-tenant-id');
  return tenantId;
}

export function requireTenantId(tenantId: string | null): string {
  if (!tenantId) {
    throw new Error('Tenant ID required. User must be authenticated.');
  }
  return tenantId;
}

