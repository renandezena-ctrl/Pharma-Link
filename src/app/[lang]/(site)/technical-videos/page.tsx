import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { VideoCard } from '@/components/video-card';
import { href, L, type Lang } from '@/lib/i18n';
import { cardColor } from '@/lib/platforms';
import { meta } from '@/lib/seo';
import { CATEGORIES } from '@/lib/taxonomy';
import { VIDEOS } from '@/lib/videos';
type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ topic?: string; q?: string }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/technical-videos', L(lang, 'Technical videos', 'Vídeos técnicos'), L(lang, 'Video lessons with case studies in pharmaceutical science, technology and regulation.', 'Videoaulas com estudos de caso em ciência, tecnologia e regulação farmacêutica.')); };
export default async function Page({ params, searchParams }: P) {
  const { lang } = await params, s = await searchParams, t = (en: string, pt: string) => L(lang, en, pt), topics = CATEGORIES.filter((c) => VIDEOS.some((v) => v.tema === c.id));
  const topic = topics.some((c) => c.id === s.topic) ? s.topic! : '', q = String(s.q ?? '').slice(0, 100), n = q.toLowerCase();
  const list = VIDEOS.filter((v) => (!topic || v.tema === topic) && (!n || [v.titulo, v.titulo_en, v.caso, v.caso_en].join(' ').toLowerCase().includes(n)));
  return (<>
    <PageHead lang={lang} color={cardColor('videos')} title={t('Technical videos', 'Vídeos técnicos')} text={t('Video lessons with case studies in pharmaceutical science, technology and regulation.', 'Videoaulas com estudos de caso em ciência, tecnologia e regulação farmacêutica.')} />
    <section className="band"><div className="wrap">
      {!VIDEOS.length ? <div className="max-w-[62ch]"><h2 className="h2">{t('The first lessons are coming soon', 'Primeiras aulas em breve')}</h2><p className="mt-4 text-lg leading-relaxed text-slate">{t('Each lesson will have the video, a summary of the case, the main points and supporting material. Is there a case you would like to see here? Send us your suggestion.', 'Cada aula terá o vídeo, o resumo do caso, os pontos principais e os materiais de apoio. Quer ver algum caso aqui? Mande sua sugestão.')}</p><p className="mt-8"><Link className="btn" href={href(lang, '/contact')}>{t('Suggest a case', 'Sugerir um caso')}</Link></p></div>
        : <><form className="mb-12 grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"><label className="field">{t('Search', 'Buscar')}<input type="search" name="q" defaultValue={q} /></label>
          <label className="field">{t('Topic', 'Tema')}<select name="topic" defaultValue={topic}><option value="">{t('All topics', 'Todos os temas')}</option>{topics.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}</select></label><button className="btn">{t('Show', 'Mostrar')}</button></form>
          {list.length ? <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{list.map((v) => <VideoCard key={v.slug} v={v} lang={lang} />)}</div> : <p className="lead">{t('No video on this yet.', 'Ainda não há vídeos sobre isto.')}</p>}</>}
    </div></section></>);
}
