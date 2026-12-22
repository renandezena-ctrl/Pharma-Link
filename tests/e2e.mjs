// Full check against a production build. See docs/TESTES.md.
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { end, KEY, mails, sql, start } from './rest-shim.mjs';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const PORT = 3100, B = process.env.BASE ?? `http://localhost:${PORT}`, SHOTS = process.env.SHOTS, PW = 'a-long-test-password';
let bad = 0; const ok = (c, m, x = '') => { console.log(c ? 'ok  ' : 'FAIL', m, c ? '' : x); if (!c) bad++; };
await sql('truncate daily_stats, visit_marks, daily_salt, rate_limits, ad_requests, contact_messages, companies, campaigns'); await sql("delete from articles where origin='manual' and slug like 'teste%' or status='draft'");
const rest = await start(3199);
const env = { ...process.env, SITE_URL: B, SUPABASE_URL: 'http://localhost:3199', SUPABASE_SECRET_KEY: KEY, ADMIN_PASSWORD: PW, ADMIN_EMAIL: 'admin@example.com', RESEND_API_KEY: 'k', MAIL_FROM: 'site@example.com', RESEND_API_URL: 'http://localhost:3199/mail', COUNT_TEST_BROWSERS: '1' };
const app = process.env.BASE ? null : spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', PORT], { env, stdio: ['ignore', 'ignore', 'inherit'] });
for (let i = 0; i < 60; i++) { try { await fetch(B + '/robots.txt'); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
const br = await chromium.launch(), errs = [];
const open = async (o = {}) => { const c = await br.newContext({ locale: 'en-US', ...o }); c.setDefaultTimeout(9000); const p = await c.newPage(); p.on('pageerror', (e) => errs.push(p.url() + ' ' + e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(p.url() + ' ' + m.text())); return p; };
const stats = async () => (await fetch(B + '/api/stats')).json(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (p, n, full) => { if (SHOTS) { mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: `${SHOTS}/${n}.png`, fullPage: !!full }); } };
try {
  // ----- audience: from zero, no duplicates, one record per module -----
  const z = await stats(); ok(z.total === 0 && z.unique === 0 && z.since === null, 'counter starts at zero', JSON.stringify(z));
  const p = await open({ viewport: { width: 1440, height: 900 } });
  await p.goto(B); await p.waitForFunction(() => document.querySelector('[data-stat=total]')?.textContent === '1');
  ok(true, 'home shows the first real visit'); await shot(p, 'home', true); await shot(p, 'home-fold');
  for (let i = 0; i < 4; i++) { await p.reload(); await wait(250); }
  let s = await stats(); ok(s.total === 1 && s.unique === 1 && s.today === 1 && s.month === 1, 'refreshing does not add visits', JSON.stringify(s));
  // ----- pages, both languages -----
  const paths = ['/', '/platforms', '/scientific-news', '/scientific-news/ich-q1-stability-step-4', '/industry-partners', '/advertising', '/advertise-with-us', '/contact', '/about', '/statistics', '/privacy', '/terms', '/radar-regulatorio', '/avalia-patentes', '/prospecta-ifa'], titles = new Set();
  for (const l of ['', '/pt']) for (const u of paths) {
    const url = l + (u === '/' && l ? '' : u) || '/', r = await fetch(B + url), h = await r.text(), g = (re) => h.match(re)?.[1];
    const t = g(/<title>(.*?)<\/title>/), can = g(/rel="canonical" href="(.*?)"/), d = g(/name="description" content="(.*?)"/);
    const good = r.status === 200 && t && d && can === (B + url).replace(/\/$/, '') + (url === '/' ? '' : '') && /hrefLang="pt-BR"/i.test(h) && /og:image/.test(h) && h.includes(`<html lang="${l ? 'pt-BR' : 'en'}"`) && (h.match(/<h1/g) ?? []).length === (u === '/avalia-patentes' ? 0 : 1) && !titles.has(t);
    titles.add(t); if (!good && !(can === B + '/' && url === '/')) ok(false, `SEO ${url}`, JSON.stringify({ st: r.status, t, can, d: !!d, h1: (h.match(/<h1/g) ?? []).length }));
  }
  ok(titles.size === 30, '30 pages with their own title', titles.size);
  for (const [a, b] of [['/home', '/'], ['/en/platforms', '/platforms'], ['/pt/home', '/pt']]) { const r = await fetch(B + a, { redirect: 'manual' }); ok(r.status === 308 && new URL(r.headers.get('location'), B).pathname === b, `redirect ${a}`, r.status + r.headers.get('location')); }
  ok((await fetch(B + '/does-not-exist')).status === 404 && (await fetch(B + '/pt/nada')).status === 404 && (await fetch(B + '/scientific-news/none')).status === 404, 'unknown pages answer 404');
  const sm = await (await fetch(B + '/sitemap.xml')).text(), rb = await (await fetch(B + '/robots.txt')).text(); ok(sm.split('<url>').length - 1 === (14 + 8) * 2 && /Sitemap:/.test(rb) && /Disallow: \/admin/.test(rb), 'sitemap and robots', sm.split('<url>').length - 1);
  const hrefs = new Set(); for (const u of ['/', '/pt', '/radar-regulatorio', '/advertising']) for (const m of (await (await fetch(B + u)).text()).matchAll(/href="(\/[^"#]*)"/g)) hrefs.add(m[1]);
  const broken = []; for (const h of hrefs) { const r = await fetch(B + h.replace(/&amp;/g, '&')); if (!r.ok) broken.push(h); } ok(!broken.length, `${hrefs.size} internal links work`, broken.join());
  // ----- navigation and language -----
  await p.goto(B); await p.click('header nav.wrap >> text=Scientific News'); await p.waitForURL('**/scientific-news'); await p.click('header >> text=Português'); await p.waitForURL('**/pt/scientific-news'); ok(await p.locator('h1').innerText() === 'Notícias científicas e da indústria', 'language switch keeps the page'); await shot(p, 'news', true);
  // ----- tools -----
  await p.goto(B + '/radar-regulatorio'); await p.waitForSelector('#list .card'); ok(await p.locator('#list .card').count() === 18 && await p.locator('#radar circle.b').count() === 18, 'radar shows 18 items');
  await p.waitForFunction(() => document.fonts.ready.then(() => true)); await shot(p, 'radar', true);
  await p.click('#add'); await p.fill('#e_t', 'Item de teste'); await p.click('#save'); await p.reload(); await p.waitForSelector('#list .card'); ok(await p.locator('#list .card').count() === 19, 'radar edit survives a reload');
  { const [d] = await Promise.all([p.waitForEvent('download'), p.click('#csv')]); ok(d.suggestedFilename() === 'radar-regulatorio.csv', 'radar CSV'); }
  await p.click('#rest'); ok(await p.locator('#list .card').count() === 18, 'radar edits can be undone');
  await p.route(/ebi\.ac\.uk|clinicaltrials\.gov\/api|openalex\.org|api\.fda\.gov/, async (r) => { const f = await fetch(r.request().url()); await r.fulfill({ status: f.status, headers: { 'content-type': 'application/json', 'access-control-allow-origin': '*' }, body: await f.text() }); });
  await p.goto(B + '/prospecta-ifa'); await p.waitForSelector('#q'); await shot(p, 'ifa', true); await p.fill('#q', 'metformin'); await p.click('#resul button'); await p.waitForSelector('#t-forn'); ok(await p.locator('#t-forn tbody tr').count() > 10, 'API tool lists suppliers');
  await p.click('[data-a=ia]'); await p.waitForSelector('text=Consultar de novo', { timeout: 20000 }); const sig = await p.locator('.box', { hasText: 'Sinais públicos na FDA' }).innerText(); ok(/\d{4}/.test(sig) && !/não respondeu|sem resposta/i.test(sig), 'openFDA recalls and shortages'); if (SHOTS) console.log(sig.slice(0, 700)); if (SHOTS) await p.locator('.box', { hasText: 'Sinais públicos na FDA' }).screenshot({ path: `${SHOTS}/fda.png` });
  await p.locator('#t-forn >> text=Prospectar').first().click(); await p.click('#nav >> text=Meu funil'); await p.waitForSelector('.card'); await p.reload(); await p.waitForSelector('.card'); ok(await p.locator('.board .card').count() === 1, 'supplier pipeline survives a reload');
  await p.click('.card'); await p.click('text=E-mail em inglês'); ok((await p.innerText('#mtxt')).includes('Metformin'), 'inquiry e-mail'); await p.click('dialog >> text=Fechar');
  for (const v of ['empresas', 'oportunidades', 'novidades', 'comparar', 'guia']) { await p.click(`#nav a[href="#${v}"]`); await p.waitForSelector('main h1'); }
  await p.goto(B + '/avalia-patentes'); await p.waitForFunction(() => /\d{3}/.test(document.querySelector('.figs b')?.textContent ?? ''), null, { timeout: 60000 }); await shot(p, 'patentes', true);
  await p.fill('#q', 'semaglutide'); await p.keyboard.press('Enter'); await p.waitForSelector('text=No Brasil, base do INPI'); ok(await p.locator('table .lk').count() > 5, 'INPI search'); await p.click('[data-a=web]'); await p.waitForSelector('.ref', { timeout: 40000 }); const nr = await p.locator('.ref').count(); ok(nr > 15, `live search in open databases (${nr})`); ok(!(await p.locator('text=Sem resposta').count()), 'all open databases answered'); await shot(p, 'patentes-busca', true);
  await p.click('text=Criar avaliação com estes termos'); await p.fill('#a-desc', 'oral composition containing semaglutide; alkyl glycoside absorption enhancer; tablet'); await p.click('dialog button.p'); await p.waitForSelector('text=Separar a descrição'); await p.click('[data-a=sugere]'); await p.waitForSelector('[data-a=analisa]'); await p.click('[data-a=analisa]'); await p.waitForSelector('text=4. Parecer preliminar'); ok(await p.locator('.mx .c2, .mx .c1').count() > 1, 'matrix filled by term comparison'); await shot(p, 'avaliacao', true);
  { const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-a=rel]')]); ok(/avaliacao-.*\.html/.test(d.suggestedFilename()), 'assessment report'); }
  await p.reload(); await p.waitForSelector('text=4. Parecer preliminar'); ok(true, 'assessment survives a reload');
  for (const v of ['brasil', 'vencimentos', 'orange', 'guia']) { await p.click(`#nav a[href="#${v}"]`); await p.waitForSelector('main h1'); } await p.click('#nav a[href="#brasil"]'); await p.check('#b-enc'); await p.waitForFunction(() => !document.body.innerText.includes('Carregando encerrados'), null, { timeout: 30000 }); ok(true, 'closed INPI cases load');
  s = await stats(); ok(s.radar === 1 && s.patents === 1 && s.api === 1 && s.total === 1, 'one access per module, still one visit', JSON.stringify(s));
  ok(!(await sql("select 1 from visit_marks where hash !~ '^[0-9a-f]{64}$'")).length, 'only anonymous marks are stored');
  // ----- forms -----
  await p.goto(B + '/advertise-with-us'); await shot(p, 'form', true); await p.click('text=SUBMIT ADVERTISING REQUEST'); ok(!(await sql('select 1 from ad_requests')).length, 'empty form is not sent');
  for (const [k, v] of Object.entries({ company_name: 'Teste Ltda', country: 'Brazil', contact_person: 'Ana Teste', email: 'ana@example.com', website: 'https://example.com', products: 'HPLC columns', description: "Launch 'x' <b>" })) await p.fill(`form [name=${k}]`, v);
  await p.selectOption('[name=segment]', 'analytical'); await p.click('text=SUBMIT ADVERTISING REQUEST'); await p.waitForSelector('text=Please check the highlighted'); ok(true, 'asks for the advertising interest'); await p.check('[value=equipment_promotion]'); await p.click('text=SUBMIT ADVERTISING REQUEST'); await p.waitForSelector('text=Request received');
  const [ar] = await sql('select * from ad_requests'); ok(ar?.company_name === 'Teste Ltda' && ar.interests[0] === 'equipment_promotion' && mails[0]?.to[0] === 'admin@example.com', 'advertising request stored and e-mailed', JSON.stringify([ar, mails]));
  await p.goto(B + '/pt/contact'); await p.fill('[name=name]', 'Ana'); await p.fill('[name=email]', 'ana@example.com'); await p.fill('[name=message]', 'Olá'); await p.click('text=Enviar mensagem'); await p.waitForSelector('text=Mensagem recebida'); ok((await sql('select 1 from contact_messages')).length === 1 && mails.length === 2, 'contact message stored');
  const post = (u, b, h = {}) => fetch(B + u, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(b) }); let codes = []; for (let i = 0; i < 6; i++) codes.push((await post('/api/contact', { name: 'x', email: 'x@example.com', message: 'x' })).status); ok(codes.includes(429), 'form has a rate limit', codes.join());
  // ----- administration -----
  ok((await fetch(B + '/api/admin/data/ad_requests')).status === 401 && (await post('/api/admin/data/articles', {})).status === 401 && (await fetch(B + '/api/admin/data/articles?id=1', { method: 'DELETE', headers: { cookie: 'pl_admin=9999999999999.aaaa' } })).status === 401 && (await post('/api/admin/import', {})).status === 401, 'administration is closed without the password');
  await p.goto(B + '/admin'); await p.fill('[name=password]', 'wrong'); await p.click('text=Entrar'); await p.waitForSelector('text=Senha incorreta'); await p.fill('[name=password]', PW); await p.click('text=Entrar'); await p.waitForSelector('text=Teste Ltda'); ok(true, 'administrator signs in and sees the request'); await shot(p, 'admin', true);
  const add = async (tab, f) => { await p.click(`button:text-is("${tab}")`); await p.click('text=Novo registro'); for (const [k, v] of Object.entries(f)) { const e = p.getByLabel(k, { exact: true }).or(p.locator(`label:has-text("${k}") >> input,textarea,select`)).first(); (await e.evaluate((x) => x.tagName)) === 'SELECT' ? await e.selectOption(v) : v === true ? await e.check() : await e.fill(v); } await p.click('button:text-is("Salvar")'); await p.waitForSelector('text=Salvo.', { timeout: 5000 }).catch(async () => ok(false, tab, await p.innerText('[role=alert]'))); };
  await add('Notícias e artigos', { 'Título em inglês': 'Teste sponsored', Tipo: 'sponsored', Patrocinador: 'Teste Ltda', Situação: 'published', 'Texto em inglês': 'One.\n\nTwo <script>.' }); await add('Empresas', { Nome: 'Teste Ltda', 'País, em inglês': 'Brazil', Produtos: 'HPLC columns, Vials', Situação: 'published', 'Em destaque': true }); await add('Campanhas', { 'Nome interno': 'c1', Anunciante: 'Teste Ltda', 'Título em inglês': 'New columns', 'Link de destino': 'https://example.com', Situação: 'active', 'Onde aparece': 'radar' });
  if (!process.env.BASE) {
    const sp = await (await fetch(B + '/scientific-news/teste-sponsored')).text(); ok(sp.includes('Content paid for by') && sp.includes('Two &lt;script&gt;'), 'sponsored article is labelled as advertising');
    const rd = await (await fetch(B + '/radar-regulatorio')).text(); ok(rd.includes('New columns') && rd.includes('pl-tag'), 'platform banner appears with its label');
    const dir = await (await fetch(B + '/industry-partners?country=Brazil&offer=products:Vials')).text(), no = await (await fetch(B + '/industry-partners?country=Chile')).text(); ok(dir.includes('/industry-partners/teste-ltda') && !no.includes('/industry-partners/teste-ltda') && (await fetch(B + '/industry-partners/teste-ltda')).ok, 'directory filters and company page');
  }
  await p.click('button:text-is("Notícias e artigos")'); await p.fill('[name=ids]', '40000001 43046425'); await p.click('button:text-is("Importar")'); await p.waitForSelector('text=importados como rascunho'); ok(true, 'PubMed import: ' + (await p.innerText('[role=status]')));
  // ----- phone -----
  for (const [n, u] of [['m-home', '/pt'], ['m-radar', '/pt/radar-regulatorio'], ['m-patentes', '/avalia-patentes'], ['m-ifa', '/pt/prospecta-ifa'], ['m-news', '/scientific-news'], ['m-form', '/advertise-with-us'], ['m-stats', '/statistics'], ['m-ads', '/advertising'], ['m-dir', '/industry-partners']]) { const m = await open({ ...devices['iPhone 13'], locale: 'pt-BR' }); await m.goto(B + u); await wait(700); const over = await m.evaluate(() => document.documentElement.scrollWidth - innerWidth); ok(over <= 0, `no sideways scroll on a phone: ${u}`, over); await shot(m, n, ['m-home', 'm-form'].includes(n)); if (n === 'm-home') { await m.click('summary:text("Menu")'); await shot(m, 'm-menu'); await m.click('header details nav >> text=Contato'); await m.waitForURL('**/pt/contact'); ok(true, 'phone menu works'); } await m.context().close(); }
  s = await stats(); ok(s.total === 2 && s.unique === 2, 'a second device is a second visitor', JSON.stringify(s));
  // ----- persistence and failure -----
  await sql("update visit_marks set last_seen = now() - interval '31 minutes'"); await p.goto(B); await wait(500); s = await stats(); ok(s.total === 3 && s.unique === 2, 'returning after 30 minutes is a new visit, not a new person', JSON.stringify(s));
  await sql("insert into daily_stats values (site_day() - 40, 'visits', 7)"); const hd = await (await fetch(B + '/api/history')).json(), hm = await (await fetch(B + '/api/history?unit=month')).json(); ok(hd.length === 30 && hd.at(-1).visits === 3 && hm.length === 12 && hm.reduce((a, x) => a + x.visits, 0) === 10, 'history by day and month', JSON.stringify(hm)); await p.goto(B + '/statistics'); await p.waitForSelector('text=See as a table'); await shot(p, 'stats', true);
  await new Promise((r) => { rest.close(r); rest.closeAllConnections(); }); const q = await open(); await q.goto(B); await q.waitForSelector('text=not available right now'); ok(await q.locator('[data-stat=total]').innerText() === '—' && (await fetch(B + '/avalia-patentes')).ok, 'without the database: no invented number, tools still open');
  const real = errs.filter((e) => !/status of (401|422|429|502|503)/.test(e)); ok(!real.length, 'no browser errors', '\n' + [...new Set(real)].slice(0, 8).join('\n'));
} catch (e) { ok(false, 'stopped', e.stack); } finally { await br.close(); app?.kill(); await end(); }
console.log(bad ? `${bad} FAILED` : 'ALL PASSED'); process.exit(bad ? 1 : 0);
