/* Dailies øverst på Overview: spillene som nullstilles samtidig, står sammen, og et trykk på spillet haker av. Settes inn foran start.js av build.py. */
// Valgt av Mathias 28.12.2026 (topp-overview A). Når alle er gjort, er raden borte. Den følger bryterne for Dailies og Weeklies i Settings, Next.
const DLRKORT={'Honkai: Star Rail':'Star Rail','Neverness to Everness':'Neverness','Arknights: Endfield':'Endfield','Umamusume: Pretty Derby':'Umamusume','Punishing: Gray Raven':'Gray Raven','Persona5: The Phantom X':'The Phantom X','Girls’ Frontline 2: Exilium':'Exilium','The Seven Deadly Sins: Origin':'Seven Deadly Sins','Snowbreak: Containment Zone':'Snowbreak','RAID: Shadow Legends':'RAID','Etheria: Restart':'Etheria','Goddess of Victory: NIKKE':'NIKKE'};
const dlrNavn=n=>{const v=vis(n);return has(DLRKORT,v)?DLRKORT[v]:v};
// Gruppene: [{d: når dailies nullstilles, u: når weeklies gjør det, begge 0 når de ikke vises eller kildene er uenige, L: [[oppgave, ferdig i dag, ferdig i uka]]}], den som haster mest, først. undefined er en ring som ikke vises.
// Hvert spill står én gang, med en ring for hver (Mathias valgte A 1.1.2027). Weeklies kommer de to siste dagene. Raden står til alt er gjort, så ingen ring forsvinner mens du haker av.
function dlrGrupper(O,medD,medU){
  const X=O.map(o=>{const u=medU&&o.uke&&o.uke.slutt-Date.now()<1728e5?o.uke:null;return{o,d:medD?o.dag:null,u,dt:medD&&gqValg(o.n).vet?o.dag.slutt:0,ut:u?u.slutt:0}}).filter(x=>x.d||x.u),M=new Map;
  if(!X.some(x=>x.d&&!x.d.ferdig||x.u&&!x.u.ferdig))return[];
  for(const x of X){const U=X.filter(y=>!!y.d===!!x.d&&y.dt===x.dt&&y.ut).map(y=>y.ut),ut=x.ut||(U.length?Math.min(...U):0),k=[!!x.d,x.dt,ut].join();M.has(k)||M.set(k,{d:x.dt,u:ut,L:[]});M.get(k).L.push([x.o,x.d?.ferdig,x.u?.ferdig])}
  return[...M.values()].sort((a,b)=>(a.d||a.u||Infinity)-(b.d||b.u||Infinity));
}
const dlrKnapp=(o,k,f,inn)=>`<button class="${f?'gjort':''}" data-do="gqhak" data-id="${k}|${esc(o.n)}" aria-pressed="${f}" aria-label="${esc(vis(o.n))}, ${k==='u'?'weeklies':'dailies'}">${inn}</button>`,DLROK=()=>`<i class="dlrok">${ic('check')}</i>`;
// På Next vises den også når Overview ikke viser det som trenger deg.
function dlrRad(next=false){
  if(!loaded&&!demo||!next&&(nxtS().over===false||oppRed))return'';const av=nxtAv();if(av.includes('daglig')&&av.includes('ukentlig'))return'';
  const G=dlrGrupper(gqOppgaver(),!av.includes('daglig'),!av.includes('ukentlig'));if(!G.length)return'';
  return`<section class="dlrad" aria-label="Dailies"><div class="dlrgr">${G.map(({d,u,L})=>{const om=t=>gqOm(t-Date.now()),to=L.some(x=>x[1]!==undefined&&x[2]!==undefined),T=to||u&&!d?[d?`Dailies reset in ${om(d)}`:'',u?`${d?'weeklies':'Weeklies reset'} in ${om(u)}`:''].filter(Boolean).join(', '):d?`Resets in ${om(d)}`:'Dailies';
    return`<div role="group" aria-label="${T}"><h6>${T}</h6><div>${L.map(([o,fd,fu])=>{const navn=`${ico(o.n)}<span class="el">${esc(dlrNavn(o.n))}</span>`;
      return to?`<span class="dlrto ${fd!==false&&fu!==false?'gjort':''}">${navn}${[['d',fd,'Daily'],['u',fu,'Weekly']].filter(x=>x[1]!==undefined).map(([k,f,t])=>dlrKnapp(o,k,f,DLROK()+t)).join('')}</span>`:dlrKnapp(o,fd===undefined?'u':'d',fd??fu,navn+DLROK())}).join('')}</div></div>`}).join('')}</div></section>`;
}
/* ---------- Claude Code og Codex mens du var borte: én linje i boksen AI today ---------- */
// Den siste pausen du kom tilbake fra i dag, der de jobbet minst fem minutter. Står til du har trykket på den, eller dagen er over.
let abSett=0;try{abSett=+localStorage.getItem('altmulig-aiborte')||0}catch{}
function borteSist(){
  const P=store.pc||[],i0=+dayAt(0);
  for(let i=P.length-1;i>0;i--){const a=P[i-1][1],b=P[i][0];if(b<i0||b<=abSett)return null;if(b-a<6e5)continue;const L=aiPros(a,b),m=add(L.map(p=>p.m));if(m>=5)return{b,m,A:new Set(L.flatMap(p=>[...p.A]))}}return null;
}
function borteLinje(){
  const x=utenNatt(borteSist);if(!x)return'';const hv=x.A.size>1?'Claude Code and Codex':x.A.has('x')?'Codex':'Claude Code';
  return`<button class="dlrai" data-do="dlrai" data-id="${x.b}" aria-label="${hv} worked for ${dur(x.m)} while you were away. Open the timeline">${aiIkoner(x.A)}<span class="el">${dur(x.m)} while you were away</span></button>`;
}
const DLRDO={dlrai:t=>{abSett=+t;try{localStorage.setItem('altmulig-aiborte',t)}catch{}store.aisyn='linje';if(loaded)save();aiFane='ainaa';aiValgt='';location.hash='ai'}};
