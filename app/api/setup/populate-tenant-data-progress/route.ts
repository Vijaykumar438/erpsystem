import { NextRequest, NextResponse } from 'next/server';
import { authenticate, unauthorizedResponse, requireRole } from '@/lib/utils/auth-middleware';
import { getProgress, clearProgress } from '@/lib/utils/populate-progress-store';
import { STAGES } from '@/lib/utils/populate-stages';

// GET: Get progress for all stages of a tenant
export async function GET(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json(
        { success: false, message: 'Only super admin can access this' },
        { status: 403 }
      );
    }

    const tenantId = request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    // Get progress for all stages
    const stageProgress = STAGES.map(stage => {
      const progress = getProgress(tenantId, stage.id);
      return {
        stageId: stage.id,
        stageName: stage.name,
        status: progress?.status || 'pending',
        startTime: progress?.startTime || null,
        endTime: progress?.endTime || null,
        result: progress?.result || null,
        error: progress?.error || null,
        // Real-time progress fields
        currentOperation: progress?.currentOperation || null,
        recordsGenerated: progress?.recordsGenerated || null,
        totalRecords: progress?.totalRecords || null,
        progressPercentage: progress?.progressPercentage || null,
        estimatedTimeRemaining: progress?.estimatedTimeRemaining || null,
      };
    });

    // Calculate overall progress
    const completed = stageProgress.filter(s => s.status === 'completed').length;
    const failed = stageProgress.filter(s => s.status === 'failed').length;
    const inProgress = stageProgress.filter(s => s.status === 'in_progress').length;
    const pending = stageProgress.filter(s => s.status === 'pending').length;
    const total = STAGES.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    // Check if can resume (has failed or pending stages after completed ones)
    const canResume = failed > 0 || (completed > 0 && completed < total);

    return NextResponse.json({
      success: true,
      progress: {
        total,
        completed,
        failed,
        inProgress,
        pending,
        percentage,
      },
      stages: stageProgress,
      canResume,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to get progress',
    }, { status: 500 });
  }
}

// DELETE: Clear progress for a tenant
export async function DELETE(request: NextRequest) {
  try {
    const user = authenticate(request);
    if (!user) {
      return unauthorizedResponse();
    }

    if (!requireRole(user, ['super_admin'])) {
      return NextResponse.json(
        { success: false, message: 'Only super admin can access this' },
        { status: 403 }
      );
    }

    const tenantId = request.nextUrl.searchParams.get('tenantId');
    if (!tenantId) {
      return NextResponse.json({
        success: false,
        message: 'Tenant ID is required',
      }, { status: 400 });
    }

    clearProgress(tenantId);

    return NextResponse.json({
      success: true,
      message: 'Progress cleared',
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      message: error.message || 'Failed to clear progress',
    }, { status: 500 });
  }
}

