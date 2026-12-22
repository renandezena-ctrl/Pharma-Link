// Test double for the part of the Supabase REST API this project uses, on top of a real Postgres. Test use only.
import http from 'node:http';
import pg from 'pg';
pg.types.setTypeParser(1082, (v) => v); pg.types.setTypeParser(20, Number);
const pool = new pg.Pool({ connectionString: process.env.TEST_DATABASE_URL }), id = (s) => { if (!/^[a-z_]+$/.test(s)) throw Error('bad name'); return `"${s}"`; };
export const KEY = 'sb_secret_test';
const OPS = { eq: '=', lte: '<=' };
export const start = (port) => new Promise((ok) => { const s = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), send = (c, b) => { res.writeHead(c, { 'content-type': 'application/json' }); res.end(b == null ? '' : JSON.stringify(b)); };
  let raw = ''; for await (const c of req) raw += c;
  if (u.pathname === '/mail') { mails.push(JSON.parse(raw)); return send(200, { id: '1' }); }
  if (req.headers.apikey !== KEY) return send(401, { message: 'bad key' });
  const c = await pool.connect();
  try {
    await c.query('begin; set local role service_role');
    const p = u.pathname.replace('/rest/v1/', ''), b = raw ? JSON.parse(raw) : {}, a = []; let out;
    if (p.startsWith('rpc/')) { const k = Object.keys(b); out = (await c.query(`select ${id(p.slice(4))}(${k.map((x, i) => `${id(x)} => $${i + 1}`)}) r`, Object.values(b))).rows[0].r; if (out === '') out = null; }
    else {
      const w = [...u.searchParams].filter(([k]) => !['order', 'limit', 'select'].includes(k)).map(([k, v]) => { const i = v.indexOf('.'); a.push(v.slice(i + 1)); return `${id(k)}::text ${OPS[v.slice(0, i)]} $${a.length}`; }), where = w.length ? ` where ${w.join(' and ')}` : '', t = id(p);
      if (req.method === 'GET') { const o = u.searchParams.get('order'), s = u.searchParams.get('select'); out = (await c.query(`select ${s ? s.split(',').map(id) : '*'} from ${t}${where}${o ? ' order by ' + o.split(',').map((x) => { const [k, d] = x.split('.'); return `${id(k)} ${d === 'desc' ? 'desc' : 'asc'}`; }) : ''} limit ${+u.searchParams.get('limit') || 1000}`, a)).rows; }
      if (req.method === 'POST') { const k = Object.keys(b); out = (await c.query(`insert into ${t} (${k.map(id)}) values (${k.map((_, i) => `$${i + 1}`)}) returning *`, Object.values(b))).rows; }
      if (req.method === 'PATCH') { const n = a.length, k = Object.keys(b); out = (await c.query(`update ${t} set ${k.map((x, i) => `${id(x)} = $${n + i + 1}`)}${where} returning *`, [...a, ...Object.values(b)])).rows; }
      if (req.method === 'DELETE') { if (!where) throw Error('no filter'); await c.query(`delete from ${t}${where}`, a); }
    }
    await c.query('commit'); send(req.method === 'DELETE' ? 204 : 200, out);
  } catch (e) { await c.query('rollback'); send(400, { message: e.message, code: e.code }); } finally { c.release(); }
}).listen(port, () => ok(s)); });
export const mails = [], sql = (q, v) => pool.query(q, v).then((r) => r.rows), end = () => pool.end();
