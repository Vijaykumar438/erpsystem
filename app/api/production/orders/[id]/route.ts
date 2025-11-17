import { NextRequest, NextResponse } from 'next/server';
import ordersData from '@/lib/data/production-orders.json';
import { ProductionOrder } from '@/lib/types';

// In-memory storage for demo
let orders: ProductionOrder[] = [...ordersData] as ProductionOrder[];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = orders.find((o) => o.productionOrderId === params.id);
    
    if (!order) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: order,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch production order' },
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
    const index = orders.findIndex((o) => o.productionOrderId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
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
      message: 'Production order updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update production order' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = orders.findIndex((o) => o.productionOrderId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Production order not found' },
        { status: 404 }
      );
    }

    orders = orders.filter((o) => o.productionOrderId !== params.id);

    return NextResponse.json({
      success: true,
      message: 'Production order deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete production order' },
      { status: 500 }
    );
  }
}

