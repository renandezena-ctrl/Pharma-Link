import { body, isAdmin, json, str } from '@/lib/server';
import { importDrafts, SOURCES } from '@/lib/sources';
import { CATEGORIES } from '@/lib/taxonomy';
export async function POST(req: Request) {
  if (!(await isAdmin())) return json({ error: 'auth' }, 401);
  const b = await body(req, 5000), source = SOURCES[str(b?.source, 30)], ids = [...new Set(str(b?.ids, 2000).match(/\d{5,9}/g) ?? [])].slice(0, 25);
  if (!source || !ids.length || !CATEGORIES.some((c) => c.id === b?.category)) return json({ error: 'fields' }, 422);
  try { return json(await importDrafts(source, ids, b!.category as string)); }
  catch (e) { console.error(e); return json({ error: e instanceof Error ? e.message : 'failed' }, 502); }
}
