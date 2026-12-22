import 'server-only';
import { cached, db } from './db';
import radarSeed from '../../content/radar.json';

export type Article = {
  id: string; slug: string; kind: 'news' | 'article' | 'technical' | 'sponsored'; category: string; title_en: string; title_pt: string;
  summary_en: string; summary_pt: string; body_en: string; body_pt: string; image_url: string; author: string;
  source_name: string; source_url: string; sponsor_name: string; published_at: string; updated_at: string;
};
export type Company = {
  id: string; slug: string; name: string; country: string; segment: string; categories: string[]; products: string[]; services: string[];
  technologies: string[]; equipment: string[]; description_en: string; description_pt: string; website: string; logo_url: string;
  featured: boolean; sponsored: boolean; updated_at: string;
};
export type Campaign = {
  id: string; advertiser: string; placement: string; format: string; title_en: string; title_pt: string; text_en: string; text_pt: string;
  image_url: string; link: string; starts_on: string; ends_on: string | null;
};
export const siteDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

export const getArticles = () =>
  cached('articles', () => db.select<Article>('articles', `status=eq.published&published_at=lte.${siteDay()}&order=published_at.desc&limit=500&select=id,slug,kind,category,title_en,title_pt,summary_en,summary_pt,image_url,author,source_name,sponsor_name,published_at,updated_at`));
export const getArticle = async (slug: string) =>
  (await cached(`article:${slug}`, () => db.select<Article>('articles', `status=eq.published&published_at=lte.${siteDay()}&slug=eq.${encodeURIComponent(slug)}`)))?.[0] ?? null;
export const getCompanies = () => cached('companies', () => db.select<Company>('companies', 'status=eq.published&order=featured.desc,name.asc&limit=1000'));
export const getCampaigns = async (placement: string) => {
  const today = siteDay();
  const all = await cached('campaigns', () => db.select<Campaign>('campaigns', 'status=eq.active&order=created_at.asc'));
  return (all ?? []).filter((c) => c.placement === placement && c.starts_on <= today && (!c.ends_on || c.ends_on >= today));
};
export type RadarItem = (typeof radarSeed.items)[number];
export async function getRadar(): Promise<{ updated: string; items: RadarItem[] }> {
  const rows = await cached('radar', () => db.select<RadarItem & { updated_at: string }>('radar_items', 'order=id.asc'));
  if (!rows?.length) return radarSeed;
  return {
    updated: [radarSeed.updated, ...rows.map((r) => r.v)].sort().pop()!,
    items: rows.map(({ updated_at: _, ...r }) => r),
  };
}
export type Stats = { total: number; unique: number; today: number; month: number; radar: number; patents: number; api: number; since: string | null };
/** Only http(s) addresses may be used in links and images entered by hand. */
export const safeUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : '');
