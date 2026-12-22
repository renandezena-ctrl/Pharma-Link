import g from './globe.json';
/** Real land outline seen from the Atlantic, linking the seats of the agencies the platform follows. */
const POS: Record<string, [number, number, 'start' | 'end']> = { ANVISA: [14, 6, 'start'], FDA: [-14, 4, 'end'], EMA: [12, -8, 'start'], ICH: [14, 14, 'start'] };
export default function Globe({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 600" className={className} aria-hidden="true" fill="none">
      <defs><radialGradient id="gl" cx=".4" cy=".32" r=".75"><stop offset="0" stopColor="#1b4a9c" /><stop offset="1" stopColor="#0a1c40" /></radialGradient></defs>
      <circle cx="300" cy="300" r="280" fill="url(#gl)" stroke="#2c5fb8" />
      <path d={g.dots} stroke="#7fb2f5" strokeWidth="4.2" strokeLinecap="round" opacity=".75" />
      {g.arcs.map((d) => <path key={d} d={d} className="arc" stroke="#1fd39a" strokeWidth="2.2" />)}
      {g.nodes.map(([n, x, y]) => { const [dx, dy, a] = POS[n as string]; return (
        <g key={n}><circle cx={x} cy={y} r="13" fill="#1fd39a" opacity=".25" /><circle cx={x} cy={y} r="6" fill="#fff" />
          <text x={+x + dx} y={+y + dy} textAnchor={a} fill="#fff" fontSize="17" fontWeight="700" stroke="#0a1c40" strokeWidth="4" paintOrder="stroke" fontFamily="var(--font-display)">{n}</text></g>); })}
    </svg>
  );
}
