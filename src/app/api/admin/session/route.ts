import { adminReady, allow, body, closeSession, fail, json, openSession, passwordOk } from '@/lib/server';
export async function POST(req: Request) {
  const b = await body(req, 1000);
  if (!adminReady()) return json({ error: 'unconfigured' }, 503);
  try { if (!(await allow(req.headers, 'login', 8, 900))) return json({ error: 'limit' }, 429); } catch (e) { return fail(e); }
  if (typeof b?.password !== 'string' || !passwordOk(b.password)) return json({ error: 'password' }, 401);
  await openSession();
  return json({ ok: true });
}
export async function DELETE() { await closeSession(); return json({ ok: true }); }
