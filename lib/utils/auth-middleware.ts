import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, extractToken, JWTPayload } from './jwt';

export interface AuthenticatedRequest extends NextRequest {
  user?: JWTPayload;
}

// Verify authentication and return user payload
export function authenticate(request: NextRequest): JWTPayload | null {
  try {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader) {
      console.warn('[Auth] No Authorization header found');
      return null;
    }
    
    const token = extractToken(authHeader);
    
    if (!token) {
      console.warn('[Auth] No token found in Authorization header');
      return null;
    }

    const payload = verifyToken(token);
    
    if (!payload) {
      console.warn('[Auth] Token verification failed');
      return null;
    }

    return payload;
  } catch (error) {
    console.error('[Auth] Authentication error:', error);
    return null;
  }
}

// Create unauthorized response
export function unauthorizedResponse(message: string = 'Authentication required') {
  return NextResponse.json({
    success: false,
    message,
    error: 'UNAUTHORIZED',
  }, { status: 401 });
}

// Create forbidden response
export function forbiddenResponse(message: string = 'Access denied') {
  return NextResponse.json({
    success: false,
    message,
    error: 'FORBIDDEN',
  }, { status: 403 });
}

// Check if user has required role
export function requireRole(user: JWTPayload, allowedRoles: string[]): boolean {
  return allowedRoles.includes(user.role);
}

// Check if user can access tenant data
export function canAccessTenant(user: JWTPayload, tenantId: string): boolean {
  // Super admin can access all tenants
  if (user.role === 'super_admin') return true;
  
  // Other users can only access their own tenant
  return user.tenantId === tenantId;
}

