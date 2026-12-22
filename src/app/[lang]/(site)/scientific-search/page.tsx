import ScienceSearch from '@/components/science-search';
import { PageHead } from '@/components/ui';
import { INTERNATIONAL, NATIONAL } from '@/lib/journals';
import { L, type Lang } from '@/lib/i18n';
import { cardColor } from '@/lib/platforms';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/scientific-search', L(lang, 'Literature search', 'Consulta bibliográfica'), L(lang, 'One search in PubMed, Europe PMC, OpenAlex, Crossref, DOAJ, SciELO and open access journals, with molecule data from PubChem and ChEMBL.', 'Uma só busca no PubMed, Europe PMC, OpenAlex, Crossref, DOAJ, SciELO e revistas de acesso aberto, com dados da molécula no PubChem e no ChEMBL.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  const bases: [string, string][] = [
    ['PubMed', t('Biomedical literature, kept by the US National Library of Medicine.', 'Literatura biomédica, mantida pela Biblioteca Nacional de Medicina dos EUA.')],
    ['Europe PMC', t('Life science papers and preprints.', 'Artigos e preprints de ciências da vida.')],
    ['OpenAlex', t('Open catalogue of papers from every field, including materials and engineering.', 'Catálogo aberto de artigos de todas as áreas, inclusive materiais e engenharia.')],
    ['Crossref', t('Papers registered by publishers with a DOI.', 'Artigos registrados pelas editoras com DOI.')],
    ['DOAJ', t('Open access journals, free to read.', 'Revistas de acesso aberto, de leitura gratuita.')],
    ['SciELO', t('Papers of the Brazilian collection, free to read. Found through OpenAlex.', 'Artigos da coleção brasileira, de leitura gratuita. Localizados pelo OpenAlex.')],
    ['LILACS', t('Health literature of Latin America and the Caribbean. The search opens on their portal.', 'Literatura em saúde da América Latina e do Caribe. A busca abre no portal deles.')],
    [t('Google Scholar', 'Google Acadêmico'), t('Papers, theses and books from many sources. The search opens on their site.', 'Artigos, teses e livros de muitas fontes. A busca abre no site deles.')],
    ['PubChem', t('Structure, formula and calculated properties of the molecule.', 'Estrutura, fórmula e propriedades calculadas da molécula.')],
    ['ChEMBL', t('Mechanism of action and highest clinical phase.', 'Mecanismo de ação e fase clínica mais alta.')]];
  return (<>
    <PageHead lang={lang} color={cardColor('search')} title={t('Literature search', 'Consulta bibliográfica')} text={t('One search in databases of papers and in open access journals of pharmacy and chemistry. For active ingredients, also the data of the molecule.', 'Uma só busca em bases de artigos e em revistas de farmácia e química de acesso aberto. Para ativos, também os dados da molécula.')} />
    <ScienceSearch lang={lang} />
    <section className="band"><div className="wrap"><h2 className="h2">{t('Databases searched', 'Bases consultadas')}</h2><dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{bases.map(([a, b]) => <div key={a}><dt className="font-display text-xl font-bold">{a}</dt><dd className="mt-2 leading-relaxed text-slate">{b}</dd></div>)}</dl></div></section>
    <section className="band bg-mist"><div className="wrap"><h2 className="h2">{t('Open access journals', 'Revistas de acesso aberto')}</h2><p className="mt-4 max-w-[65ch] leading-relaxed text-slate">{t('Besides the databases, every search looks for open papers in these journals of pharmacy and chemistry, through OpenAlex.', 'Além das bases, cada busca procura artigos abertos nestas revistas de farmácia e química, pelo OpenAlex.')}</p>
      {([[t('Brazilian', 'Nacionais'), NATIONAL], [t('International', 'Internacionais'), INTERNATIONAL]] as const).map(([name, list]) => <div key={name} className="mt-10"><h3 className="font-display text-2xl font-bold">{name} ({list.length})</h3><ul className="mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">{list.map(([j]) => <li key={j}>{j}</li>)}</ul></div>)}</div></section></>);
}
