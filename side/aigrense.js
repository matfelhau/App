/* Hvor mye som er igjen av grensene til Claude Code og Codex, ved siden av fanene på AI-siden. Settes inn foran start.js av build.py.
   core.js spør programmene (aigrense:), og de svarer med prosentene de selv viser. Går det ikke, sier vi det, og viser aldri et tall vi har gjettet. */
// store.aigrense={c|x: {t: når det ble lest, w: [[minutter, brukt i prosent, når den nullstilles, modell]], u: [når uka nullstilles, prosent brukt utenfor PC-en]}} er det siste som ble lest. agSt er hvordan det gikk sist: 'ok'|'ingen'|'ut'|'uten'|'?'.
const AGN={c:'Claude',x:'Codex'},AGLITE=20,agObj=o=>o&&typeof o==='object'&&!Array.isArray(o);let agSt={},agH={},agTomt=0,agHenter=false,agT=0;
// En endelig verdi kan fremdeles være utenfor området til Date.
const agTid=t=>Number.isFinite(t)&&t>=0&&Number.isFinite(new Date(t).getTime());
const agRen=o=>{const R={};if(agObj(o))for(const k in AGN){const g=o[k];if(!agObj(g)||!agTid(g.t)||!Array.isArray(g.w))continue;const w=g.w.filter(v=>Array.isArray(v)&&Number.isFinite(v[0])&&v[0]>=0&&Number.isFinite(v[1])&&v[1]>=0&&v[1]<=100&&(v[2]===undefined||agTid(v[2]))&&(v[3]===undefined||typeof v[3]==='string')).slice(0,10);const u=Array.isArray(g.u)&&agTid(g.u[0])&&g.u[1]>0&&g.u[1]<=100?[g.u[0],g.u[1]]:null;if(w.length)R[k]={t:g.t,w,...(u?{u}:{})}}return R};
// Et vindu som er nullstilt siden vi leste det, sier ingenting om nå.
const agVindu=k=>(store.aigrense?.[k]?.w||[]).filter(v=>!v[2]||v[2]>Date.now()),agIgjen=v=>Math.max(0,Math.floor(100-v[1])),agUke=k=>agVindu(k).find(v=>v[0]>=1440&&!v[3]),agKort=k=>agVindu(k).find(v=>v[0]<1440&&!v[3]);
const agLengde=m=>!m?'in this period':m===10080?'this week':m>=1440?`in ${fl(Math.round(m/1440),'day')}`:`in ${fl(Math.round(m/60),'hour')}`;
const agNaar=t=>{const n=-until(key(t));return n===0?`today ${klok(t)}`:n===-1?`tomorrow ${klok(t)}`:`${fmt(new Date(t),n>-7?{weekday:'long'}:{day:'numeric',month:'long'})} ${klok(t)}`};
// Får Claude Code ingen tall, er det gjerne fordi noe har spurt for ofte. Da ventes det lenger og lenger.
const AGVENT=[3e5,3e5,9e5,36e5];
async function agHent(naa){
  if(agHenter||!own||demo||!loaded||playing()||Date.now()-agT<(naa?6e4:AGVENT[Math.min(agTomt,3)]))return;agHenter=true;const st=store;agT=Date.now();if(naa)agTegn();
  try{const o=JSON.parse(await desk.fs.readFile('aigrense:'));if(st!==store||!loaded||o.st==='spill'){agT=0;return}for(const k in AGN){const s=o[k]||{};agSt[k]=String(s.st||'?');agH[k]=String(s.h||'');if(s.st==='ok'){const r=agRen({[k]:{t:o.t,w:s.w}})[k];if(r){const u=gbUte(k,store.aigrense?.[k],r);if(u)r.u=u;store.aigrense={...store.aigrense,[k]:r};dirty=true}else agSt[k]='?'}else if(['uten','ut','ingen'].includes(s.st)&&store.aigrense?.[k]){const{[k]:_,...R}=store.aigrense;store.aigrense=R;dirty=true}}agTomt=agH.c==='tom'?agTomt+1:0;agVarsle()}
  catch{for(const k in AGN){agSt[k]='?';agH[k]='stopp'}}finally{agHenter=false;agTegn()}
}
// Én gang for hver uke, når det er lite igjen.
const agTekst=(k,v)=>[`${agIgjen(v)}% of ${AGN[k]} left ${agLengde(v[0])}`,v[2]?`Resets ${agNaar(v[2])}`:''];
function agVarsle(){for(const k in AGN){const v=agUke(k);varselBorte(id=>id.startsWith('aigrense'+k)&&(!v||agIgjen(v)>AGLITE));const M=store.varselMinne||{},m='aig'+k;if(!v)continue;if(agIgjen(v)>AGLITE){if(m in M){const{[m]:_,...R}=M;store.varselMinne=R;dirty=true}continue}const r=Math.round((v[2]||0)/36e5);if(m in M&&Math.abs(M[m]-r)<=2)continue;store.varselMinne={...M,[m]:r};dirty=true;varsle('aigrense',{id:'aigrense'+k,T:agTekst(k,v)[0],s:agTekst(k,v)[1],k:['Show','#ai']})}}
// Kom det ikke noe tall, står det hvorfor, for en AI som er brukt den siste uka. Da vet du om det er noe du kan gjøre.
const AGPR={c:'Claude Code',x:'Codex'},AGHV={inn:p=>`Sign in to ${p} again to see your limit`,gammel:p=>`Update ${p} to see your limit`,treg:p=>`${p} took too long to answer`,stopp:p=>`${p} stopped before it answered`,tom:p=>`${p} got no number this time`,ukjent:p=>`${p} answers in a new way. MAYA needs an update to read it`};
const agBrukt=k=>(AINAA?.L||[]).some(r=>r.id[0]===k&&Date.now()-(r.e||r.s)<6048e5),agHvorfor=k=>agBrukt(k)?agSt[k]==='ut'?`Sign in to ${AGPR[k]} to see your limit`:agSt[k]==='?'?(AGHV[agH[k]]||AGHV.tom)(AGPR[k]):'':'';
// Fargen følger bare prosenten: over 40 blå, så gul, oransje fra 25, og rød under 10.
const agFarge=p=>p>40?'agz1':p>25?'agz2':p>=10?'agz3':'agz4',agStrek=p=>`<span class="agzs ${agFarge(p)}"><i style="width:${Math.max(0,p)}%"></i></span>`,agOm=t=>{const h=Math.round((t-Date.now())/36e5),d=Math.floor(h/24);return h<1?'less than an hour':h<24?fl(h,'hour'):h<48?`1 day${h%24?` ${fl(h%24,'hour')}`:''}`:fl(d,'day')},agStor=t=>t.replace(/^in /,'').replace(/^./,c=>c.toUpperCase());
// Holder kvoten med farten du har hatt i dette vinduet? Regnes fra da den ble nullstilt til den ble lest. Uten nok å regne av sies ingenting.
const agRekker=(k,v=agHoved(k))=>{const t=store.aigrense?.[k]?.t,L=v?.[0]*6e4;if(!(L>0)||!v[2]||!t||v[1]<3||v[1]>=100)return null;const fra=v[2]-L,gikk=t-fra;if(gikk<L*.07||gikk>L)return null;const tom=fra+gikk*100/v[1];return tom>=v[2]?0:tom>Date.now()?tom:null},agRekkerT=(k,b=false)=>{const r=agRekker(k);return r===null?'':r?`At this pace it runs out ${b?`<b>${agNaar(r)}</b>`:agNaar(r)}`:'At this pace it lasts until it resets'};
const agHoved=k=>agUke(k)||agKort(k),agAndre=k=>{const o=agHoved(k);return agVindu(k).filter(v=>v!==o)},agNavnV=v=>v[3]||agStor(agLengde(v[0]));
function agRad(k){
  const v=agHoved(k);if(!v){const t=agHvorfor(k);return t?agBit(k,'–',100,`${AGN[k]}. ${t}`).replace('agk ','agk agu '):''}const p=agIgjen(v);
  return agBit(k,`${p}%`,p,[`${AGN[k]}, ${p}% left ${agLengde(v[0])}`,v[2]?`Resets in ${agOm(v[2])}, ${agNaar(v[2])}`:'',agRekkerT(k),...agAndre(k).map(v=>`${agNavnV(v)}, ${agIgjen(v)}% left`),`Read ${agNaar(store.aigrense[k].t)}`].filter(Boolean).join('. '));
}
// Ett ikon, prosenten som er igjen, og en strek under. Resten står i boksen ved peking eller tastaturfokus, og et trykk leser på nytt.
const agBit=(k,t,p,navn)=>`<button class="agk ${agFarge(p)}" data-do="aglest" data-ag="${k}" aria-label="${esc(navn)}">${ico(k==='c'?'Claude':'ChatGPT')}<span><b>${t}</b><span class="bar"><i style="width:${Math.max(0,p)}%"></i></span></span></button>`;
function agBoks(k){
  const topp=x=>`<div class="agzh">${ico(k==='c'?'Claude':'ChatGPT')}${AGN[k]}${x?`<small>${x}</small>`:''}</div>`,v=agHoved(k);if(!v)return topp('')+`<p>${esc(agHvorfor(k))}</p>`;const p=agIgjen(v),A=agAndre(k),t=store.aigrense[k].t;
  return topp(`Read ${agNaar(t).replace(/^today /,'')}`)+`<div class="agzt"><b>${p}%</b><span>left ${agLengde(v[0])}</span></div>${agStrek(p)}${v[2]?`<div class="agzn"><b>Resets in ${agOm(v[2])}</b><span>${agNaar(v[2])}</span></div>`:''}${agRekkerT(k)?`<p class="agzr">${agRekkerT(k,true)}</p>`:''}${A.length?`<div class="agzm">${A.map(v=>`<span>${esc(agNavnV(v))}</span>${agStrek(agIgjen(v))}<b>${agIgjen(v)}%</b>`).join('')}</div>`:''}`;
}
let agPek=null;function agVisBoks(b){
  agPek=b?.dataset.ag||null;let e=$('agboks');if(!agPek){if(e)e.hidden=true;return}if(!e){e=document.createElement('div');e.id='agboks';e.setAttribute('aria-hidden','true');document.body.append(e)}
  e.innerHTML=agBoks(agPek);e.hidden=false;const r=b.getBoundingClientRect(),w=e.offsetWidth;e.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';e.style.top=r.bottom+8+'px';
}
document.addEventListener('pointerover',e=>{const b=e.target.closest?.('.agk');if(b?b.dataset.ag!==agPek:agPek)agVisBoks(b)});
document.addEventListener('focusin',e=>{const b=e.target.closest?.('.agk');if(b?.matches(':focus-visible'))agVisBoks(b);else if(agPek&&!b)agVisBoks(null)});
document.addEventListener('focusout',e=>{if(agPek&&e.target.matches?.('.agk'))agVisBoks(null)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&agPek)agVisBoks(null)});addEventListener('scroll',()=>agPek&&agVisBoks(null),true);addEventListener('hashchange',()=>agPek&&agVisBoks(null));document.documentElement.addEventListener('pointerleave',()=>agPek&&agVisBoks(null));
const agInni=()=>Object.keys(AGN).map(agRad).join('');
const agDel=()=>{if(!own||demo)return'';setTimeout(agHent);const h=agInni();return`<span class="agl" id="agl" role="group" aria-label="What is left of your limits" ${h?'':'hidden'}>${h}</span>`};
function agTegn(){if(NY)nyTegn();if(page==='oversikt')soft();aflTegn();const e=$('agl');if(!e)return;const h=agInni();e.hidden=!h;if(e.innerHTML!==h){const k=document.activeElement?.closest?.('.agk')?.dataset.ag;e.innerHTML=h;if(k)e.querySelector(`[data-ag=${k}]`)?.focus();if(agPek)agVisBoks(e.querySelector(`[data-ag=${agPek}]`));hodePlass()}}
// Under AI today på Overview (ho-kvote A, 2.1.2027): det som er igjen av uka hos hver av dem, de samme tallene som øverst på AI. Er tallet over tolv timer gammelt, eller mangler det, er linjen tom, og da står rekorden der.
const AGFERSK=432e5;
function agLinje(){
  if(!own||demo)return'';const L=Object.keys(AGN).map(k=>[k,agUke(k)]).filter(([k,v])=>v&&Math.abs(Date.now()-store.aigrense[k].t)<AGFERSK);
  return L.length?`<span class="agov">${L.map(([k,v])=>{const p=agIgjen(v);return`<span><b class="otp">${p}%</b> ${AGN[k]}<s> left</s><i><i style="width:${p}%;background:${k==='c'?'#d97757':'var(--li)'}"></i></i></span>`}).join('')}</span>`:'';
}
const AGDO={aglest:()=>agHent(true)};
// Når en annen side vises, spørres det bare hvis varselet er på, eller Overview viser tallene, og en AI er brukt den siste halvtimen.
setInterval(()=>{if(page==='ai'&&!document.hidden)return agHent();const v=vValg('aigrense');if((v.m||v.w||page==='oversikt'&&!document.hidden)&&Date.now()-agT>12e5&&ais.some(x=>Date.now()-x.t<18e5))agHent()},6e4);
