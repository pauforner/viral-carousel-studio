import { NextRequest, NextResponse } from 'next/server';
import {
  generateDetailedPrompt,
  generateFreeDetailedPrompt,
  submitImageBatches,
  BatchImageRequest,
} from '@/lib/openai';
import { CarouselPrompt } from '@/lib/types';

export const maxDuration = 120;

interface RequestBody {
  prompts: CarouselPrompt[];
  referenceImage?: { base64: string; mimeType: string };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RequestBody;
    const { prompts, referenceImage } = body;

    if (!prompts || prompts.length === 0) {
      return NextResponse.json({ error: 'prompts is required' }, { status: 400 });
    }

    const hasReference = prompts.some((p) => p.imageType === 'reference');
    if (hasReference && !referenceImage) {
      return NextResponse.json(
        { error: 'referenceImage is required when any prompt is type "reference"' },
        { status: 400 }
      );
    }

    // Expand all prompts in parallel (gpt-5-mini)
    const expanded = await Promise.all(
      prompts.map((p) => {
        if (p.imageType === 'free') {
          return generateFreeDetailedPrompt(p.prompt);
        }
        return generateDetailedPrompt(
          referenceImage!.base64,
          referenceImage!.mimeType,
          p.prompt
        );
      })
    );

    // Wrap with the same suffix that the sync wrappers use, to keep parity
    const wrappedPrompts = expanded.map((detailed, i) => {
      if (prompts[i].imageType === 'free') {
        return `${detailed}\n\nDo NOT add floating text, captions, overlays, titles, or subtitles as graphic elements on the image.`;
      }
      return `${detailed}\n\nKeep the exact same person from the reference image — same face, same identity, same distinguishing features. Do NOT add floating text, captions, overlays, titles, or subtitles as graphic elements on the image.`;
    });

    const customIdMap: Record<string, number> = {};
    const requests: BatchImageRequest[] = prompts.map((p, i) => {
      const customId = `img-${p.index}`;
      customIdMap[customId] = p.index;
      return {
        customId,
        prompt: wrappedPrompts[i],
        imageType: p.imageType,
        ...(p.imageType === 'reference' && referenceImage
          ? {
              referenceImageBase64: referenceImage.base64,
              referenceImageMimeType: referenceImage.mimeType,
            }
          : {}),
      };
    });

    const { batchIds, referenceFileId } = await submitImageBatches(requests);

    return NextResponse.json({
      batchIds,
      total: prompts.length,
      customIdMap,
      ...(referenceFileId ? { referenceFileId } : {}),
    });
  } catch (error) {
    console.error('Batch submission error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to submit batch' },
      { status: 500 }
    );
  }
}
