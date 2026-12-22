import { db } from '@/lib/db';
import type { Stats } from '@/lib/content';
import { fail, json } from '@/lib/server';
export const dynamic = 'force-dynamic';
export async function GET() { try { return json(await db.rpc<Stats>('get_stats')); } catch (e) { return fail(e); } }
