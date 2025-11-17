import { NextRequest, NextResponse } from 'next/server';
import locationsData from '@/lib/data/delivery-locations.json';

// In-memory storage for demo (will use tenant DB when connected)
let locations: Record<string, string[]> = { ...locationsData };

export async function GET(request: NextRequest) {
  try {
    const tenantId = request.nextUrl.searchParams.get('tenantId');
    
    if (!tenantId) {
      return NextResponse.json(
        { success: false, message: 'Tenant ID is required' },
        { status: 400 }
      );
    }

    // TODO: Use tenant-specific database when connected
    // For now, use JSON data
    const tenantLocations = locations[tenantId] || [];
    return NextResponse.json({
      success: true,
      data: tenantLocations,
    });
  } catch (error) {
    console.error('Fetch locations error:', error);
    return NextResponse.json({
      success: true,
      data: locations[request.nextUrl.searchParams.get('tenantId') || ''] || [],
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { tenantId, location } = await request.json();

    if (!tenantId || !location) {
      return NextResponse.json(
        { success: false, message: 'Tenant ID and location are required' },
        { status: 400 }
      );
    }

    // TODO: Save to tenant DB when connected
    // For now, use in-memory storage
    if (!locations[tenantId]) {
      locations[tenantId] = [];
    }

    const locationExists = locations[tenantId].some(
      loc => loc.toLowerCase() === location.toLowerCase()
    );

    if (!locationExists) {
      locations[tenantId].push(location);
    }

    return NextResponse.json({
      success: true,
      data: locations[tenantId],
      message: 'Location saved',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to save location' },
      { status: 500 }
    );
  }
}

