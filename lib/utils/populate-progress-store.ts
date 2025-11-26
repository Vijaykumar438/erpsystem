// In-memory progress store for staged data population
// In production, use Redis or database for persistence across server restarts

const progressStore = new Map<string, any>();

export interface StageProgress {
  stageId: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  startTime?: string;
  endTime?: string;
  result?: any;
  error?: string;
  // Real-time progress tracking
  currentOperation?: string; // e.g., "Generating customer order 500 of 2000..."
  recordsGenerated?: number; // Current count of records generated
  totalRecords?: number; // Total expected records (if known)
  progressPercentage?: number; // 0-100
  estimatedTimeRemaining?: number; // in seconds
}

export function getProgress(tenantId: string, stageId: string): StageProgress | null {
  const progressKey = `${tenantId}_${stageId}`;
  return progressStore.get(progressKey) || null;
}

export function setProgress(tenantId: string, stageId: string, progress: StageProgress): void {
  const progressKey = `${tenantId}_${stageId}`;
  progressStore.set(progressKey, progress);
}

export function clearProgress(tenantId: string): void {
  const keysToDelete: string[] = [];
  for (const key of Array.from(progressStore.keys())) {
    if (key.startsWith(`${tenantId}_`)) {
      keysToDelete.push(key);
    }
  }
  keysToDelete.forEach(key => progressStore.delete(key));
}

export function getAllProgress(tenantId: string): Map<string, StageProgress> {
  const result = new Map<string, StageProgress>();
  for (const [key, value] of Array.from(progressStore.entries())) {
    if (key.startsWith(`${tenantId}_`)) {
      result.set(key, value);
    }
  }
  return result;
}

