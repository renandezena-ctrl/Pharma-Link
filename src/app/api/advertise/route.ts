import { db } from '@/lib/db';
import { allow, body, fail, isEmail, json, notify, str } from '@/lib/server';
import { INTERESTS, SEGMENTS } from '@/lib/taxonomy';

export async function POST(req: Request) {
  const b = await body(req);
  if (!b) return json({ error: 'invalid' }, 400);
  if (str(b.fax, 50)) return json({ ok: true }); // hidden field, filled only by robots
  const row = {
    company_name: str(b.company_name, 160), country: str(b.country, 80), contact_person: str(b.contact_person, 120), email: str(b.email, 200),
    website: str(b.website, 300), segment: str(b.segment, 40), products: str(b.products, 1000), description: str(b.description, 4000),
    interests: (Array.isArray(b.interests) ? b.interests : []).filter((x) => INTERESTS.some((i) => i.id === x)), lang: b.lang === 'pt' ? 'pt' : 'en',
  };
  const missing = [
    ...(['company_name', 'country', 'contact_person', 'products'] as const).filter((k) => !row[k]),
    ...(isEmail(row.email) ? [] : ['email']), ...(SEGMENTS.some((s) => s.id === row.segment) ? [] : ['segment']),
    ...(row.website && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(row.website) ? ['website'] : []), ...(row.interests.length ? [] : ['interests']),
  ];
  if (missing.length) return json({ error: 'fields', fields: missing }, 422);
  try {
    if (!(await allow(req.headers, 'advertise', 5, 3600))) return json({ error: 'limit' }, 429);
    await db.insert('ad_requests', row);
    await notify(`Advertising request: ${row.company_name}`, Object.entries(row).map(([k, v]) => `${k}: ${v}`).join('\n'), row.email);
    return json({ ok: true }, 201);
  } catch (e) { return fail(e); }
}
