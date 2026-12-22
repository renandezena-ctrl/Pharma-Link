import { db } from '@/lib/db';
import { body, clientIp, fail, json } from '@/lib/server';

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|axios|node-fetch/i;
export async function POST(req: Request) {
  const b = await body(req, 500), ua = req.headers.get('user-agent') ?? '';
  if (!b) return json({ error: 'invalid' }, 400);
  if (!ua || (BOT.test(ua) && !(process.env.COUNT_TEST_BROWSERS === '1'))) return json({ ok: true, counted: false });
  const module = ['radar', 'patents', 'api'].includes(String(b.module)) ? b.module : null;
  try {
    await db.rpc('track_visit', { p_visitor: `${clientIp(req.headers)}|${ua}`, p_module: module, p_first: b.first === true });
    return json({ ok: true });
  } catch (e) { return fail(e); }
}
