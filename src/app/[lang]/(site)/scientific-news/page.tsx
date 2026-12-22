import Link from 'next/link';
import AdSlot from '@/components/ads';
import ScienceSearch from '@/components/science-search';
import { ArticleItem, PageHead } from '@/components/ui';
import { getArticles } from '@/lib/content';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { CATEGORIES } from '@/lib/taxonomy';
type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ topic?: string; q?: string; page?: string }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/scientific-news', L(lang, 'Scientific and pharmaceutical industry news', 'Notícias científicas e da indústria farmacêutica'), L(lang, 'Pharmaceutical development, solid state, APIs, excipients, analytical equipment, regulation and patents, with sources.', 'Desenvolvimento farmacêutico, estado sólido, IFAs, excipientes, equipamentos analíticos, regulação e patentes, com fontes.')); };
const PER = Number(process.env.NEWS_PER_PAGE) || 12; // the GitHub Pages copy shows everything on one page
export default async function Page({ params, searchParams }: P) {
  const { lang } = await params, s = await searchParams, t = (en: string, pt: string) => L(lang, en, pt), all = await getArticles();
  const topic = CATEGORIES.some((c) => c.id === s.topic) ? s.topic! : '', q = String(s.q ?? '').slice(0, 100), n = q.toLowerCase();
  const list = (all ?? []).filter((a) => (!topic || a.category === topic) && (!n || [a.title_en, a.title_pt, a.summary_en, a.summary_pt, a.source_name].join(' ').toLowerCase().includes(n)));
  const pages = Math.max(1, Math.ceil(list.length / PER)), page = Math.min(pages, Math.max(1, Math.trunc(Number(s.page)) || 1));
  const to = (p: number) => `${href(lang, '/scientific-news')}?${new URLSearchParams({ ...(topic && { topic }), ...(q && { q }), page: String(p) })}`;
  return (<>
    <PageHead lang={lang} title={t('Scientific & industry news', 'Notícias científicas e da indústria')} text={t('Short, sourced texts on pharmaceutical science, technology and regulation, and one search across several scientific databases.', 'Textos curtos e com fonte sobre ciência, tecnologia e regulação farmacêutica, e uma busca em várias bases científicas.')} />
    <ScienceSearch lang={lang} />
    <section className="band"><div className="wrap"><h2 className="h2 mb-8">{t('Latest news', 'Últimas notícias')}</h2>
      <form className="mb-12 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><label className="field">{t('Search the news', 'Buscar nas notícias')}<input type="search" name="q" defaultValue={q} /></label>
        <label className="field">{t('Topic', 'Tema')}<select name="topic" defaultValue={topic}><option value="">{t('All topics', 'Todos os temas')}</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}</select></label><button className="btn">{t('Show', 'Mostrar')}</button></form>
      {!all ? <p className="lead">{t('News is not available right now.', 'As notícias não estão disponíveis agora.')}</p> : !list.length ? <p className="lead">{t('Nothing published on this yet.', 'Ainda não há publicações sobre isto.')} <Link className="link" href={href(lang, '/scientific-news')}>{t('See everything', 'Ver tudo')}</Link></p>
        : <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{list.slice((page - 1) * PER, page * PER).map((a) => <ArticleItem key={a.id} a={a} lang={lang} />)}</div>}
      {pages > 1 && <nav className="mt-12 flex items-center gap-4" aria-label={t('Pages', 'Páginas')}>{page > 1 && <Link className="btn-line" href={to(page - 1)}>{t('Newer', 'Mais recentes')}</Link>}<span>{page} / {pages}</span>{page < pages && <Link className="btn-line" href={to(page + 1)}>{t('Older', 'Mais antigas')}</Link>}</nav>}
      <div className="mt-14"><AdSlot placement="news" lang={lang} /></div></div></section></>);
}
