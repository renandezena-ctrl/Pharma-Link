import { href, type Lang } from '@/lib/i18n';
import { PLATFORMS } from '@/lib/platforms';

const ART: Record<string, React.ReactNode> = {
  radar: <><circle cx="90" cy="90" r="74" /><circle cx="90" cy="90" r="50" /><circle cx="90" cy="90" r="26" /><path d="M90 10v160M10 90h160" opacity=".5" /><path d="M90 90 142 38" strokeWidth="4" /><g fill="#fff" stroke="none"><circle cx="118" cy="62" r="7" /><circle cx="56" cy="72" r="6" /><circle cx="74" cy="134" r="8" /><circle cx="140" cy="112" r="6" /></g></>,
  patents: <><path d="M34 14h78l34 34v118H34z" strokeWidth="4" /><path d="M112 14v34h34M54 76h50M54 96h34" /><g transform="rotate(-28 104 126)"><rect x="66" y="108" width="76" height="36" rx="18" strokeWidth="4" fill="#0b5a43" /><path d="M104 108v36" /></g></>,
  api: <><path d="m66 34 34 20v40l-34 20-34-20V54zM134 74l-34 20v40l34 20 34-20V94z" strokeWidth="4" /><path d="M66 46v0l24 14v28M134 88l24 14v28M66 34V12M32 94l-18 10M134 154v18" /><g fill="#fff" stroke="none"><circle cx="66" cy="12" r="7" /><circle cx="14" cy="104" r="7" /><circle cx="134" cy="172" r="7" /></g></>,
};
export function PlatformCards({ lang }: { lang: Lang }) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">{PLATFORMS.map((p) => { const t = p[lang]; return (
      <article key={p.id} className="flex flex-col overflow-hidden rounded-xl bg-white shadow-[0_1px_3px_rgb(10_28_64/.18)]">
        <div className="relative h-40 overflow-hidden px-6 pt-6 text-white" style={{ background: p.color }}><svg viewBox="0 0 180 180" className="absolute -right-14 -top-6 h-44" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" opacity=".4" aria-hidden="true">{ART[p.id]}</svg>
          <h3 className="relative mt-12 text-3xl font-extrabold leading-none tracking-tight">{p.name}</h3><p className="relative mt-2 font-semibold">{t.sub}</p></div>
        <div className="flex flex-1 flex-col p-6"><p className="leading-relaxed text-slate">{t.text}</p>
          <ul className="mt-5 mb-7 grid gap-2">{t.feats.map((f) => <li key={f} className="flex gap-2.5"><svg viewBox="0 0 20 20" className="mt-1 size-4 shrink-0" aria-hidden="true"><path d="m3 11 5 5L17 5" fill="none" stroke="#0f8a63" strokeWidth="2.8" /></svg>{f}</li>)}</ul>
          <a className="btn mt-auto justify-center" href={href(lang, p.path)}>{t.cta}</a></div>
      </article>); })}</div>);
}
