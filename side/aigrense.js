/* Hvor mye som er igjen av grensene til Claude Code og Codex, øverst på AI-siden. Settes inn foran start.js av build.py.
   core.js spør programmene (aigrense:), og de svarer med prosentene de selv viser. Går det ikke, sier vi det, og viser aldri et tall vi har gjettet. */
// store.aigrense={c|x: {t: når det ble lest, w: [[minutter, brukt i prosent, når den nullstilles, modell]]}} er det siste som ble lest. agSt er hvordan det gikk sist: 'ok'|'ingen'|'ut'|'uten'|'?'.
const AGN={c:'Claude',x:'Codex'},AGLITE=20,agObj=o=>o&&typeof o==='object'&&!Array.isArray(o);let agSt={},agH={},agHenter=false,agT=0;
const agRen=o=>{const R={};if(agObj(o))for(const k in AGN){const g=o[k];if(!agObj(g)||!Number.isFinite(g.t)||!Array.isArray(g.w))continue;const w=g.w.filter(v=>Array.isArray(v)&&v.slice(0,3).every(n=>Number.isFinite(n)&&n>=0)&&v[1]<=100&&(v[3]===undefined||typeof v[3]==='string')).slice(0,10);if(w.length)R[k]={t:g.t,w}}return R};
// Et vindu som er nullstilt siden vi leste det, sier ingenting om nå.
const agVindu=k=>(store.aigrense?.[k]?.w||[]).filter(v=>!v[2]||v[2]>Date.now()),agIgjen=v=>Math.max(0,Math.floor(100-v[1])),agUke=k=>agVindu(k).find(v=>v[0]>=1440&&!v[3]),agKort=k=>agVindu(k).find(v=>v[0]<1440&&!v[3]);
const agLengde=m=>!m?'in this period':m===10080?'this week':m>=1440?`in ${fl(Math.round(m/1440),'day')}`:`in ${fl(Math.round(m/60),'hour')}`;
const agNaar=t=>{const n=-until(key(t));return n===0?`today ${klok(t)}`:n===-1?`tomorrow ${klok(t)}`:`${fmt(new Date(t),n>-7?{weekday:'long'}:{day:'numeric',month:'long'})} ${klok(t)}`};
async function agHent(naa){
  if(agHenter||!own||demo||!loaded||playing()||Date.now()-agT<(naa?6e4:3e5))return;agHenter=true;agT=Date.now();if(naa)agTegn();
  try{const o=JSON.parse(await desk.fs.readFile('aigrense:'));if(o.st==='spill'){agT=0;return}for(const k in AGN){const s=o[k]||{};agSt[k]=String(s.st||'?');agH[k]=String(s.h||'');if(s.st==='ok'){const r=agRen({[k]:{t:o.t,w:s.w}})[k];if(r){store.aigrense={...store.aigrense,[k]:r};dirty=true}else agSt[k]='?'}else if(['uten','ut','ingen'].includes(s.st)&&store.aigrense?.[k]){const{[k]:_,...R}=store.aigrense;store.aigrense=R;dirty=true}}agVarsle()}
  catch{for(const k in AGN){agSt[k]='?';agH[k]='stopp'}}finally{agHenter=false;agTegn()}
}
// Én gang for hver uke, når det er lite igjen.
function agVarsle(){for(const k in AGN){const v=agUke(k);varselBorte(id=>id.startsWith('aigrense'+k)&&(!v||agIgjen(v)>AGLITE));if(!v||agIgjen(v)>AGLITE)continue;const M=store.varselMinne||{},m='aig'+k,r=Math.round(v[2]/36e5);if(Math.abs((M[m]||0)-r)<=2)continue;store.varselMinne={...M,[m]:r};dirty=true;varsle('aigrense',{id:'aigrense'+k,T:`${agIgjen(v)}% of ${AGN[k]} left ${agLengde(v[0])}`,s:v[2]?`Resets ${agNaar(v[2])}`:'',k:['Show','#ai']})}}
// Kom det ikke noe tall, står det hvorfor, for en AI som er brukt den siste uka. Da vet du om det er noe du kan gjøre.
const AGPR={c:'Claude Code',x:'Codex'},AGHV={gammel:p=>`Update ${p} to see your limit`,treg:p=>`${p} took too long to answer`,stopp:p=>`${p} stopped before it answered`,tom:p=>`${p} got no number this time`,ukjent:p=>`${p} answers in a new way. MAYA needs an update to read it`};
const agBrukt=k=>(AINAA?.L||[]).some(r=>r.id[0]===k&&Date.now()-r.t<6048e5),agHvorfor=k=>agBrukt(k)?agSt[k]==='ut'?`Sign in to ${AGPR[k]} to see your limit`:agSt[k]==='?'?(AGHV[agH[k]]||AGHV.tom)(AGPR[k]):'':'';
function agRad(k){
  const g=store.aigrense?.[k],u=agUke(k),h=agKort(k),hoved=u||h;if(!hoved){const t=agHvorfor(k);return t?`<div class="agk agu">${ico(k==='c'?'Claude':'ChatGPT')}<div><b>${AGN[k]}</b><span class="m">${t}</span></div></div>`:''}
  const gml=g&&Date.now()-g.t>18e5?`Read ${agNaar(g.t).replace(/^today /,'at ')}`:'';
  const p=agIgjen(hoved),M=agVindu(k).filter(v=>v[3]),tip=[`${AGN[k]}`,...agVindu(k).map(v=>`${v[3]?`${v[3]}, ${agLengde(v[0])}`:agLengde(v[0]).replace(/^./,c=>c.toUpperCase())}\t${agIgjen(v)}% left`),`Read\t${agNaar(g.t)}`].join('\n');
  return`<div class="agk ${p<=AGLITE?'lite':''}" tabindex="0" data-tip="${esc(tip)}">${ico(k==='c'?'Claude':'ChatGPT')}<div><b>${AGN[k]}</b><span class="m">${hoved[2]?`Resets ${agNaar(hoved[2])}`:''}</span></div><div class="agm"><p><b>${p}%</b> left ${agLengde(hoved[0])}</p><span class="bar"><i style="width:${p}%"></i></span><span class="m">${[u&&h?`${agIgjen(h)}% left of the ${h[0]%60?'short limit':fl(h[0]/60,'hour')}`:'',...M.filter(v=>agIgjen(v)<p).slice(0,1).map(v=>`${esc(v[3])} ${agIgjen(v)}%`),gml].filter(Boolean).join(', ')}</span></div></div>`;
}
const agInni=()=>{const R=Object.keys(AGN).map(agRad).join('');return R&&R+`<button class="bt liten ikon" data-do="aglest" ${agHenter?'disabled':''} aria-label="Read the limits again" title="Read again">${ic('rotate-ccw')}</button>`};
const agDel=()=>{if(!own||demo)return'';setTimeout(agHent);return`<section class="agl" id="agl" aria-label="What is left of your limits" ${agInni()?'':'hidden'}>${agInni()}</section>`};
function agTegn(){const e=$('agl');if(!e)return;const h=agInni();e.hidden=!h;if(e.innerHTML!==h)e.innerHTML=h}
const AGDO={aglest:()=>agHent(true)};
// Når en annen side vises, spørres det bare hvis varselet er på og en AI er brukt den siste halvtimen.
setInterval(()=>{if(page==='ai'&&!document.hidden)return agHent();const v=vValg('aigrense');if((v.m||v.w)&&Date.now()-agT>12e5&&ais.some(x=>Date.now()-x.t<18e5))agHent()},6e4);
