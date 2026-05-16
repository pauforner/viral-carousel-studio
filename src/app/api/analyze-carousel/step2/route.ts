import { NextRequest, NextResponse } from 'next/server';
import { analyzeCarouselImages } from '@/lib/openai';

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  try {
    const { selectedImageUrls, originalCaption } = await request.json();

    if (!Array.isArray(selectedImageUrls) || selectedImageUrls.length === 0) {
      return NextResponse.json(
        { error: 'Se requiere al menos una imagen seleccionada' },
        { status: 400 }
      );
    }

    if (typeof originalCaption !== 'string') {
      return NextResponse.json(
        { error: 'Se requiere el caption original' },
        { status: 400 }
      );
    }

    const imageLimit = Math.min(selectedImageUrls.length, 10);
    const limitedUrls: string[] = selectedImageUrls.slice(0, imageLimit);

    const imagePromises = limitedUrls.map(async (imageUrl: string) => {
      // Instagram images are sent as base64 data URLs (CDN URLs fail in browser)
      if (imageUrl.startsWith('data:')) {
        const commaIndex = imageUrl.indexOf(',');
        const mimeType = imageUrl.substring(5, commaIndex).split(';')[0];
        const data = imageUrl.substring(commaIndex + 1);
        return { data, mimeType };
      }
      // TikTok: re-download from Apify KV store URL
      const res = await fetch(imageUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
        },
      });
      if (!res.ok) throw new Error(`Error descargando imagen: ${res.status}`);
      const buffer = Buffer.from(await res.arrayBuffer());
      const mimeType = res.headers.get('content-type') || 'image/jpeg';
      return { data: buffer.toString('base64'), mimeType };
    });

    const images = await Promise.all(imagePromises);

    const { generalPrompt, captionVariation } = await analyzeCarouselImages(
      images,
      originalCaption
    );

    return NextResponse.json({
      generalPrompt,
      captionVariation,
      originalCaption,
      carouselImageUrls: limitedUrls,
    });
  } catch (error) {
    console.error('Error en analyze-carousel (step 2):', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Error al analizar el carrusel',
      },
      { status: 500 }
    );
  }
}
