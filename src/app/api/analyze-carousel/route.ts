import { NextRequest, NextResponse } from 'next/server';
import { scrapeTikTokByUrl, scrapeInstagramByUrl } from '@/lib/apify';
import { extractCarouselOverlayTexts } from '@/lib/openai';

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'Se requiere una URL' }, { status: 400 });
    }

    const isTikTok = url.includes('tiktok.com');
    const isInstagram = url.includes('instagram.com');

    if (!isTikTok && !isInstagram) {
      return NextResponse.json(
        { error: 'La URL debe ser de TikTok (tiktok.com) o Instagram (instagram.com)' },
        { status: 400 }
      );
    }

    let imageUrls: string[];
    let originalCaption: string;

    if (isTikTok) {
      const result = await scrapeTikTokByUrl(url);

      if (!result) {
        return NextResponse.json(
          {
            error:
              'No se encontró el carrusel. Verifica que la URL sea válida y corresponda a un carrusel de TikTok (la URL debe contener /photo/).',
          },
          { status: 404 }
        );
      }

      if (result.imageUrls.length === 0) {
        return NextResponse.json(
          { error: 'Este post no contiene imágenes de carrusel.' },
          { status: 400 }
        );
      }

      imageUrls = result.imageUrls;
      originalCaption = result.text;
    } else {
      const result = await scrapeInstagramByUrl(url);

      if (!result) {
        return NextResponse.json(
          {
            error:
              'No se encontró el carrusel. Verifica que la URL sea válida y corresponda a una publicación de Instagram.',
          },
          { status: 404 }
        );
      }

      if (result.imageUrls.length === 0) {
        return NextResponse.json(
          { error: 'Este post no contiene imágenes de carrusel.' },
          { status: 400 }
        );
      }

      imageUrls = result.imageUrls;
      originalCaption = result.originalCaption;
    }

    // Fetch up to 10 images server-side and convert to base64 for OCR
    const imageLimit = Math.min(imageUrls.length, 10);
    const limitedImageUrls = imageUrls.slice(0, imageLimit);

    const imagePromises = limitedImageUrls.map(async (imageUrl) => {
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

    const overlayTexts = await extractCarouselOverlayTexts(images);

    // Instagram CDN URLs fail in the browser (auth restrictions).
    // Return base64 data URLs for display instead — we already have them from OCR.
    const clientImageUrls = isInstagram
      ? images.map((img) => `data:${img.mimeType};base64,${img.data}`)
      : limitedImageUrls;

    return NextResponse.json({
      imageUrls: clientImageUrls,
      overlayTexts,
      originalCaption,
    });
  } catch (error) {
    console.error('Error en analyze-carousel (step 1):', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Error al analizar el carrusel',
      },
      { status: 500 }
    );
  }
}
