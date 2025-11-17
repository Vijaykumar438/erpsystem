import { NextRequest, NextResponse } from 'next/server';
import sopData from '@/lib/data/sop.json';
import { SOP } from '@/lib/types';

// In-memory storage for demo
let sops: SOP[] = [...sopData] as SOP[];

export async function GET() {
  try {
    return NextResponse.json({
      success: true,
      data: sops,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch SOPs' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Generate SOP ID
    const sopId = `SOP-${String(sops.length + 1).padStart(3, '0')}`;

    const newSOP: SOP = {
      sopId: sopId,
      sopCode: body.sopCode,
      title: body.title,
      category: body.category,
      linkedEntity: body.linkedEntity,
      version: body.version,
      fileName: body.fileName,
      filePath: body.filePath,
      fileSize: body.fileSize,
      description: body.description,
      status: body.status || 'active',
      uploadedBy: body.uploadedBy,
      uploadedAt: new Date().toISOString(),
    };

    sops.push(newSOP);

    return NextResponse.json({
      success: true,
      data: newSOP,
      message: 'SOP uploaded successfully',
    });
  } catch (error) {
    console.error('Upload SOP error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to upload SOP' },
      { status: 500 }
    );
  }
}

