// Audit Logger Utility
// Creates audit log entries for all CRUD operations

import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';

export interface AuditLogEvent {
  tenantId: string;
  userEmail: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'VIEW';
  entityType: string;
  entityId?: string;
  oldValue?: string;
  newValue?: string;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Log an audit event to the tenant's audit_log table
 */
export async function logAuditEvent(event: AuditLogEvent): Promise<void> {
  try {
    if (!process.env.POSTGRES_URL) {
      console.warn('Database not configured, skipping audit log');
      return;
    }

    const config = await getTenantDbConfig(event.tenantId);
    const db = await getTenantDb(config);

    // Truncate old_value and new_value if too long (SQL Server NVARCHAR(MAX) field limit)
    const maxLength = 65535; // NVARCHAR(MAX) field max length
    const oldValue = event.oldValue 
      ? (event.oldValue.length > maxLength ? event.oldValue.substring(0, maxLength) + '...' : event.oldValue)
      : null;
    const newValue = event.newValue 
      ? (event.newValue.length > maxLength ? event.newValue.substring(0, maxLength) + '...' : event.newValue)
      : null;

    await db.execute(
      `INSERT INTO audit_log (
        user_email, action, entity_type, entity_id,
        old_value, new_value, ip_address, user_agent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        event.userEmail,
        event.action,
        event.entityType,
        event.entityId || null,
        oldValue,
        newValue,
        event.ipAddress || null,
        event.userAgent || null,
      ]
    );
  } catch (error: any) {
    // Don't throw - audit logging should not break the main operation
    console.error('Failed to log audit event:', error.message);
  }
}

/**
 * Helper to serialize object to string for audit log
 */
export function serializeForAudit(obj: any): string {
  if (!obj) return '';
  try {
    return JSON.stringify(obj);
  } catch (error) {
    return String(obj);
  }
}

/**
 * Helper to get IP address from request
 */
export function getIpAddress(request: Request): string | undefined {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }
  return undefined;
}

/**
 * Helper to get user agent from request
 */
export function getUserAgent(request: Request): string | undefined {
  return request.headers.get('user-agent') || undefined;
}

