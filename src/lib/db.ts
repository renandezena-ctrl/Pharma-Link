import 'server-only';

/** Minimal client for the Supabase REST API. It runs only on the server, with the secret key. */
const conf = () => {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, ''), key = process.env.SUPABASE_SECRET_KEY;
  return url && key ? { url, key } : null;
};
export const dbReady = () => conf() !== null;
export class DbError extends Error { constructor(message: string, public code?: string) { super(message); } }

async function call<T>(path: string, init: { method?: string; body?: unknown; prefer?: string } = {}): Promise<T> {
  const c = conf();
  if (!c) throw new DbError('Database not configured', 'unconfigured');
  const headers: Record<string, string> = { apikey: c.key, 'Content-Type': 'application/json' };
  if (c.key.startsWith('ey')) headers.Authorization = `Bearer ${c.key}`;
  if (init.prefer) headers.Prefer = init.prefer;
  const r = await fetch(`${c.url}/rest/v1/${path}`, {
    method: init.method ?? 'GET', headers, cache: 'no-store', signal: AbortSignal.timeout(8000),
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const text = await r.text();
  if (!r.ok) {
    let e: { message?: string; code?: string } = {};
    try { e = JSON.parse(text); } catch { /* not JSON */ }
    throw new DbError(e.message || `Database answered ${r.status}`, e.code);
  }
  return (text ? JSON.parse(text) : null) as T;
}
export const db = {
  select: <T>(table: string, query = '') => call<T[]>(`${table}?${query}`),
  insert: <T>(table: string, row: object) => call<T[]>(table, { method: 'POST', body: row, prefer: 'return=representation' }),
  update: <T>(table: string, id: string, row: object) => call<T[]>(`${table}?id=eq.${encodeURIComponent(id)}`, { method: 'PATCH', body: row, prefer: 'return=representation' }),
  remove: (table: string, id: string) => call<null>(`${table}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' }),
  rpc: <T>(fn: string, args: object = {}) => call<T>(`rpc/${fn}`, { method: 'POST', body: args }),
};

/** Reads public content, keeping it in memory for a minute. Returns null when the database is unavailable. */
// On globalThis because pages and API routes are bundled apart; publishing must clear the cache of both.
const g = globalThis as { plMemo?: Map<string, { at: number; v: unknown }> };
const memo = (g.plMemo ??= new Map());
export async function cached<T>(key: string, load: () => Promise<T>): Promise<T | null> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.v as T;
  try {
    const v = await load();
    if (memo.size > 300) memo.clear();
    memo.set(key, { at: Date.now(), v });
    return v;
  } catch (e) {
    if (!(e instanceof DbError && e.code === 'unconfigured')) console.error('db', key, e);
    return hit ? (hit.v as T) : null;
  }
}
export const clearCache = () => memo.clear();
