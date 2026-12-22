'use client';
import { useRef, useState } from 'react';
import { L, type Lang } from '@/lib/i18n';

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
