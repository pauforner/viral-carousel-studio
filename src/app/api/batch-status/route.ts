import { NextRequest, NextResponse } from 'next/server';
import { retrieveBatch } from '@/lib/openai';
import { BatchStatus } from '@/lib/types';

export const maxDuration = 30;

function aggregateStatus(statuses: string[]): BatchStatus {
  if (statuses.length === 0) return 'failed';
  if (statuses.every((s) => s === 'completed')) return 'completed';
  if (statuses.some((s) => s === 'failed' || s === 'expired')) return 'failed';
  if (statuses.some((s) => s === 'cancelled')) return 'cancelled';
  if (statuses.some((s) => s === 'cancelling')) return 'cancelling';
  return 'in_progress';
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get('ids');
    if (!idsParam) {
      return NextResponse.json({ error: 'ids query param required' }, { status: 400 });
    }
    const ids = idsParam.split(',').filter(Boolean);
    if (ids.length === 0) {
      return NextResponse.json({ error: 'no ids provided' }, { status: 400 });
    }

    const batches = await Promise.all(ids.map((id) => retrieveBatch(id)));

    const completed = batches.reduce(
      (sum, b) => sum + (b.request_counts?.completed ?? 0),
      0
    );
    const failed = batches.reduce(
      (sum, b) => sum + (b.request_counts?.failed ?? 0),
      0
    );
    const total = batches.reduce((sum, b) => sum + (b.request_counts?.total ?? 0), 0);
    const status = aggregateStatus(batches.map((b) => b.status));

    return NextResponse.json({
      aggregate: { status, completed, failed, total },
      batches: batches.map((b) => ({
        id: b.id,
        status: b.status,
        request_counts: b.request_counts,
      })),
    });
  } catch (error) {
    console.error('Batch status error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to retrieve batch status' },
      { status: 500 }
    );
  }
}
