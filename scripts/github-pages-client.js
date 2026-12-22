// GitHub Pages copy only. Filters the news in the browser and says plainly what needs the server.
(() => {
  const pt = document.documentElement.dataset.pt === '1', t = (en, p) => (pt ? p : en);
  const total = document.querySelector('[data-stat=total]'), note = total?.closest('dl')?.parentElement?.querySelector('[role=status]');
  if (note) note.textContent = t('The visit counter is not active yet. It will start from zero.', 'O contador de visitas ainda não está ativo. Ele começará do zero.');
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
