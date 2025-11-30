import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, canAccessTenant, forbiddenResponse } from '@/lib/utils/auth-middleware';
import { getTenantDbConfig } from '@/lib/db/db';
import { mapProductResponse } from '@/lib/utils/data-mapper';
import { logAuditEvent, serializeForAudit, getIpAddress, getUserAgent } from '@/lib/utils/audit-logger';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Products table removed - products are managed through BOM
  return NextResponse.json(
    {
      success: false,
      message: 'Products table has been removed. Products are now managed through BOM (Bill of Materials).',
    },
    { status: 410 } // 410 Gone - resource no longer available
  );
  
  /* Original PUT implementation removed
  // Legacy code - would have used MS SQL Server via getTenantDb abstraction
  let connection;
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const tenantId = body.tenantId || user.tenantId || request.nextUrl.searchParams.get('tenantId');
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
    const db = await getTenantDb(config); // MS SQL Server connection
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get current product for audit log
    const [current]: any = await connection.execute(
      'SELECT * FROM products WHERE product_code = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    // Build dynamic UPDATE query - only update fields that are provided
    const updateFields: string[] = [];
    const updateValues: any[] = [];

    if (body.productName !== undefined) {
      updateFields.push('product_name = ?');
      updateValues.push(body.productName);
    }
    if (body.description !== undefined) {
      updateFields.push('description = ?');
      updateValues.push(body.description || null);
    }
    if (body.standardPrice !== undefined) {
      updateFields.push('standard_price = ?');
      updateValues.push(body.standardPrice);
    }
    if (body.status !== undefined) {
      updateFields.push('status = ?');
      updateValues.push(body.status);
    }

    // Always update last_updated
    updateFields.push('last_updated = CURRENT_TIMESTAMP');

    if (updateFields.length === 1) {
      return NextResponse.json({
        success: false,
        message: 'No fields to update',
      }, { status: 400 });
    }

    // Add the product_code for the WHERE clause
    updateValues.push(params.id);

    const [result]: any = await connection.execute(
      `UPDATE products SET ${updateFields.join(', ')} WHERE product_code = ?`,
      updateValues
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    const [updated]: any = await connection.execute(
      'SELECT * FROM products WHERE product_code = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'UPDATE',
      entityType: 'Product',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      newValue: serializeForAudit(updated[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      data: mapProductResponse(updated[0]),
      message: 'Product updated successfully',
    });
  } catch (error: any) {
    console.error('Update product error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update product' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
  */
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  // Products table removed - products are managed through BOM
  return NextResponse.json(
    {
      success: false,
      message: 'Products table has been removed. Products are now managed through BOM (Bill of Materials).',
    },
    { status: 410 } // 410 Gone - resource no longer available
  );
  
  /* Original DELETE implementation removed
  // Legacy code - would have used MS SQL Server via getTenantDb abstraction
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
    const db = await getTenantDb(config); // MS SQL Server connection
      host: config.dbHost,
      port: config.dbPort,
      user: config.dbUsername,
      password: config.dbPassword,
      database: config.dbName,
      connectTimeout: 30000,
    });

    // Get current product for audit log
    const [current]: any = await connection.execute(
      'SELECT * FROM products WHERE product_code = ?',
      [params.id]
    );

    if (current.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      );
    }

    const [result]: any = await connection.execute(
      'DELETE FROM products WHERE product_code = ?',
      [params.id]
    );

    // Log audit event
    await logAuditEvent({
      tenantId,
      userEmail: user.email,
      action: 'DELETE',
      entityType: 'Product',
      entityId: params.id,
      oldValue: serializeForAudit(current[0]),
      ipAddress: getIpAddress(request),
      userAgent: getUserAgent(request),
    });

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error: any) {
    console.error('Delete product error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete product' },
      { status: 500 }
    );
  } finally {
    if (connection) await connection.end();
  }
  */
}

