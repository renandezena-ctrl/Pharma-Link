'use client';
import { useEffect, useState } from 'react';
import type { Stats } from '@/lib/content';
import { fmtDate, L, type Lang } from '@/lib/i18n';

export default function StatsPanel({ lang }: { lang: Lang }) {
  const [s, setS] = useState<Stats | null>(null), [bad, setBad] = useState(false);
  useEffect(() => {
    const load = () => { if (!document.hidden) fetch('/api/stats').then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { setS(d); setBad(false); }).catch(() => setBad(true)); };
    load();
    const t = setInterval(load, 60_000);
    window.addEventListener('pharmalink:counted', load); document.addEventListener('visibilitychange', load);
    return () => { clearInterval(t); window.removeEventListener('pharmalink:counted', load); document.removeEventListener('visibilitychange', load); };
  }, []);
  const n = (v?: number) => (v == null ? '—' : v.toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US'));
  const top: [keyof Stats, string, string][] = [['total', 'Total Website Visits', 'Total de visitas ao site'], ['unique', 'Unique Visitors', 'Visitantes únicos'], ['today', "Today's Visits", 'Visitas hoje'], ['month', 'Monthly Visits', 'Visitas no mês']];
  const mod: [keyof Stats, string, string][] = [['radar', 'Regulatory Radar Accesses', 'Acessos ao Radar Regulatório'], ['patents', 'Patent Analysis Accesses', 'Acessos à Análise de Patentes'], ['api', 'API Intelligence Accesses', 'Acessos à Inteligência de IFA']];
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">{top.map(([k, en, pt]) => (
        <div key={k} className="flex flex-col-reverse justify-end border-l-2 border-tech pl-4"><dt className="text-[15px] text-slate">{L(lang, en, pt)}</dt><dd data-stat={k} className="font-display text-4xl font-extrabold tabular-nums sm:text-5xl">{n(s?.[k] as number)}</dd></div>))}</dl>
      <dl className="mt-10 grid gap-x-6 sm:grid-cols-3">{mod.map(([k, en, pt]) => (
        <div key={k} className="flex items-baseline justify-between gap-3 border-t border-line py-3"><dt className="text-slate">{L(lang, en, pt)}</dt><dd data-stat={k} className="font-display text-xl font-bold tabular-nums">{n(s?.[k] as number)}</dd></div>))}</dl>
      <p role="status" className="mt-4 text-sm text-slate">{bad && !s ? L(lang, 'The visit counter is not available right now.', 'O contador de visitas não está disponível agora.') : s?.since ? L(lang, `Counting since ${fmtDate(s.since, 'en')}.`, `Contagem desde ${fmtDate(s.since, 'pt')}.`) : ''}</p>
    </div>
  );
}
