import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapDashboardResponse } from '@/lib/utils/data-mapper';
import mysql from 'mysql2/promise';

// Dashboard Data API - Aggregates KPIs from multiple tables
export async function GET(request: NextRequest) {
  let connection;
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
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const userId = user.userId || user.email || 'system';
    const useCache = request.nextUrl.searchParams.get('useCache') !== 'false';

    // Try to get cached dashboard data first
    if (useCache) {
      const [cached]: any = await connection.execute(
        'SELECT * FROM dashboard WHERE user_id = ? ORDER BY last_refresh DESC LIMIT 1',
        [userId]
      );

      if (cached && cached.length > 0) {
        const cacheAge = new Date().getTime() - new Date(cached[0].last_refresh).getTime();
        // Use cache if less than 5 minutes old
        if (cacheAge < 5 * 60 * 1000) {
          return NextResponse.json({
            success: true,
            data: mapDashboardResponse(cached[0]),
            cached: true,
          });
        }
      }
    }

    // Calculate KPIs from multiple tables
    const [totalOrders]: any = await connection.execute(
      'SELECT COUNT(*) as count FROM customer_orders'
    );
    const [inProgressOrders]: any = await connection.execute(
      'SELECT COUNT(*) as count FROM customer_orders WHERE status IN ("submitted", "approved", "in_production")'
    );
    const [completedOrders]: any = await connection.execute(
      'SELECT COUNT(*) as count FROM customer_orders WHERE status = "completed"'
    );
    const [productionTarget]: any = await connection.execute(
      'SELECT SUM(planned_qty) as total FROM production_orders WHERE status IN ("in_progress", "draft")'
    );
    const [productionActual]: any = await connection.execute(
      'SELECT SUM(produced_qty) as total FROM production_orders WHERE status = "completed"'
    );
    const [rejectionRate]: any = await connection.execute(
      `SELECT 
        CASE 
          WHEN SUM(produced_qty) > 0 
          THEN (SUM(reject_count) / SUM(produced_qty)) * 100 
          ELSE 0 
        END as rate
       FROM production_orders 
       WHERE status = "completed"`
    );
    const [inventoryAlerts]: any = await connection.execute(
      'SELECT COUNT(*) as count FROM inventory WHERE low_stock_flag = TRUE'
    );
    const [latestOEE]: any = await connection.execute(
      'SELECT oee_value FROM oee ORDER BY created_at DESC LIMIT 1'
    );

    const dashboardData = {
      dashboardId: `DASH-${userId}-${Date.now()}`,
      userId,
      totalOrders: totalOrders[0]?.count || 0,
      ordersInProgress: inProgressOrders[0]?.count || 0,
      ordersCompleted: completedOrders[0]?.count || 0,
      productionTarget: productionTarget[0]?.total || 0,
      productionActual: productionActual[0]?.total || 0,
      rejectionRate: rejectionRate[0]?.rate ? parseFloat(rejectionRate[0].rate) : 0,
      inventoryAlerts: inventoryAlerts[0]?.count || 0,
      oeeLive: latestOEE[0]?.oee_value ? parseFloat(latestOEE[0].oee_value) : 0,
      shiftStatus: 'active', // TODO: Calculate from shift data
      lastRefresh: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    // Cache the dashboard data
    await connection.execute(
      `INSERT INTO dashboard (
        dashboard_id, user_id, total_orders, orders_in_progress,
        orders_completed, production_target, production_actual,
        rejection_rate, inventory_alerts, oee_live, shift_status, last_refresh
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        total_orders = VALUES(total_orders),
        orders_in_progress = VALUES(orders_in_progress),
        orders_completed = VALUES(orders_completed),
        production_target = VALUES(production_target),
        production_actual = VALUES(production_actual),
        rejection_rate = VALUES(rejection_rate),
        inventory_alerts = VALUES(inventory_alerts),
        oee_live = VALUES(oee_live),
        shift_status = VALUES(shift_status),
        last_refresh = VALUES(last_refresh)`,
      [
        dashboardData.dashboardId,
        dashboardData.userId,
        dashboardData.totalOrders,
        dashboardData.ordersInProgress,
        dashboardData.ordersCompleted,
        dashboardData.productionTarget,
        dashboardData.productionActual,
        dashboardData.rejectionRate,
        dashboardData.inventoryAlerts,
        dashboardData.oeeLive,
        dashboardData.shiftStatus,
        dashboardData.lastRefresh,
      ]
    );

    // Map the response - dashboardData is already in camelCase, but mapDashboardResponse expects snake_case
    // So we need to convert it or use it directly. Since mapDashboardResponse is for DB responses,
    // we'll create a snake_case version for mapping, or return directly
    const mappedData = {
      dashboardId: dashboardData.dashboardId,
      userId: dashboardData.userId,
      totalOrders: dashboardData.totalOrders,
      ordersInProgress: dashboardData.ordersInProgress,
      ordersCompleted: dashboardData.ordersCompleted,
      productionTarget: dashboardData.productionTarget,
      productionActual: dashboardData.productionActual,
      rejectionRate: dashboardData.rejectionRate,
      inventoryAlerts: dashboardData.inventoryAlerts,
      oeeLive: dashboardData.oeeLive,
      shiftStatus: dashboardData.shiftStatus,
      lastRefresh: dashboardData.lastRefresh, // Ensure lastRefresh is included
    };

    return NextResponse.json({
      success: true,
      data: mappedData,
      cached: false,
    });
  } catch (error: any) {
    console.error('Fetch dashboard data error:', error);
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch dashboard data',
    }, { status: 500 });
  } finally {
    if (connection) await connection.end();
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
