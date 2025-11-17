import { NextRequest, NextResponse } from 'next/server';
import shippingData from '@/lib/data/shipping.json';
import { ShippingSchedule } from '@/lib/types';

// In-memory storage for demo
let shipments: ShippingSchedule[] = [...shippingData] as ShippingSchedule[];

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const index = shipments.findIndex((s) => s.shippingId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
        { status: 404 }
      );
    }

    shipments[index] = {
      ...shipments[index],
      ...body,
    };

    return NextResponse.json({
      success: true,
      data: shipments[index],
      message: 'Shipment updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update shipment' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = shipments.findIndex((s) => s.shippingId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Shipment not found' },
        { status: 404 }
      );
    }

    shipments = shipments.filter((s) => s.shippingId !== params.id);

    return NextResponse.json({
      success: true,
      message: 'Shipment deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete shipment' },
      { status: 500 }
    );
  }
}

