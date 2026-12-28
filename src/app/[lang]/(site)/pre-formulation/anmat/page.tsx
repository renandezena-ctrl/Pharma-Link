import AnmatSearch from '@/components/anmat-search';
import { SubTabs } from '@/components/subtabs';
import { PageHead } from '@/components/ui';
import { L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/pre-formulation/anmat', L(lang, 'ANMAT formulas', 'Fórmulas ANMAT'), L(lang, 'Quantitative formulas of medicines approved by ANMAT (Argentina), searched by active ingredient and company.', 'Fórmulas quantitativas de medicamentos aprovados pela ANMAT (Argentina), com busca por ativo e por empresa.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  return (<>
    <PageHead lang={lang} color="#0b5d6b" title={t('ANMAT formulas', 'Fórmulas ANMAT')} text={t('Quantitative formulas of medicines approved by ANMAT, the Argentine regulatory agency. Search by active ingredient, by company or by both.', 'Fórmulas quantitativas de medicamentos aprovados pela ANMAT, a agência reguladora da Argentina. Pesquise por ativo, por empresa ou pelos dois.')} />
    <SubTabs lang={lang} current="/pre-formulation/anmat" />
    <AnmatSearch lang={lang} />
    <section className="band"><div className="wrap max-w-[75ch]"><h2 className="h2">{t('About the data', 'Sobre os dados')}</h2>
      <p className="mt-4 leading-relaxed text-slate">{t('The formulas come from the dispositions of ANMAT (Administración Nacional de Medicamentos, Alimentos y Tecnología Médica) that approve the registration, a change of excipients or another change of a medicine. Only formulas with the quantity of every component are shown, with the names in Spanish, as in the disposition.', 'As fórmulas vêm das disposições da ANMAT (Administración Nacional de Medicamentos, Alimentos y Tecnología Médica) que aprovam o registro, a troca de excipientes ou outra alteração de um medicamento. Só aparecem as fórmulas com a quantidade de todos os componentes, com os nomes em espanhol, como na disposição.')}</p>
      <p className="mt-4 leading-relaxed text-slate">{t('The formulas were read from the documents automatically. Check the original disposition, by its number and year, before using a formula.', 'As fórmulas foram lidas dos documentos de forma automática. Confira a disposição original, pelo número e pelo ano, antes de usar uma fórmula.')}</p></div></section></>);
}
