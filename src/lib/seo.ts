import 'server-only';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { href, type Lang } from './i18n';

export const SLOGAN = 'Connecting Pharmaceutical Science, Technology & Industry.';
export async function siteUrl() {
  const set = process.env.SITE_URL?.replace(/\/$/, '');
  if (set) return set;
  const h = await headers(), host = h.get('host') ?? 'localhost:3000';
  return `${/^(localhost|127\.)/.test(host) ? 'http' : 'https'}://${host}`;
}
export async function meta(lang: Lang, path: string, title: string, description: string, extra: Metadata = {}): Promise<Metadata> {
  const base = await siteUrl(), url = base + href(lang, path);
  return {
    metadataBase: new URL(base), title: path === '/' ? { absolute: title } : title, description,
    alternates: { canonical: url, languages: { en: base + href('en', path), 'pt-BR': base + href('pt', path), 'x-default': base + href('en', path) } },
    openGraph: { title, description, url, siteName: 'PHARMA LINK', type: 'website', locale: lang === 'pt' ? 'pt_BR' : 'en_US', images: [{ url: '/og.png', width: 1200, height: 630, alt: 'PHARMA LINK' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.png'] },
    ...extra,
  };
}
