'use client';
import { useRef, useState } from 'react';
import { L, type Lang } from '@/lib/i18n';
import { INTERESTS, SEGMENTS } from '@/lib/taxonomy';

function useSend(url: string, lang: Lang) {
  const [state, set] = useState<'idle' | 'busy' | 'ok'>('idle'), [msg, setMsg] = useState(''), [bad, setBad] = useState<string[]>([]), ref = useRef<HTMLFormElement>(null);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); set('busy'); setMsg(''); setBad([]);
    const f = new FormData(e.currentTarget), data = { ...Object.fromEntries(f), interests: f.getAll('interests'), lang };
    try {
      const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }), d = await r.json();
      if (r.ok) return set('ok');
      if (d.error === 'fields') { setBad(d.fields); setMsg(L(lang, 'Please check the highlighted fields.', 'Confira os campos destacados.')); requestAnimationFrame(() => (ref.current?.querySelector(`[name="${d.fields[0]}"]`) as HTMLElement)?.focus()); }
      else setMsg(r.status === 429 ? L(lang, 'Too many requests from this connection. Try again in an hour.', 'Muitos envios desta conexão. Tente de novo em uma hora.') : L(lang, 'We could not store your message. Nothing was sent. Please try again later.', 'Não foi possível gravar sua mensagem. Nada foi enviado. Tente mais tarde.'));
    } catch { setMsg(L(lang, 'No connection. Your text is still here, so try again.', 'Sem conexão. Seu texto continua aqui, tente de novo.')); }
    set('idle');
  };
  return { state, msg, bad, submit, ref };
}
const Trap = () => <div className="absolute -left-[9999px]" aria-hidden="true"><label>Fax<input name="fax" tabIndex={-1} autoComplete="off" /></label></div>;
const Done = ({ children }: { children: React.ReactNode }) => <div role="status" className="rounded-2xl bg-ice p-8 text-lg">{children}</div>;

export function AdForm({ lang }: { lang: Lang }) {
  const { state, msg, bad, submit, ref } = useSend('/api/advertise', lang), t = (en: string, pt: string) => L(lang, en, pt), x = (n: string) => ({ name: n, 'aria-invalid': bad.includes(n) || undefined });
  if (state === 'ok') return <Done><h2 className="text-2xl font-bold">{t('Request received', 'Pedido recebido')}</h2><p className="mt-2">{t('It is stored and will be answered at the e-mail you gave.', 'Ele foi gravado e será respondido no e-mail informado.')}</p></Done>;
  return (
    <form ref={ref} onSubmit={submit} className="relative grid gap-5 sm:grid-cols-2" noValidate={false}>
      <Trap />
      <label className="field">{t('Company Name', 'Nome da empresa')}<input {...x('company_name')} required maxLength={160} autoComplete="organization" /></label>
      <label className="field">{t('Country', 'País')}<input {...x('country')} required maxLength={80} autoComplete="country-name" /></label>
      <label className="field">{t('Contact Person', 'Pessoa de contato')}<input {...x('contact_person')} required maxLength={120} autoComplete="name" /></label>
      <label className="field">{t('Corporate Email', 'E-mail corporativo')}<input {...x('email')} type="email" required maxLength={200} autoComplete="email" /></label>
      <label className="field">{t('Company Website (optional)', 'Site da empresa (opcional)')}<input {...x('website')} type="url" maxLength={300} placeholder="https://" /></label>
      <label className="field">{t('Business Segment', 'Segmento')}<select {...x('segment')} required defaultValue=""><option value="" disabled>{t('Choose', 'Escolha')}</option>{SEGMENTS.map((s) => <option key={s.id} value={s.id}>{s[lang]}</option>)}</select></label>
      <label className="field sm:col-span-2">{t('Products or Services', 'Produtos ou serviços')}<input {...x('products')} required maxLength={1000} /></label>
      <fieldset className="sm:col-span-2"><legend className="text-[15px] font-semibold">{t('Advertising Interest', 'Interesse em publicidade')}</legend>
        <div className={`mt-2 grid gap-x-6 rounded-lg sm:grid-cols-2 lg:grid-cols-3 ${bad.includes('interests') ? 'border-2 border-red-700 p-3' : ''}`}>{INTERESTS.map((i) => <label key={i.id} className="flex min-h-11 items-center gap-3"><input type="checkbox" name="interests" value={i.id} className="size-5 accent-[#1766e8]" />{i[lang]}</label>)}</div></fieldset>
      <label className="field sm:col-span-2">{t('Campaign Description (optional)', 'Descrição da campanha (opcional)')}<textarea {...x('description')} rows={5} maxLength={4000} /></label>
      <p className="text-sm text-slate sm:col-span-2">{t('We use this information only to answer your request.', 'Usamos estas informações só para responder ao seu pedido.')} <a className="link" href={lang === 'pt' ? '/pt/privacy' : '/privacy'}>{t('Privacy Policy', 'Política de Privacidade')}</a></p>
      <div className="sm:col-span-2"><button className="btn" disabled={state === 'busy'}>{state === 'busy' ? t('SENDING…', 'ENVIANDO…') : t('SUBMIT ADVERTISING REQUEST', 'ENVIAR PEDIDO DE PUBLICIDADE')}</button><p role="alert" className="mt-3 font-semibold text-red-700">{msg}</p></div>
    </form>
  );
}
export function ContactForm({ lang }: { lang: Lang }) {
  const { state, msg, bad, submit, ref } = useSend('/api/contact', lang), t = (en: string, pt: string) => L(lang, en, pt), x = (n: string) => ({ name: n, 'aria-invalid': bad.includes(n) || undefined });
  if (state === 'ok') return <Done><h2 className="text-2xl font-bold">{t('Message received', 'Mensagem recebida')}</h2><p className="mt-2">{t('It is stored and will be answered by e-mail.', 'Ela foi gravada e será respondida por e-mail.')}</p></Done>;
  return (
    <form ref={ref} onSubmit={submit} className="relative grid gap-5 sm:grid-cols-2">
      <Trap />
      <label className="field">{t('Name', 'Nome')}<input {...x('name')} required maxLength={120} autoComplete="name" /></label>
      <label className="field">E-mail<input {...x('email')} type="email" required maxLength={200} autoComplete="email" /></label>
      <label className="field sm:col-span-2">{t('Subject (optional)', 'Assunto (opcional)')}<input {...x('subject')} maxLength={160} /></label>
      <label className="field sm:col-span-2">{t('Message', 'Mensagem')}<textarea {...x('message')} required rows={7} maxLength={5000} /></label>
      <div className="sm:col-span-2"><button className="btn" disabled={state === 'busy'}>{state === 'busy' ? t('Sending…', 'Enviando…') : t('Send message', 'Enviar mensagem')}</button><p role="alert" className="mt-3 font-semibold text-red-700">{msg}</p></div>
    </form>
  );
}
