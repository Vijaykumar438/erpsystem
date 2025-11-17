import { NextRequest, NextResponse } from 'next/server';
import maintenanceData from '@/lib/data/maintenance.json';
import { Maintenance } from '@/lib/types';

// In-memory storage for demo
let maintenances: Maintenance[] = [...maintenanceData] as Maintenance[];

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const index = maintenances.findIndex((m) => m.maintenanceId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Maintenance not found' },
        { status: 404 }
      );
    }

    maintenances[index] = {
      ...maintenances[index],
      ...body,
    };

    return NextResponse.json({
      success: true,
      data: maintenances[index],
      message: 'Maintenance updated successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update maintenance' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const index = maintenances.findIndex((m) => m.maintenanceId === params.id);
    
    if (index === -1) {
      return NextResponse.json(
        { success: false, message: 'Maintenance not found' },
        { status: 404 }
      );
    }

    maintenances = maintenances.filter((m) => m.maintenanceId !== params.id);

    return NextResponse.json({
      success: true,
      message: 'Maintenance deleted successfully',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete maintenance' },
      { status: 500 }
    );
  }
}

