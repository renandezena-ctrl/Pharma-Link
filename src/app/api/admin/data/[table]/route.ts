import { TABLES } from '@/lib/admin-tables';
import { clearCache, db, DbError } from '@/lib/db';
import { body, fail, isAdmin, json } from '@/lib/server';

type Ctx = { params: Promise<{ table: string }> };
const open = async (ctx: Ctx) => {
  const { table } = await ctx.params;
  return { table, def: Object.hasOwn(TABLES, table) ? TABLES[table] : null, ok: await isAdmin() };
};
const answer = (e: unknown) => {
  if (e instanceof DbError && e.code?.startsWith('23')) return json({ error: e.code === '23505' ? 'Já existe um registro com este endereço ou código.' : `Dados recusados pelo banco: ${e.message}` }, 422);
  return fail(e);
};
export async function GET(_: Request, ctx: Ctx) {
  const { table, def, ok } = await open(ctx);
  if (!ok) return json({ error: 'auth' }, 401);
  if (!def) return json({ error: 'not found' }, 404);
  try { return json(await db.select(table, `order=${def.order}&limit=1000`)); } catch (e) { return answer(e); }
}
export async function POST(req: Request, ctx: Ctx) {
  const { table, def, ok } = await open(ctx);
  if (!ok) return json({ error: 'auth' }, 401);
  if (!def) return json({ error: 'not found' }, 404);
  const b = await body(req, 300_000);
  if (!b) return json({ error: 'invalid' }, 400);
  const row: Record<string, unknown> = {}, bad: string[] = [];
  for (const f of def.fields) {
    if (f.type === 'read' || !(f.k in b)) continue;
    let v: unknown = b[f.k];
    if (f.type === 'bool') v = v === true;
    else if (f.type === 'list') v = Array.isArray(v) ? v.map((x) => String(x).trim()).filter(Boolean).slice(0, 60) : [];
    else {
      v = String(v ?? '').trim();
      if (f.type === 'int') v = Number(v);
      if (f.type === 'date' && v === '' && table !== 'radar_items') v = null;
      if (f.type === 'url' && v && !/^https?:\/\/\S+$/i.test(v as string) && !/^\/[^/]\S*$/.test(v as string)) bad.push(f.l);
      if (f.k === 'slug' && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v as string)) bad.push(f.l);
      if (f.opts && !f.opts.some(([id]) => id === String(v))) bad.push(f.l);
    }
    if (f.req && !v) bad.push(f.l);
    row[f.k] = v;
  }
  if (row.kind === 'sponsored' && !row.sponsor_name) bad.push('Patrocinador');
  const id = typeof b._id === 'string' ? b._id : '';
  if (!id && !def.create) return json({ error: 'not allowed' }, 405);
  if (bad.length) return json({ error: `Confira: ${[...new Set(bad)].join(', ')}.` }, 422);
  try {
    const r = id ? await db.update(table, id, row) : await db.insert(table, row);
    clearCache();
    return r.length ? json(r[0]) : json({ error: 'Registro não encontrado.' }, 404);
  } catch (e) { return answer(e); }
}
export async function DELETE(req: Request, ctx: Ctx) {
  const { table, def, ok } = await open(ctx), id = new URL(req.url).searchParams.get('id');
  if (!ok) return json({ error: 'auth' }, 401);
  if (!def || !id) return json({ error: 'not found' }, 404);
  try { await db.remove(table, id); clearCache(); return json({ ok: true }); } catch (e) { return answer(e); }
}
