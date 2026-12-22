import type { Lang } from '@/lib/i18n';
import { L } from '@/lib/i18n';
import { PageHead } from './ui';
export default function Legal({ lang, title, parts }: { lang: Lang; title: string; parts: [string, string][] }) {
  return (<><PageHead lang={lang} title={title} text={L(lang, 'Version of 22 December 2026.', 'Versão de 22 de dezembro de 2026.')} /><section className="band"><div className="wrap"><div className="grid max-w-[70ch] gap-9">{parts.map(([a, b]) => <div key={a}><h2 className="text-xl font-bold">{a}</h2><p className="mt-2 whitespace-pre-line text-lg leading-relaxed text-slate">{b}</p></div>)}</div></div></section></>);
}
