import { NextRequest, NextResponse } from 'next/server';
import maintenanceData from '@/lib/data/maintenance.json';
import { Maintenance } from '@/lib/types';

// In-memory storage for demo
let maintenances: Maintenance[] = [...maintenanceData] as Maintenance[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: maintenances,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch maintenance schedules' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate maintenance ID
    const maintId = `M-${String(maintenances.length + 1).padStart(3, '0')}`;

    const newMaintenance: Maintenance = {
      maintenanceId: maintId,
      equipmentName: body.equipmentName,
      maintenanceType: body.maintenanceType,
      startDate: body.startDate,
      endDate: body.endDate,
      estimatedDuration: body.estimatedDuration,
      description: body.description,
      assignedTechnician: body.assignedTechnician,
      status: 'scheduled',
      createdBy: body.createdBy,
      createdAt: new Date().toISOString(),
    };

    maintenances.push(newMaintenance);

    return NextResponse.json({
      success: true,
      data: newMaintenance,
      message: 'Maintenance scheduled successfully',
    });
  } catch (error) {
    console.error('Create maintenance error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to schedule maintenance' },
      { status: 500 }
    );
  }
}

