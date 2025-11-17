import { NextRequest, NextResponse } from 'next/server';
import materialOrdersData from '@/lib/data/material-orders.json';
import { MaterialOrder } from '@/lib/types';

// In-memory storage for demo
let orders: MaterialOrder[] = [...materialOrdersData] as MaterialOrder[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch material orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate material order ID
    const orderId = `MO-${String(orders.length + 1).padStart(3, '0')}`;

    const newOrder: MaterialOrder = {
      materialOrderId: orderId,
      productionOrderId: body.productionOrderId,
      materialCode: body.materialCode,
      materialDescription: body.materialDescription,
      quantityRequired: body.quantityRequired,
      quantityIssued: body.quantityIssued || 0,
      issueDate: body.issueDate,
      status: body.status || 'draft',
      createdBy: body.createdBy,
      createdAt: new Date().toISOString(),
    };

    orders.push(newOrder);

    return NextResponse.json({
      success: true,
      data: newOrder,
      message: 'Material order created successfully',
    });
  } catch (error) {
    console.error('Create material order error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create material order' },
      { status: 500 }
    );
  }
}

