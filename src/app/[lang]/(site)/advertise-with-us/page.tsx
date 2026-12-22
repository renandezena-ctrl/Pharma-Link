import { AdForm } from '@/components/forms';
import { PageHead } from '@/components/ui';
import { MAIL } from '@/lib/contact';
import { L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/advertise-with-us', L(lang, 'Advertise with us', 'Anuncie conosco'), L(lang, 'Send an advertising request to PHARMA LINK.', 'Envie um pedido de publicidade ao PHARMA LINK.')); };
export default async function Page({ params }: P) {
  const { lang } = await params;
  return (<><PageHead lang={lang} title={L(lang, 'Advertise with us', 'Anuncie conosco')} text={L(lang, 'Tell us about your company and what you want to promote. We reply by e-mail.', 'Conte sobre sua empresa e o que deseja divulgar. Respondemos por e-mail.')} /><section className="band"><div className="wrap max-w-4xl"><AdForm lang={lang} /><div className="mt-12 rounded-2xl bg-ice p-8"><p className="text-lg">{L(lang, 'If you prefer, send your request by e-mail to:', 'Se preferir, envie sua solicitação por e-mail para:')}</p><p className="mt-2"><a className="link break-all text-xl" href={`mailto:${MAIL}`}>{MAIL}</a></p></div></div></section></>);
}
