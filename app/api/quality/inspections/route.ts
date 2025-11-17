import { NextRequest, NextResponse } from 'next/server';
import qualityData from '@/lib/data/quality.json';
import { Quality } from '@/lib/types';

// In-memory storage for demo
let inspections: Quality[] = [...qualityData] as Quality[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: inspections,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch inspections' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate QC ID
    const qcId = `QC-${String(inspections.length + 1).padStart(3, '0')}`;

    const newInspection: Quality = {
      qualityId: qcId,
      productionOrderId: body.productionOrderId,
      inspectionDate: body.inspectionDate,
      inspector: body.inspector,
      inspectedQty: body.inspectedQty,
      passed: body.passed,
      failed: body.failed,
      passRate: body.passRate,
      visualDefects: body.visualDefects || 0,
      dimensionIssues: body.dimensionIssues || 0,
      weightDeviation: body.weightDeviation || 0,
      capDefects: body.capDefects || 0,
      labelIssues: body.labelIssues || 0,
      otherDefects: body.otherDefects || 0,
      otherDescription: body.otherDescription,
      remarks: body.remarks,
      disposition: body.disposition,
      status: 'completed',
      createdBy: body.createdBy,
      createdAt: new Date().toISOString(),
    };

    inspections.push(newInspection);

    return NextResponse.json({
      success: true,
      data: newInspection,
      message: 'Quality inspection created successfully',
    });
  } catch (error) {
    console.error('Create inspection error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create inspection' },
      { status: 500 }
    );
  }
}

