import { PageHead } from '@/components/ui';
import { L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
const MAIL = 'pharma.link.contact.site@gmail.com';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/advertise-with-us', L(lang, 'Advertise with us', 'Anuncie conosco'), L(lang, 'Send an advertising request to PHARMA LINK.', 'Envie um pedido de publicidade ao PHARMA LINK.')); };
export default async function Page({ params }: P) {
  const { lang } = await params;
  return (<><PageHead lang={lang} title={L(lang, 'Advertise with us', 'Anuncie conosco')} text={L(lang, 'Tell us about your company and what you want to promote. We reply by e-mail.', 'Conte sobre sua empresa e o que deseja divulgar. Respondemos por e-mail.')} /><section className="band"><div className="wrap max-w-4xl"><div className="rounded-2xl bg-ice p-8 sm:p-10"><p className="text-xl leading-relaxed">{L(lang, 'To request advertising, send an e-mail to:', 'Para solicitação de anúncio, envie um e-mail para:')}</p><p className="mt-3"><a className="link break-all text-xl sm:text-2xl" href={`mailto:${MAIL}`}>{MAIL}</a></p></div></div></section></>);
}
