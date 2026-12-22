import Link from 'next/link';
import { ContactForm } from '@/components/forms';
import { PageHead } from '@/components/ui';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/contact', L(lang, 'Contact', 'Contato'), L(lang, 'Talk to PHARMA LINK: corrections, content and partnerships.', 'Fale com o PHARMA LINK: correções, conteúdo e parcerias.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt), mail = process.env.PUBLIC_CONTACT_EMAIL;
  return (<><PageHead lang={lang} title={t('Contact', 'Contato')} text={t('Send corrections, suggestions or partnership proposals.', 'Envie correções, sugestões ou propostas de parceria.')} />
    <section className="band"><div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr]"><ContactForm lang={lang} /><div className="grid content-start gap-8">
      <div><h2 className="text-xl font-bold">{t('Want to advertise?', 'Quer anunciar?')}</h2><p className="mt-2 text-slate">{t('Use the advertising form, so we get the details we need.', 'Use o formulário de publicidade, que já pede os dados necessários.')}</p><p className="mt-3"><Link className="link" href={href(lang, '/advertise-with-us')}>{t('Advertise with us', 'Anuncie conosco')}</Link></p></div>
      {mail && <div><h2 className="text-xl font-bold">E-mail</h2><p className="mt-2"><a className="link break-all" href={`mailto:${mail}`}>{mail}</a></p></div>}</div></div></section></>);
}
