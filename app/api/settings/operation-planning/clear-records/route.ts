import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';

const ALLOWED_TABLES = [
  'shipping_schedules',
  'quality_inspections',
  'oee',
  'bottle_traceability',
  'operations',
  'material_orders',
  'production_orders',
  'sales_orders',
  'customer_orders',
  'maintenance',
  'scada_data',
  'operation_planning_settings',
] as const;

const DELETE_ORDER: Record<(typeof ALLOWED_TABLES)[number], number> = {
  shipping_schedules: 10,
  quality_inspections: 20,
  oee: 30,
  bottle_traceability: 40,
  operations: 50,
  material_orders: 60,
  production_orders: 70,
  sales_orders: 80,
  customer_orders: 90,
  maintenance: 100,
  scada_data: 110,
  operation_planning_settings: 120,
};

export async function POST(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({ success: false, message: 'Tenant ID is required' }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!requireRole(user, ['tenant_admin', 'super_admin'])) {
      return forbiddenResponse('Only tenant admins or super admins can delete selected table records');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({ success: false, message: 'Database not configured' }, { status: 500 });
    }

    const selectedTables = Array.isArray(body.tables) ? body.tables : [];
    if (selectedTables.length === 0) {
      return NextResponse.json({ success: false, message: 'At least one table must be selected' }, { status: 400 });
    }

    const invalidTables = selectedTables.filter((table: string) => !ALLOWED_TABLES.includes(table as any));
    if (invalidTables.length > 0) {
      return NextResponse.json({ success: false, message: `Invalid table selection: ${invalidTables.join(', ')}` }, { status: 400 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);

    const orderedTables = [...selectedTables].sort((a: string, b: string) => DELETE_ORDER[a as keyof typeof DELETE_ORDER] - DELETE_ORDER[b as keyof typeof DELETE_ORDER]);
    const results: Array<{ table: string; status: 'deleted' | 'failed'; message?: string }> = [];

    for (const table of orderedTables) {
      try {
        await db.query(`DELETE FROM [${table}]`);
        results.push({ table, status: 'deleted' });
      } catch (error: any) {
        results.push({ table, status: 'failed', message: error.message || 'Delete failed' });
        return NextResponse.json({
          success: false,
          message: `Failed while deleting records from ${table}. Delete dependent child-table records first or include them in the same reset.` ,
          results,
        }, { status: 409 });
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Selected table records deleted successfully',
      results,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Failed to delete selected table records' }, { status: 500 });
  }
}