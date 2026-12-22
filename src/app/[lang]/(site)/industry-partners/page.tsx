import Link from 'next/link';
import AdSlot from '@/components/ads';
import { CompanyItem, PageHead, Segments } from '@/components/ui';
import { getCompanies } from '@/lib/content';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { SEGMENTS } from '@/lib/taxonomy';
type S = { q?: string; country?: string; segment?: string; offer?: string };
type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<S> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/industry-partners', L(lang, 'International company directory', 'Diretório internacional de empresas'), L(lang, 'Suppliers for the pharmaceutical and chemical industry by country, segment, products, services, technologies and equipment.', 'Fornecedores da indústria farmacêutica e química por país, segmento, produtos, serviços, tecnologias e equipamentos.')); };
export default async function Page({ params, searchParams }: P) {
  const { lang } = await params, s = await searchParams, t = (en: string, pt: string) => L(lang, en, pt), all = await getCompanies();
  const g = (k: keyof S) => String(s[k] ?? '').slice(0, 100), q = g('q').toLowerCase(), country = g('country'), seg = g('segment'), offer = g('offer');
  const kinds = [['categories', t('Category', 'Categoria')], ['products', t('Product', 'Produto')], ['services', t('Service', 'Serviço')], ['technologies', t('Technology', 'Tecnologia')], ['equipment', t('Equipment', 'Equipamento')]] as const;
  const list = (all ?? []).filter((c) => { const [k, ...r] = offer.split(':'); return (!country || c.country === country) && (!seg || c.segment === seg) && (!offer || (kinds.some((x) => x[0] === k) && (c[k as 'products'] ?? []).includes(r.join(':')))) && (!q || [c.name, c.country, c.description_en, c.description_pt, ...kinds.flatMap(([f]) => c[f])].join(' ').toLowerCase().includes(q)); });
  return (<>
    <PageHead lang={lang} title={t('International company directory', 'Diretório internacional de empresas')} text={t('Find suppliers for the pharmaceutical and chemical industry by what they offer and where they are.', 'Encontre fornecedores da indústria farmacêutica e química pelo que oferecem e onde estão.')} />
    <section className="band"><div className="wrap">
      {!all ? <p className="lead">{t('The directory is not available right now.', 'O diretório não está disponível agora.')}</p> : !all.length ? (
        <div className="rounded-xl bg-ice p-8 sm:p-10"><h2 className="text-2xl font-bold">{t('Be the first company listed', 'Seja a primeira empresa do diretório')}</h2><p className="lead mt-3 mb-6">{t('The directory has just opened and has no companies yet. Tell us what you offer and we will contact you.', 'O diretório acaba de abrir e ainda não tem empresas. Conte o que você oferece e entraremos em contato.')}</p><Link className="btn" href={href(lang, '/advertise-with-us')}>{t('ADVERTISE WITH US', 'ANUNCIE CONOSCO')}</Link></div>
      ) : <>
        <form className="mb-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr_auto]"><label className="field">{t('Search', 'Buscar')}<input type="search" name="q" defaultValue={g('q')} /></label>
          <label className="field">{t('Country', 'País')}<select name="country" defaultValue={country}><option value="">{t('All', 'Todos')}</option>{[...new Set(all.map((c) => c.country))].filter(Boolean).sort().map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="field">{t('Segment', 'Segmento')}<select name="segment" defaultValue={seg}><option value="">{t('All', 'Todos')}</option>{SEGMENTS.map((x) => <option key={x.id} value={x.id}>{x[lang]}</option>)}</select></label>
          <label className="field">{t('What it offers', 'O que oferece')}<select name="offer" defaultValue={offer}><option value="">{t('All', 'Todos')}</option>{kinds.map(([k, l]) => { const o = [...new Set(all.flatMap((c) => c[k]))].sort(); return o.length ? <optgroup key={k} label={l}>{o.map((v) => <option key={v} value={`${k}:${v}`}>{v}</option>)}</optgroup> : null; })}</select></label><button className="btn">{t('Show', 'Mostrar')}</button></form>
        <p className="mb-2 text-slate">{list.length} {t(list.length === 1 ? 'company' : 'companies', list.length === 1 ? 'empresa' : 'empresas')}</p>
        {list.length ? <div>{list.map((c) => <CompanyItem key={c.id} c={c} lang={lang} />)}</div> : <p className="lead">{t('No company matches these filters.', 'Nenhuma empresa com esses filtros.')}</p>}</>}
      <div className="mt-12"><AdSlot placement="directory" lang={lang} quiet={!all?.length} /></div></div></section>
    <section className="band bg-mist"><div className="wrap"><h2 className="h2 mb-10">{t('Segments we list', 'Segmentos do diretório')}</h2><Segments lang={lang} /></div></section></>);
}
