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
  // Advertising requests go to Web3Forms, which forwards them by e-mail.
  const advertise = (f) => {
    const e = f.elements, b = f.querySelector('button'), alert = f.querySelector('[role=alert]'), label = b.textContent;
    f.addEventListener('submit', async (x) => {
      x.preventDefault(); alert.textContent = '';
      if (e.fax.value || b.disabled) return; // fax is hidden and only robots fill it
      const picks = [...f.querySelectorAll('[name=interests]:checked')].map((i) => i.closest('label').textContent.trim());
      if (!picks.length) { alert.textContent = t('Choose at least one advertising interest.', 'Escolha pelo menos um interesse em publicidade.'); f.querySelector('[name=interests]').focus(); return; }
      const v = (n) => e[n].value.trim();
      b.disabled = true; b.textContent = t('SENDING…', 'ENVIANDO…');
      try {
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({
          access_key: window.PL_FORM_KEY, subject: `PHARMA LINK | Pedido de anúncio: ${v('company_name')}`, email: v('email'), replyto: v('email'),
          Empresa: v('company_name'), 'País': v('country'), Contato: v('contact_person'), Site: v('website') || '-', Segmento: e.segment.selectedOptions[0].text,
          'Produtos ou serviços': v('products'), Interesses: picks.join(', '), 'Descrição': v('description') || '-', Idioma: pt ? 'Português' : 'English' }) });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.success) {
          const ok = document.createElement('div'), h = document.createElement('h2'), p = document.createElement('p');
          ok.className = 'rounded-2xl bg-ice p-8 text-lg'; ok.setAttribute('role', 'status'); ok.tabIndex = -1; h.className = 'text-2xl font-bold'; p.className = 'mt-2';
          h.textContent = t('Request received', 'Pedido recebido'); p.textContent = t('We will reply to the e-mail you gave.', 'Responderemos no e-mail informado.');
          ok.append(h, p); f.replaceWith(ok); ok.focus(); return;
        }
        alert.textContent = r.status === 429 ? t('Too many requests. Try again later.', 'Muitos envios. Tente de novo mais tarde.') : t('Your request was not sent. Try again later or use the e-mail below.', 'Seu pedido não foi enviado. Tente mais tarde ou use o e-mail abaixo.');
      } catch { alert.textContent = t('No connection. Your text is still here, so try again.', 'Sem conexão. Seu texto continua aqui, tente de novo.'); }
      b.disabled = false; b.textContent = label;
    });
  };
  for (const f of document.querySelectorAll('main form')) {
    const e = f.elements;
    if (e.company_name) advertise(f);
    else if (e.topic) {
      const cards = [...document.querySelectorAll('[data-nota], [data-resumos] + div > *')], days = [...document.querySelectorAll('[data-dia]')], own = document.querySelector('[data-resumos]'), g = f, none = document.createElement('p');
      none.className = 'lead'; none.hidden = true; none.setAttribute('role', 'status'); none.textContent = own ? t('Nothing published on this yet.', 'Ainda não há publicações sobre isto.') : t('No video on this yet.', 'Ainda não há vídeos sobre isto.'); g.after(none);
      const run = (x) => {
        x?.preventDefault(); let n = 0; const q = e.q.value.trim().toLowerCase(), topic = e.topic.value && e.topic.selectedOptions[0].text;
        for (const c of cards) { const ok = (!topic || [...c.querySelectorAll('.tag')].some((k) => k.textContent === topic)) && c.textContent.toLowerCase().includes(q); c.style.display = ok ? '' : 'none'; n += ok; }
        for (const d of days) d.hidden = ![...d.querySelectorAll('[data-nota]')].some((c) => c.style.display !== 'none');
        if (own) own.hidden = ![...own.nextElementSibling.children].some((c) => c.style.display !== 'none');
        none.hidden = n > 0;
      };
      const u = new URLSearchParams(location.search); if (u.get('topic')) e.topic.value = u.get('topic'); if (u.get('q')) e.q.value = u.get('q');
      f.addEventListener('submit', run); e.topic.addEventListener('change', () => run()); run();
    }
  }
})();
