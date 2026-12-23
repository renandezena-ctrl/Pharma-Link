import Link from 'next/link';
import type { Dia, Nota } from '@/lib/diario';
import { fmtDate, href, L, type Lang } from '@/lib/i18n';
import { CATEGORIES, label } from '@/lib/taxonomy';

export const longDay = (d: string, lang: Lang) => { const s = new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); return s[0].toUpperCase() + s.slice(1); };
export const count = (n: number, lang: Lang) => `${n} ${n === 1 ? L(lang, 'item', 'notícia') : L(lang, 'items', 'notícias')}`;

function Item({ x, lang }: { x: Nota; lang: Lang }) {
  const t = (en: string, pt: string) => L(lang, en, pt), by = [x.by, x.j].filter(Boolean).join(' · ');
  return (
    <li data-nota className="grid gap-x-8 gap-y-2 border-t border-line py-5 md:grid-cols-[11rem_1fr]">
      <p className="text-slate"><b className="block font-display text-lg text-navy">{x.s}</b><span className="text-sm">{fmtDate(x.p, lang)}</span></p>
      <div><h3 className="max-w-[75ch] text-lg font-bold leading-snug"><a className="hover:underline" href={x.u} target="_blank" rel="noopener" lang={x.l === lang ? undefined : x.l === 'pt' ? 'pt-BR' : 'en'}>{x.t}</a></h3>
        {x.d && <p className="mt-1 max-w-[75ch] leading-relaxed text-slate" lang={x.l === lang ? undefined : x.l === 'pt' ? 'pt-BR' : 'en'}>{x.d}</p>}
        {by && <p className="mt-1 text-slate">{by}</p>}
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate"><span className="tag">{label(CATEGORIES, x.c, lang)}</span>{x.l !== lang && (x.l === 'en' ? t('In English', 'Em inglês') : t('In Portuguese', 'Em português'))}</p></div>
    </li>);
}
export function DiaBlock({ d, lang, link = false }: { d: Dia; lang: Lang; link?: boolean }) {
  return (
    <section data-dia className="mb-14">
      {link && <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h2 className="text-2xl font-bold">{longDay(d.day, lang)}</h2><Link className="link inline-flex min-h-11 items-center" href={href(lang, `/scientific-news/day/${d.day}`)}>{L(lang, 'Page of this day', 'Página deste dia')}</Link></div>}
      <ul className="border-b border-line">{d.items.map((x) => <Item key={x.id} x={x} lang={lang} />)}</ul>
    </section>);
}
/** All days on record, by month, with the number of items of each one. */
export function Historico({ dias, lang, now }: { dias: Dia[]; lang: Lang; now?: string }) {
  const months = [...new Set(dias.map((d) => d.day.slice(0, 7)))];
  return (<div className="grid gap-10">{months.map((m) => { const s = new Date(`${m}-15T12:00:00Z`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }); return (
    <div key={m}><h3 className="text-xl font-bold">{s[0].toUpperCase() + s.slice(1)}</h3>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-3">{dias.filter((d) => d.day.startsWith(m)).map((d) => <li key={d.day}><Link className="flex min-h-14 items-center gap-3 rounded-lg border border-line bg-white px-4 py-2 hover:border-[#1257c9] aria-[current]:border-navy aria-[current]:bg-ice" aria-current={d.day === now ? 'page' : undefined} aria-label={`${longDay(d.day, lang)}, ${count(d.items.length, lang)}`} href={href(lang, `/scientific-news/day/${d.day}`)}><b className="font-display text-2xl">{+d.day.slice(8)}</b><span className="text-sm leading-tight text-slate">{count(d.items.length, lang)}</span></Link></li>)}</ul></div>); })}</div>);
}
