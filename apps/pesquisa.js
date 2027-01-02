// Search in scientific databases, on the Literature Search page. Everything runs in the visitor's browser.
(() => {
  const f = document.getElementById('sci-form'), out = document.getElementById('sci-out'); if (!f || f.dataset.on) return; f.dataset.on = '1';
  const pt = document.documentElement.lang.startsWith('pt'), t = (en, p) => (pt ? p : en), loc = pt ? 'pt-BR' : 'en-US', e = encodeURIComponent, own = document.currentScript?.src || '/apps/pesquisa.js';
  const strip = (s) => new DOMParser().parseFromString(String(s ?? ''), 'text/html').body.textContent.replace(/\s+/g, ' ').trim(), plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter((k) => k != null && k !== '')); return n; };
  const link = (url, text, cls = 'link') => { const a = el('a', cls, text); a.href = /^https?:\/\//.test(url) ? url : '#'; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const get = async (u, again = true) => {
    const c = new AbortController(), k = setTimeout(() => c.abort(), 20000);
    try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Error(r.status); return await r.json(); }
    catch (x) { if (!again || c.signal.aborted || x.message === '404') throw x; await new Promise((ok) => setTimeout(ok, 1500)); return get(u, false); } // free databases limit quick queries: try once more
    finally { clearTimeout(k); }
  };
  const doi = (d) => String(d ?? '').toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, '').trim(), who = (l) => (l = l.filter((n) => n && !/^&|NA;$/.test(n))).slice(0, 3).join(', ') + (l.length > 3 ? ' et al.' : '');
  const both = (q) => q.split(' ').join(' AND ');
  // SciELO and the chosen journals are read through OpenAlex, in the words typed and in English.
  const small = /^(de|da|do|das|dos|e|em|com|por|para|a|o|as|os|na|no|the|of|and|in|or|not)$/i, terms = (s) => s.replace(/,/g, ' ').split(/\s+/).filter((w) => w && !small.test(w)).join(' ');
  const works = async (where, q, y, raw) => {
    const s = [...new Set([raw, q].map(terms))].filter(Boolean); if (!s.length) return [];
    return (await get(`https://api.openalex.org/works?per-page=25&select=id,doi,title,publication_year,authorships,primary_location,open_access&filter=${where}${y ? `,from_publication_date:${y}-01-01` : ''},title_and_abstract.search:${e(s.map((x) => `(${x})`).join(' OR '))}`)).results?.map(paper) ?? [];
  };
  const paper = (x) => ({ title: x.title, doi: doi(x.doi), url: x.doi ? '' : x.primary_location?.landing_page_url || x.id, by: who((x.authorships || []).map((a) => a.author?.display_name)), in: x.primary_location?.source?.display_name, year: x.publication_year, open: x.open_access?.is_oa });
  const BASES = {
    pubmed: ['PubMed', async (q, y) => {
      const api = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/', ids = (await get(`${api}esearch.fcgi?db=pubmed&retmode=json&retmax=25&sort=relevance&tool=pharmalink&term=${e(q)}${y ? `&datetype=pdat&mindate=${y}&maxdate=3000` : ''}`)).esearchresult?.idlist ?? [];
      if (!ids.length) return []; const r = (await get(`${api}esummary.fcgi?db=pubmed&retmode=json&tool=pharmalink&id=${ids.join(',')}`)).result ?? {};
      return ids.map((i) => r[i]).filter((x) => x?.title).map((x) => ({ title: x.title, doi: doi(x.articleids?.find((a) => a.idtype === 'doi')?.value), url: `https://pubmed.ncbi.nlm.nih.gov/${x.uid}/`, by: who((x.authors || []).map((a) => a.name)), in: x.fulljournalname || x.source, year: +(x.pubdate || '').slice(0, 4) || undefined }));
    }],
    epmc: ['Europe PMC', async (q, y) => (await get(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&resultType=core&pageSize=25&query=${e(`(${q}) AND (SRC:MED OR SRC:PPR)${y ? ` AND PUB_YEAR:[${y} TO 3000]` : ''}`)}`)).resultList?.result?.map((x) => ({ title: x.title, doi: doi(x.doi), url: x.doi ? '' : `https://europepmc.org/article/${x.source}/${x.id}`, by: who((x.authorString || '').replace(/\.$/, '').split(', ')), in: x.source === 'PPR' ? 'Preprint' : x.journalInfo?.journal?.title, year: +x.pubYear, open: x.isOpenAccess === 'Y', text: x.abstractText })) ?? []],
    openalex: ['OpenAlex', async (q, y) => (await get(`https://api.openalex.org/works?per-page=25&filter=type:article|review|preprint${y ? `,from_publication_date:${y}-01-01` : ''}&select=id,doi,title,publication_year,authorships,primary_location,open_access&search=${e(q)}`)).results?.map(paper) ?? []],
    crossref: ['Crossref', async (q, y) => (await get(`https://api.crossref.org/works?rows=20&mailto=pharma.link.contact.site@gmail.com&select=DOI,title,author,issued,container-title&filter=type:journal-article${y ? `,from-pub-date:${y}` : ''}&query.bibliographic=${e(q)}`)).message?.items?.map((x) => ({ title: x.title?.[0], doi: doi(x.DOI), by: who((x.author || []).map((a) => [a.given, a.family].filter(Boolean).join(' ') || a.name)), in: x['container-title']?.[0], year: x.issued?.['date-parts']?.[0]?.[0] })) ?? []],
    doaj: ['DOAJ', async (q, y) => (await get(`https://doaj.org/api/search/articles/${e(`${q.includes(' ') ? `(bibjson.title:(${both(q)}) OR bibjson.keywords:(${both(q)}))` : `bibjson.title:${q}`}${y ? ` AND bibjson.year:[${y} TO 3000]` : ''}`)}?page=1&pageSize=20`)).results?.map(({ bibjson: x }) => ({ title: x.title, doi: doi(x.identifier?.find((i) => i.type?.toLowerCase() === 'doi')?.id), url: x.link?.find((l) => l.type === 'fulltext')?.url, by: who((x.author || []).map((a) => a.name)), in: x.journal?.title, year: +x.year, open: true, text: x.abstract })) ?? []],
    scielo: ['SciELO', (q, y, raw) => works('doi_starts_with:10.1590', q, y, raw)],
    br: [t('Brazilian journals', 'Revistas brasileiras'), (q, y, raw) => works(`open_access.is_oa:true,primary_location.source.issn:${f.dataset.br}`, q, y, raw)],
    world: [t('International journals', 'Revistas internacionais'), (q, y) => works(`open_access.is_oa:true,primary_location.source.issn:${f.dataset.world}`, q, y, q)],
  };
  // These have no open search service for other sites, so the same search opens there.
  const DIRECT = [[t('Google Scholar', 'Google Acadêmico'), (q) => `https://scholar.google.com/scholar?hl=${pt ? 'pt-BR' : 'en'}&q=${q}`], ['LILACS', (q) => `https://pesquisa.bvsalud.org/portal/?lang=${pt ? 'pt' : 'en'}&q=${q}&filter%5Bdb%5D%5B%5D=LILACS`], ['SciELO', (q) => `https://search.scielo.org/?lang=${pt ? 'pt' : 'en'}&q=${q}`]];
  const MORE = [['BDTD', (q) => `https://bdtd.ibict.br/vufind/Search/Results?lookfor=${q}`], ['ClinicalTrials.gov', (q) => `https://clinicaltrials.gov/search?term=${q}`], [t('Scopus (subscription)', 'Scopus (assinatura)'), () => 'https://www.scopus.com/'], [t('Web of Science (subscription)', 'Web of Science (assinatura)'), () => 'https://www.webofscience.com/']];
  // Portuguese names of active ingredients and common subjects are searched in English, the language of most records.
  let names;
  const english = async (q) => {
    names ??= await fetch(new URL('nomes.json', new URL(own, location.href))).then((r) => r.json()).then((d) => new Map(Object.entries(d).map(([k, v]) => [plain(k), v]))).catch(() => new Map());
    const w = q.split(/\s+/), r = []; let hit = false;
    for (let i = 0; i < w.length;) { let n = Math.min(5, w.length - i), v; for (; n > 0; n--) if ((v = names.get(plain(w.slice(i, i + n).join(' '))))) break; if (v) { hit = true; r.push(v); i += n; } else r.push(w[i++]); }
    return hit ? r.filter((x) => !/^(de|da|do|das|dos|e|em|com|por|para|a|o|as|os|na|no)$/i.test(x)).join(' ') : q;
  };
  const molecule = async (q) => {
    if (q.split(' ').length > 4) return null;
    const p = (await get(`https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${e(q)}/property/Title,MolecularFormula,MolecularWeight,XLogP,TPSA,HBondDonorCount,HBondAcceptorCount,InChIKey/JSON`)).PropertyTable?.Properties?.[0]; if (!p) return null;
    const m = { ...p };
    try {
      const c = (await get(`https://www.ebi.ac.uk/chembl/api/data/molecule.json?limit=1&molecule_structures__standard_inchi_key=${e(p.InChIKey)}`)).molecules?.[0];
      if (c) { m.chembl = c.molecule_chembl_id; m.phase = Number(c.max_phase); m.first = c.first_approval; const id = c.molecule_hierarchy?.parent_chembl_id || m.chembl; m.action = [...new Set(((await get(`https://www.ebi.ac.uk/chembl/api/data/mechanism.json?limit=10&parent_molecule_chembl_id=${id}`)).mechanisms || []).map((x) => x.mechanism_of_action).filter(Boolean))].slice(0, 3); }
    } catch { /* the PubChem data is still shown */ }
    return m;
  };
  const card = (m) => {
    const img = el('img', 'h-44 w-44 shrink-0 rounded-lg bg-white object-contain'); img.src = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/${m.CID}/PNG?image_size=300x300`; img.alt = t(`Structure of ${m.Title}`, `Estrutura de ${m.Title}`); img.onerror = () => img.remove();
    const dl = el('dl', 'mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3'), num = (v) => (v == null ? null : Number(v).toLocaleString(loc, { maximumFractionDigits: 2 }));
    const row = (a, b) => b != null && b !== '' && dl.append(el('div', '', el('dt', 'text-sm text-slate', a), el('dd', 'font-semibold', b)));
    row(t('Formula', 'Fórmula'), m.MolecularFormula); row(t('Molar mass', 'Massa molar'), `${num(m.MolecularWeight)} g/mol`); row(t('XLogP (calculated)', 'XLogP (calculado)'), num(m.XLogP)); row(t('Polar surface area', 'Área polar'), m.TPSA == null ? null : `${num(m.TPSA)} Å²`); row(t('H donors / acceptors', 'Doadores / aceptores de H'), `${m.HBondDonorCount} / ${m.HBondAcceptorCount}`);
    row(t('Highest phase in ChEMBL', 'Fase máxima no ChEMBL'), m.phase === 4 ? t('Approved', 'Aprovado') + (m.first ? ` (${m.first})` : '') : m.phase > 0 ? t('Phase ', 'Fase ') + num(m.phase) : null);
    const src = el('p', 'mt-4 flex flex-wrap gap-x-5 text-sm', link(`https://pubchem.ncbi.nlm.nih.gov/compound/${m.CID}`, `PubChem CID ${m.CID}`), m.chembl ? link(`https://www.ebi.ac.uk/chembl/explore/compound/${m.chembl}`, m.chembl) : null);
    return el('section', 'mb-10 flex flex-wrap gap-6 rounded-2xl bg-ice p-6', img, el('div', 'min-w-0 flex-1 basis-72', el('h3', 'text-2xl font-bold', m.Title), dl, m.action?.length ? el('p', 'mt-4', el('b', '', t('Mechanism: ', 'Mecanismo: ')), m.action.join('; ')) : null, src));
  };
  const merge = (lists) => {
    const all = [], by = new Map();
    for (let i = 0; lists.some((l) => l[1][i]); i++) for (const [k, l] of lists) {
      const x = l[i]; if (!x?.title) continue; const title = strip(x.title).replace(/\.$/, ''), a = x.doi && 'd' + x.doi, b = 't' + plain(title).replace(/\W/g, '').slice(0, 120), twin = by.get(b), old = (a && by.get(a)) || (twin && (!a || !twin.doi || (b.length > 40 && Math.abs((twin.year || 0) - (x.year || 0)) < 2)) ? twin : null);
      if (old) { old.bases.add(k); old.open ||= x.open; old.text ||= strip(x.text); old.doi ||= x.doi; old.score += 1 / (i + 5); if (a) by.set(a, old); continue; }
      const n = { ...x, title, text: strip(x.text), bases: new Set([k]), score: 1 / (i + 5) }; all.push(n); if (a) by.set(a, n); by.set(b, n);
    }
    return all.sort((a, b) => b.score - a.score); // papers high up in several databases come first
  };
  const item = (x) => {
    const text = x.text ? el('p', 'mt-2 leading-relaxed text-slate', x.text.length > 280 ? x.text.slice(0, 280).replace(/\s\S*$/, '') + '…' : x.text) : null;
    return el('li', 'border-t border-line py-6', el('h3', 'text-xl font-bold leading-snug', link(x.doi ? `https://doi.org/${x.doi}` : x.url || '', x.title, 'hover:underline')), el('p', 'mt-1 text-sm text-slate', [x.by, strip(x.in), x.year].filter(Boolean).join(' · ')), text,
      el('p', 'mt-3 flex flex-wrap gap-2', ...[...x.bases].map((k) => el('span', 'tag', BASES[k][0])), x.open ? el('span', 'adtag', t('Open access', 'Acesso aberto')) : null));
  };
  let run = 0;
  const search = async (ev) => {
    ev?.preventDefault(); const raw = f.elements.sci.value.replace(/["():[\]{}\\/^~*?!+|&]/g, ' ').replace(/\s+/g, ' ').trim(); if (!raw) { f.elements.sci.focus(); return; }
    const me = ++run, year = f.elements.since.value ? new Date().getFullYear() - Number(f.elements.since.value) : 0, btn = f.querySelector('button[type=submit]');
    const keys = Object.keys(BASES), state = el('p', 'text-lg font-semibold', t('Searching the databases…', 'Consultando as bases…')); state.setAttribute('role', 'status'); out.replaceChildren(state); btn.disabled = true;
    const q = await english(raw), mol = molecule(q).catch(() => null), rs = await Promise.allSettled(keys.map((k) => BASES[k][1](q, year, raw))); if (me !== run) return; btn.disabled = false;
    const bad = keys.filter((_, i) => rs[i].status === 'rejected'), good = keys.map((k, i) => [k, rs[i].value]).filter(([, l]) => l), all = merge(good).filter((x) => !year || !x.year || x.year >= year);
    state.textContent = bad.length === keys.length ? t('The databases did not answer. Try again in a moment.', 'As bases não responderam. Tente de novo em instantes.') : all.length ? t(`${all.length} papers found`, `${all.length} ${all.length === 1 ? 'artigo encontrado' : 'artigos encontrados'}`) : t('Nothing found. Try fewer words or the name in English.', 'Nada encontrado. Tente menos palavras ou o nome em inglês.');
    if (q !== raw) out.append(el('p', 'mt-1 text-slate', t('Searched in English as: ', 'Buscamos em inglês como: '), el('b', '', q)));
    if (bad.length && bad.length < keys.length) out.append(el('p', 'mt-1 text-slate', t('No answer now from: ', 'Sem resposta agora: '), bad.map((k) => BASES[k][0]).join(', ') + '.'));
    out.append(el('div', 'mt-6 flex flex-wrap items-center gap-3', el('p', 'font-semibold', t('Open this search in:', 'Abrir esta busca em:')), ...DIRECT.map(([n, u]) => link(u(e(raw)), n, 'btn-line bg-white'))));
    const spot = el('div', 'mt-6'); out.append(spot); mol.then((m) => { if (m && me === run) spot.append(card(m)); });
    if (all.length) {
      const on = new Set(good.map(([k]) => k)), list = el('ul'), more = el('button', 'btn-line mt-4', t('Show more', 'Mostrar mais')), order = el('select'); more.type = 'button'; let n = 10;
      order.append(new Option(t('Relevance', 'Relevância'), 'r'), new Option(t('Newest first', 'Mais recentes'), 'n'));
      const paint = () => { let l = all.filter((x) => [...x.bases].some((k) => on.has(k))); if (order.value === 'n') l = [...l].sort((a, b) => (b.year || 0) - (a.year || 0)); list.replaceChildren(...l.slice(0, n).map(item)); more.style.display = l.length > n ? '' : 'none'; };
      const boxes = good.map(([k]) => { const i = el('input', 'size-5 accent-[#1766e8]'); i.type = 'checkbox'; i.checked = true; i.addEventListener('change', () => { i.checked ? on.add(k) : on.delete(k); paint(); }); return el('label', 'flex min-h-11 items-center gap-3', i, `${BASES[k][0]} (${all.filter((x) => x.bases.has(k)).length})`); });
      const field = el('label', 'field', t('Order', 'Ordem'), order), set = el('fieldset', 'flex flex-wrap items-center gap-x-6', el('legend', 'text-[15px] font-semibold', t('Show results from', 'Mostrar resultados de')), ...boxes);
      order.addEventListener('change', paint); more.addEventListener('click', () => { n += 15; paint(); }); out.append(el('div', 'mb-4 flex flex-wrap items-end justify-between gap-6', set, field), list, more); paint();
    }
    out.append(el('div', 'mt-10', el('h3', 'text-lg font-bold', t('Continue in other databases', 'Continue em outras bases')), el('p', 'mt-2 flex flex-wrap gap-x-6 gap-y-3', ...MORE.map(([n, u]) => link(u(e(n === 'BDTD' ? raw : q)), n)))));
  };
  const asked = new URLSearchParams(location.search).get('q'); if (asked) { f.elements.sci.value = asked.slice(0, 120); search(); } // links such as ?q=metformina
  f.addEventListener('submit', search); for (const b of document.querySelectorAll('[data-sci]')) b.addEventListener('click', () => { f.elements.sci.value = b.dataset.sci; search(); });
})();
