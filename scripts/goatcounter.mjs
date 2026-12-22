// Visit counting on GitHub Pages, by goatcounter.com. Leave the code empty to turn it off.
export const code = 'pharmalink';
const swap = [
  [/To avoid counting you twice,[\s\S]*?totals per day\./, 'We count visits with GoatCounter, an outside service that uses no cookies and stores nothing in your browser. It receives your IP address only to estimate your location and to avoid counting you twice, keeps that in memory for up to 8 hours and does not store the address. What remains are totals by page, with the referring site, browser, system, language, screen size and approximate location.', 'privacy', 0],
  [/Para não contar você duas vezes,[\s\S]*?totais por dia\./, 'Contamos as visitas com o GoatCounter, um serviço externo que não usa cookies nem grava nada no seu navegador. Ele recebe seu endereço IP só para estimar sua localização e não contar você duas vezes, mantém essa informação na memória por até 8 horas e não armazena o endereço. O que permanece são totais por página, com site de origem, navegador, sistema, idioma, tamanho de tela e localização aproximada.', 'privacy', 1],
  [/A visit ends after 30 minutes[\s\S]*?follow Brasília time\./, 'We count page views with GoatCounter. Opening the same page again within 8 hours usually does not add another one, and each different page counts separately. New views can take up to four hours to appear here. We use no cookies for this and keep no IP address.', 'statistics', 0],
  [/Uma visita termina após 30 minutos[\s\S]*?horário de Brasília\./, 'Contamos os acessos às páginas com o GoatCounter. Abrir a mesma página de novo em até 8 horas normalmente não soma outro acesso, e cada página diferente conta à parte. Os acessos novos podem levar até quatro horas para aparecer aqui. Não usamos cookies para isso nem guardamos o endereço IP.', 'statistics', 1],
];
const labels = [['Total Website Visits', 'Total Page Views'], ['Today&#x27;s Visits', 'Views Today'], ['Monthly Visits', 'Views This Month'], ['Total de visitas ao site', 'Total de acessos às páginas'], ['Visitas hoje', 'Acessos hoje'], ['Visitas no mês', 'Acessos no mês']];
export function counter(h, u) {
  if (!code) return h;
  const pt = u.startsWith('/pt') ? 1 : 0, p = u.replace(/^\/pt/, '').slice(1);
  for (const [a, b, page, l] of swap) if (page === p && l === pt) { if (!a.test(h)) throw Error('text to replace not found in ' + u); h = h.replace(a, b); }
  if (h.includes('data-stat="total"')) for (const [a, b] of labels.slice(pt * 3, pt * 3 + 3)) { if (!h.includes(`>${a}<`)) throw Error(`label "${a}" not found in ${u}`); h = h.replace(`>${a}<`, `>${b}<`); }
  return h.replace('</body>', `<script>window.PL_GC='${code}'</script><script data-goatcounter="https://${code}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script></body>`);
}
