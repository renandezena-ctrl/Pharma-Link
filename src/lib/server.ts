import 'server-only';
import { createHmac, createHash, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { db, DbError } from './db';

export const clientIp = (h: Headers) => h.get('cf-connecting-ip') ?? h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';
export const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
export const allow = (h: Headers, action: string, max: number, seconds: number) =>
  db.rpc<boolean>('allow_request', { p_caller: clientIp(h), p_action: action, p_max: max, p_seconds: seconds });
export const fail = (e: unknown) => {
  if (e instanceof DbError && e.code === 'unconfigured') return json({ error: 'unconfigured' }, 503);
  console.error(e);
  return json({ error: 'unavailable' }, 502);
};
export async function body(req: Request, max = 60_000): Promise<Record<string, unknown> | null> {
  if (!req.headers.get('content-type')?.startsWith('application/json')) return null;
  const t = await req.text();
  if (t.length > max) return null;
  try { const v = JSON.parse(t); return v && typeof v === 'object' && !Array.isArray(v) ? v : null; } catch { return null; }
}
export const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
export const isEmail = (v: string) => /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/.test(v);

/** Sends a notice when e-mail is configured. The record is already stored, so a failure here is only logged. */
export async function notify(subject: string, text: string, replyTo: string) {
  const { ADMIN_EMAIL: to, RESEND_API_KEY: key, MAIL_FROM: from } = process.env;
  if (!to || !key || !from) return false;
  try {
    const r = await fetch(process.env.RESEND_API_URL ?? 'https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from, to: [to], reply_to: replyTo, subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 200), text }),
    });
    if (!r.ok) console.error('mail', r.status, await r.text());
    return r.ok;
  } catch (e) { console.error('mail', e); return false; }
}

/* ===== administrator session ===== */
const COOKIE = 'pl_admin', HOURS = 12;
const eq = (a: string, b: string) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());
const sign = (exp: string) => createHmac('sha256', `pharma-link:${process.env.ADMIN_PASSWORD}`).update(exp).digest('hex');
export const adminReady = () => (process.env.ADMIN_PASSWORD?.length ?? 0) >= 12;
export const passwordOk = (p: string) => adminReady() && eq(p, process.env.ADMIN_PASSWORD!);
export async function openSession() {
  const exp = String(Date.now() + HOURS * 36e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production' && !process.env.SITE_URL?.startsWith('http://'), path: '/', maxAge: HOURS * 3600 });
}
export const closeSession = async () => void (await cookies()).delete(COOKIE);
export async function isAdmin() {
  if (!adminReady()) return false;
  const [exp, sig] = ((await cookies()).get(COOKIE)?.value ?? '').split('.');
  return !!exp && !!sig && Number(exp) > Date.now() && eq(sig, sign(exp));
}
