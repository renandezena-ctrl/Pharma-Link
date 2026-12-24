import Link from 'next/link';
import { fmtDate, href, type Lang } from '@/lib/i18n';
import { CATEGORIES, label } from '@/lib/taxonomy';
import { textLang, videoTitle, type Video } from '@/lib/videos';

export function VideoCard({ v, lang }: { v: Video; lang: Lang }) {
  return (
    <article data-nota>
      <Link className="group block" href={href(lang, `/technical-videos/${v.slug}`)}>
        <span className="relative block aspect-video overflow-hidden rounded-xl bg-[#3d4250]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" className="size-full object-cover" />
          <svg viewBox="0 0 64 64" className="absolute inset-0 m-auto size-16" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#0a1c40" fillOpacity=".88" /><path d="M26 20v24l19-12z" fill="#fff" /></svg>
          {v.duracao && <span className="absolute bottom-2 right-2 rounded bg-navy px-2 py-0.5 text-sm font-semibold text-white">{v.duracao}</span>}
        </span>
        <h3 className="mt-4 text-xl font-bold leading-snug group-hover:underline" lang={textLang(v.titulo_en, lang)}>{videoTitle(v, lang)}</h3>
      </Link>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate"><span className="tag">{label(CATEGORIES, v.tema, lang)}</span>{fmtDate(v.data, lang)}</p>
    </article>);
}
