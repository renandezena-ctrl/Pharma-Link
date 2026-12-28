// Search of the ANMAT quantitative formulas, on Pre-formulation > ANMAT. Everything runs in the visitor's browser.
// The data (apps/anmat/formulas.json) is written by scripts/anmat-export.py.
(() => {
  const f = document.getElementById('anmat-form'), out = document.getElementById('anmat-out'); if (!f || f.dataset.on) return; f.dataset.on = '1';
  const pt = document.documentElement.lang.startsWith('pt'), t = (en, p) => (pt ? p : en), loc = pt ? 'pt-BR' : 'en-US', own = document.currentScript?.src || '/apps/anmat.js';
  const plain = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter((k) => k != null && k !== '')); return n; };
  const FORMS = { 'Film-coated tablets': 'Comprimidos revestidos', 'Solution for injection': 'Solução injetável', Tablets: 'Comprimidos', 'Hard capsules': 'Cápsulas duras', 'Oral solution': 'Solução oral', 'Oral suspension': 'Suspensão oral', 'Eye drops (solution)': 'Colírio (solução)', 'Oral powder (sachet)': 'Pó oral (sachê)', 'Powder for solution for injection': 'Pó para solução injetável', Cream: 'Creme', Powder: 'Pó', 'Soft capsules': 'Cápsulas moles', Gel: 'Gel', Syrup: 'Xarope', 'Suspension for injection': 'Suspensão injetável', 'Powder for oral suspension': 'Pó para suspensão oral', 'Dispersible tablets': 'Comprimidos dispersíveis', 'Prolonged-release tablets': 'Comprimidos de liberação prolongada', 'Chewable tablets': 'Comprimidos mastigáveis', 'Prolonged-release capsules': 'Cápsulas de liberação prolongada', Ointment: 'Pomada', 'Solution for infusion': 'Solução para infusão', 'Oral drops': 'Gotas orais', Unspecified: 'Não especificada', 'Transdermal patch': 'Adesivo transdérmico', 'Eye drops (suspension)': 'Colírio (suspensão)', Lotion: 'Loção', Pessaries: 'Óvulos', Suppositories: 'Supositórios', 'Emulsion for injection': 'Emulsão injetável', 'Effervescent tablets': 'Comprimidos efervescentes', 'Cutaneous emulsion': 'Emulsão cutânea', 'Sublingual tablets': 'Comprimidos sublinguais', Lozenges: 'Pastilhas', 'Inhalation aerosol': 'Aerossol para inalação', 'Nasal spray': 'Spray nasal', 'Eye ointment': 'Pomada oftálmica', 'Eye gel': 'Gel oftálmico', 'Coated tablets (dragées)': 'Drágeas', 'Cutaneous spray': 'Spray cutâneo', 'Orodispersible tablets': 'Comprimidos orodispersíveis', 'Vaginal cream': 'Creme vaginal', 'Gastro-resistant tablets': 'Comprimidos gastrorresistentes', Shampoo: 'Xampu', 'Cutaneous solution': 'Solução cutânea', 'Vaginal ring': 'Anel vaginal', Elixir: 'Elixir', 'Cutaneous foam': 'Espuma cutânea', Granules: 'Granulado', Enema: 'Enema', Implant: 'Implante', 'Vaginal tablets': 'Comprimidos vaginais', 'Effervescent granules': 'Granulado efervescente', 'Dental insert': 'Inserto dentário', 'Prolonged-release film-coated tablets': 'Comprimidos revestidos de liberação prolongada', 'Inhalation solution': 'Solução para inalação', 'Ear drops': 'Gotas otológicas', 'Solution for irrigation': 'Solução para irrigação' };
  const form = (x) => (pt ? FORMS[x] || x : x);
  // Words in Portuguese or English usually differ from the Spanish name only at the end (metformina, losartana, ibuprofeno → metformin, losartan, ibuprofen).
  const stem = (w) => (w.length > 5 ? w.replace(/(ina|ana|ona|eno|ato|ida|ol|a|o|e)$/, (m) => (m.length > 1 ? m.slice(0, -1) : '')) : w);
  const words = (q) => plain(q).split(/[\s,+/]+/).filter(Boolean).map(stem);
  let rows, total;
  const load = async () => {
    if (rows) return;
    const r = await fetch(new URL('anmat/formulas.json', new URL(own, location.href))); if (!r.ok) throw Error(r.status);
    const d = await r.json(); total = d.total;
    rows = d.rows.map((x) => ({ x, act: plain(x[9].filter((c) => c[4]).map((c) => c[0]).join(' | ')) + ' | ' + plain(x[0]), co: plain(x[1]), n: x[9].filter((c) => c[4]).length, y: +x[7] || 0 }));
  };
  const num = (v) => (v == null ? '' : Number(v).toLocaleString(loc, { maximumFractionDigits: 6 }));
  const card = ({ x }) => {
    const [name, company, df, per, strength, cert, disp, year, file, comp] = x;
    const tb = el('tbody'); for (const [c, q, u, qs, a] of comp) {
      const tr = el('tr', `border-t border-line${a ? ' bg-ice font-semibold' : ''}`, el('td', 'py-1.5 pr-4', c), el('td', 'py-1.5 pr-2 text-right tabular-nums whitespace-nowrap', qs ? t('q.s. ', 'c.s.p. ') + num(q) : num(q)), el('td', 'py-1.5 whitespace-nowrap', u));
      tb.append(tr);
    }
    const table = el('table', 'mt-4 w-full text-[15px]', el('thead', 'text-left text-sm text-slate', el('tr', '', el('th', 'pb-1 pr-4 font-semibold', t('Component', 'Componente')), el('th', 'pb-1 pr-2 text-right font-semibold', t('Quantity', 'Quantidade')), el('th', 'pb-1 font-semibold', t('Unit', 'Unidade')))), tb);
    const src = [disp && `${t('Disposition', 'Disposição')} ${disp}${year ? '/' + year : ''}`, cert && `${t('Certificate', 'Certificado')} ${cert}`].filter(Boolean).join(' · ');
    const a = el('article', 'rounded-lg border border-line bg-white p-5',
      el('p', 'flex flex-wrap gap-2 text-sm', el('span', 'tag', form(df)), year && el('span', 'text-slate', year)),
      el('h3', 'mt-2 text-xl font-bold', name), el('p', 'text-slate', company),
      el('p', 'mt-2 text-[15px]', strength, per && ` · ${t('Formula per', 'Fórmula por')}: ${per}`), table,
      el('p', 'mt-3 text-sm text-slate', src), file && el('p', 'text-xs break-all text-slate', file));
    return a;
  };
  const search = async () => {
    const qa = words(f.elements.active.value), qc = words(f.elements.company.value);
    out.replaceChildren(); if (!qa.length && !qc.length) { out.append(el('p', 'lead', t('Type an active ingredient, a company, or both.', 'Digite um ativo, uma empresa ou os dois.'))); return; }
    out.append(el('p', 'lead', t('Searching…', 'Pesquisando…')));
    try { await load(); } catch { out.replaceChildren(el('p', 'lead', t('The formulas could not be loaded. Try again in a moment.', 'Não foi possível carregar as fórmulas. Tente de novo em instantes.'))); return; }
    const one = plain(f.elements.active.value);
    const list = rows.filter((r) => qa.every((w) => r.act.includes(w)) && qc.every((w) => r.co.includes(w)))
      .map((r) => ({ r, s: (qa.length && r.n === 1 && r.act.startsWith(one.slice(0, Math.max(4, one.length - 1))) ? 2 : 0) + (r.n === qa.length ? 1 : 0) }))
      .sort((a, b) => b.s - a.s || b.r.y - a.r.y).map((z) => z.r);
    const shown = el('div', 'grid gap-6 lg:grid-cols-2'), more = el('button', 'btn-line mt-8 bg-white', t('Show more', 'Mostrar mais')); more.type = 'button';
    let n = 0; const page = () => { shown.append(...list.slice(n, n + 30).map((r) => card(r))); n += 30; more.hidden = n >= list.length; };
    more.onclick = page;
    const head = el('p', 'mb-6 text-lg', list.length ? (list.length === 1 ? t(`1 formula found, out of ${total.toLocaleString(loc)}.`, `1 fórmula encontrada, de ${total.toLocaleString(loc)}.`) : t(`${list.length.toLocaleString(loc)} formulas found, out of ${total.toLocaleString(loc)}.`, `${list.length.toLocaleString(loc)} fórmulas encontradas, de ${total.toLocaleString(loc)}.`)) : t('No formula found. Try the name in Spanish (e.g. losartán, ácido acetilsalicílico) or fewer words.', 'Nenhuma fórmula encontrada. Tente o nome em espanhol (ex.: losartán, ácido acetilsalicílico) ou menos palavras.'));
    out.replaceChildren(head, shown, more); page();
  };
  f.addEventListener('submit', (e) => { e.preventDefault(); search(); });
  document.querySelectorAll('[data-anmat]').forEach((b) => b.addEventListener('click', () => { f.elements.active.value = b.dataset.anmat; f.elements.company.value = ''; search(); }));
})();
