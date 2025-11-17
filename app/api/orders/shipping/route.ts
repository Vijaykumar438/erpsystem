import { NextRequest, NextResponse } from 'next/server';
import shippingData from '@/lib/data/shipping.json';
import { ShippingSchedule } from '@/lib/types';

// In-memory storage for demo
let shipments: ShippingSchedule[] = [...shippingData] as ShippingSchedule[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: shipments,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch shipments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate shipping ID
    const shipId = `SH-${String(shipments.length + 1).padStart(3, '0')}`;

    const newShipment: ShippingSchedule = {
      shippingId: shipId,
      salesOrderId: body.salesOrderId,
      dispatchDate: body.dispatchDate,
      vehicleNumber: body.vehicleNumber,
      driverName: body.driverName,
      driverContact: body.driverContact,
      quantity: body.quantity,
      destination: body.destination,
      shippingNotes: body.shippingNotes,
      status: body.dispatchNow ? 'in_transit' : 'planned',
      createdBy: body.createdBy,
      createdAt: new Date().toISOString(),
      dispatchedAt: body.dispatchNow ? new Date().toISOString() : undefined,
    };

    shipments.push(newShipment);

    return NextResponse.json({
      success: true,
      data: newShipment,
      message: 'Shipping schedule created successfully',
    });
  } catch (error) {
    console.error('Create shipment error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create shipment' },
      { status: 500 }
    );
  }
}

