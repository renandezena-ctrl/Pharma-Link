import Script from 'next/script';
import { INTERNATIONAL, NATIONAL } from '@/lib/journals';
import { L, type Lang } from '@/lib/i18n';
/** Search box for outside scientific databases. public/apps/pesquisa.js does the work in the visitor's browser. */
export default function ScienceSearch({ lang }: { lang: Lang }) {
  const t = (en: string, pt: string) => L(lang, en, pt), tips = [t('metformin', 'metformina'), t('losartan stability', 'estabilidade losartana'), t('nitrosamines', 'nitrosaminas'), t('lipid nanoparticles', 'nanopartículas lipídicas')];
  return (
    <section className="band bg-mist"><div className="wrap">
      <form id="sci-form" data-br={NATIONAL.map((j) => j[1]).join('|')} data-world={INTERNATIONAL.map((j) => j[1]).join('|')} className="grid items-end gap-4 sm:grid-cols-[2fr_1fr_auto]">
        <label className="field">{t('Active ingredient or subject', 'Ativo ou tema')}<input type="search" name="sci" required maxLength={120} /></label>
        <label className="field">{t('Published', 'Publicação')}<select name="since" defaultValue=""><option value="">{t('Any year', 'Qualquer ano')}</option><option value="1">{t('Last 2 years', 'Últimos 2 anos')}</option><option value="4">{t('Last 5 years', 'Últimos 5 anos')}</option><option value="9">{t('Last 10 years', 'Últimos 10 anos')}</option></select></label>
        <button type="submit" className="btn">{t('Search', 'Pesquisar')}</button></form>
      <p className="mt-4 flex flex-wrap gap-3">{tips.map((x) => <button key={x} type="button" data-sci={x} className="btn-line bg-white">{x}</button>)}</p>
      <div id="sci-out" className="mt-10" />
      <noscript>{t('This search needs JavaScript.', 'Esta busca precisa de JavaScript.')}</noscript>
      <Script src="/apps/pesquisa.js" strategy="afterInteractive" /></div></section>);
}
