import { NextRequest, NextResponse } from 'next/server';
import { generateCarouselPrompts } from '@/lib/openai';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { generalPrompt, numberOfImages, overlayLanguage } = body as {
      generalPrompt: string;
      numberOfImages: number;
      overlayLanguage?: string;
    };

    if (!generalPrompt || !numberOfImages) {
      return NextResponse.json(
        { error: 'generalPrompt and numberOfImages are required' },
        { status: 400 }
      );
    }

    if (numberOfImages < 1 || numberOfImages > 10) {
      return NextResponse.json(
        { error: 'numberOfImages must be between 1 and 10' },
        { status: 400 }
      );
    }

    const result = await generateCarouselPrompts(generalPrompt, numberOfImages, overlayLanguage);

    return NextResponse.json(result);
  } catch (error) {
    console.error('Prompt generation error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate prompts' },
      { status: 500 }
    );
  }
}
