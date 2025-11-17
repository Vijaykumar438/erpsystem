import { NextRequest, NextResponse } from 'next/server';
import inventoryData from '@/lib/data/inventory.json';
import { Inventory } from '@/lib/types';

// In-memory storage for demo
let inventory: Inventory[] = [...inventoryData] as Inventory[];

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const item = inventory.find((i) => i.materialCode === params.id);
    
    if (!item) {
      return NextResponse.json(
        { success: false, message: 'Material not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: item,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch material' },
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
    const index = inventory.findIndex((i) => i.materialCode === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Material not found' },
        { status: 404 }
      );
    }

    // Update inventory
    inventory[index] = {
      ...inventory[index],
      ...body,
      lastUpdated: new Date().toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: inventory[index],
      message: 'Inventory updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update inventory' },
      { status: 500 }
    );
  }
}

