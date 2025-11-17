import { NextRequest, NextResponse } from 'next/server';
import ordersData from '@/lib/data/sales-orders.json';
import { SalesOrder } from '@/lib/types';

// In-memory storage for demo
let orders: SalesOrder[] = [...ordersData] as SalesOrder[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch sales orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate sales order ID
    const orderId = `SO-${String(orders.length + 1).padStart(3, '0')}`;

    const newOrder: SalesOrder = {
      salesOrderId: orderId,
      customerOrderId: body.customerOrderId,
      productCode: body.productCode,
      productDescription: body.productDescription,
      quantity: body.quantity,
      manufacturingPlant: body.manufacturingPlant,
      dueDate: body.dueDate,
      transportMode: body.transportMode,
      priority: body.priority || 'normal',
      productionNotes: body.productionNotes,
      status: 'pending',
      createdBy: body.createdBy,
      createdAt: new Date().toISOString(),
    };

    orders.push(newOrder);

    return NextResponse.json({
      success: true,
      data: newOrder,
      message: 'Sales order created successfully',
    });
  } catch (error) {
    console.error('Create sales order error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create sales order' },
      { status: 500 }
    );
  }
}

