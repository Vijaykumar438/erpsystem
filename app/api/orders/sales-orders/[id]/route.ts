import { NextRequest, NextResponse } from 'next/server';
import ordersData from '@/lib/data/sales-orders.json';
import { SalesOrder } from '@/lib/types';

// In-memory storage for demo
let orders: SalesOrder[] = [...ordersData] as SalesOrder[];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = orders.find((o) => o.salesOrderId === params.id);
    
    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch sales order' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const index = orders.findIndex((o) => o.salesOrderId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    // Update order
    orders[index] = {
      ...orders[index],
      ...body,
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: orders[index],
      message: 'Sales order updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update sales order' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = orders.findIndex((o) => o.salesOrderId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Sales order not found' },
        { status: 404 }
      );
    }

    orders = orders.filter((o) => o.salesOrderId !== params.id);

    return NextResponse.json({
      success: true,
      message: 'Sales order deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete sales order' },
      { status: 500 }
    );
  }
}

