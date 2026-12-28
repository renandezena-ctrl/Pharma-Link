import Link from 'next/link';
import { SubTabs } from '@/components/subtabs';
import { PageHead } from '@/components/ui';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/pre-formulation', L(lang, 'Pre-formulation', 'Pré-formulação'), L(lang, 'Reference formulas and data to start the development of a medicine.', 'Fórmulas de referência e dados para começar o desenvolvimento de um medicamento.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  return (<>
    <PageHead lang={lang} color="#0b5d6b" title={t('Pre-formulation', 'Pré-formulação')} text={t('Reference formulas and data to start the development of a medicine.', 'Fórmulas de referência e dados para começar o desenvolvimento de um medicamento.')} />
    <SubTabs lang={lang} />
    <section className="band"><div className="wrap grid gap-8 md:grid-cols-2">
      <article className="border-t-2 border-navy pt-4">
        <h2 className="font-display text-2xl font-bold"><Link className="hover:underline" href={href(lang, '/pre-formulation/anmat')}>ANMAT</Link></h2>
        <p className="mt-3 max-w-[62ch] leading-relaxed text-slate">{t('Quantitative formulas of medicines approved by ANMAT, the Argentine regulatory agency, taken from its dispositions. Search by active ingredient and by company.', 'Fórmulas quantitativas de medicamentos aprovados pela ANMAT, a agência reguladora da Argentina, tiradas das suas disposições. Busca por ativo e por empresa.')}</p>
        <p className="mt-6"><Link className="btn" href={href(lang, '/pre-formulation/anmat')}>{t('Search formulas', 'Pesquisar fórmulas')}</Link></p>
      </article>
    </div></section></>);
}
