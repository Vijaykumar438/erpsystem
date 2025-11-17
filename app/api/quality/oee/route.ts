import { NextResponse } from 'next/server';
import oeeData from '@/lib/data/oee.json';

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: oeeData,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch OEE data' },
      { status: 500 }
    );
  }
}

