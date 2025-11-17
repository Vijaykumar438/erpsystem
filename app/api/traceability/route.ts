import { NextResponse } from 'next/server';
import traceabilityData from '@/lib/data/traceability.json';

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: traceabilityData,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch traceability data' },
      { status: 500 }
    );
  }
}

