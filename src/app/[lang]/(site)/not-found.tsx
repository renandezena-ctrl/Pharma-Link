import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Page not found', robots: { index: false } };
export default function NotFound() {
  return <section className="band"><div className="wrap"><h1 className="h1">Page not found</h1><p className="lead mt-4">The address may have changed. <span lang="pt-BR">O endereço pode ter mudado.</span></p><p className="mt-8 flex flex-wrap gap-3"><a className="btn" href="/">Back to home</a><a className="btn-line" href="/pt" lang="pt-BR">Voltar ao início</a></p></div></section>;
}
