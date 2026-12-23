import Link from 'next/link';
import { notFound } from 'next/navigation';
import { count, DiaBlock, Historico, longDay } from '@/components/diario';
import { ArticleItem, PageHead } from '@/components/ui';
import { getArticles } from '@/lib/content';
import { getDias } from '@/lib/diario';
import { href, L, type Lang } from '@/lib/i18n';
import { cardColor } from '@/lib/platforms';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang; day: string }> };
export const generateMetadata = async ({ params }: P) => { const { lang, day } = await params, d = getDias().find((x) => x.day === day); return d ? meta(lang, `/scientific-news/day/${day}`, `${L(lang, 'News of', 'Notícias de')} ${longDay(day, lang).toLowerCase()}`, d.items.slice(0, 3).map((x) => x.t).join('. ').slice(0, 155)) : {}; };
export default async function Page({ params }: P) {
  const { lang, day } = await params, t = (en: string, pt: string) => L(lang, en, pt), all = getDias(), i = all.findIndex((x) => x.day === day), d = all[i];
  if (!d) notFound();
  const own = ((await getArticles()) ?? []).filter((a) => a.published_at === day), to = (x?: string) => href(lang, `/scientific-news/day/${x}`);
  return (<>
    <PageHead lang={lang} color={cardColor('news')} title={longDay(day, lang)} text={`${count(d.items.length, lang)} ${t('shared on this day, each with a link to its source.', d.items.length === 1 ? 'neste dia, com o link da fonte.' : 'neste dia, cada uma com o link da fonte.')}`} />
    <section className="band"><div className="wrap">
      <nav className="mb-10 flex flex-wrap gap-3" aria-label={t('Days', 'Dias')}>{all[i + 1] && <Link className="btn-line" href={to(all[i + 1].day)}>{t('Previous day', 'Dia anterior')}</Link>}{all[i - 1] && <Link className="btn-line" href={to(all[i - 1].day)}>{t('Next day', 'Dia seguinte')}</Link>}<Link className="btn-line" href={href(lang, '/scientific-news')}>{t('All news', 'Todas as notícias')}</Link></nav>
      {own.length > 0 && <div className="mb-12 grid gap-10 md:grid-cols-2 lg:grid-cols-3">{own.map((a) => <ArticleItem key={a.id} a={a} lang={lang} />)}</div>}
      <DiaBlock d={d} lang={lang} /></div></section>
    <section className="band bg-mist"><div className="wrap"><h2 className="h2 mb-10">{t('Other days', 'Outros dias')}</h2><Historico dias={all} lang={lang} now={day} /></div></section></>);
}
