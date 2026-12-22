'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
/** Counts a visit without cookies or identifiers. The browser keeps only a yes/no note that it has been here before. */
export default function Track({ module }: { module?: 'radar' | 'patents' | 'api' }) {
  const path = usePathname();
  useEffect(() => {
    let first = true;
    try { first = !localStorage.getItem('pharmalink:seen'); } catch { /* storage blocked */ }
    fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ module, first }), keepalive: true })
      .then((r) => { if (r.ok) { try { localStorage.setItem('pharmalink:seen', '1'); } catch { /* storage blocked */ } window.dispatchEvent(new Event('pharmalink:counted')); } }).catch(() => {});
  }, [path, module]);
  return null;
}
