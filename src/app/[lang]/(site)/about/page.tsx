import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { href, L, type Lang } from '@/lib/i18n';
import { meta, SLOGAN } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/about', L(lang, 'About us', 'Quem somos'), L(lang, 'PHARMA LINK connects professionals, researchers, manufacturers and suppliers of the pharmaceutical and chemical industry.', 'PHARMA LINK conecta profissionais, pesquisadores, fabricantes e fornecedores da indústria farmacêutica e química.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  const s: [string, string][] = [
    [t('What we do', 'O que fazemos'), t('We bring regulatory, patent, ingredient and scientific information into one place, with tools that turn public data into something you can search, compare and act on.', 'Reunimos informação regulatória, de patentes, de insumos e científica em um só lugar, com ferramentas que transformam dados públicos em algo que você pode buscar, comparar e usar.')],
    [t('Who it is for', 'Para quem'), t('Pharmaceutical professionals, researchers, medicine and chemical manufacturers, makers of analytical equipment, suppliers and specialized service providers.', 'Profissionais farmacêuticos, pesquisadores, indústrias farmacêuticas e químicas, fabricantes de equipamentos analíticos, fornecedores e prestadores de serviços especializados.')],
    [t('How it stays free', 'Como continua gratuito'), t('Visitors never pay or register. The platform is funded by advertising, which is always labelled and kept apart from data and editorial content.', 'Visitantes não pagam nem se cadastram. A plataforma é mantida por publicidade, sempre identificada e separada dos dados e do conteúdo editorial.')],
    [t('What it does not replace', 'O que não substitui'), t('Our tools support screening and planning. They are not legal, regulatory or medical advice. Confirm each decision in the official source.', 'As ferramentas apoiam triagem e planejamento. Não são parecer jurídico, regulatório ou médico. Confirme cada decisão na fonte oficial.')]];
  return (<><PageHead lang={lang} title={t('About PHARMA LINK', 'Sobre o PHARMA LINK')} text={SLOGAN} />
    <section className="band"><div className="wrap grid gap-x-16 gap-y-12 md:grid-cols-2">{s.map(([a, b]) => <div key={a}><h2 className="text-2xl font-bold">{a}</h2><p className="lead mt-3">{b}</p></div>)}</div><div className="wrap mt-12 flex flex-wrap gap-3"><Link className="btn" href={href(lang, '/platforms')}>{t('Explore our platforms', 'Conhecer as plataformas')}</Link><Link className="btn-line" href={href(lang, '/contact')}>{t('Contact us', 'Fale conosco')}</Link></div></section></>);
}
