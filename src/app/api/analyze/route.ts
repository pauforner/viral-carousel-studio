import { NextRequest, NextResponse } from 'next/server';
import { scrapeTikTok } from '@/lib/apify';

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { keywords, resultsPerPage, searchDatePosted } = body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json(
        { error: 'Se requiere al menos una palabra clave' },
        { status: 400 }
      );
    }

    const results = await scrapeTikTok(keywords, {
      resultsPerPage,
      searchDatePosted,
    });

    return NextResponse.json({
      results,
      totalScraped: results.length,
    });
  } catch (error) {
    console.error('Error en análisis de TikTok:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Error desconocido' },
      { status: 500 }
    );
  }
}
