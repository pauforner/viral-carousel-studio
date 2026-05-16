import { NextResponse } from 'next/server';
import OpenAI from 'openai';

export const runtime = 'nodejs';

interface Body {
  openaiKey?: string;
}

export async function POST(request: Request) {
  const { openaiKey } = (await request.json()) as Body;

  if (!openaiKey || !openaiKey.startsWith('sk-')) {
    return NextResponse.json({ ok: false, error: 'Formato inválido (debe empezar por sk-)' }, { status: 200 });
  }

  try {
    const client = new OpenAI({ apiKey: openaiKey });
    const list = await client.models.list();
    const ok = Array.isArray(list.data) && list.data.length > 0;
    return NextResponse.json({ ok });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido';
    return NextResponse.json({ ok: false, error: message }, { status: 200 });
  }
}
