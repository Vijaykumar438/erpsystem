import { NextRequest, NextResponse } from 'next/server';
import bomData from '@/lib/data/bom.json';
import { BOM } from '@/lib/types';

// In-memory storage for demo
let boms: BOM[] = [...bomData] as BOM[];

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const bomId = parseInt(params.id);
    const index = boms.findIndex((b) => b.bomId === bomId);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'BOM item not found' },
        { status: 404 }
      );
    }

    boms = boms.filter((b) => b.bomId !== bomId);

    return NextResponse.json({
      success: true,
      message: 'BOM item deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete BOM item' },
      { status: 500 }
    );
  }
}

