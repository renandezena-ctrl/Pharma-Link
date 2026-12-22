import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArticleItem, JsonLd } from '@/components/ui';
import { getArticle, getArticles, safeUrl } from '@/lib/content';
import { fmtDate, href, L, type Lang } from '@/lib/i18n';
import { meta, siteUrl } from '@/lib/seo';
import { CATEGORIES, KINDS, label } from '@/lib/taxonomy';
type P = { params: Promise<{ lang: Lang; slug: string }> };
export const generateMetadata = async ({ params }: P) => {
  const { lang, slug } = await params, a = await getArticle(slug);
  if (!a) return {};
  const m = await meta(lang, `/scientific-news/${slug}`, L(lang, a.title_en, a.title_pt), L(lang, a.summary_en, a.summary_pt) || L(lang, a.body_en, a.body_pt).slice(0, 155));
  return { ...m, openGraph: { ...m.openGraph, type: 'article', publishedTime: a.published_at, ...(safeUrl(a.image_url) && { images: [a.image_url] }) } };
};
export default async function Page({ params }: P) {
  const { lang, slug } = await params, t = (en: string, pt: string) => L(lang, en, pt), a = await getArticle(slug);
  if (!a) notFound();
  const base = await siteUrl(), ad = a.kind === 'sponsored', src = safeUrl(a.source_url), img = safeUrl(a.image_url), more = ((await getArticles()) ?? []).filter((x) => x.slug !== slug).sort((x, y) => +(y.category === a.category) - +(x.category === a.category)).slice(0, 3);
  return (<>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': a.kind === 'news' ? 'NewsArticle' : 'Article', headline: t(a.title_en, a.title_pt), description: t(a.summary_en, a.summary_pt), datePublished: a.published_at, dateModified: a.updated_at, inLanguage: lang === 'pt' ? 'pt-BR' : 'en', mainEntityOfPage: `${base}${href(lang, `/scientific-news/${slug}`)}`, image: img || `${base}/og.png`, author: { '@type': 'Organization', name: ad ? a.sponsor_name : 'PHARMA LINK' }, publisher: { '@type': 'Organization', name: 'PHARMA LINK', logo: { '@type': 'ImageObject', url: `${base}/logo.png` } }, ...(src && { isBasedOn: src }) }} />
    <article className="wrap band !pb-10"><div className="mx-auto max-w-[70ch]">
      <Link className="link inline-flex min-h-11 items-center" href={href(lang, '/scientific-news')}>{t('All news', 'Todas as notícias')}</Link>
      {ad && <p className="mt-4 rounded-lg border border-[#8592a8] p-3 font-semibold">{t('Advertising. Content paid for by', 'Publicidade. Conteúdo pago por')} {a.sponsor_name}.</p>}
      <h1 className="h1 mt-4">{t(a.title_en, a.title_pt)}</h1>
      <p className="mt-5 flex flex-wrap gap-x-3 gap-y-1 text-slate"><span className="tag">{label(CATEGORIES, a.category, lang)}</span>{fmtDate(a.published_at, lang)} · {label(KINDS, a.kind, lang)}</p>
      <p className="mt-7 font-display text-xl font-semibold leading-relaxed">{t(a.summary_en, a.summary_pt)}</p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {img && <img src={img} alt="" className="mt-8 w-full rounded-xl" />}
      <div className="mt-7 grid gap-5 text-lg leading-[1.75]">{t(a.body_en, a.body_pt).split(/\n\s*\n/).filter(Boolean).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}</div>
      {(a.source_name || a.author || src) && <p className="mt-10 border-t border-line pt-5 text-slate">{t('Source', 'Fonte')}: {[a.author, a.source_name].filter(Boolean).join('. ')} {src && <a className="link break-words" href={src} rel={ad ? 'sponsored noopener' : 'noopener'}>{src.replace(/^https?:\/\//, '').slice(0, 60)}</a>}</p>}
    </div></article>
    {more.length > 0 && <section className="band bg-mist"><div className="wrap"><h2 className="mb-8 text-2xl font-bold">{t('More news', 'Mais notícias')}</h2><div className="grid gap-10 md:grid-cols-3">{more.map((x) => <ArticleItem key={x.id} a={x} lang={lang} />)}</div></div></section>}</>);
}
