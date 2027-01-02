/* Dailies øverst på Overview: spillene som nullstilles samtidig, står sammen, og et trykk på spillet haker av. Settes inn foran start.js av build.py. */
// Valgt av Mathias 28.12.2026 (topp-overview A). Når alle er gjort, er raden borte. Den følger bryterne for Dailies og Weeklies i Settings, Next.
const DLRKORT={'Honkai: Star Rail':'Star Rail','Neverness to Everness':'Neverness','Arknights: Endfield':'Endfield','Umamusume: Pretty Derby':'Umamusume','Punishing: Gray Raven':'Gray Raven','Persona5: The Phantom X':'The Phantom X','Girls’ Frontline 2: Exilium':'Exilium','The Seven Deadly Sins: Origin':'Seven Deadly Sins','Snowbreak: Containment Zone':'Snowbreak','RAID: Shadow Legends':'RAID','Etheria: Restart':'Etheria','Goddess of Victory: NIKKE':'NIKKE'};
const dlrNavn=n=>{const v=vis(n);return has(DLRKORT,v)?DLRKORT[v]:v};
// Gruppene for d (dag) eller u (uke): [{t: når de nullstilles, eller 0 når kildene er uenige om tiden, L: [oppgave, ferdig]}], den som haster mest, først.
function dlrGrupper(O,k){
  const M=new Map;for(const o of O){const x=k==='d'?o.dag:o.uke;if(!x||k==='u'&&x.slutt-Date.now()>=1728e5)continue;const t=k==='u'||gqValg(o.n).vet?x.slutt:0;M.has(t)||M.set(t,[]);M.get(t).push([o,x.ferdig])}
  const G=[...M].map(([t,L])=>({k,t,L}));return G.some(g=>g.L.some(x=>!x[1]))?G.sort((a,b)=>(a.t||Infinity)-(b.t||Infinity)):[];
}
// På Next vises den også når Overview ikke viser det som trenger deg.
function dlrRad(next=false){
  if(!loaded&&!demo||!next&&(nxtS().over===false||oppRed))return'';const av=nxtAv();if(av.includes('daglig')&&av.includes('ukentlig'))return'';
  const O=gqOppgaver(),G=[...(av.includes('daglig')?[]:dlrGrupper(O,'d')),...(av.includes('ukentlig')?[]:dlrGrupper(O,'u'))];if(!G.length)return'';
  return`<section class="dlrad" aria-label="Dailies"><div class="dlrgr">${G.map(({k,t,L})=>{const T=t?`${k==='u'?'Weeklies reset':'Resets'} in ${gqOm(t-Date.now())}`:'';
    return`<div role="group" aria-label="${T||'Dailies'}"><h6>${T||'Dailies'}</h6><div>${L.map(([o,f])=>`<button class="${f?'gjort':''}" data-do="gqhak" data-id="${k}|${esc(o.n)}" aria-pressed="${f}" aria-label="${esc(vis(o.n))}, ${k==='u'?'weeklies':'dailies'}">${ico(o.n)}<span class="el">${esc(dlrNavn(o.n))}</span><i class="dlrok">${ic('check')}</i></button>`).join('')}</div></div>`}).join('')}</div></section>`;
}
/* ---------- Claude Code og Codex mens du var borte: én linje i boksen AI today ---------- */
// Den siste pausen du kom tilbake fra i dag, der de jobbet minst fem minutter. Står til du har trykket på den, eller dagen er over.
let abSett=0;try{abSett=+localStorage.getItem('altmulig-aiborte')||0}catch{}
function borteSist(){
  const P=store.pc||[],i0=+dayAt(0);
  for(let i=P.length-1;i>0;i--){const a=P[i-1][1],b=P[i][0];if(b<i0||b<=abSett)return null;if(b-a<6e5)continue;const L=aiPros(a,b),m=add(L.map(p=>p.m));if(m>=5)return{b,m,A:new Set(L.flatMap(p=>[...p.A]))}}return null;
}
function borteLinje(){
  const x=borteSist();if(!x)return'';const hv=x.A.size>1?'Claude Code and Codex':x.A.has('x')?'Codex':'Claude Code';
  return`<button class="dlrai" data-do="dlrai" data-id="${x.b}" aria-label="${hv} worked for ${dur(x.m)} while you were away. Open the timeline">${aiIkoner(x.A)}<span class="el">${dur(x.m)} while you were away</span></button>`;
}
const DLRDO={dlrai:t=>{abSett=+t;try{localStorage.setItem('altmulig-aiborte',t)}catch{}store.aisyn='linje';if(loaded)save();aiFane='ainaa';aiValgt='';location.hash='ai'}};
