{
const AG=["ANVISA","FDA","União Europeia","ICH e OMS"],HZ=["Em vigor","Até 6 meses","6 a 18 meses","Monitorar"],IM=["alto","médio","baixo"],TM=["Qualidade e BPF","Registro","Estabilidade","Impurezas","Clínico","Digital e IA","Dispositivos"];
const IC={alto:"var(--hi)",médio:"var(--md)",baixo:"var(--lo)"},IK={alto:"hi",médio:"md",baixo:"lo"};
const $=i=>document.getElementById(i);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let D=JSON.parse($("db").textContent),sel=null,editing=null;
/* The published items always come from the server. A visitor's own edits are kept apart and applied on top. */
const BASE=JSON.stringify(D.items),LK="pharmalink:radar";
let L={up:{},del:[]};try{L={...L,...JSON.parse(localStorage.getItem(LK)||"{}")}}catch(e){}
const aplica=()=>{const b=JSON.parse(BASE).filter(x=>!L.del.includes(x.id)),ids=new Set(b.map(x=>x.id));D.items=b.map(x=>L.up[x.id]||x).concat(Object.values(L.up).filter(x=>!ids.has(x.id)&&!L.del.includes(x.id)))};aplica();
const today=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())};
const pd=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const fmt=s=>s?pd(s).toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"}):"";
const opts=(a,all)=>(all?`<option value="">${all}</option>`:"")+a.map((v,i)=>`<option value="${typeof v==="number"?v:esc(v)}">${esc(v)}</option>`).join("");
$("fa").innerHTML=opts(AG,"Todas as jurisdições");$("ft").innerHTML=opts(TM,"Todos os temas");
$("fh").innerHTML=`<option value="">Todos os horizontes</option>`+HZ.map((v,i)=>`<option value="${i}">${v}</option>`).join("");
$("fi").innerHTML=`<option value="">Todos os impactos</option>`+IM.map(v=>`<option value="${v}">Impacto ${v}</option>`).join("");
$("e_a").innerHTML=opts(AG);$("e_m").innerHTML=opts(TM);$("e_i").innerHTML=opts(IM);
$("e_h").innerHTML=HZ.map((v,i)=>`<option value="${i}">${v}</option>`).join("");
try{const f=JSON.parse(localStorage.getItem("radar-reg-filtros")||"{}");for(const k in f)if($(k))$(k).value=f[k]}catch(e){}

const filt=()=>{const q=$("q").value.trim().toLowerCase(),a=$("fa").value,t=$("ft").value,h=$("fh").value,i=$("fi").value;
 return D.items.filter(x=>(!a||x.a===a)&&(!t||x.m===t)&&(h===""||x.h==h)&&(!i||x.i===i)&&(!q||[x.t,x.r,x.c,x.s,x.m,x.a,x.o].join(" ").toLowerCase().includes(q)))};

