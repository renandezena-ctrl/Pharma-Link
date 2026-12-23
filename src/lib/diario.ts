import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import { type Lang } from './i18n';

/** Written every day by scripts/atualizar.py. s source, c category, t title, l language of the title, d text, by authors, j journal, u address, p date at the source. */
export type Nota = { id: string; s: string; c: string; t: string; l: Lang; d?: string; by?: string; j?: string; u: string; p: string };
export type Dia = { day: string; items: Nota[] };
type Fonte = { data?: string; conferido?: string; ok?: boolean; trimestre?: string; robo?: string };
const dir = path.join(process.cwd(), 'content/diario'), read = (f: string) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));

let kept: Dia[] | undefined;
/** Every day on record, newest first. */
export function getDias(): Dia[] {
  if (kept) return kept;
  try { return (kept = fs.readdirSync(dir).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().reverse().map((f) => ({ day: f.slice(0, 10), items: read(f) as Nota[] })).filter((d) => d.items.length)); } catch { return []; }
}
export function getEstado(): Record<string, Fonte | undefined> { try { return read('estado.json'); } catch { return {}; } }
/** Dates of the data, as text: {{ob}}, {{inpi}}, {{cep}}, {{anvisa}}, {{dmf}} and {{tri}}. */
export function datas(lang: Lang): Record<string, string> {
  const e = getEstado(), pt = lang === 'pt', f = (k: string, d: string) => { const [y, m, x] = (e[k]?.data ?? d).split('-'); return pt ? `${x}/${m}/${y}` : new Date(`${y}-${m}-${x}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
  const [y, q] = (e.dmf?.trimestre ?? '2026-3').split('-');
  return { ob: f('ob', '2026-12-11'), inpi: f('inpi', '2026-12-12'), cep: f('cep', '2026-12-18'), anvisa: f('anvisa', '2026-12-18'), dmf: f('dmf', '2026-12-11'), tri: pt ? `${q}º trimestre de ${y}` : `${['first', 'second', 'third', 'fourth'][+q - 1]} quarter of ${y}` };
}
export const comDatas = (s: string, lang: Lang) => { const d = datas(lang); return s.replace(/\{\{(\w+)\}\}/g, (m, k) => d[k] ?? m); };
/** Publications of the agencies in the last 60 days, for the Radar. */
export const getRecentes = () => { const t = getDias().flatMap((d) => d.items).filter((x) => ['ANVISA', 'FDA', 'EMA', 'ICH'].includes(x.s)).sort((a, b) => b.p.localeCompare(a.p)); return t.filter((x) => t[0] && +new Date(t[0].p) - +new Date(x.p) <= 60 * 864e5).slice(0, 150).map(({ s, t, l, d, u, p }) => ({ s, t, l, d, u, p })); };
