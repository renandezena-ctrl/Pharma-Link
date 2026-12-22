import Link from 'next/link';
import { PageHead, Segments } from '@/components/ui';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { FORMATS } from '@/lib/taxonomy';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/advertising', L(lang, 'Advertising for the pharmaceutical industry', 'Publicidade para a indústria farmacêutica'), L(lang, 'Banners, sponsored articles, featured companies and B2B campaigns for the pharmaceutical and chemical industry.', 'Banners, artigos patrocinados, empresas em destaque e campanhas B2B para a indústria farmacêutica e química.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  return (<>
    <PageHead lang={lang} title={t('Connect your company with the pharmaceutical industry', 'Conecte sua empresa à indústria farmacêutica')} text={t('Advertising, technology, products and industrial solutions, in front of people who develop, register, make and test medicines.', 'Publicidade, tecnologia, produtos e soluções industriais diante de quem desenvolve, registra, fabrica e testa medicamentos.')}>
      <Link className="btn mt-8" href={href(lang, '/advertise-with-us')}>{t('ADVERTISE WITH US', 'ANUNCIE CONOSCO')}</Link></PageHead>
    <section className="band"><div className="wrap"><h2 className="h2">{t('Advertising formats', 'Formatos de publicidade')}</h2>
      <dl className="mt-10 grid gap-x-14 md:grid-cols-2">{FORMATS.map((f) => <div key={f.id} className="border-t border-line py-5"><dt className="font-display text-xl font-bold">{f[lang]}</dt><dd className="mt-1 text-slate">{lang === 'pt' ? f.dpt : f.den}</dd></div>)}</dl>
      <div className="mt-12 grid gap-8 rounded-xl bg-ice p-8 md:grid-cols-2"><div><h3 className="text-xl font-bold">{t('Always identified', 'Sempre identificada')}</h3><p className="mt-2 leading-relaxed text-slate">{t('Everything paid for carries the label', 'Todo conteúdo pago traz o rótulo')} <span className="adtag">{t('Advertising', 'Publicidade')}</span>{t('. Advertisers do not influence the data in our tools or our editorial texts.', '. Anunciantes não influenciam os dados das ferramentas nem os textos editoriais.')}</p></div>
        <div><h3 className="text-xl font-bold">{t('Real audience figures', 'Audiência real')}</h3><p className="mt-2 leading-relaxed text-slate">{t('The visit counter is public, starts at zero and grows only with real access.', 'O contador de visitas é público, começou do zero e cresce só com acessos reais.')} <Link className="link" href={href(lang, '/statistics')}>{t('See the statistics', 'Ver as estatísticas')}</Link></p></div></div></div></section>
    <section className="band bg-mist"><div className="wrap"><h2 className="h2 mb-10">{t('Who advertises here', 'Para quais empresas')}</h2><Segments lang={lang} /></div></section></>);
}