function radar(){
 const svg=$("radar"),W=svg.clientWidth||400,c=W/2,R=c-28,rs=[.25,.5,.75,1].map(f=>f*R),vis=new Set(filt().map(x=>x.id));
 let h=`<rect width="${W}" height="${W}" fill="none"/>`;
 rs.slice().reverse().forEach((r,k)=>{h+=`<circle cx="${c}" cy="${c}" r="${r}" fill="var(--soft)" fill-opacity="${.35+k*.2}" stroke="var(--line)" stroke-opacity=".35"/>`});
 h+=`<line x1="${c-R}" y1="${c}" x2="${c+R}" y2="${c}" stroke="var(--line)" stroke-opacity=".5"/><line x1="${c}" y1="${c-R}" x2="${c}" y2="${c+R}" stroke="var(--line)" stroke-opacity=".5"/>`;
 HZ.forEach((n,k)=>{h+=`<text x="${c+4}" y="${c-(k?rs[k-1]:0)-4}" style="font-size:11px">${k?esc(n):""}</text>`});
 const ql=[[c-R,16,"start"],[c+R,16,"end"],[c-R,W-6,"start"],[c+R,W-6,"end"]];
 AG.forEach((a,q)=>{h+=`<text class="q" x="${ql[q][0]}" y="${ql[q][1]}" text-anchor="${ql[q][2]}">${esc(a)}</text>`});
 const base=[180,270,90,0];
 AG.forEach((a,q)=>HZ.forEach((_,k)=>{const it=D.items.filter(x=>x.a===a&&x.h==k),n=it.length;
  it.forEach((x,j)=>{const ang=(base[q]+(j+1)*90/(n+1))*Math.PI/180,r0=k?rs[k-1]:0,rr=r0+(rs[k]-r0)*(n>2&&j%2?.68:.42)+(k?0:R*.06),
   px=c+Math.cos(ang)*rr,py=c+Math.sin(ang)*rr;
   h+=`<circle class="b${sel===x.id?" sel":""}${vis.has(x.id)?"":" dim"}" tabindex="0" data-id="${esc(x.id)}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${Math.max(8,W/42)}" fill="${IC[x.i]||"gray"}"><title>${esc(x.t)}</title></circle>`})}));
 svg.setAttribute("viewBox",`0 0 ${W} ${W}`);svg.innerHTML=h;
}
function det(){const x=D.items.find(y=>y.id===sel)||D.items.filter(y=>y.i==="alto"&&y.h<=2).sort((a,b)=>(a.d||"9")>(b.d||"9")?1:-1)[0];
 if(!x){$("det").innerHTML=`<p class="note">Clique em um ponto do radar.</p>`;return}
 $("det").innerHTML=`<h3>${esc(x.t)}</h3><div class="tags"><span class="tag ${IK[x.i]}">Impacto ${esc(x.i)}</span><span class="tag">${esc(HZ[x.h])}</span><span class="tag">${esc(x.s)}</span></div><p>${esc(x.r)}</p><p><b>Ação:</b> ${esc(x.c)}</p><p class="note">${x.o?"Responsável: "+esc(x.o):""}${x.d?" · próximo marco "+fmt(x.d):""}${x.v?" · conferido em "+fmt(x.v):""}${/^https:\/\//.test(x.u||"")?` · <a href="${esc(x.u)}">fonte consultada</a>`:""}</p>`}
function list(){const r=filt().sort((a,b)=>a.h-b.h||IM.indexOf(a.i)-IM.indexOf(b.i));
 $("count").textContent=`${r.length} de ${D.items.length} itens`;
 $("list").innerHTML=r.length?r.map(x=>`<article class="card${sel===x.id?" sel":""}" data-id="${esc(x.id)}"><div class="tags"><span class="tag ${IK[x.i]}">Impacto ${esc(x.i)}</span><span class="tag">${esc(x.a)}</span><span class="tag">${esc(HZ[x.h])}</span></div><h3>${esc(x.t)}</h3><div class="meta">${esc(x.m)} · ${esc(x.s)}${x.d?" · "+fmt(x.d):""}</div><p>${esc(x.r)}</p><p><b>Ação:</b> ${esc(x.c)}</p>${x.v?`<div class="vf">Conferido em ${fmt(x.v)}</div>`:""}<div class="act"><button data-ed="${esc(x.id)}">Editar</button>${/^https:\/\//.test(x.u||"")?`<a class="btn" style="display:inline-flex;align-items:center;min-height:40px;padding:4px 14px;font-size:14px;text-decoration:none" href="${esc(x.u)}">Fonte consultada</a>`:""}</div></article>`).join(""):`<div class="empty">Nenhum item com esses filtros.</div>`}
function kpis(){const it=D.items,t=today(),lim=new Date(t);lim.setMonth(lim.getMonth()+6);
 const al=it.filter(x=>x.i==="alto").length,nx=it.filter(x=>x.d&&pd(x.d)>=t&&pd(x.d)<=lim).length,vg=it.filter(x=>x.i==="alto"&&x.h==0).length;
 $("kpis").innerHTML=`<div><b>${it.length}</b><span>itens monitorados</span></div><div><b>${al}</b><span>de impacto alto</span></div><div><b>${nx}</b><span>marcos em 6 meses</span></div>`;
 $("headline").textContent=al?`${al} mudanças regulatórias de alto impacto, ${vg} já em vigor`:"Mudanças regulatórias que exigem ação"}
function tl(){const t=today(),span=548*864e5,it=D.items.filter(x=>x.d&&pd(x.d)>=t).sort((a,b)=>a.d>b.d?1:-1);
 $("tl").innerHTML=it.length?it.map(x=>{const p=Math.min(100,Math.max(4,(pd(x.d)-t)/span*100)),dias=Math.round((pd(x.d)-t)/864e5);
  return `<div class="row"><span class="d">${fmt(x.d)}</span><div class="bar" title="${esc(x.t)}"><i style="width:${p.toFixed(1)}%"></i><span>${esc(x.a)} · ${esc(x.t)} · em ${dias} dias</span></div></div>`}).join(""):`<div class="empty">Nenhum marco futuro com data.</div>`;
 $("upd").textContent=fmt(D.updated)}
