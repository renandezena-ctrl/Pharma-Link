export type Lang = 'en' | 'pt';
export const LANGS: Lang[] = ['en', 'pt'];
export const isLang = (v: string): v is Lang => v === 'en' || v === 'pt';
export const L = (lang: Lang, en: string, pt: string) => (lang === 'pt' ? pt || en : en);
/** Public address of a page in the given language. */
export const href = (lang: Lang, path: string) => (lang === 'pt' ? (path === '/' ? '/pt' : `/pt${path}`) : path);
export const fmtDate = (d: string, lang: Lang) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const NAV: { path: string; en: string; pt: string }[] = [
  { path: '/', en: 'Home', pt: 'Início' },
  { path: '/platforms', en: 'Our Platforms', pt: 'Plataformas' },
  { path: '/radar-regulatorio', en: 'Regulatory Intelligence', pt: 'Inteligência Regulatória' },
  { path: '/avalia-patentes', en: 'Patent Intelligence', pt: 'Inteligência de Patentes' },
  { path: '/prospecta-ifa', en: 'API Market', pt: 'Mercado de IFA' },
  { path: '/scientific-news', en: 'Scientific News', pt: 'Notícias Científicas' },
  { path: '/scientific-search', en: 'Literature Search', pt: 'Consulta Bibliográfica' },
  { path: '/technical-videos', en: 'Technical Videos', pt: 'Vídeos Técnicos' },
  { path: '/pre-formulation', en: 'Pre-formulation', pt: 'Pré-formulação' },
  { path: '/industry-partners', en: 'Industry Partners', pt: 'Empresas Parceiras' },
  { path: '/advertising', en: 'Advertising', pt: 'Publicidade' },
  { path: '/contact', en: 'Contact', pt: 'Contato' },
];
