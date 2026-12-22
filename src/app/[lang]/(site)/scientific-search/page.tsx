import ScienceSearch from '@/components/science-search';
import { PageHead } from '@/components/ui';
import { L, type Lang } from '@/lib/i18n';
import { cardColor } from '@/lib/platforms';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/scientific-search', L(lang, 'Literature search', 'Consulta bibliográfica'), L(lang, 'One search in PubMed, Europe PMC, OpenAlex, Crossref and DOAJ, with molecule data from PubChem and ChEMBL.', 'Uma só busca no PubMed, Europe PMC, OpenAlex, Crossref e DOAJ, com dados da molécula no PubChem e no ChEMBL.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  const bases: [string, string][] = [
    ['PubMed', t('Biomedical literature, kept by the US National Library of Medicine.', 'Literatura biomédica, mantida pela Biblioteca Nacional de Medicina dos EUA.')],
    ['Europe PMC', t('Life science papers and preprints.', 'Artigos e preprints de ciências da vida.')],
    ['OpenAlex', t('Open catalogue of papers from every field, including materials and engineering.', 'Catálogo aberto de artigos de todas as áreas, inclusive materiais e engenharia.')],
    ['Crossref', t('Papers registered by publishers with a DOI.', 'Artigos registrados pelas editoras com DOI.')],
    ['DOAJ', t('Open access journals, free to read.', 'Revistas de acesso aberto, de leitura gratuita.')],
    ['PubChem', t('Structure, formula and calculated properties of the molecule.', 'Estrutura, fórmula e propriedades calculadas da molécula.')],
    ['ChEMBL', t('Mechanism of action and highest clinical phase.', 'Mecanismo de ação e fase clínica mais alta.')]];
  return (<>
    <PageHead lang={lang} color={cardColor('search')} title={t('Literature search', 'Consulta bibliográfica')} text={t('One search in five databases of papers. For active ingredients, also the data of the molecule.', 'Uma só busca em cinco bases de artigos. Para ativos, também os dados da molécula.')} />
    <ScienceSearch lang={lang} />
    <section className="band"><div className="wrap"><h2 className="h2">{t('Databases searched', 'Bases consultadas')}</h2><dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{bases.map(([a, b]) => <div key={a}><dt className="font-display text-xl font-bold">{a}</dt><dd className="mt-2 leading-relaxed text-slate">{b}</dd></div>)}</dl></div></section></>);
}
