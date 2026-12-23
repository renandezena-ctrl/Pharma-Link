import Link from 'next/link';
import AdSlot from '@/components/ads';
import { DiaBlock, Historico } from '@/components/diario';
import { ArticleItem, PageHead } from '@/components/ui';
import { getArticles } from '@/lib/content';
import { getDias, getEstado } from '@/lib/diario';
import { fmtDate, href, L, type Lang } from '@/lib/i18n';
import { cardColor } from '@/lib/platforms';
import { meta } from '@/lib/seo';
import { CATEGORIES } from '@/lib/taxonomy';
type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ topic?: string; q?: string; page?: string }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/scientific-news', L(lang, 'Scientific and pharmaceutical industry news', 'Notícias científicas e da indústria farmacêutica'), L(lang, 'Pharmaceutical development, solid state, APIs, excipients, analytical equipment, regulation and patents, with sources.', 'Desenvolvimento farmacêutico, estado sólido, IFAs, excipientes, equipamentos analíticos, regulação e patentes, com fontes.')); };
const PER = Number(process.env.NEWS_PER_PAGE) || 12; // the GitHub Pages copy shows everything on one page
export default async function Page({ params, searchParams }: P) {
  const { lang } = await params, s = await searchParams, t = (en: string, pt: string) => L(lang, en, pt), all = await getArticles(), dias = getDias(), est = getEstado().noticias;
  const topic = CATEGORIES.some((c) => c.id === s.topic) ? s.topic! : '', q = String(s.q ?? '').slice(0, 100), n = q.toLowerCase();
  const ns = dias.slice(0, 7).map((d) => ({ ...d, items: d.items.filter((x) => (!topic || x.c === topic) && (!n || [x.t, x.d, x.s, x.j].join(' ').toLowerCase().includes(n))) })).filter((d) => d.items.length);
  const list = (all ?? []).filter((a) => (!topic || a.category === topic) && (!n || [a.title_en, a.title_pt, a.summary_en, a.summary_pt, a.source_name].join(' ').toLowerCase().includes(n)));
  const pages = Math.max(1, Math.ceil(list.length / PER)), page = Math.min(pages, Math.max(1, Math.trunc(Number(s.page)) || 1));
  const to = (p: number) => `${href(lang, '/scientific-news')}?${new URLSearchParams({ ...(topic && { topic }), ...(q && { q }), page: String(p) })}`;
  return (<>
    <PageHead lang={lang} color={cardColor('news')} title={t('Scientific & industry news', 'Notícias científicas e da indústria')} text={t('Every day, what ANVISA, FDA, EMA, ICH and INPI published and the new papers in pharmacy journals, always with the source.', 'Todos os dias, o que ANVISA, FDA, EMA, ICH e INPI publicaram e os novos artigos das revistas de farmácia, sempre com a fonte.')} />
    <section className="band"><div className="wrap">
      <form className="mb-12 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><label className="field">{t('Search', 'Buscar')}<input type="search" name="q" defaultValue={q} /></label>
        <label className="field">{t('Topic', 'Tema')}<select name="topic" defaultValue={topic}><option value="">{t('All topics', 'Todos os temas')}</option>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}</select></label><button className="btn">{t('Show', 'Mostrar')}</button></form>
      {est?.conferido && <p className="mb-10 text-slate">{t('Sources last checked on', 'Fontes conferidas em')} {fmtDate(est.conferido, lang)}. {t('This page shows the last seven days with news. Earlier days are in the history below.', 'Esta página mostra os últimos sete dias com notícias. Os anteriores estão no histórico abaixo.')}</p>}
      {ns.map((d) => <DiaBlock key={d.day} d={d} lang={lang} link />)}
      <h2 className="h2 mb-10" data-resumos>{t('Summaries by Pharma Link', 'Resumos do Pharma Link')}</h2>
      {!all ? <p className="lead">{t('News is not available right now.', 'As notícias não estão disponíveis agora.')}</p> : !list.length ? <p className="lead">{t('Nothing published on this yet.', 'Ainda não há publicações sobre isto.')} <Link className="link" href={href(lang, '/scientific-news')}>{t('See everything', 'Ver tudo')}</Link></p>
        : <div className="grid gap-x-10 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{list.slice((page - 1) * PER, page * PER).map((a) => <ArticleItem key={a.id} a={a} lang={lang} />)}</div>}
      {pages > 1 && <nav className="mt-12 flex items-center gap-4" aria-label={t('Pages', 'Páginas')}>{page > 1 && <Link className="btn-line" href={to(page - 1)}>{t('Newer', 'Mais recentes')}</Link>}<span>{page} / {pages}</span>{page < pages && <Link className="btn-line" href={to(page + 1)}>{t('Older', 'Mais antigas')}</Link>}</nav>}
      <div className="mt-14"><AdSlot placement="news" lang={lang} /></div></div></section>
    {dias.length > 0 && <section className="band bg-mist" id="history"><div className="wrap"><h2 className="h2">{t('History by day', 'Histórico por dia')}</h2><p className="mt-4 mb-10 max-w-[65ch] leading-relaxed text-slate">{t('Every day stays on record at its own address. From', 'Cada dia fica guardado em um endereço próprio. A partir de')} {fmtDate(est?.robo ?? dias[0].day, lang)}{t(', news are kept on the day they were shared here. Earlier ones are on the day the source published them.', ', as notícias ficam no dia em que foram compartilhadas aqui. As anteriores ficam no dia em que a fonte publicou.')}</p><Historico dias={dias} lang={lang} /></div></section>}</>);
}
