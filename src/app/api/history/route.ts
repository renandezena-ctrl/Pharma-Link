import { db } from '@/lib/db';
import { fail, json } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET(req: Request) {
  const month = new URL(req.url).searchParams.get('unit') === 'month';
  try { return json(await db.rpc('get_history', { p_unit: month ? 'month' : 'day', p_length: month ? 12 : 30 })); } catch (e) { return fail(e); }
}
