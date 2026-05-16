import { NextRequest, NextResponse } from 'next/server';
import {
  generateDetailedPrompt,
  generateFreeDetailedPrompt,
  generateImageVariation,
  generateFreeImage,
  editImage,
} from '@/lib/openai';
import { ImageType } from '@/lib/types';

const MAX_RETRIES = 3;
const INITIAL_DELAY = 2000;

async function withRetry<T>(fn: () => Promise<T>, retries = MAX_RETRIES): Promise<T> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error: unknown) {
      const status = (error as { status?: number })?.status;
      const message = error instanceof Error ? error.message : '';
      const isRetryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        message.includes('429') ||
        message.toLowerCase().includes('rate limit');

      if (isRetryable && attempt < retries) {
        const delay = INITIAL_DELAY * Math.pow(2, attempt);
        console.log(`Retryable error (${status ?? 'unknown'}), retrying in ${delay}ms (attempt ${attempt + 1}/${retries})`);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }
      throw error;
    }
  }
  throw new Error('Max retries exceeded');
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { referenceImage, referenceImageMimeType, prompt, imageType, isRegeneration } = body as {
      referenceImage?: string;
      referenceImageMimeType?: string;
      prompt: string;
      imageType?: ImageType;
      isRegeneration?: boolean;
    };

    if (!prompt) {
      return NextResponse.json(
        { error: 'prompt is required' },
        { status: 400 }
      );
    }

    if (isRegeneration) {
      // Direct edit pipeline: send image + edit prompt straight to gpt-image-2 (no OpenAI expansion)
      if (!referenceImage) {
        return NextResponse.json(
          { error: 'referenceImage is required for regeneration' },
          { status: 400 }
        );
      }
      const mimeType = referenceImageMimeType || 'image/png';
      const imageBase64 = await withRetry(() =>
        editImage(referenceImage, mimeType, prompt)
      );
      return NextResponse.json({ imageBase64 });
    }

    if (imageType === 'free') {
      // Free pipeline: no reference image needed
      const detailedPrompt = await withRetry(() =>
        generateFreeDetailedPrompt(prompt)
      );
      console.log('Generated free detailed prompt:', detailedPrompt.substring(0, 200) + '...');

      const imageBase64 = await withRetry(() =>
        generateFreeImage(detailedPrompt)
      );

      return NextResponse.json({ imageBase64 });
    }

    // Reference pipeline: requires reference image
    if (!referenceImage) {
      return NextResponse.json(
        { error: 'referenceImage is required for reference-type images' },
        { status: 400 }
      );
    }

    const mimeType = referenceImageMimeType || 'image/jpeg';

    // Step 1: Generate hyper-detailed description from brief prompt + reference image
    const detailedPrompt = await withRetry(() =>
      generateDetailedPrompt(referenceImage, mimeType, prompt)
    );
    console.log('Generated detailed prompt:', detailedPrompt.substring(0, 200) + '...');

    // Step 2: Generate image using detailed description + reference image
    const imageBase64 = await withRetry(() =>
      generateImageVariation(referenceImage, mimeType, detailedPrompt)
    );

    return NextResponse.json({ imageBase64 });
  } catch (error) {
    console.error('Image generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate image' },
      { status: 500 }
    );
  }
}
