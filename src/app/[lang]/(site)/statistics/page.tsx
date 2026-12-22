import History from '@/components/history';
import StatsPanel from '@/components/stats';
import { PageHead } from '@/components/ui';
import { L, type Lang } from '@/lib/i18n';
import { meta } from '@/lib/seo';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => { const { lang } = await params; return meta(lang, '/statistics', L(lang, 'Visit statistics', 'Estatísticas de visitas'), L(lang, 'Public audience figures of PHARMA LINK, by day and month.', 'Audiência pública do PHARMA LINK, por dia e por mês.')); };
export default async function Page({ params }: P) {
  const { lang } = await params, t = (en: string, pt: string) => L(lang, en, pt);
  return (<><PageHead lang={lang} title={t('Visit statistics', 'Estatísticas de visitas')} />
    <section className="band"><div className="wrap"><StatsPanel lang={lang} /></div></section><section className="band bg-mist"><div className="wrap"><History lang={lang} /></div></section>
    <section className="band"><div className="wrap"><h2 className="text-2xl font-bold">{t('How we count', 'Como contamos')}</h2><p className="lead mt-4">{t('A visit ends after 30 minutes without activity, so refreshing the page does not add another one. A person is new when the browser has not been here before; clearing the browser or using another device counts again. People behind the same connection with identical browsers may be counted as one. We use no cookies for this and keep no IP address. Days follow Brasília time.', 'Uma visita termina após 30 minutos sem atividade, então atualizar a página não soma outra. Uma pessoa é nova quando o navegador ainda não esteve aqui; limpar o navegador ou usar outro aparelho conta de novo. Pessoas na mesma conexão com navegadores idênticos podem contar como uma. Não usamos cookies para isso nem guardamos o endereço IP. Os dias seguem o horário de Brasília.')}</p></div></section></>);
}
