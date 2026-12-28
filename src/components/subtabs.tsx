import Link from 'next/link';
import { href, L, type Lang } from '@/lib/i18n';

/** Sub-sections of Pre-formulation. Add a line here to create a new sub-tab. */
export const PRE_TABS = [{ path: '/pre-formulation/anmat', en: 'ANMAT', pt: 'ANMAT' }] as const;

export function SubTabs({ lang, current }: { lang: Lang; current?: string }) {
  return (
    <nav aria-label={L(lang, 'Pre-formulation sections', 'Seções de pré-formulação')} className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap gap-x-6">{PRE_TABS.map((s) => (
        <Link key={s.path} href={href(lang, s.path)} aria-current={s.path === current ? 'page' : undefined}
          className={`-mb-px flex min-h-12 items-center border-b-[3px] text-[15px] ${s.path === current ? 'border-tech font-bold' : 'border-transparent font-medium hover:text-[#1257c9]'}`}>{s[lang]}</Link>))}</div>
    </nav>);
}
