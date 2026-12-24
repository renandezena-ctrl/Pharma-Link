'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { href, L, NAV, type Lang } from '@/lib/i18n';
import { Logo } from './logo';

const plain = (p: string) => p.replace(/^\/(en|pt)(?=\/|$)/, '') || '/';
export function LangSwitch({ lang, className = '' }: { lang: Lang; className?: string }) {
  const path = plain(usePathname());
  return (
    <div className={`flex items-center gap-1 text-[15px] ${className}`} role="group" aria-label="Language / Idioma">
      {(['en', 'pt'] as const).map((l) => (
        <a key={l} href={href(l, path)} hrefLang={l === 'pt' ? 'pt-BR' : 'en'} lang={l === 'pt' ? 'pt-BR' : 'en'} aria-current={l === lang ? 'true' : undefined}
          className={`flex min-h-11 items-center rounded-md px-2.5 ${l === lang ? 'font-bold underline decoration-2 underline-offset-8' : 'opacity-80 hover:opacity-100'}`}>{l === 'en' ? 'English' : 'Português'}</a>))}
    </div>
  );
}
export function Header({ lang }: { lang: Lang }) {
  const path = plain(usePathname()), menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => { if (menu.current) menu.current.open = false; }, [path]);
  const on = (p: string) => (p === '/' ? path === '/' : path.startsWith(p));
  const items = (cls: string, act: string, list = NAV) => list.map((n) => (
    <Link key={n.path} href={href(lang, n.path)} prefetch={false} aria-current={on(n.path) ? 'page' : undefined} className={`${cls} ${on(n.path) ? act : ''}`}>{n[lang]}</Link>));
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white">
      <div className="wrap flex min-h-16 items-center justify-between gap-4">
        <Link href={href(lang, '/')} aria-label="PHARMA LINK, home" className="py-2"><Logo /></Link>
        <div className="hidden items-center gap-4 min-[1230px]:flex"><LangSwitch lang={lang} /><Link className="btn" href={href(lang, '/advertise-with-us')}>{L(lang, 'ADVERTISE WITH US', 'ANUNCIE CONOSCO')}</Link></div>
        <details ref={menu} className="min-[1230px]:hidden">
          <summary className="flex min-h-11 list-none items-center rounded-lg border border-[#8592a8] px-4 font-semibold [&::-webkit-details-marker]:hidden">Menu</summary>
          <nav aria-label={L(lang, 'Main menu', 'Menu principal')} className="absolute inset-x-0 top-full grid max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-line bg-white p-5 shadow-xl">
            {items('flex min-h-12 items-center border-b border-line', 'font-bold text-[#1257c9]')}
            <Link className="btn mt-4 justify-center" href={href(lang, '/advertise-with-us')}>{L(lang, 'ADVERTISE WITH US', 'ANUNCIE CONOSCO')}</Link><LangSwitch lang={lang} className="mt-3" />
          </nav>
        </details>
      </div>
      <nav aria-label={L(lang, 'Main menu', 'Menu principal')} className="wrap hidden justify-between gap-x-2 min-[1230px]:flex">
        {items('-mb-px flex min-h-11 items-center border-b-[3px] border-transparent text-[13.5px] font-medium whitespace-nowrap hover:text-[#1257c9]', '!border-tech font-bold', NAV.slice(1))}</nav>
    </header>
  );
}
