import { NextResponse } from 'next/server';
import spcData from '@/lib/data/spc.json';

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: spcData,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch SPC data' },
      { status: 500 }
    );
  }
}

