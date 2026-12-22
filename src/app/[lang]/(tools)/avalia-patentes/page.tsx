import ToolPage, { toolMeta } from '@/components/tool-page';
import type { Lang } from '@/lib/i18n';
import html from '@/tools/patentes';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/public-sans';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => toolMeta('patents', (await params).lang);
export default async function Page({ params }: P) { return <ToolPage id="patents" lang={(await params).lang} html={html} />; }
