import { NextRequest, NextResponse } from 'next/server';
import sopData from '@/lib/data/sop.json';
import { SOP } from '@/lib/types';

// In-memory storage for demo
let sops: SOP[] = [...sopData] as SOP[];

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = sops.findIndex((s) => s.sopId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'SOP not found' },
        { status: 404 }
      );
    }

    sops = sops.filter((s) => s.sopId !== params.id);

    return NextResponse.json({
      success: true,
      message: 'SOP deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete SOP' },
      { status: 500 }
    );
  }
}

