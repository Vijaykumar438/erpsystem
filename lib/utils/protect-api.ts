// Reusable API protection wrapper
import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, forbiddenResponse, canAccessTenant, requireRole } from './auth-middleware';

export type ProtectedHandler = (request: NextRequest, user: any, ...args: any[]) => Promise<NextResponse>;

// Wrap API handler with authentication
export function withAuth(handler: ProtectedHandler, options?: {
  allowedRoles?: string[];
  requireTenant?: boolean;
}) {
  return async (request: NextRequest, ...args: any[]) => {
    // Verify authentication
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    // Check role if specified
    if (options?.allowedRoles && !requireRole(user, options.allowedRoles)) {
      return forbiddenResponse('Insufficient permissions');
    }

    // Check tenant access if required
    if (options?.requireTenant) {
      const tenantId = request.nextUrl.searchParams.get('tenantId') || 
                       (await request.json().then(body => body.tenantId).catch(() => null));
      
      if (tenantId && !canAccessTenant(user, tenantId)) {
        return forbiddenResponse('Cannot access this tenant\'s data');
      }
    }

    // Call the actual handler with user context
    return handler(request, user, ...args);
  };
}

// Shorthand for admin-only routes
export function adminOnly(handler: ProtectedHandler) {
  return withAuth(handler, { allowedRoles: ['super_admin', 'tenant_admin'] });
}

// Shorthand for super admin only
export function superAdminOnly(handler: ProtectedHandler) {
  return withAuth(handler, { allowedRoles: ['super_admin'] });
}

// Shorthand for tenant-scoped data
export function tenantScoped(handler: ProtectedHandler) {
  return withAuth(handler, { requireTenant: true });
}

