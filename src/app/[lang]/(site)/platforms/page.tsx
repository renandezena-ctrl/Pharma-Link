import { PlatformCards } from '@/components/platform-cards';
import { PageHead } from '@/components/ui';
import { comDatas } from '@/lib/diario';
import { L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/platforms', L(lang, 'Our intelligence platforms', 'Nossas plataformas'), L(lang, 'Regulatory intelligence, pharmaceutical patents and API market intelligence, scientific news and a search in several databases, all free.', 'Inteligência regulatória, patentes farmacêuticas e mercado de IFA, notícias científicas e consulta bibliográfica, tudo gratuito.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  const src: [string, string][] = [
    ['Radar Regulatório', t('ANVISA, FDA, European Commission, EMA and ICH publications. Each item links to the source and shows when it was last checked. New publications are added every day.', 'Publicações da ANVISA, FDA, Comissão Europeia, EMA e ICH. Cada item traz o link da fonte e a data da última conferência. As publicações novas entram todos os dias.')],
    ['Avalia Patentes', t('INPI open data of {{inpi}} and FDA Orange Book of {{ob}}, renewed when each agency publishes a new file. Live queries to Europe PMC, ClinicalTrials.gov and OpenAlex.', 'Dados abertos do INPI de {{inpi}} e Orange Book da FDA de {{ob}}, renovados quando cada órgão publica um arquivo novo. Consultas ao vivo ao Europe PMC, ClinicalTrials.gov e OpenAlex.')],
    ['Prospecta IFA', t('FDA drug master file list for the {{tri}}, EDQM certificates of {{cep}} and ANVISA open data of {{anvisa}}.', 'Lista de DMFs da FDA do {{tri}}, certificados do EDQM de {{cep}} e dados abertos da ANVISA de {{anvisa}}.')],
    [t('Scientific News', 'Notícias Científicas'), t('Titles collected every day from ANVISA, FDA, EMA, ICH, INPI and PubMed, plus our own summaries. Each one links to its source.', 'Títulos reunidos todos os dias de ANVISA, FDA, EMA, ICH, INPI e PubMed, mais os resumos do site. Cada um traz o link da fonte.')],
    [t('Literature Search', 'Consulta Bibliográfica'), t('Live queries to PubMed, Europe PMC, OpenAlex (also for SciELO and open access journals), Crossref, DOAJ, PubChem and ChEMBL.', 'Consultas ao vivo ao PubMed, Europe PMC, OpenAlex (também para SciELO e revistas de acesso aberto), Crossref, DOAJ, PubChem e ChEMBL.')]];
  return (<>
    <PageHead lang={lang} title={t('Our intelligence platforms', 'Nossas plataformas de inteligência')} text={t('Open any of them and start. What you save, such as assessments and supplier lists, stays in your own browser.', 'Abra qualquer uma e comece. O que você salva, como avaliações e listas de fornecedores, fica no seu próprio navegador.')} />
    <section className="band bg-mist"><div className="wrap"><PlatformCards lang={lang} />{lang === 'en' && <p className="mt-6 text-slate">The three tools in the first row currently have a Portuguese interface.</p>}</div></section>
    <section className="band"><div className="wrap"><h2 className="h2">{t('Where the data comes from', 'De onde vêm os dados')}</h2><dl className="mt-8 grid gap-8 md:grid-cols-3">{src.map(([a, b]) => <div key={a}><dt className="font-display text-xl font-bold">{a}</dt><dd className="mt-2 leading-relaxed text-slate">{comDatas(b, lang)}</dd></div>)}</dl></div></section></>);
}
