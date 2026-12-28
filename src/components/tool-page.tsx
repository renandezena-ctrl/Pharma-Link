import Script from 'next/script';
import '@fontsource-variable/red-hat-text';
import '@fontsource-variable/red-hat-display';
import { getCampaigns, safeUrl } from '@/lib/content';
import { comDatas, getEstado } from '@/lib/diario';
import { href, L, type Lang } from '@/lib/i18n';
import { PLATFORMS } from '@/lib/platforms';
import { meta, siteUrl } from '@/lib/seo';
import { Mark } from './logo';
import Track from './track';
import { JsonLd } from './ui';

type Id = (typeof PLATFORMS)[number]['id'];
const DIR = { radar: 'radar', patents: 'patentes', api: 'ifa' } as const;
const get = (id: Id) => PLATFORMS.find((p) => p.id === id)!;
export const toolMeta = (id: Id, lang: Lang) => { const p = get(id); return meta(lang, p.path, lang === 'pt' ? `${p.name}: ${p.pt.sub.toLowerCase()}` : `${p.en.sub}: ${p.name}`, p[lang].text); };

/** Runs one tool inside the institutional frame. All links are plain, so leaving a tool always loads a clean page. */
export default async function ToolPage({ id, lang, html, data }: { id: Id; lang: Lang; html: string; data?: object }) {
  const p = get(id), t = (en: string, pt: string) => L(lang, en, pt), ads = await getCampaigns(id), ad = ads.length ? ads[Math.floor(Math.random() * ads.length)] : null, link = ad && safeUrl(ad.link), img = ad && safeUrl(ad.image_url), dir = DIR[id], other: Lang = lang === 'pt' ? 'en' : 'pt', base = await siteUrl();
  return (<>
    <link rel="stylesheet" href={`/apps/${dir}/style.css`} precedence="tool" />
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebApplication', name: p.name, description: p[lang].text, url: base + href(lang, p.path), applicationCategory: 'BusinessApplication', operatingSystem: 'Any', isAccessibleForFree: true, inLanguage: 'pt-BR', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@type': 'Organization', name: 'PHARMA LINK', url: base } }} />
    <div className="pl-bar" role="navigation" aria-label="PHARMA LINK"><div className="pl-in">
      <a className="pl-brand" href={href(lang, '/')}><Mark dark className="" />PHARMA LINK</a><a href={href(lang, '/')}>{t('Back to home', 'Voltar ao início')}</a>
      <div className="pl-links">{PLATFORMS.map((x) => <a key={x.id} href={href(lang, x.path)} aria-current={x.id === id ? 'page' : undefined}>{x.name}</a>)}<a href={href(lang, '/scientific-news')}>{t('Scientific News', 'Notícias')}</a><a href={href(lang, '/scientific-search')}>{t('Literature Search', 'Consulta')}</a><a href={href(lang, '/technical-videos')}>{t('Videos', 'Vídeos')}</a><a href={href(lang, '/pre-formulation')}>{t('Pre-formulation', 'Pré-formulação')}</a><a href={href(lang, '/industry-partners')}>{t('Industry Partners', 'Empresas')}</a><a href={href(lang, '/contact')}>{t('Contact', 'Contato')}</a><a href={href(other, p.path)} lang={other === 'pt' ? 'pt-BR' : 'en'}>{other === 'pt' ? 'Português' : 'English'}</a></div></div></div>
    {lang === 'en' && <div className="pl-note">{p.en.text} The interface of this tool is in Portuguese.</div>}
    {ad && <div className="pl-ad" role="complementary" aria-label={t('Advertising', 'Publicidade')}><div className="pl-in"><span className="pl-tag">{t('Advertising', 'Publicidade')}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {img && <img src={img} alt="" />}<span><b>{t(ad.title_en, ad.title_pt)}</b> {t(ad.text_en, ad.text_pt)} <small>{ad.advertiser}</small></span>{link && <a href={link} rel="sponsored noopener" target="_blank">{t('Visit advertiser', 'Conhecer o anunciante')}</a>}</div></div>}
    <div lang="pt-BR" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: comDatas(html, 'pt') }} />
    <script type="application/json" id="estado" dangerouslySetInnerHTML={{ __html: JSON.stringify(getEstado()).replace(/</g, '\\u003c') }} />
    {data && <script type="application/json" id="db" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />}
    <div className="pl-foot"><div className="pl-in"><span>PHARMA LINK</span><div className="pl-links"><a href={href(lang, '/')}>{t('Home', 'Início')}</a><a href={href(lang, '/platforms')}>{t('Our Platforms', 'Plataformas')}</a><a href={href(lang, '/advertising')}>{t('Advertising', 'Publicidade')}</a><a href={href(lang, '/privacy')}>{t('Privacy Policy', 'Privacidade')}</a><a href={href(lang, '/terms')}>{t('Terms of Use', 'Termos de Uso')}</a></div></div></div>
    <Track module={id} />
    <Script src="/apps/platform.js" strategy="afterInteractive" /><Script src={`/apps/${dir}/app.js`} strategy="afterInteractive" />
  </>);
}
