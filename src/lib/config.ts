import { promises as fs } from 'fs';
import path from 'path';

export interface AppConfig {
  openaiKey?: string;
  apifyToken?: string;
}

const CONFIG_PATH = path.join(process.cwd(), 'config.local.json');

let cached: AppConfig | null = null;
let cachedMtimeMs: number | null = null;

async function readFromDisk(): Promise<AppConfig> {
  try {
    const [stat, raw] = await Promise.all([
      fs.stat(CONFIG_PATH),
      fs.readFile(CONFIG_PATH, 'utf8'),
    ]);
    const parsed = JSON.parse(raw) as AppConfig;
    cached = parsed;
    cachedMtimeMs = stat.mtimeMs;
    return parsed;
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      cached = {};
      cachedMtimeMs = null;
      return {};
    }
    throw err;
  }
}

export async function getConfig(): Promise<AppConfig> {
  try {
    const stat = await fs.stat(CONFIG_PATH);
    if (cached && cachedMtimeMs === stat.mtimeMs) return cached;
    return await readFromDisk();
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      cached = {};
      cachedMtimeMs = null;
      return {};
    }
    throw err;
  }
}

export async function setConfig(partial: Partial<AppConfig>): Promise<AppConfig> {
  const current = await getConfig();
  const next: AppConfig = { ...current, ...partial };
  const tmp = `${CONFIG_PATH}.tmp-${process.pid}-${Date.now()}`;
  await fs.writeFile(tmp, JSON.stringify(next, null, 2), { mode: 0o600 });
  await fs.rename(tmp, CONFIG_PATH);
  const stat = await fs.stat(CONFIG_PATH);
  cached = next;
  cachedMtimeMs = stat.mtimeMs;
  return next;
}

export async function hasOpenAIKey(): Promise<boolean> {
  const c = await getConfig();
  return !!(c.openaiKey && c.openaiKey.startsWith('sk-'));
}

export async function getOpenAIKey(): Promise<string> {
  const c = await getConfig();
  if (!c.openaiKey) {
    throw new Error('OpenAI API key not configured. Open http://localhost:3000/setup to add it.');
  }
  return c.openaiKey;
}

export async function getApifyTokenOrThrow(): Promise<string> {
  const c = await getConfig();
  if (!c.apifyToken) {
    throw new Error('Apify token not configured. Open http://localhost:3000/setup to add it (required for scraping modes).');
  }
  return c.apifyToken;
}
