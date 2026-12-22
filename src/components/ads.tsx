import Link from 'next/link';
import { getCampaigns, safeUrl } from '@/lib/content';
import { href, L, type Lang } from '@/lib/i18n';

/** One paid banner. Always labelled. With no active campaign it offers the space instead. */
export default async function AdSlot({ placement, lang, quiet = false }: { placement: string; lang: Lang; quiet?: boolean }) {
  const list = await getCampaigns(placement), c = list.length ? list[Math.floor(Math.random() * list.length)] : null;
  if (!c) return quiet ? null : (
    <aside className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-dashed border-[#8592a8] bg-white px-6 py-5">
      <p className="text-slate"><b className="text-ink">{L(lang, 'Advertising space available.', 'Espaço publicitário disponível.')}</b> {L(lang, 'Reach pharmaceutical, chemical and biotechnology professionals.', 'Alcance profissionais das áreas farmacêutica, química e biotecnológica.')}</p>
      <Link className="link" href={href(lang, '/advertising')}>{L(lang, 'See advertising formats', 'Ver formatos de publicidade')}</Link>
    </aside>);
  const link = safeUrl(c.link) || (/^\/[^/]/.test(c.link) ? c.link : ''), img = safeUrl(c.image_url);
  return (
    <aside aria-label={L(lang, 'Advertising', 'Publicidade')} className="flex flex-wrap items-center gap-6 overflow-hidden rounded-xl border border-line bg-white p-5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {img && <img src={img} alt="" loading="lazy" className="max-h-28 max-w-[min(100%,20rem)] object-contain" />}
      <div className="min-w-0 flex-1 basis-60"><span className="adtag">{L(lang, 'Advertising', 'Publicidade')}</span> <span className="text-sm text-slate">{c.advertiser}</span>
        <p className="mt-1 font-display text-xl font-bold">{L(lang, c.title_en, c.title_pt)}</p><p className="text-slate">{L(lang, c.text_en, c.text_pt)}</p></div>
      {link && <a className="btn-line" href={link} rel="sponsored noopener" target="_blank">{L(lang, 'Visit advertiser', 'Conhecer o anunciante')}</a>}
    </aside>
  );
}
