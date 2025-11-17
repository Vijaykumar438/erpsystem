import { NextRequest, NextResponse } from 'next/server';
import inventoryData from '@/lib/data/inventory.json';
import { Inventory } from '@/lib/types';

// In-memory storage for demo
let inventory: Inventory[] = [...inventoryData] as Inventory[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: inventory,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Check for duplicate material code
    if (inventory.find((i) => i.materialCode === body.materialCode)) {
      return NextResponse.json(
        { success: false, message: 'Material code already exists' },
        { status: 409 }
      );
    }

    const newItem: Inventory = {
      materialCode: body.materialCode,
      materialDescription: body.materialDescription,
      category: body.category,
      availableQty: body.availableQty,
      reorderLevel: body.reorderLevel,
      unitOfMeasure: body.unitOfMeasure,
      supplierName: body.supplierName,
      leadTimeDays: body.leadTimeDays,
      costPerUnit: body.costPerUnit,
      lastUpdated: new Date().toISOString(),
      updatedBy: body.updatedBy,
    };

    inventory.push(newItem);

    return NextResponse.json({
      success: true,
      data: newItem,
      message: 'Material added successfully',
    });
  } catch (error) {
    console.error('Create inventory error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to add material' },
      { status: 500 }
    );
  }
}

