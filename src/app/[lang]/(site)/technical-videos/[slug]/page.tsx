import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/ui';
import { VideoCard } from '@/components/video-card';
import { fmtDate, href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { CATEGORIES, label } from '@/lib/taxonomy';
import { textLang, VIDEOS, videoPoints, videoText, videoTitle } from '@/lib/videos';
type P = { params: Promise<{ lang: Lang; slug: string }> };
export const generateMetadata = async ({ params }: P) => { const { lang, slug } = await params, v = VIDEOS.find((x) => x.slug === slug); return v ? meta(lang, `/technical-videos/${slug}`, videoTitle(v, lang), videoText(v, lang).replace(/\s+/g, ' ').slice(0, 155)) : {}; };
export default async function Page({ params }: P) {
  const { lang, slug } = await params, t = (en: string, pt: string) => L(lang, en, pt), v = VIDEOS.find((x) => x.slug === slug);
  if (!v) notFound();
  const points = videoPoints(v, lang), more = VIDEOS.filter((x) => x.slug !== slug).sort((a, b) => +(b.tema === v.tema) - +(a.tema === v.tema)).slice(0, 3);
  return (<>
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'VideoObject', name: videoTitle(v, lang), description: videoText(v, lang), uploadDate: v.data, thumbnailUrl: v.cover, embedUrl: `https://www.youtube-nocookie.com/embed/${v.id}`, publisher: { '@type': 'Organization', name: 'PHARMA LINK' } }} />
    <article className="wrap band !pb-12"><div className="mx-auto max-w-[960px]">
      <Link className="link inline-flex min-h-11 items-center" href={href(lang, '/technical-videos')}>{t('All videos', 'Todos os vídeos')}</Link>
      <h1 className="h1 mt-4" lang={textLang(v.titulo_en, lang)}>{videoTitle(v, lang)}</h1>
      <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-slate"><span className="tag">{label(CATEGORIES, v.tema, lang)}</span>{fmtDate(v.data, lang)}{v.duracao && ` · ${v.duracao}`}</p>
      <div className={v.ratio ? 'mt-8 grid gap-x-12 lg:grid-cols-[400px_1fr]' : 'mt-8'}><div className={v.ratio ? 'w-full max-w-[400px]' : ''}><iframe className="aspect-video w-full rounded-xl bg-[#3d4250]" style={v.ratio ? { aspectRatio: v.ratio } : undefined} src={`https://www.youtube-nocookie.com/embed/${v.id}?rel=0&hl=${lang === 'pt' ? 'pt-BR' : 'en'}`} title={videoTitle(v, lang)} allow="fullscreen; encrypted-media; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      <p className="mt-3"><a className="link inline-flex min-h-11 items-center" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener">{t('Watch on YouTube', 'Assistir no YouTube')}</a></p></div>
      <div><h2 className={`text-2xl font-bold ${v.ratio ? 'mt-8 lg:mt-0' : 'mt-8'}`}>{t('The case', 'O caso')}</h2>
      <div className="mt-4 grid max-w-[70ch] gap-5 text-lg leading-[1.75]" lang={textLang(v.caso_en, lang)}>{videoText(v, lang).split(/\n\s*\n/).filter((p) => p.trim()).map((p, i) => <p key={i} className="whitespace-pre-line">{p.trim()}</p>)}</div>
      {points.length > 0 && <><h2 className="mt-10 text-2xl font-bold">{t('Main points', 'Pontos principais')}</h2><ul className="mt-4 grid max-w-[70ch] list-disc gap-2 pl-6 text-lg leading-relaxed" lang={textLang(v.pontos_en?.length ? 'en' : '', lang)}>{points.map((p) => <li key={p}>{p}</li>)}</ul></>}
      {!!v.materiais?.length && <><h2 className="mt-10 text-2xl font-bold">{t('Supporting material', 'Materiais de apoio')}</h2><ul className="mt-3 grid gap-2">{v.materiais.map(([n, u]) => <li key={u}><a className="link inline-flex min-h-11 items-center" href={u} target="_blank" rel="noopener">{n}</a></li>)}</ul></>}</div></div>
    </div></article>
    {more.length > 0 && <section className="band bg-mist"><div className="wrap"><h2 className="mb-8 text-2xl font-bold">{t('More videos', 'Mais vídeos')}</h2><div className="grid gap-10 md:grid-cols-3">{more.map((x) => <VideoCard key={x.slug} v={x} lang={lang} />)}</div></div></section>}</>);
}
