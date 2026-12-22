import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import './bar.css';
import { isLang } from '@/lib/i18n';
// Each tool keeps its own visual identity, so this layout loads no site-wide stylesheet.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: { default: 'PHARMA LINK', template: '%s | PHARMA LINK' }, applicationName: 'PHARMA LINK' };
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  return <html lang={lang === 'pt' ? 'pt-BR' : 'en'}><body>{children}</body></html>;
}
