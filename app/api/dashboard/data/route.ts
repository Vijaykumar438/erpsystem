import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { getTenantDb } from '@/lib/db/tenant-db';
import { detectDatabaseType } from '@/lib/db/db-types';
import { mapDashboardResponse } from '@/lib/utils/data-mapper';

// Dashboard Data API - Aggregates KPIs from multiple tables
export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const tenantId = user.tenantId || request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    if (!canAccessTenant(user, tenantId)) {
      return forbiddenResponse('Cannot access another tenant\'s data');
    }

    if (!process.env.POSTGRES_URL) {
      return NextResponse.json({
        success: false,
        message: 'Database not configured',
      }, { status: 500 });
    }

    const config = await getTenantDbConfig(tenantId);
    const db = await getTenantDb(config);
    const dbType = detectDatabaseType(config.dbPort);

    // Calculate KPIs on-the-fly from source tables (no caching)
    // This ensures real-time accuracy and eliminates cache invalidation complexity
    const totalOrders: any = await db.query(
      'SELECT COUNT(*) as count FROM customer_orders'
    );
    const inProgressOrders: any = await db.query(
      'SELECT COUNT(*) as count FROM customer_orders WHERE status IN (\'submitted\', \'approved\', \'in_production\')'
    );
    const completedOrders: any = await db.query(
      'SELECT COUNT(*) as count FROM customer_orders WHERE status = \'completed\''
    );
    const productionTarget: any = await db.query(
      'SELECT SUM(planned_qty) as total FROM production_orders WHERE status IN (\'in_progress\', \'draft\')'
    );
    const productionActual: any = await db.query(
      'SELECT SUM(produced_qty) as total FROM production_orders WHERE status = \'completed\''
    );
    const rejectionRate: any = await db.query(
      `SELECT 
        CASE 
          WHEN SUM(produced_qty) > 0 
          THEN (SUM(reject_count) / SUM(produced_qty)) * 100 
          ELSE 0 
        END as rate
       FROM production_orders 
       WHERE status = 'completed'`
    );
    const booleanValue = dbType === 'mssql' ? '1' : 'TRUE';
    const inventoryAlerts: any = await db.query(
      `SELECT COUNT(*) as count FROM inventory WHERE low_stock_flag = ${booleanValue}`
    );
    // Use query translator for LIMIT clause
    const { translateQuery } = await import('@/lib/db/query-translator');
    const latestOEEQuery = translateQuery(
      'SELECT oee_value FROM oee ORDER BY created_at DESC LIMIT 1',
      dbType
    );
    const latestOEE: any = await db.query(latestOEEQuery);

    // Build dashboard data object (calculated on-the-fly)
    const dashboardData = {
      dashboardId: `DASH-${Date.now()}`,
      userId: user.email || user.userId || 'system',
      totalOrders: totalOrders[0]?.count || 0,
      ordersInProgress: inProgressOrders[0]?.count || 0,
      ordersCompleted: completedOrders[0]?.count || 0,
      productionTarget: productionTarget[0]?.total || 0,
      productionActual: productionActual[0]?.total || 0,
      rejectionRate: rejectionRate[0]?.rate ? parseFloat(rejectionRate[0].rate) : 0,
      inventoryAlerts: inventoryAlerts[0]?.count || 0,
      oeeLive: latestOEE[0]?.oee_value ? parseFloat(latestOEE[0].oee_value) : 0,
      shiftStatus: 'active', // TODO: Calculate from shift data
      lastRefresh: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: dashboardData,
      cached: false, // Always false since we calculate on-the-fly
    });
  } catch (error: any) {
    console.error('Fetch dashboard data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch dashboard data',
    }, { status: 500 });
  }
}

// POST/PUT to update dashboard cache manually
export async function POST(request: NextRequest) {
  // Same as GET but forces refresh
  const url = new URL(request.url);
  url.searchParams.set('useCache', 'false');
  return GET(new NextRequest(url.toString(), request));
}

export async function PUT(request: NextRequest) {
  // Same as POST
  return POST(request);
}
