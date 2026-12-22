'use client';
import { useCallback, useEffect, useState } from 'react';
import { TABLES, type Field } from '@/lib/admin-tables';
import { CATEGORIES } from '@/lib/taxonomy';

type Row = Record<string, any>;
const say = (f: Field[], k: string, v: any) => f.find((x) => x.k === k)?.opts?.find(([id]) => id === String(v))?.[1] ?? (k === 'created_at' ? new Date(v).toLocaleString('pt-BR') : String(v ?? ''));
const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);

export default function Admin({ signed, ready, mail }: { signed: boolean; ready: boolean; mail: boolean }) {
  const [on, setOn] = useState(signed), [tab, setTab] = useState('ad_requests');
  if (!on) return <Login ready={ready} done={() => setOn(true)} />;
  return (
    <div className="mx-auto max-w-6xl p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold">Administração do PHARMA LINK</h1>
        <div className="flex gap-2"><a className="btn-line" href="/">Ver o site</a>
          <button className="btn-line" onClick={async () => { await fetch('/api/admin/session', { method: 'DELETE' }); setOn(false); }}>Sair</button></div>
      </div>
      {!mail && <p className="mt-4 rounded-lg bg-white p-3 text-sm">O aviso por e-mail está desligado. Pedidos e mensagens aparecem aqui. Para ativar, configure ADMIN_EMAIL, RESEND_API_KEY e MAIL_FROM.</p>}
      <div className="my-6 flex flex-wrap gap-2">{Object.entries(TABLES).map(([k, t]) => <button key={k} aria-pressed={k === tab} onClick={() => setTab(k)} className={k === tab ? 'btn' : 'btn-line'}>{t.l}</button>)}</div>
      <Data key={tab} table={tab} out={() => setOn(false)} />
    </div>
  );
}

function Login({ ready, done }: { ready: boolean; done: () => void }) {
  const [msg, setMsg] = useState('');
  return (
    <form className="mx-auto mt-24 grid max-w-sm gap-4 rounded-2xl bg-white p-8" onSubmit={async (e) => {
      e.preventDefault();
      const r = await fetch('/api/admin/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: new FormData(e.currentTarget).get('password') }) });
      if (r.ok) done(); else setMsg(r.status === 401 ? 'Senha incorreta.' : r.status === 429 ? 'Muitas tentativas. Aguarde 15 minutos.' : 'O painel ainda não está configurado ou o banco não respondeu.');
    }}>
      <h1 className="font-display text-xl font-bold">Administração</h1>
      {!ready && <p className="text-sm">Configure SUPABASE_URL, SUPABASE_SECRET_KEY e ADMIN_PASSWORD (12 caracteres ou mais) para usar o painel.</p>}
      <label className="field">Senha<input name="password" type="password" autoComplete="current-password" required /></label>
      <button className="btn justify-center">Entrar</button><p role="alert" className="text-sm text-red-700">{msg}</p>
    </form>
  );
}

function Data({ table, out }: { table: string; out: () => void }) {
  const def = TABLES[table], [rows, setRows] = useState<Row[] | null>(null), [ed, setEd] = useState<Row | null>(null), [msg, setMsg] = useState(''), [q, setQ] = useState('');
  const load = useCallback(async () => {
    const r = await fetch(`/api/admin/data/${table}`);
    if (r.status === 401) return out();
    if (r.ok) setRows(await r.json()); else { setRows([]); setMsg('O banco de dados não respondeu.'); }
  }, [table, out]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);
  if (ed) return <Edit table={table} row={ed} close={(m) => { setEd(null); if (m) { setMsg(m); load(); } }} />;
  const list = (rows ?? []).filter((r) => !q || JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="field grow">Buscar<input type="search" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        {def.create && <button className="btn" onClick={() => setEd({})}>Novo registro</button>}
      </div>
      {table === 'articles' && <Import done={(m) => { setMsg(m); load(); }} />}
      <p role="status" className="my-3 text-sm">{msg}</p>
      {rows === null ? <p>Carregando…</p> : !list.length ? <p className="rounded-xl bg-white p-8">Nada por aqui ainda.</p> : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl bg-white">{list.map((r) => (
          <li key={r.id}><button className="grid w-full gap-1 p-4 text-left hover:bg-mist" onClick={() => setEd(r)}>
            <b>{r[def.title]}</b><span className="text-sm text-slate">{def.sub.map((k) => say(def.fields, k, r[k])).filter(Boolean).join(' · ')}</span></button></li>))}</ul>)}
    </div>
  );
}

