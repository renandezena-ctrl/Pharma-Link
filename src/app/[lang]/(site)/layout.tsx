import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import '@fontsource-variable/red-hat-text';
import '@fontsource-variable/red-hat-display';
import '../../globals.css';
import { Header } from '@/components/chrome';
import Track from '@/components/track';
import { Footer } from '@/components/ui';
import { isLang, L } from '@/lib/i18n';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: { default: 'PHARMA LINK', template: '%s | PHARMA LINK' }, applicationName: 'PHARMA LINK' };
export const viewport: Viewport = { themeColor: '#0a1c40', colorScheme: 'light' };
export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const cf = process.env.CF_ANALYTICS_TOKEN;
  return (
    <html lang={lang === 'pt' ? 'pt-BR' : 'en'}><body>
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-white focus:p-4">{L(lang, 'Skip to content', 'Ir para o conteúdo')}</a>
      <Header lang={lang} /><main id="content">{children}</main><Footer lang={lang} /><Track />
      {cf && <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon={JSON.stringify({ token: cf })} />}
    </body></html>
  );
}
