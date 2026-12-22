import { db } from '@/lib/db';
import { allow, body, fail, isEmail, json, notify, str } from '@/lib/server';

export async function POST(req: Request) {
  const b = await body(req);
  if (!b) return json({ error: 'invalid' }, 400);
  if (str(b.fax, 50)) return json({ ok: true });
  const row = { name: str(b.name, 120), email: str(b.email, 200), subject: str(b.subject, 160), message: str(b.message, 5000), lang: b.lang === 'pt' ? 'pt' : 'en' };
  const missing = [...(row.name ? [] : ['name']), ...(isEmail(row.email) ? [] : ['email']), ...(row.message ? [] : ['message'])];
  if (missing.length) return json({ error: 'fields', fields: missing }, 422);
  try {
    if (!(await allow(req.headers, 'contact', 5, 3600))) return json({ error: 'limit' }, 429);
    await db.insert('contact_messages', row);
    await notify(`Contact: ${row.subject || row.name}`, `${row.name} <${row.email}>\n\n${row.message}`, row.email);
    return json({ ok: true }, 201);
  } catch (e) { return fail(e); }
}
