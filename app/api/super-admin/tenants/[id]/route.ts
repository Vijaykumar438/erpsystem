import { NextRequest, NextResponse } from 'next/server';
import { saasDb } from '@/lib/db/saas-db';

const useDatabase = process.env.POSTGRES_URL ? true : false;

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (useDatabase) {
      const tenant = await saasDb.getTenant(params.id);
      
      if (!tenant) {
        return NextResponse.json(
          { success: false, message: 'Tenant not found' },
          { status: 404 }
        );
      }

      return NextResponse.json({
        success: true,
        data: tenant,
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Database not configured',
    }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to fetch tenant',
    }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();

    if (useDatabase) {
      const updated = await saasDb.updateTenant(params.id, body);
      
      return NextResponse.json({
        success: true,
        data: updated,
        message: 'Tenant updated successfully',
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Database not configured',
    }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to update tenant',
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (useDatabase) {
      await saasDb.deleteTenant(params.id);

      return NextResponse.json({
        success: true,
        message: 'Tenant deleted successfully',
      });
    }

    return NextResponse.json({
      success: false,
      message: 'Database not configured',
    }, { status: 500 });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to delete tenant',
    }, { status: 500 });
  }
}

