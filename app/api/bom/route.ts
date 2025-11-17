import { NextRequest, NextResponse } from 'next/server';
import bomData from '@/lib/data/bom.json';
import { BOM } from '@/lib/types';

// In-memory storage for demo
let boms: BOM[] = [...bomData] as BOM[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: boms,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch BOMs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const newBOM: BOM = {
      bomId: boms.length > 0 ? Math.max(...boms.map(b => b.bomId)) + 1 : 1,
      productCode: body.productCode,
      materialCode: body.materialCode,
      quantityPerUnit: body.quantityPerUnit,
      createdAt: new Date().toISOString(),
    };

    boms.push(newBOM);

    return NextResponse.json({
      success: true,
      data: newBOM,
      message: 'BOM item added successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to add BOM item' },
      { status: 500 }
    );
  }
}

