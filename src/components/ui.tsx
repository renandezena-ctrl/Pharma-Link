import Link from 'next/link';
import type { Article, Company } from '@/lib/content';
import { safeUrl } from '@/lib/content';
import { fmtDate, href, L, NAV, type Lang } from '@/lib/i18n';
import { SLOGAN } from '@/lib/seo';
import { CATEGORIES, KINDS, label, SEGMENTS } from '@/lib/taxonomy';
import { Logo } from './logo';

export const JsonLd = ({ data }: { data: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;

export function PageHead({ lang, title, text, color, children }: { lang: Lang; title: string; text?: string; color?: string; children?: React.ReactNode }) {
  return (
    <section className="bg-navy py-12 text-white sm:py-16" style={color ? { background: color } : undefined}><div className="wrap">
      <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={href(lang, '/')}>{L(lang, 'Back to home', 'Voltar ao início')}</Link>
      <h1 className="h1 mt-3 max-w-[24ch]">{title}</h1>{text && <p className={`mt-5 max-w-[62ch] text-lg leading-relaxed ${color ? 'text-white' : 'text-[#d5e3f8]'}`}>{text}</p>}{children}</div></section>);
}
export function ArticleItem({ a, lang, big = false }: { a: Article; lang: Lang; big?: boolean }) {
  const ad = a.kind === 'sponsored';
  return (
    <article className="border-t-2 border-navy pt-4">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate">{ad && <span className="adtag">{L(lang, 'Advertising', 'Publicidade')}</span>}<span className="tag">{label(CATEGORIES, a.category, lang)}</span>{fmtDate(a.published_at, lang)}</p>
      <h3 className={`mt-3 font-bold leading-snug ${big ? 'text-2xl sm:text-3xl' : 'text-xl'}`}><Link className="hover:underline" href={href(lang, `/scientific-news/${a.slug}`)}>{L(lang, a.title_en, a.title_pt)}</Link></h3>
      <p className="mt-2 leading-relaxed text-slate">{L(lang, a.summary_en, a.summary_pt)}</p>
      <p className="mt-2 text-sm text-slate">{ad ? `${L(lang, 'Sponsored by', 'Patrocinado por')} ${a.sponsor_name}` : `${label(KINDS, a.kind, lang)}${a.source_name ? ` · ${a.source_name}` : ''}`}</p>
    </article>);
}
export function CompanyItem({ c, lang }: { c: Company; lang: Lang }) {
  const logo = safeUrl(c.logo_url);
  return (
    <article className="flex flex-wrap items-start gap-5 border-t border-line py-6">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo && <img src={logo} alt="" loading="lazy" className="h-16 w-28 object-contain" />}
      <div className="min-w-0 flex-1 basis-64"><h3 className="text-xl font-bold"><Link className="hover:underline" href={href(lang, `/industry-partners/${c.slug}`)}>{c.name}</Link> {c.sponsored && <span className="adtag align-middle font-sans">{L(lang, 'Advertising', 'Publicidade')}</span>}</h3>
        <p className="text-sm text-slate">{[label(SEGMENTS, c.segment, lang), c.country, c.featured && L(lang, 'Featured company', 'Empresa em destaque')].filter(Boolean).join(' · ')}</p>
        <p className="mt-2 line-clamp-3 text-slate">{L(lang, c.description_en, c.description_pt)}</p></div>
    </article>);
}
export function Segments({ lang }: { lang: Lang }) {
  return (
    <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{SEGMENTS.map((s, i) => (
      <div key={s.id}><h3 className="border-b-2 border-leaf pb-3 text-lg font-bold leading-snug lg:min-h-[4.4rem]">{'ABCD'[i]}. {s[lang]}</h3>
        <ul className="mt-3 grid gap-1.5 text-slate">{s.items.map(([en, pt]) => <li key={en}>{L(lang, en, pt)}</li>)}</ul></div>))}</div>);
}
export function Footer({ lang }: { lang: Lang }) {
  const cols: [string, string, string][][] = [
    [['/about', 'About Us', 'Quem somos'], ['/platforms', 'Our Platforms', 'Plataformas'], ['/scientific-news', 'Scientific News', 'Notícias Científicas'], ['/scientific-search', 'Literature Search', 'Consulta Bibliográfica'], ['/technical-videos', 'Technical Videos', 'Vídeos Técnicos'], ['/pre-formulation', 'Pre-formulation', 'Pré-formulação'], ['/statistics', 'Visit Statistics', 'Estatísticas de visitas']],
    [['/industry-partners', 'Industry Partners', 'Empresas Parceiras'], ['/advertising', 'Advertising', 'Publicidade'], ['/contact', 'Contact', 'Contato']],
    [['/privacy', 'Privacy Policy', 'Política de Privacidade'], ['/terms', 'Terms of Use', 'Termos de Uso']]];
  return (
    <footer className="bg-deep text-white"><div className="wrap grid gap-10 py-14 lg:grid-cols-[1.4fr_2fr]">
      <div><Logo dark /><p className="mt-4 max-w-[34ch] text-[#c4d6f0]">{SLOGAN}</p></div>
      <nav aria-label={L(lang, 'Footer', 'Rodapé')} className="grid gap-x-8 sm:grid-cols-3">{cols.map((c, i) => <ul key={i}>{c.map(([p, en, pt]) => <li key={p}><Link prefetch={false} className="flex min-h-11 items-center hover:underline" href={href(lang, p)}>{L(lang, en, pt)}</Link></li>)}</ul>)}</nav>
    </div></footer>);
}
export { NAV };
