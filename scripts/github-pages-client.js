// GitHub Pages copy only. Filters the news in the browser and says plainly what needs the server.
(() => {
  const pt = document.documentElement.dataset.pt === '1', t = (en, p) => (pt ? p : en);
  const total = document.querySelector('[data-stat=total]'), note = total?.closest('dl')?.parentElement?.querySelector('[role=status]');
  // Public totals from GoatCounter. They need "Allow adding visitor counts on your website" in its settings.
  const visits = async () => {
    const box = (k) => document.querySelector(`[data-stat=${k}]`), day = new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' }), root = new URL(window.PL_BASE || './', location.href).pathname;
    const get = async (p, q = '') => {
      const r = await fetch(`https://${window.PL_GC}.goatcounter.com/counter/${p}.json${q}`);
      if (r.status === 404) return 0; // no views yet
      if (!r.ok) throw Error(r.status);
      return Number(String((await r.json()).count).replace(/\D/g, ''));
    };
    const both = async (p) => { const n = await Promise.all(['', 'pt/'].map((l) => get(encodeURIComponent(root + l + p + '/')))); return n[0] + n[1]; };
    const show = async (k, n) => { box(k).textContent = (await n).toLocaleString(pt ? 'pt-BR' : 'en-US'); };
    try {
      await show('total', get('TOTAL'));
      note.textContent = t('Updated every few hours. Counting since 22 December 2026.', 'Atualizado a cada poucas horas. Contagem desde 22 de dezembro de 2026.');
      await Promise.allSettled([show('today', get('TOTAL', `?start=${day}`)), show('month', get('TOTAL', `?start=${day.slice(0, 8)}01`)), show('radar', both('radar-regulatorio')), show('patents', both('avalia-patentes')), show('api', both('prospecta-ifa'))]);
    } catch { note.textContent = t('The totals are not available right now.', 'Os totais não estão disponíveis agora.'); }
  };
  if (note) {
    const u = document.querySelector('[data-stat=unique]')?.parentElement; if (u) { u.parentElement.className = 'grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3'; u.remove(); }
    addEventListener('load', () => { if (window.PL_GC) visits(); });
  }
  if (total && !document.getElementById('platforms')) document.querySelector('main .bg-mist')?.remove();
  for (const f of document.querySelectorAll('main form')) {
    const e = f.elements;
    if (e.company_name || e.message) {
      const b = f.querySelector('button'), p = document.createElement('p');
      p.className = 'rounded-xl bg-ice p-5 text-lg font-semibold sm:col-span-2'; p.id = 'form-note';
      p.textContent = t('This form is not receiving messages yet. It will open soon.', 'Este formulário ainda não está recebendo mensagens. Será aberto em breve.');
      f.prepend(p); b.disabled = true; b.setAttribute('aria-describedby', p.id); f.addEventListener('submit', (x) => x.preventDefault());
    } else if (e.topic) {
      const g = f.nextElementSibling, cards = [...g.children], none = document.createElement('p');
      none.className = 'lead'; none.hidden = true; none.setAttribute('role', 'status'); none.textContent = t('Nothing published on this yet.', 'Ainda não há publicações sobre isto.'); g.after(none);
      const run = (x) => {
        x?.preventDefault(); let n = 0; const q = e.q.value.trim().toLowerCase(), topic = e.topic.value && e.topic.selectedOptions[0].text;
        for (const c of cards) { const ok = (!topic || [...c.querySelectorAll('.tag')].some((k) => k.textContent === topic)) && c.textContent.toLowerCase().includes(q); c.style.display = ok ? '' : 'none'; n += ok; }
        none.hidden = n > 0;
      };
      const u = new URLSearchParams(location.search); if (u.get('topic')) e.topic.value = u.get('topic'); if (u.get('q')) e.q.value = u.get('q');
      f.addEventListener('submit', run); e.topic.addEventListener('change', () => run()); run();
    }
  }
})();
