import jwt from 'jsonwebtoken';

// JWT Secret from environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'wondersys-erp-secret-key-change-in-production';
const JWT_EXPIRY = '8h'; // 8 hours

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
  tenantId?: string;
  tenantName?: string;
}

// Generate JWT token
export function generateToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
    issuer: 'wondersys-erp',
  });
}

// Verify JWT token
export function verifyToken(token: string): JWTPayload | null {
  try {
    if (!JWT_SECRET) {
      console.error('[JWT] JWT_SECRET is not configured');
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'wondersys-erp',
    }) as JWTPayload;
    
    return decoded;
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      console.warn('[JWT] Token expired');
    } else if (error.name === 'JsonWebTokenError') {
      console.warn('[JWT] Invalid token:', error.message);
    } else {
      console.error('[JWT] Verification failed:', error);
    }
    return null;
  }
}

// Extract token from Authorization header
export function extractToken(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove "Bearer " prefix
}

// Verify user has required role
export function hasRole(userRole: string, requiredRoles: string[]): boolean {
  return requiredRoles.includes(userRole);
}

// Verify user belongs to tenant (or is super_admin)
export function canAccessTenant(userRole: string, userTenantId: string | undefined, targetTenantId: string): boolean {
  // Super admin can access all tenants
  if (userRole === 'super_admin') return true;
  
  // Other users can only access their own tenant
  return userTenantId === targetTenantId;
}

