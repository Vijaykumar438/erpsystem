import { NextRequest, NextResponse } from 'next/server';
import materialOrdersData from '@/lib/data/material-orders.json';
import { MaterialOrder } from '@/lib/types';

// In-memory storage for demo
let orders: MaterialOrder[] = [...materialOrdersData] as MaterialOrder[];

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const index = orders.findIndex((o) => o.materialOrderId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Material order not found' },
        { status: 404 }
      );
    }

    orders[index] = {
      ...orders[index],
      ...body,
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: orders[index],
      message: 'Material order updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update material order' },
      { status: 500 }
    );
  }
}

