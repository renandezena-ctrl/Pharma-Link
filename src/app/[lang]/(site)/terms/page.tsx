import Legal from '@/components/legal';
import { L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/terms', L(lang, 'Terms of Use', 'Termos de Uso'), L(lang, 'Conditions for using PHARMA LINK.', 'Condições de uso do PHARMA LINK.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  return <Legal lang={lang} title={t('Terms of Use', 'Termos de Uso')} parts={[
    [t('Free access', 'Acesso gratuito'), t('Access is free and needs no registration. Do not overload the service or use it for anything illegal.', 'O acesso é gratuito e não exige cadastro. Não sobrecarregue o serviço nem o use para fins ilegais.')],
    [t('Information, not advice', 'Informação, não parecer'), t('The content supports screening and planning. It is not legal, regulatory, patent or medical advice. Data may be incomplete, out of date or wrongly grouped. Confirm it in the official source before deciding.', 'O conteúdo apoia triagem e planejamento. Não é parecer jurídico, regulatório, de patentes ou médico. Os dados podem estar incompletos, desatualizados ou mal agrupados. Confirme na fonte oficial antes de decidir.')],
    [t('Sources and rights', 'Fontes e direitos'), t('Data from INPI, FDA, EDQM, ANVISA and other bodies belongs to its sources. PHARMA LINK is independent and is not endorsed by any of them.', 'Os dados do INPI, FDA, EDQM, ANVISA e outros órgãos pertencem às suas fontes. O PHARMA LINK é independente e não é endossado por nenhum deles.')],
    [t('Advertising', 'Publicidade'), t('Paid content is labelled. Being listed or advertised here does not mean we recommend or have qualified the company. Each advertiser answers for its own claims.', 'O conteúdo pago é identificado. Aparecer ou anunciar aqui não significa recomendação nem qualificação da empresa. Cada anunciante responde pelo que afirma.')],
    [t('Changes', 'Mudanças'), t('We may change the service and these terms. The date at the top shows the current version.', 'Podemos mudar o serviço e estes termos. A data no topo mostra a versão atual.')]]} />;
}
