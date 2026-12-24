import Link from 'next/link';
import AdSlot from '@/components/ads';
import Globe from '@/components/globe';
import { PlatformCards } from '@/components/platform-cards';
import StatsPanel from '@/components/stats';
import { ArticleItem, CompanyItem, JsonLd, Segments } from '@/components/ui';
import { getArticles, getCompanies } from '@/lib/content';
import { href, L, type Lang } from '@/lib/i18n';
import { meta, siteUrl, SLOGAN } from '@/lib/seo';

type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => {
  const { lang } = await params;
  return meta(lang, '/', L(lang, 'PHARMA LINK | Global Pharmaceutical Intelligence', 'PHARMA LINK | Inteligência Farmacêutica Global'),
    L(lang, 'Free pharmaceutical intelligence: regulatory radar, pharmaceutical patents, API market intelligence, scientific news and analytical equipment suppliers.', 'Inteligência farmacêutica gratuita: radar regulatório, patentes, mercado de IFA, notícias científicas e fornecedores da indústria farmacêutica e química.'));
};
export default async function Home({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  const [news, companies, base] = await Promise.all([getArticles(), getCompanies(), siteUrl()]);
  const top = (news ?? []).slice(0, 6), feat = (companies ?? []).filter((c) => c.featured).slice(0, 4);
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        { '@type': 'Organization', '@id': `${base}/#org`, name: 'PHARMA LINK', url: base, slogan: SLOGAN, logo: `${base}/logo.png` },
        { '@type': 'WebSite', '@id': `${base}/#site`, name: 'PHARMA LINK', url: base, inLanguage: ['en', 'pt-BR'], publisher: { '@id': `${base}/#org` } }] }} />
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="wrap grid items-center gap-8 lg:min-h-[620px] lg:grid-cols-[1.08fr_1fr]">
          <div className="relative z-10 pt-14 pb-4 lg:py-16">
            <h1 className="text-[clamp(2.3rem,5.1vw,4.1rem)] font-extrabold leading-[1.02] tracking-tight">{t('GLOBAL PHARMACEUTICAL INTELLIGENCE', 'INTELIGÊNCIA FARMACÊUTICA GLOBAL')}</h1>
            <p className="mt-5 font-display text-xl font-semibold text-sky">{SLOGAN}</p>
            <p className="mt-4 max-w-[54ch] text-lg leading-relaxed text-[#d5e3f8]">{t('An integrated digital platform connecting regulatory intelligence, pharmaceutical patents, active pharmaceutical ingredients, scientific knowledge and industrial technologies.', 'Uma plataforma digital integrada que conecta inteligência regulatória, patentes farmacêuticas, insumos farmacêuticos ativos, conhecimento científico e tecnologias industriais.')}</p>
            <div className="mt-8 flex flex-wrap gap-3"><a className="btn" href="#platforms">{t('EXPLORE OUR PLATFORMS', 'CONHEÇA AS PLATAFORMAS')}</a><Link className="btn-light" href={href(lang, '/about')}>{t('DISCOVER PHARMA LINK', 'DESCUBRA O PHARMA LINK')}</Link></div>
          </div>
          <Globe className="mx-auto -mb-28 w-full max-w-[560px] sm:-mb-40 lg:mb-0 lg:max-w-none lg:translate-x-10 lg:scale-110" />
        </div>
      </section>

      <section className="band"><div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><h2 className="h2">{t('Visit statistics', 'Estatísticas de visitas')}</h2><Link className="link" href={href(lang, '/statistics')}>{t('See the history', 'Ver o histórico')}</Link></div>
        <StatsPanel lang={lang} /></div></section>

      <section id="platforms" className="band bg-mist"><div className="wrap">
        <h2 className="h2">{t('Our intelligence platforms', 'Nossas plataformas de inteligência')}</h2><p className="lead mt-4 mb-10">{t('Three tools, scientific news, technical videos and a search in several databases. Free, open and with no registration.', 'Três ferramentas, notícias científicas, consulta bibliográfica em várias bases e vídeos técnicos. Tudo gratuito, aberto e sem cadastro.')}</p>
        <PlatformCards lang={lang} /></div></section>

      <section className="band"><div className="wrap">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><h2 className="h2">{t('Scientific & industry news', 'Notícias científicas e da indústria')}</h2><Link className="link" href={href(lang, '/scientific-news')}>{t('All news', 'Todas as notícias')}</Link></div>
        {top.length ? <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2"><div className="grid content-start gap-10">{top.slice(0, 2).map((a) => <ArticleItem key={a.id} a={a} lang={lang} big />)}</div><div className="grid gap-8 sm:grid-cols-2">{top.slice(2).map((a) => <ArticleItem key={a.id} a={a} lang={lang} />)}</div></div>
          : <p className="lead">{news ? t('The first articles are being prepared.', 'Os primeiros artigos estão em preparação.') : t('News is not available right now.', 'As notícias não estão disponíveis agora.')}</p>}</div></section>

      <section className="band bg-mist"><div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end"><div><h2 className="h2">{t('CONNECT YOUR COMPANY WITH THE PHARMACEUTICAL INDUSTRY', 'CONECTE SUA EMPRESA À INDÚSTRIA FARMACÊUTICA')}</h2><p className="mt-3 font-display text-xl font-semibold text-[#1257c9]">{t('Advertising, Technology, Products & Industrial Solutions.', 'Publicidade, tecnologia, produtos e soluções industriais.')}</p>
          <p className="lead mt-4">{t('PHARMA LINK offers a place for promotion and business relationships to national and international companies that want to present their products, equipment, technologies and services to pharmaceutical, chemical and biotechnology professionals.', 'PHARMA LINK oferece um ambiente de divulgação e relacionamento comercial para empresas nacionais e internacionais que desejam apresentar seus produtos, equipamentos, tecnologias e serviços aos profissionais da indústria farmacêutica, química e biotecnológica.')}</p></div>
          <div className="flex flex-wrap gap-3 lg:justify-end"><Link className="btn" href={href(lang, '/advertise-with-us')}>{t('ADVERTISE WITH US', 'ANUNCIE CONOSCO')}</Link><Link className="btn-line" href={href(lang, '/industry-partners')}>{t('Company directory', 'Diretório de empresas')}</Link></div></div>
        <div className="mt-12"><Segments lang={lang} /></div>
        {feat.length > 0 && <div className="mt-12"><h3 className="mb-2 text-2xl font-bold">{t('Featured companies', 'Empresas em destaque')}</h3><div className="grid gap-x-12 md:grid-cols-2">{feat.map((c) => <CompanyItem key={c.id} c={c} lang={lang} />)}</div></div>}
        <div className="mt-12"><AdSlot placement="home" lang={lang} /></div></div></section>
    </>
  );
}
