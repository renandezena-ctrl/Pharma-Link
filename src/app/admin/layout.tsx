import type { Metadata } from 'next';
import '@fontsource-variable/red-hat-text';
import '@fontsource-variable/red-hat-display';
import '../globals.css';
export const metadata: Metadata = { title: 'Administração | PHARMA LINK', robots: { index: false, follow: false } };
export default ({ children }: { children: React.ReactNode }) => <html lang="pt-BR"><body className="bg-mist text-ink">{children}</body></html>;
