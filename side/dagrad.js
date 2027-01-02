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
// Tallet på ikonet er kodene spillet har som ikke er krysset av eller gått ut (ho-nykode A, 2.1.2027). Det ligger oppå, så ingenting flytter seg når en kode kommer.
const dlrKode=o=>kdrIgjen(kdrAlle().find(([n])=>likt(n)===likt(o.n))?.[1]||[]),dlrTall=(o,n)=>n?`<button class="dlrkt" data-do="dlrkoder" data-id="${esc(o.n)}" aria-haspopup="dialog" aria-label="${fl(n,'code')} for ${esc(vis(o.n))}">${n>9?'9+':n}</button>`:'';
// De samme knappene som på Codes. MAYA løser ikke inn noe selv. Går en kode ut mens boksen står, blir den borte.
let dlrKT=0;
function dlrKoder(g,nytt=false){
  clearTimeout(dlrKT);const e=document.querySelector(`[data-do=dlrkoder][data-id="${CSS.escape(g)}"]`),id='dlrkoder'+g,K=dlrKode({n:g}),åpen=tittFast&&tittVed===id;if(!e||!K.length||åpen&&!nytt)return åpen||!nytt?tittBort():0;if(nytt&&!åpen)return;
  const s=kdrSted(kdrAlle().find(([n])=>likt(n)===likt(g))[0]),når=x=>!x.b?esc(x.n):kdrDager(x)<4?kdrFrist(x):`Until ${jDag(x.b)}`,rad=e.closest('.dlrkw');
  tittVis(rad,id,`<div class="dlrkl" role="dialog" aria-label="Codes for ${esc(vis(g))}">${s.u?'':`<p class="m">In the game${s.s?`: ${esc(s.s)}`:''}</p>`}${K.map(x=>`<div><span><b>${esc(x.k)}</b><span class="m">${når(x)}</span></span><button class="bt" data-do="kdrkopi" data-id="${esc(x.i)}" aria-label="Copy ${esc(x.k)}">${ic('copy')}Copy</button>${s.u?`<button class="bt ikon" data-do="kdrapne" data-id="${esc(x.i)}" aria-label="Open the page for ${esc(x.k)}" title="Open the page">${ic('arrow-up-right')}</button>`:''}</div>`).join('')}</div>`,true);
  const b=$('titt');b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,rad.getBoundingClientRect().left-7))+'px';if(!nytt&&e.matches(':focus-visible'))b.querySelector('button')?.focus({preventScroll:true});
  const til=Math.min(...K.filter(x=>x.b).map(kdrSlutt))-Date.now();if(til<864e5)dlrKT=setTimeout(()=>{soft();dlrKoder(g,true)},Math.max(0,til)+500);
}
document.addEventListener('keydown',e=>{const g=e.key==='Escape'&&e.target.closest?.('.dlrkl')&&tittVed.slice(8);if(g)document.querySelector(`[data-do=dlrkoder][data-id="${CSS.escape(g)}"]`)?.focus({preventScroll:true})},true);
// Daily run på samme rad (ho-startrunde A, 2.1.2027): den samme runden og de samme reglene som på Gacha. Mens den går, står spillet du er i på knappen, og et trykk går til runden. Er alt gjort, er knappen borte.
function dlrRunde(){
  const n=drnNaa();if(n?.st==='done')return'';
  if(n){const g=n.L[n.i][0],[t]=drnTekst(n);return`<button class="bt dlrrk" data-do="dlrrunde" data-tip="${esc(t)}" aria-label="Daily run. ${esc(t)}. Open it">${ico(g)}<span class="el">${esc(dlrNavn(g))}</span></button>`}
  return drnAlle().length>1&&drnSpill().some(g=>!drnGjort(g))?`<button class="bt dlrrk" data-do="dlrrunde">${ic('play')}Daily run</button>`:'';
}
function dlrStart(){
  if(globalThis.event?.detail>1)return;if(drnNaa()){location.hash='gacha';return}
  drnStart();draw();document.querySelector('[data-do=dlrrunde]')?.focus({preventScroll:true});
}
// På Next vises den også når Overview ikke viser det som trenger deg.
function dlrRad(next=false){
  if(!loaded&&!demo||!next&&(nxtS().over===false||oppRed))return'';const av=nxtAv();if(av.includes('daglig')&&av.includes('ukentlig'))return'';
  const G=dlrGrupper(gqOppgaver(),!av.includes('daglig'),!av.includes('ukentlig'));if(!G.length)return'';
  const run=dlrRunde(),KO=new Map(kdrAlle().map(([n,K])=>[likt(n),kdrIgjen(K).length]));
  return`<section class="dlrad${run?' dlrmr':''}${G.length>1?' dlrfl':''}" aria-label="Dailies">${run}<div class="dlrgr">${G.map(({d,u,L})=>{const om=t=>gqOm(t-Date.now()),to=L.some(x=>x[1]!==undefined&&x[2]!==undefined),T=to||u&&!d?[d?`Dailies reset in ${om(d)}`:'',u?`${d?'weeklies':'Weeklies reset'} in ${om(u)}`:''].filter(Boolean).join(', '):d?`Resets in ${om(d)}`:'Dailies';
    return`<div role="group" aria-label="${T}"><h6>${T}</h6><div>${L.map(([o,fd,fu])=>{const kt=dlrTall(o,KO.get(likt(o.n))||0),navn=`${ico(o.n)}<span class="el">${esc(dlrNavn(o.n))}</span>`;
      return to?`<span class="dlrkw dlrto ${fd!==false&&fu!==false?'gjort':''}">${navn}${[['d',fd,'Daily'],['u',fu,'Weekly']].filter(x=>x[1]!==undefined).map(([k,f,t])=>dlrKnapp(o,k,f,DLROK()+t)).join('')}${kt}</span>`:`<span class="dlrkw dlren">${dlrKnapp(o,fd===undefined?'u':'d',fd??fu,navn+DLROK())}${kt}</span>`}).join('')}</div></div>`}).join('')}</div></section>`;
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
const DLRDO={dlrkoder:g=>dlrKoder(g),dlrrunde:dlrStart,dlrai:t=>{abSett=+t;try{localStorage.setItem('altmulig-aiborte',t)}catch{}store.aisyn='linje';if(loaded)save();aiFane='ainaa';aiValgt='';location.hash='ai'}};
