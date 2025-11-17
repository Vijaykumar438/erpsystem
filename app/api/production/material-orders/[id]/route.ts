import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapMaterialOrderResponse } from '@/lib/utils/data-mapper';
import mysql from 'mysql2/promise';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    const body = await request.json();
    const config = await getTenantDbConfig(tenantId);
    connection = await mysql.createConnection({
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    const [result]: any = await connection.execute(
      `UPDATE material_orders SET 
        quantity_issued = ?, issue_date = ?, status = ?
       WHERE material_order_id = ?`,
      [
        body.quantityIssued,
        body.issueDate,
        body.status,
        params.id,
      ]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Material order not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM material_orders WHERE material_order_id = ?',
      [params.id]
    );

    return NextResponse.json({
      success: true,
      data: mapMaterialOrderResponse(updated[0]),
      message: 'Material order updated successfully',
    });
  } catch (error: any) {
    console.error('Update material order error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update material order' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
}
