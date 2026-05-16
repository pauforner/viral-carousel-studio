import { NextRequest, NextResponse } from 'next/server';
import { cancelBatch, deleteFile } from '@/lib/openai';

export const maxDuration = 30;

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { ids?: string[]; refFileId?: string };
    const ids = body.ids ?? [];
    if (ids.length === 0) {
      return NextResponse.json({ error: 'ids array required' }, { status: 400 });
    }

    const statuses = await Promise.all(
      ids.map(async (id) => {
        try {
          const batch = await cancelBatch(id);
          return { id, status: batch.status };
        } catch (err) {
          return {
            id,
            status: 'error',
            error: err instanceof Error ? err.message : 'Failed to cancel',
          };
        }
      })
    );

    if (body.refFileId) {
      deleteFile(body.refFileId);
    }

    return NextResponse.json({ statuses });
  } catch (error) {
    console.error('Batch cancel error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to cancel batch' },
      { status: 500 }
    );
  }
}
