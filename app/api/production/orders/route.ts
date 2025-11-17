import { NextRequest, NextResponse } from 'next/server';
import ordersData from '@/lib/data/production-orders.json';
import { ProductionOrder } from '@/lib/types';

// In-memory storage for demo
let orders: ProductionOrder[] = [...ordersData] as ProductionOrder[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch production orders' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate production order ID
    const orderId = `PO-${String(orders.length + 1).padStart(3, '0')}`;

    const newOrder: ProductionOrder = {
      productionOrderId: orderId,
      salesOrderId: body.salesOrderId,
      productCode: body.productCode,
      plannedQty: body.plannedQty,
      producedQty: 0,
      goodCount: 0,
      rejectCount: 0,
      startDate: body.startDate,
      endDate: body.endDate,
      tactTime: body.tactTime,
      productionLine: body.productionLine,
      priority: body.priority || 'normal',
      notes: body.notes,
      status: 'draft',
      createdBy: body.createdBy,
      createdAt: new Date().toISOString(),
    };

    orders.push(newOrder);

    return NextResponse.json({
      success: true,
      data: newOrder,
      message: 'Production order created successfully',
    });
  } catch (error) {
    console.error('Create production order error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create production order' },
      { status: 500 }
    );
  }
}

