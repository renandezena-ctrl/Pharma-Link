// Builds the GitHub Pages copy of the site in ./pages, from 'npm run build' plus the files in content/.
// GitHub Pages has no server: visits are counted by GoatCounter and the advertising form goes through Web3Forms (scripts/services.mjs), and /admin does not exist here.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import articles from '../content/articles.mjs';
import { services } from './services.mjs';
const root = new URL('..', import.meta.url).pathname, out = root + 'pages/', from = 'http://localhost:3105';
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? 'renandezena-ctrl/Pharma-Link').split('/');
const site = (process.env.PAGES_URL ?? `https://${owner.toLowerCase()}.github.io/${repo}`).replace(/\/$/, ''), base = new URL(site + '/').pathname;
const ver = Date.now().toString(36); // new address for the scripts on every build, so that browsers do not keep an old copy
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out + 'static/media', { recursive: true });

// Stands in for the database while the pages are being written, with the content of the repository.
const rows = articles.map((a) => ({ id: a.slug, image_url: '', author: '', source_name: '', source_url: '', sponsor_name: '', status: 'published', updated_at: a.published_at, ...a })).sort((a, b) => b.published_at.localeCompare(a.published_at));
const data = http.createServer((q, r) => {
  const u = new URL(q.url, from), slug = u.searchParams.get('slug')?.slice(3), day = u.searchParams.get('published_at')?.slice(4) ?? '9';
  r.setHeader('content-type', 'application/json');
  r.end(JSON.stringify(u.pathname.endsWith('/articles') ? rows.filter((a) => (!slug || a.slug === slug) && a.published_at <= day) : []));
}).listen(3198);
const app = spawn('node', ['node_modules/next/dist/bin/next', 'start', '-p', '3105'], { cwd: root, stdio: 'ignore', env: { ...process.env, SITE_URL: site, SUPABASE_URL: 'http://localhost:3198', SUPABASE_SECRET_KEY: 'none', NEWS_PER_PAGE: '100000' } });
try {
  for (let i = 0; ; i++) { try { await fetch(from + '/robots.txt'); break; } catch (e) { if (i > 80) throw e; await new Promise((r) => setTimeout(r, 250)); } }
  const get = async (p) => (await fetch(from + p)).text(), map = await get('/sitemap.xml'), slash = (p) => (p.endsWith('/') ? p : p + '/');
  const urls = [...map.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].slice(site.length) || '/'), known = new Set(urls), css = new Set();
  if (urls.length < 28) throw Error('sitemap is incomplete');
  const media = (f) => fs.copyFileSync(`${root}.next/static/media/${f}`, `${out}static/media/${f}`);
  const page = (h, up, u) => {
    const pt = u.startsWith('/pt'), tool = { '/radar-regulatorio': 'radar', '/avalia-patentes': 'patentes', '/prospecta-ifa': 'ifa' }[u.replace(/^\/pt/, '')];
    h = h.replace(/<script\b(?![^>]*application\/(?:ld\+)?json)[^>]*>[\s\S]*?<\/script>/g, '').replace(/<link[^>]+rel="(?:preload|modulepreload)"[^>]*>/g, '');
    h = h.replace(/\/_next\/static\/(chunks|media)\/([\w.~-]+)(\?[^"')]*)?/g, (_, d, f) => { if (d === 'chunks') { css.add(f); return `${up}static/${f}`; } media(f); return `${up}static/media/${f}`; });
    h = h.replace(/href="(\/[^"]*)"/g, (_, x) => { const [p, q = ''] = x.split(/(?=[#?])/); return known.has(p) ? `href="${up}${slash(p).slice(1) || (up ? '' : './')}${q}"` : `href="${up}${x.slice(1)}"`; });
    h = h.replace(/(href="[^"]*apps\/\w+\/style\.css)"/g, `$1?v=${ver}"`);
    // Canonical and language links are absolute; folders on GitHub Pages end with a slash.
    h = h.replaceAll(/(<link[^>]+rel="(?:canonical|alternate)"[^>]+href=")([^"]+)"/g, (m, a, x) => (x.startsWith(site) ? `${a}${slash(x)}"` : m));
    // The counter goes last, so that PL_GC exists only after it: static.js is added before it and waits for the page to load.
    return services(h.replace('</body>', `<script>window.PL_BASE='${up}'</script><script src="${up}static.js?v=${ver}"></script>${tool ? `<script src="${up}apps/platform.js?v=${ver}"></script><script src="${up}apps/${tool}/app.js?v=${ver}"></script>` : u.replace(/^\/pt/, '') === '/scientific-search' ? `<script src="${up}apps/pesquisa.js?v=${ver}"></script>` : u.replace(/^\/pt/, '') === '/pre-formulation/anmat' ? `<script src="${up}apps/anmat.js?v=${ver}"></script>` : ''}</body>`).replace('<html ', `<html data-pt="${pt ? 1 : 0}" `), u);
  };
  const write = (p, h) => { fs.mkdirSync(out + p, { recursive: true }); fs.writeFileSync(`${out}${p}index.html`, h); };
  for (const u of urls) { const p = slash(u).slice(1); write(p, page(await get(u), '../'.repeat(p.split('/').length - 1), u)); }
  const lost = '<section class="band"><div class="wrap"><h1 class="h1">Page not found</h1><p class="lead mt-4">The address may have changed. <span lang="pt-BR">O endereço pode ter mudado.</span></p><p class="mt-8 flex flex-wrap gap-3"><a class="btn" href="/">Back to home</a><a class="btn-line" href="/pt" lang="pt-BR">Voltar ao início</a></p></div></section>';
  fs.writeFileSync(out + '404.html', page((await get('/terms')).replace(/(<main[^>]*>)[\s\S]*<\/main>/, `$1${lost}</main>`).replace(/<title>.*?<\/title>/, '<title>Page not found | PHARMA LINK</title><meta name="robots" content="noindex">').replace(/<link[^>]+rel="(?:canonical|alternate)"[^>]*>/g, ''), base, '/404'));
  for (const [a, b] of [['home/', '../'], ['pt/home/', '../']]) write(a, `<!DOCTYPE html><title>PHARMA LINK</title><meta http-equiv="refresh" content="0;url=${b}"><a href="${b}">PHARMA LINK</a>`);
  for (const f of css) fs.writeFileSync(`${out}static/${f}`, fs.readFileSync(`${root}.next/static/chunks/${f}`, 'utf8').replace(/url\(["']?[^)"']*?media\/([\w.~-]+)["']?\)/g, (_, m) => { media(m); return `url(media/${m})`; }));
  fs.cpSync(root + 'public', out, { recursive: true, filter: (f) => !f.endsWith('_headers') });
  for (const t of ['patentes', 'ifa']) { const f = `${out}apps/${t}/app.js`, s = fs.readFileSync(f, 'utf8'), n = s.replaceAll(`'/apps/${t}/'`, `window.PL_BASE+'apps/${t}/'`); if (n === s) throw Error('data path not found in ' + t); fs.writeFileSync(f, n); }
  fs.copyFileSync(root + 'src/app/icon.svg', out + 'icon.svg');
  fs.copyFileSync(root + 'scripts/github-pages-client.js', out + 'static.js');
  fs.writeFileSync(out + 'sitemap.xml', map.replace(/(<loc>|href=")([^<"]+)/g, (m, a, x) => (x.startsWith(site) ? a + slash(x) : m)));
  fs.writeFileSync(out + 'robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`); fs.writeFileSync(out + '.nojekyll', '');
  console.log(`${urls.length} pages for ${site}`);
} finally { app.kill(); data.close(); data.closeAllConnections(); }
