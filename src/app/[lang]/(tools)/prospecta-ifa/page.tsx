import ToolPage, { toolMeta } from '@/components/tool-page';
import type { Lang } from '@/lib/i18n';
import html from '@/tools/ifa';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/inter';
type P = { params: Promise<{ lang: Lang }> };
export const generateMetadata = async ({ params }: P) => toolMeta('api', (await params).lang);
export default async function Page({ params }: P) { return <ToolPage id="api" lang={(await params).lang} html={html} />; }
