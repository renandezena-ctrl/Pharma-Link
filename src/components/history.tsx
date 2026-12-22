'use client';
import { useEffect, useState } from 'react';
import { L, type Lang } from '@/lib/i18n';
type P = { date: string; visits: number; unique: number; radar: number; patents: number; api: number };
export default function History({ lang }: { lang: Lang }) {
  const [unit, setUnit] = useState<'day' | 'month'>('day'), [k, setK] = useState<keyof Omit<P, 'date'>>('visits'), [d, setD] = useState<P[] | null>(null), [bad, setBad] = useState(false);
  useEffect(() => { let live = true; setD(null); setBad(false); fetch(`/api/history?unit=${unit}`).then((r) => (r.ok ? r.json() : Promise.reject())).then((x) => live && setD(x)).catch(() => live && setBad(true)); return () => { live = false; }; }, [unit]);
  const loc = lang === 'pt' ? 'pt-BR' : 'en-GB', f = (s: string) => new Date(`${s}T12:00:00Z`).toLocaleDateString(loc, unit === 'day' ? { day: 'numeric', month: 'short', timeZone: 'UTC' } : { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const m: [typeof k, string][] = [['visits', L(lang, 'Visits', 'Visitas')], ['unique', L(lang, 'New unique visitors', 'Novos visitantes únicos')], ['radar', 'Radar Regulatório'], ['patents', 'Avalia Patentes'], ['api', 'Prospecta IFA']];
  const max = Math.max(1, ...(d ?? []).map((x) => x[k])), sum = (d ?? []).reduce((a, x) => a + x[k], 0), name = m.find((x) => x[0] === k)![1];
  return (
    <div>
      <div className="grid max-w-xl gap-4 sm:grid-cols-2">
        <label className="field">{L(lang, 'Period', 'Período')}<select value={unit} onChange={(e) => setUnit(e.target.value as 'day')}><option value="day">{L(lang, 'Last 30 days', 'Últimos 30 dias')}</option><option value="month">{L(lang, 'Last 12 months', 'Últimos 12 meses')}</option></select></label>
        <label className="field">{L(lang, 'Indicator', 'Indicador')}<select value={k} onChange={(e) => setK(e.target.value as typeof k)}>{m.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select></label></div>
      {bad ? <p className="mt-8">{L(lang, 'The history is not available right now.', 'O histórico não está disponível agora.')}</p> : !d ? <p className="mt-8">{L(lang, 'Loading…', 'Carregando…')}</p> : <>
        <h2 className="mt-10 text-2xl font-bold">{name}: {sum.toLocaleString(loc)}</h2>
        <div className="mt-6 flex h-56 items-end gap-0.5 border-b border-[#8592a8] sm:gap-1" role="img" aria-label={d.map((x) => `${f(x.date)}: ${x[k]}`).join('; ')}>
          {d.map((x) => <div key={x.date} title={`${f(x.date)}: ${x[k]}`} className="flex h-full flex-1 flex-col justify-end text-center text-xs hover:bg-ice"><span>{unit === 'month' && x[k] ? x[k] : ''}</span><div className="rounded-t bg-tech" style={{ height: `${(x[k] / max) * 90}%`, minHeight: x[k] ? 2 : 0 }} /></div>)}</div>
        <div className="mt-1 flex justify-between text-sm text-slate"><span>{f(d[0].date)}</span><span>{f(d[d.length - 1].date)}</span></div>
        <details className="mt-6"><summary className="link min-h-11">{L(lang, 'See as a table', 'Ver em tabela')}</summary><div className="mt-3 overflow-x-auto"><table className="w-full text-left tabular-nums"><thead><tr className="border-b-2 border-navy"><th className="py-2 pr-4">{L(lang, 'Date', 'Data')}</th>{m.map(([id, l]) => <th key={id} className="py-2 pr-4">{l}</th>)}</tr></thead><tbody>{[...d].reverse().map((x) => <tr key={x.date} className="border-b border-line"><td className="py-2 pr-4 whitespace-nowrap">{f(x.date)}</td>{m.map(([id]) => <td key={id} className="py-2 pr-4">{x[id]}</td>)}</tr>)}</tbody></table></div></details></>}
    </div>
  );
}
