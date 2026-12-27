/* Menyen på typene i ringen på PC time: vis bare én, hold en utenfor, slå to sammen, sammenlign to, og velg farge. Settes inn foran start.js av build.py. */
// pcUt og pcSam huskes til MAYA lukkes, pcBare og pcMot til du går til en annen side. Ingenting av det lagres, og typene selv endres ikke.
let pcUt=new Set,pcBare='',pcSam=null,pcMot=null,pcPaa=false;
const pcMedl=c=>pcSam?.includes(c)?pcSam:[c],pcTypeN=c=>pcMedl(c).map(visT).join(' and '),pcTypeF=c=>{const M=pcMedl(c);return M.length>1?'s:'+M.join('|'):'c:'+c};
// Teller typen med når siden ikke spør etter en bestemt? Gjelder bare mens PC time tegnes, så menyen og andre sider er som før.
const pcMed=c=>!pcPaa||(pcBare?pcMedl(pcBare).includes(c):!pcUt.has(c));
function pcUtvalg(f){const før=pcPaa;pcPaa=true;try{return f()}finally{pcPaa=før}}
const pcEndret=()=>!!pcBare||pcUt.size>0;
// To typer vist som én, med navnet til den største først.
function pcSlaa(C){if(!pcSam)return C;const A=C.filter(x=>pcSam.includes(x[0]));if(!A.length)return C;return rank([...C.filter(x=>!pcSam.includes(x[0])),[A[0][0],add(A.map(x=>x[1]))]])}
addEventListener('hashchange',()=>{if(location.hash.slice(1)!=='pc-tid'){pcBare='';pcMot=null}});
const pcAlt=()=>{const e=pB();return span(e+len()-1,e,'')};
function pcUteLinje(){
  if(!pcEndret())return'';const del=pcUtvalg(pcAlt),alt=pcPaa?(()=>{pcPaa=false;try{return pcAlt()}finally{pcPaa=true}})():pcAlt(),n=pcBare?`Only ${pcTypeN(pcBare)}`:`Without ${ramse([...pcUt].map(visT))}`;
  return`<div class="pcuv"><div><b>${esc(n)}</b><span class="m">${dur(del)} of ${dur(alt)}</span></div><button class="bt" data-do="pctilbake">${pcBare?'Show everything':'Take back'}</button></div>`;
}
/* ---------- Menyen ---------- */
const pcTFelt=c=>`<i class="pcr ${ringF(c)}"></i>`,pcAndre=c=>alleTyper().filter(t=>!pcMedl(c).includes(t)).map(t=>[t,span(pB()+len()-1,pB(),'c:'+t)]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
function pcTypeMeny(c,X,Y){
  const M=pcMedl(c),n=pcTypeN(c),A=pcAndre(c),velg=(hva,f)=>()=>setTimeout(()=>meny(A.map(t=>[pcTFelt(t),`${hva} ${visT(t)}`,()=>f(t)]),X,Y));
  const kanUt=pcUtvalg(()=>rank(group(pB()+len()-1,pB(),'','c'))).some(x=>x[1]>=1&&!M.includes(x[0]));
  meny([pcBare&&M.includes(pcBare)?['eye','Show everything',()=>PCTDO.pctilbake()]:['eye','Show only '+n,()=>{pcBare=c;pcMot=null;typeInne=c;draw()}],
    ...(kanUt&&!pcBare?[['eye-off','Leave out '+n,()=>{for(const t of M)pcUt.add(t);if(M.includes(typeInne))typeInne='';draw()}]]:[]),
    ...(pcSam?.includes(c)?[['square','Split them again',()=>{pcSam=null;draw()}]]:A.length&&!pcBare?[['layers','Show together with…',velg('With',t=>{pcSam=[c,t].sort((a,b)=>span(pB()+len()-1,pB(),'c:'+b)-span(pB()+len()-1,pB(),'c:'+a));if(pcUt.has(c)!==pcUt.has(t)){pcUt.delete(c);pcUt.delete(t)}draw()})]]:[]),
    ...(pcMot?[['versus','Stop comparing',()=>PCTDO.pcmotbort()]]:A.length&&len()>1?[['versus','Compare with…',velg('With',t=>{pcMot=[c,t];pcBare='';draw()})]]:[]),
    [pcTFelt(c),'Change colour',()=>pcFargeValg(M[0])]],X,Y);
}
const pcTypePaa=e=>{if(page!=='pc-tid'||pcFane!=='pcover')return'';const r=e.closest?.('.rl[data-do=ringtype],.rgw path[data-rt]');return r?r.dataset.rt||r.dataset.id:''};
// Fargen på raden og feltet i ringen åpner menyen, resten av raden åpner typen.
document.addEventListener('click',e=>{const c=e.target.matches?.('.rl[data-do=ringtype]>i,.rgw path[data-rt]')&&pcTypePaa(e.target);if(!c)return;e.preventDefault();e.stopImmediatePropagation();pcTypeMeny(c,e.clientX,e.clientY)},true);
document.addEventListener('contextmenu',e=>{const c=pcTypePaa(e.target);if(!c)return;e.preventDefault();e.stopImmediatePropagation();const r=e.target.getBoundingClientRect();pcTypeMeny(c,e.clientX||r.x+20,e.clientY||r.y+20)},true);
/* ---------- Tolv farger ---------- */
// store.tfarge={typen: fargen}. Fargen til en egen type lå alt i store.typer, og gjelder til en annen er valgt her.
const PCFARGE=[...FARGER,['rd','Red'],['sn','Mustard'],['ol','Olive'],['nv','Navy'],['br','Brown']],pcFargeN=f=>PCFARGE.find(x=>x[0]===f)?.[1]||'';
function renskTfarge(s){if(s.tfarge===undefined)return;const o=s.tfarge;if(!o||typeof o!=='object'||Array.isArray(o))return void delete s.tfarge;for(const c in o)if(!PCFARGE.some(x=>x[0]===o[c])||c!=='Annet'&&!CATS.includes(c)&&!(s.typer||[]).some?.(t=>t?.n===c))delete o[c]}
const pcFargeEier=(f,c)=>alleTyper().find(t=>t!==c&&t!=='Annet'&&hueC(t)===f);
function pcFargeValg(c){
  const nå=hueC(c);box('Colour for '+esc(visT(c)),`<div class="tolv" role="group" aria-label="Colour">${PCFARGE.map(([f,n])=>{const x=pcFargeEier(f,c),t=n+(x?`, swaps with ${visT(x)}`:'');return`<button class="${f}" data-do="pcfarge" data-id="${f} ${esc(c)}" aria-pressed="${f===nå}" aria-label="${esc(t)}" title="${esc(t)}"><i></i></button>`}).join('')}</div><p class="m">Used everywhere this type shows up. A colour that is in use swaps places.</p>`);
  document.querySelector('.tolv [aria-pressed=true]')?.focus();
}
// Er fargen i bruk, får den andre typen fargen denne hadde.
function pcFarge(id){
  const f=id.slice(0,2),c=id.slice(3),gammel=hueC(c),før=store.tfarge&&{...store.tfarge},x=pcFargeEier(f,c);$('dlg').close();if(f===gammel||venterPåFil())return;
  store.tfarge={...store.tfarge,[c]:f,...(x?{[x]:gammel}:{})};save();draw();undone=()=>{if(før)store.tfarge=før;else delete store.tfarge};say(x?`${visT(c)} is ${pcFargeN(f).toLowerCase()} now, and ${visT(x)} is ${pcFargeN(gammel).toLowerCase()}.`:`${visT(c)} is ${pcFargeN(f).toLowerCase()} now.`,true);
}
/* ---------- To typer mot hverandre ---------- */
// Feltet mellom kurvene har fargen til den som er øverst.
function pcMotGraf(){
  const[x,y]=pcMot,e=pB(),a=Math.min(e+len()-1,Math.max(e,age())),F=[x,y].map(pcTypeF),N=[x,y].map(pcTypeN),P=punkter(a,e,31),S=[x,y].map((c,i)=>({n:N[i],f:`var(--${hueC(c)})`,D:P.map(p=>span(p.a,p.b,F[i])/(p.a-p.b+1))})),V=[0,0];let brukt=0;
  for(let k=a;k>=e;k--){const[p,q]=F.map(f=>Math.round(span(k,k,f)));if(p||q)brukt++;if(p>q)V[0]++;else if(q>p)V[1]++}
  const v=V[1]>V[0]?1:0,under=!brukt?'Neither was used in this period':V[0]===V[1]?`${V[0]} ${V[0]===1?'day':'days'} each`:`${esc(N[v])} won ${V[v]} of ${fl(brukt,'day')}`,lukk=`<button class="bt ikon" data-do="pcmotbort" aria-label="Stop comparing" title="Stop comparing">${ic('x')}</button>`;
  const L=P.map((p,i)=>{const d=Math.round(S[0].D[i])-Math.round(S[1].D[i]);return{...p,full:p.full+(d?`: ${N[d>0?0:1]} by ${dur(Math.abs(d))}`:'')+(p.a>p.b?' a day':'')}});
  if(P.length<2)return hdr(`${esc(N[0])} or ${esc(N[1])}?`,under,lukk)+empty('Pick a period with two days or more to see them against each other.');
  const[,Y]=linjeAkse(Math.max(20,...S.flatMap(s=>s.D)),true),b=S.map(s=>curve(s.D.map((m,i)=>[i/(P.length-1)*100,100-m/Y*100]))),felt=`<defs>${b.map((d,i)=>`<clipPath id="pcm${i}"><path d="${d}L100 0L0 0Z"/></clipPath>`).join('')}</defs>${b.map((d,i)=>`<path class="pcmf" style="fill:${S[i].f}" clip-path="url(#pcm${1-i})" d="${d}L100 100L0 100Z"/>`).join('')}`;
  return hdr(`${esc(N[0])} or ${esc(N[1])}?`,under,`<div class="ctl"><div class="aileg">${S.map(s=>`<span><i style="background:${s.f}"></i>${esc(s.n)}</span>`).join('')}</div>${lukk}</div>`)+linjer(S,L,{kl:'pcmo'}).replace('aria-hidden="true">',m=>m+felt);
}
const PCTDO={pctilbake:()=>{if(pcBare)typeInne='';pcBare='';pcUt.clear();draw()},pcmotbort:()=>{pcMot=null;draw()},pcfarge:pcFarge};
