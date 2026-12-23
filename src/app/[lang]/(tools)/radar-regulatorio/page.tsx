import ToolPage, { toolMeta } from '@/components/tool-page';
import type { Lang } from '@/lib/i18n';
import html from '@/tools/radar';
import { getRadar } from '@/lib/content';
import { getRecentes } from '@/lib/diario';
import '@fontsource-variable/schibsted-grotesk';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => toolMeta('radar', (await params).lang);
export default async function Page({ params }: P) { return <ToolPage id="radar" lang={(await params).lang} html={html} data={{ ...(await getRadar()), recentes: getRecentes() }} />; }
