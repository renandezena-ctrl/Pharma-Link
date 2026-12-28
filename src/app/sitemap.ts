import type { MetadataRoute } from 'next';
import { getArticles, getCompanies } from '@/lib/content';
import { getDias } from '@/lib/diario';
import { href } from '@/lib/i18n';
import { siteUrl } from '@/lib/seo';
import { VIDEOS } from '@/lib/videos';
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [base, a, c] = await Promise.all([siteUrl(), getArticles(), getCompanies()]);
  const pages: [string, string?][] = [...['/', '/platforms', '/radar-regulatorio', '/avalia-patentes', '/prospecta-ifa', '/scientific-news', '/scientific-search', '/technical-videos', '/pre-formulation', '/pre-formulation/anmat', '/industry-partners', '/advertising', '/advertise-with-us', '/contact', '/about', '/statistics', '/privacy', '/terms'].map((p): [string] => [p]),
    ...(a ?? []).map((x): [string, string] => [`/scientific-news/${x.slug}`, x.updated_at]), ...VIDEOS.map((v): [string, string] => [`/technical-videos/${v.slug}`, v.data]), ...getDias().map((d): [string, string] => [`/scientific-news/day/${d.day}`, d.day]), ...(c ?? []).map((x): [string, string] => [`/industry-partners/${x.slug}`, x.updated_at])];
  return pages.flatMap(([p, at]) => (['en', 'pt'] as const).map((l) => ({ url: base + href(l, p), ...(at && { lastModified: at }), alternates: { languages: { en: base + href('en', p), 'pt-BR': base + href('pt', p), 'x-default': base + href('en', p) } } })));
}
