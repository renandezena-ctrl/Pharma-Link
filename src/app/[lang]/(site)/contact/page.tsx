import Link from 'next/link';
import { PageHead } from '@/components/ui';
import { MAIL } from '@/lib/contact';
import { href, L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/contact', L(lang, 'Contact', 'Contato'), L(lang, 'Talk to PHARMA LINK: corrections, content and partnerships.', 'Fale com o PHARMA LINK: correções, conteúdo e parcerias.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  return (<><PageHead lang={lang} title={t('Contact', 'Contato')} text={t('Send corrections, suggestions or partnership proposals.', 'Envie correções, sugestões ou propostas de parceria.')} />
    <section className="band"><div className="wrap grid gap-12 lg:grid-cols-[1.6fr_1fr]"><div className="self-start rounded-2xl bg-ice p-8 sm:p-10"><p className="text-xl leading-relaxed">{t('To contact us, send an e-mail to:', 'Para falar conosco, envie um e-mail para:')}</p><p className="mt-3"><a className="link break-all text-xl sm:text-2xl" href={`mailto:${MAIL}`}>{MAIL}</a></p></div><div className="grid content-start gap-8">
      <div><h2 className="text-xl font-bold">{t('Want to advertise?', 'Quer anunciar?')}</h2><p className="mt-2 text-slate">{t('Advertising requests are received by e-mail.', 'As solicitações de anúncio são recebidas por e-mail.')}</p><p className="mt-3"><Link className="link" href={href(lang, '/advertise-with-us')}>{t('Advertise with us', 'Anuncie conosco')}</Link></p></div></div></div></section></>);
}
