import Script from 'next/script';
import { L, type Lang } from '@/lib/i18n';
/** Search of the ANMAT quantitative formulas. public/apps/anmat.js does the work in the visitor's browser. */
export default function AnmatSearch({ lang }: { lang: Lang }) {
  const t = (en: string, pt: string) => L(lang, en, pt), tips = ['paracetamol', 'ibuprofeno', 'metformina', 'losartán'];
  return (
    <section className="band bg-mist"><div className="wrap">
      <form id="anmat-form" className="grid items-end gap-4 sm:grid-cols-[1fr_1fr_auto]">
        <label className="field">{t('Active ingredient', 'Ativo')}<input type="search" name="active" maxLength={80} placeholder={t('e.g. ibuprofeno', 'ex.: ibuprofeno')} /></label>
        <label className="field">{t('Company', 'Empresa')}<input type="search" name="company" maxLength={80} placeholder={t('e.g. Roemmers', 'ex.: Roemmers')} /></label>
        <button type="submit" className="btn">{t('Search', 'Pesquisar')}</button></form>
      <p className="mt-4 flex flex-wrap gap-3">{tips.map((x) => <button key={x} type="button" data-anmat={x} className="btn-line bg-white">{x}</button>)}</p>
      <div id="anmat-out" className="mt-10" aria-live="polite" />
      <noscript>{t('This search needs JavaScript.', 'Esta busca precisa de JavaScript.')}</noscript>
      <Script src="/apps/anmat.js" strategy="afterInteractive" /></div></section>);
}
