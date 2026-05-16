import { NextResponse } from 'next/server';
import { getConfig, setConfig } from '@/lib/config';

export const runtime = 'nodejs';

export async function GET() {
  const c = await getConfig();
  return NextResponse.json({
    hasOpenAI: !!c.openaiKey,
    hasApify: !!c.apifyToken,
    openaiHint: c.openaiKey ? `${c.openaiKey.slice(0, 7)}…${c.openaiKey.slice(-4)}` : null,
    apifyHint: c.apifyToken ? `${c.apifyToken.slice(0, 6)}…` : null,
  });
}

interface PostBody {
  openaiKey?: string;
  apifyToken?: string;
}

export async function POST(request: Request) {
  const body = (await request.json()) as PostBody;

  const openaiKey = body.openaiKey?.trim();
  const apifyToken = body.apifyToken?.trim();

  if (!openaiKey || !openaiKey.startsWith('sk-')) {
    return NextResponse.json(
      { error: 'OpenAI API key inválida. Debe empezar por "sk-".' },
      { status: 400 }
    );
  }

  await setConfig({
    openaiKey,
    apifyToken: apifyToken || undefined,
  });

  const res = NextResponse.json({ success: true });
  res.cookies.set('setup_done', '1', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}

export async function DELETE() {
  await setConfig({ openaiKey: undefined, apifyToken: undefined });
  const res = NextResponse.json({ success: true });
  res.cookies.delete('setup_done');
  return res;
}
