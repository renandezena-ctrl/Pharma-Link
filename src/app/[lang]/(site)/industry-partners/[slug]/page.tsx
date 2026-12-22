import Link from 'next/link';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/ui';
import { getCompanies, safeUrl } from '@/lib/content';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
import { label, SEGMENTS } from '@/lib/taxonomy';
type P = { params: Promise<{ lang: Lang; slug: string }> };
const find = async (slug: string) => (await getCompanies())?.find((c) => c.slug === slug);
export const generateMetadata = async ({ params }: P) => { const { lang, slug } = await params, c = await find(slug); return c ? meta(lang, `/industry-partners/${slug}`, c.name, L(lang, c.description_en, c.description_pt).slice(0, 155) || `${c.name}, ${c.country}`) : {}; };
export default async function Page({ params }: P) {
  const { lang, slug } = await params, t = (en: string, pt: string) => L(lang, en, pt), c = await find(slug);
  if (!c) notFound();
  const site = safeUrl(c.website), logo = safeUrl(c.logo_url), rows = ([[t('Categories', 'Categorias'), c.categories], [t('Products', 'Produtos'), c.products], [t('Services', 'Serviços'), c.services], [t('Technologies', 'Tecnologias'), c.technologies], [t('Equipment', 'Equipamentos'), c.equipment]] as [string, string[]][]).filter((r) => r[1].length);
  return (
    <section className="band"><div className="wrap max-w-4xl"><JsonLd data={{ '@context': 'https://schema.org', '@type': 'Organization', name: c.name, ...(site && { url: site }), ...(logo && { logo }), address: { '@type': 'PostalAddress', addressCountry: c.country } }} />
      <Link className="link inline-flex min-h-11 items-center" href={href(lang, '/industry-partners')}>{t('Company directory', 'Diretório de empresas')}</Link>
      {c.sponsored && <p className="mt-4 rounded-lg border border-[#8592a8] p-3 font-semibold">{t('Advertising. This company pays to appear here.', 'Publicidade. Esta empresa paga para aparecer aqui.')}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {logo && <img src={logo} alt="" className="mt-6 max-h-24 max-w-64 object-contain" />}
      <h1 className="h1 mt-4">{c.name}</h1><p className="mt-3 text-lg text-slate">{label(SEGMENTS, c.segment, lang)}, {c.country}</p>
      <p className="mt-6 whitespace-pre-line text-lg leading-relaxed">{t(c.description_en, c.description_pt)}</p>
      <dl className="my-8">{rows.map(([k, v]) => <div key={k} className="grid gap-1 border-t border-line py-3 sm:grid-cols-[11rem_1fr]"><dt className="font-semibold">{k}</dt><dd>{v.join(', ')}</dd></div>)}</dl>
      {site && <a className="btn" href={site} rel={c.sponsored ? 'sponsored noopener' : 'noopener'} target="_blank">{t('Visit website', 'Visitar o site')}</a>}</div></section>);
}
