import { NextRequest, NextResponse } from 'next/server';
import { retrieveBatch, fetchBatchOutput, deleteFile } from '@/lib/openai';

export const maxDuration = 120;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get('ids');
    if (!idsParam) {
      return NextResponse.json({ error: 'ids query param required' }, { status: 400 });
    }
    const ids = idsParam.split(',').filter(Boolean);
    const refFileId = searchParams.get('refFileId');

    const allResults: Array<{ customId: string; imageBase64?: string; error?: string }> = [];

    for (const id of ids) {
      const batch = await retrieveBatch(id);
      if (batch.output_file_id) {
        const lines = await fetchBatchOutput(batch.output_file_id);
        allResults.push(...lines);
      }
      if (batch.error_file_id) {
        const errorLines = await fetchBatchOutput(batch.error_file_id);
        // fetchBatchOutput already populates `error` for any line without an image
        allResults.push(...errorLines);
      }
    }

    if (refFileId) {
      // Fire-and-forget cleanup
      deleteFile(refFileId);
    }

    return NextResponse.json({ results: allResults });
  } catch (error) {
    console.error('Batch results error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch batch results' },
      { status: 500 }
    );
  }
}