function bar(lab,segs,tot,max){return `<div class="hb"><span>${esc(lab)}</span><div class="tr" role="img" aria-label="${esc(lab)}: ${tot}">${segs.map(([n,c])=>n?`<i style="width:${(n/max*100).toFixed(1)}%;background:${c}" title="${n}"></i>`:"").join("")}</div><b>${tot}</b></div>`}
function panel(){const it=D.items,cnt=f=>{const m={};it.forEach(x=>{const k=f(x);m[k]=(m[k]||0)+1});return m};
 const mxA=Math.max(...AG.map(a=>it.filter(x=>x.a===a).length),1);
 $("p_ag").innerHTML=AG.map(a=>{const s=it.filter(x=>x.a===a);return bar(a,IM.map(i=>[s.filter(x=>x.i===i).length,IC[i]]),s.length,mxA)}).join("")+`<div class="leg"><span><i class="dot" style="background:var(--hi)"></i>Alto</span><span><i class="dot" style="background:var(--md)"></i>Médio</span><span><i class="dot" style="background:var(--lo)"></i>Baixo</span></div>`;
 const tm=cnt(x=>x.m),tk=Object.keys(tm).sort((a,b)=>tm[b]-tm[a]),mxT=Math.max(...Object.values(tm),1);
 $("p_tm").innerHTML=tk.map(k=>bar(k,[[tm[k],"var(--em)"]],tm[k],mxT)).join("");
 const ow=cnt(x=>x.o||"Sem responsável"),ok=Object.keys(ow).sort((a,b)=>ow[b]-ow[a]),mxO=Math.max(...Object.values(ow),1);
 $("p_ow").innerHTML=ok.map(k=>{const s=it.filter(x=>(x.o||"Sem responsável")===k);return bar(k,IM.map(i=>[s.filter(x=>x.i===i).length,IC[i]]),s.length,mxO)}).join("");
 $("p_mx").innerHTML=`<tr><th></th>${HZ.map(h=>`<th>${esc(h)}</th>`).join("")}</tr>`+IM.map(i=>`<tr><th>Impacto ${esc(i)}</th>${HZ.map((h,k)=>{const n=it.filter(x=>x.i===i&&x.h==k).length;return `<td><button data-mi="${esc(i)}" data-mh="${k}" style="background:${n?`color-mix(in srgb,${IC[i]} ${Math.min(100,25+n*22)}%,var(--bg))`:"var(--soft)"};color:${n>2?"#fff":"var(--ink)"}" aria-label="Impacto ${esc(i)}, ${esc(h)}: ${n}">${n}</button></td>`}).join("")}</tr>`).join("");
 const urg=it.filter(x=>x.i==="alto"&&x.h<=1).length,pend=it.filter(x=>/rascunho|consulta|step 2|pendente|falta/i.test(x.s)).length;
 $("psub").textContent=`${urg} itens de impacto alto já em vigor ou com prazo em até 6 meses; ${pend} propostas ainda em rascunho, consulta ou aguardando aprovação.`;
 $("chk").textContent=fmt(it.map(x=>x.v||"").sort().pop()||D.updated)}
function all(){radar();det();list();kpis();tl();panel()}
const toast=m=>{const e=$("toast");e.textContent=m;e.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove("on"),2200)};

function save(){aplica();all();$("rest").hidden=!Object.keys(L.up).length&&!L.del.length;try{localStorage.setItem(LK,JSON.stringify(L));toast("Salvo neste navegador")}catch(e){toast("Seu navegador não permite salvar")}}

function openEd(id){editing=id;const x=D.items.find(y=>y.id===id)||{a:AG[0],m:TM[0],h:2,i:"médio"};
 $("dlgt").textContent=id?"Editar item":"Novo item";$("del").hidden=!id;
 [["t","t"],["a","a"],["m","m"],["h","h"],["i","i"],["s","s"],["d","d"],["r","r"],["c","c"],["o","o"],["u","u"]].forEach(([k,f])=>$("e_"+k).value=x[f]??"");
 $("dlg").showModal()}