function Import({ done }: { done: (m: string) => void }) {
  const [busy, setBusy] = useState(false);
  return (
    <form className="mt-4 flex flex-wrap items-end gap-3 rounded-xl bg-white p-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const f = Object.fromEntries(new FormData(e.currentTarget)), r = await fetch('/api/admin/import', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...f, source: 'pubmed' }) }), d = await r.json();
      setBusy(false); done(r.ok ? `${d.added} importados como rascunho, ${d.repeated} já existiam, ${d.missing} não encontrados. Reescreva o texto com suas palavras antes de publicar.` : 'Não foi possível importar. Confira os números.');
    }}>
      <label className="field grow">Importar do PubMed, por PMID<input name="ids" required placeholder="43093670, 43046425" /></label>
      <label className="field">Tema<select name="category">{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.pt}</option>)}</select></label>
      <button className="btn-line" disabled={busy}>{busy ? 'Importando…' : 'Importar'}</button>
    </form>
  );
}

function Edit({ table, row, close }: { table: string; row: Row; close: (m?: string) => void }) {
  const def = TABLES[table], isNew = !row.id, today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const [v, setV] = useState<Row>(() => Object.fromEntries(def.fields.map((f) => [f.k, row[f.k] ?? (f.type === 'bool' ? false : f.type === 'list' ? [] : f.opts ? f.opts[0][0] : f.type === 'date' && f.req ? today : '')])));
  const [msg, setMsg] = useState(''), [sure, setSure] = useState(false), [busy, setBusy] = useState(false);
  const set = (k: string, x: any) => setV((o) => ({ ...o, [k]: x, ...(isNew && 'slug' in o && k === def.title && (!o.slug || o.slug === slugify(o[k])) ? { slug: slugify(x) } : {}) }));
  return (
    <form className="grid gap-5 rounded-2xl bg-white p-6" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true);
      const r = await fetch(`/api/admin/data/${table}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, _id: row.id }) });
      setBusy(false);
      if (r.ok) close('Salvo.'); else setMsg(r.status === 401 ? 'A sessão terminou. Copie seu texto e entre de novo.' : (await r.json()).error || 'Não foi possível salvar.');
    }}>
      <div className="flex flex-wrap justify-between gap-3"><h2 className="font-display text-xl font-bold">{isNew ? 'Novo registro' : row[def.title]}</h2><button type="button" className="btn-line" onClick={() => close()}>Voltar</button></div>
      <div className="grid gap-4 md:grid-cols-2">{def.fields.map((f) => {
        if (f.type === 'read') return <div key={f.k} className={['description', 'message', 'products'].includes(f.k) ? 'md:col-span-2' : ''}><div className="text-sm text-slate">{f.l}</div><div className="whitespace-pre-wrap break-words">{f.k === 'created_at' ? new Date(row[f.k]).toLocaleString('pt-BR') : Array.isArray(row[f.k]) ? row[f.k].join(', ') : row[f.k] || '—'}</div></div>;
        if (f.type === 'bool') return <label key={f.k} className="flex min-h-11 items-center gap-3 font-medium"><input type="checkbox" className="size-5" checked={v[f.k]} onChange={(e) => set(f.k, e.target.checked)} />{f.l}</label>;
        const p = { required: f.req, value: f.type === 'list' ? undefined : v[f.k] ?? '', onChange: (e: any) => set(f.k, e.target.value) };
        return <label key={f.k} className={`field ${f.type === 'area' ? 'md:col-span-2' : ''}`}>{f.l}
          {f.opts ? <select {...p}>{f.opts.map(([id, l]) => <option key={id} value={id}>{l}</option>)}</select>
            : f.type === 'area' ? <textarea rows={f.k.startsWith('body') ? 12 : 4} {...p} />
            : f.type === 'list' ? <input defaultValue={v[f.k].join(', ')} placeholder="Separe por vírgulas" onChange={(e) => set(f.k, e.target.value.split(',').map((x) => x.trim()).filter(Boolean))} />
            : <input type={f.type === 'date' ? 'date' : 'text'} readOnly={f.k === 'id' && !isNew} {...p} />}
          {f.help && <small className="font-normal text-slate">{f.help}</small>}</label>;
      })}</div>
      <p role="alert" className="text-red-700">{msg}</p>
      <div className="flex flex-wrap gap-3"><button className="btn" disabled={busy}>{busy ? 'Salvando…' : 'Salvar'}</button>
        {!isNew && def.preview && <a className="btn-line" href={def.preview(row)} target="_blank">Abrir a página</a>}
        {!isNew && <button type="button" className="btn-line" onClick={async () => { if (!sure) return setSure(true); const r = await fetch(`/api/admin/data/${table}?id=${encodeURIComponent(row.id)}`, { method: 'DELETE' }); if (r.ok) close('Excluído.'); else setMsg('Não foi possível excluir.'); }}>{sure ? 'Confirmar exclusão' : 'Excluir'}</button>}</div>
    </form>
  );
}