$("radar").addEventListener("click",e=>{const id=e.target.dataset?.id;if(id){sel=id;all()}});
$("radar").addEventListener("keydown",e=>{const id=e.target.dataset?.id;if(id&&(e.key==="Enter"||e.key===" ")){e.preventDefault();sel=id;all()}});
$("list").addEventListener("click",e=>{const ed=e.target.closest("[data-ed]");if(ed){openEd(ed.dataset.ed);return}if(e.target.closest("a"))return;const c=e.target.closest(".card");if(c){sel=c.dataset.id;all();$("radar-sec").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"center"})}});
["q","fa","ft","fh","fi"].forEach(k=>$(k).addEventListener("input",()=>{radar();list();try{localStorage.setItem("radar-reg-filtros",JSON.stringify(Object.fromEntries(["q","fa","ft","fh","fi"].map(i=>[i,$(i).value]))))}catch(e){}}));
$("clr").addEventListener("click",()=>{["q","fa","ft","fh","fi"].forEach(k=>$(k).value="");$("q").dispatchEvent(new Event("input"))});
$("add").addEventListener("click",()=>openEd(null));
$("p_mx").addEventListener("click",e=>{const b=e.target.closest("[data-mi]");if(!b)return;["q","fa","ft"].forEach(k=>$(k).value="");$("fi").value=b.dataset.mi;$("fh").value=b.dataset.mh;$("q").dispatchEvent(new Event("input"));$("itens").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})});
$("cancel").addEventListener("click",()=>$("dlg").close());
$("del").addEventListener("click",()=>{const x=D.items.find(y=>y.id===editing);if(!x)return;if($("del").dataset.ok!=="1"){$("del").dataset.ok="1";$("del").textContent="Confirmar exclusão";return}
 delete L.up[editing];if(!editing.startsWith("x"))L.del.push(editing);$("del").dataset.ok="";$("del").textContent="Excluir";$("dlg").close();sel=null;save()});
$("frm").addEventListener("submit",e=>{e.preventDefault();if(!$("e_t").value.trim())return;
 const v={t:$("e_t").value.trim(),a:$("e_a").value,m:$("e_m").value,h:+$("e_h").value,i:$("e_i").value,s:$("e_s").value.trim(),d:$("e_d").value,r:$("e_r").value.trim(),c:$("e_c").value.trim(),o:$("e_o").value.trim(),u:$("e_u").value.trim(),v:(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`})()};
 if(!editing)editing="x"+Date.now().toString(36);L.up[editing]={...D.items.find(y=>y.id===editing),...v,id:editing};
 sel=editing;$("dlg").close();save()});
$("dlg").addEventListener("close",()=>{$("del").dataset.ok="";$("del").textContent="Excluir"});
$("rest").hidden=!Object.keys(L.up).length&&!L.del.length;
$("rest").addEventListener("click",()=>{L={up:{},del:[]};sel=null;save()});
$("csv").addEventListener("click",async()=>{const c=v=>{let s=String(v??"");if(/^[=+\-@\t\r]/.test(s))s="'"+s;return `"${s.replace(/"/g,'""')}"`},r=[["Título","Jurisdição","Tema","Horizonte","Impacto","Status","Próximo marco","Resumo","Ação","Responsável","Fonte","Conferido em"],...filt().map(x=>[x.t,x.a,x.m,HZ[x.h],x.i,x.s,x.d,x.r,x.c,x.o,x.u,x.v])];(await window.PharmaLink.use("downloads")).save({filename:"radar-regulatorio.csv",data:"\ufeff"+r.map(l=>l.map(c).join(";")).join("\r\n")})});
const ro=new ResizeObserver(radar);ro.observe($("radar"));
/* Publications collected every day, still without an impact rating. */
{const RC=D.recentes||[],SR=[...new Set(RC.map(x=>x.s))];let src="",lim=10;
const rc=()=>{const l=RC.filter(x=>!src||x.s===src);$("rc_f").innerHTML=RC.length?["",...SR].map(s=>`<button data-s="${esc(s)}" aria-pressed="${s===src}"${s===src?' class="pri"':""}>${s?esc(s):"Todas"}</button>`).join(""):"";
 $("rc").innerHTML=l.length?l.slice(0,lim).map(x=>`<article class="rc"><p class="note">${esc(x.s)} · ${fmt(x.p)}</p><div><h3><a href="${esc(x.u)}" target="_blank" rel="noopener"${x.l==="en"?' lang="en"':""}>${esc(x.t)}</a></h3>${x.d?`<p${x.l==="en"?' lang="en"':""}>${esc(x.d)}</p>`:""}</div></article>`).join(""):`<div class="empty">Nenhuma publicação recente.</div>`;$("rc_m").hidden=l.length<=lim};
$("rc_f").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(b){src=b.dataset.s;lim=10;rc()}});$("rc_m").addEventListener("click",()=>{lim+=20;rc()});rc()}
all();
$("mode").textContent="Suas edições ficam só neste navegador";
}
