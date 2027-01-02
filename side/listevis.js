/* Siden for en spilleliste: søk, rekkefølge fra overskriftene, og sangene du nesten alltid hopper over. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
/* ---------- Søk ---------- */
let lvQ='',lvId='';const lvSok=l=>{if(lvId!==l.id){lvId=l.id;lvQ=''}return lvQ.trim().toLowerCase()};
// Plassene i lista som vises. Uten søk er det alle, i rekkefølge.
function lvUtvalg(l){const q=lvSok(l),I=l.s.map((_,i)=>i);if(!q)return I;const ord=sosOrd(q);return I.filter(i=>{const T=l.s[i].slice(0,3).filter(v=>typeof v==='string');return ord(abOrd(T.join(' ')))||T.some(v=>v.toLowerCase().includes(q))})}
const lvFelt=()=>`<label class="sfl lvsk">${ic('search')}<input class="in" id="lvsok" type="search" value="${esc(lvQ)}" placeholder="Find a song" aria-label="Find a song in this playlist" autocomplete="off" spellcheck="false" maxlength="60"></label>`;
const lvNytt=()=>{msAntall=1;bfHold()};
document.addEventListener('input',e=>{if(e.target.id!=='lvsok'||e.isComposing)return;lvQ=e.target.value;lvNytt()});
document.addEventListener('compositionend',e=>{if(e.target.id==='lvsok'){lvQ=e.target.value;lvNytt()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.id==='lvsok'&&lvQ){e.preventDefault();lvQ='';lvNytt()}});
/* ---------- Rekkefølgen ---------- */
// Lista ligger lagret i den nye rekkefølgen, så den spilles slik også. Det som mangler, står alltid nederst.
const LVKOL={t:['Title',[0,1]],a:['Artist',[1,0]],al:['Album',[2]],d:['Time',[3]]},lvSml=new Intl.Collator('en',{sensitivity:'base',numeric:true});
const lvOrden=(k,ned)=>(x,y)=>{for(const[n,i]of LVKOL[k][1].entries()){const a=x[i],b=y[i];if(!a!==!b)return a?-1:1;const d=i===3?a-b:lvSml.compare(a||'',b||'');if(d)return n||!ned?d:-d}return 0};
// Hvilken vei lista er sortert nå, lest av lista selv. Den du trykket på sist, går foran når flere passer.
let lvSist='';function lvSortert(l){
  const S=l.s;if(S.length<2)return null;for(const k of new Set([lvSist,...Object.keys(LVKOL)]))if(k){const i=LVKOL[k][1][0];if(S.every(x=>x[i]===S[0][i]))continue;for(const ned of[false,true]){const o=lvOrden(k,ned);if(S.every((x,j)=>!j||o(S[j-1],x)<=0))return{k,ned}}}return null;
}
function lvHode(l){
  const n=lvSortert(l),h=(k,c='')=>{const på=n?.k===k;return`<button class="${c}${på?' paa':''}" data-do="lvsorter" data-id="${k}" aria-label="Sort by ${LVKOL[k][0].toLowerCase()}${på?n.ned?', now last to first':', now first to last':''}">${LVKOL[k][0]}${på?ic(n.ned?'arrow-up':'arrow-down'):''}</button>`};
  return`<div class="lvh"><span>${h('t')}${h('a')}</span>${h('al','lstal')}${h('d','sndt')}</div>`;
}
function lvSorter(k){
  const l=lstHer();if(!l||!LVKOL[k]||venterPåFil())return;const n=lvSortert(l),S=[...l.s].sort(lvOrden(k,n?.k===k&&!n.ned));lvSist=k;if(S.every((x,i)=>x===l.s[i]))return lvNytt();
  const før=l.s;l.s=S;undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(!q)return;const P=new Map(før.flatMap((x,i)=>[[x,i],[lstNk(x),i]])),p=x=>P.get(x)??P.get(lstNk(x))??1e9;q.s=[...q.s].sort((a,b)=>p(a)-p(b))};
  save();lvNytt();say(`${l.n} is sorted by ${LVKOL[k][0].toLowerCase()}.`,true);
}
/* ---------- Sangene du hopper over ---------- */
// {sangen: [ganger hoppet over før halvveis (days.hs), ganger begynt]}. En avspilling teller som begynt når den er hoppet over, eller kom minst halvveis.
const LVHOPP=5,LVANDEL=.8;let lvHusk=[null,'',null];
function lvHopp(){
  const P=msAlle(),S=store.lytt||[],id=JSON.stringify([store.days[key(Date.now())]?.hs,S.length]);if(lvHusk[0]===P&&lvHusk[1]===id)return lvHusk[2];
  const H=new Map;for(const k in store.days){const h=store.days[k].hs;if(h)for(const i in h){const j=lyKan(S,+i);H.set(j,(H.get(j)||0)+h[i])}}
  const F=new Map;for(const x of P)if(H.get(x.i)>=LVHOPP&&x.m>=(S[x.i]?.[2]||0)/2)F.set(x.i,(F.get(x.i)||0)+1);
  const R=new Map;for(const[i,h]of H){const n=h+(F.get(i)||0);if(h>=LVHOPP&&h/n>=LVANDEL&&S[i]?.[0])R.set(lstNk(S[i]),[h,n])}
  lvHusk=[P,id,R];return R;
}
// Sangene i lista som foreslås tatt ut: {plassen: [hoppet, begynt]}. De du har sagt skal bli, står i l.be.
function lvForslag(l){const H=lvHopp(),R=new Map;if(H.size){const be=new Set(l.be);l.s.forEach((x,i)=>{const k=lstNk(x),h=H.get(k);if(h&&!be.has(k))R.set(i,h)})}return R}
function lvLinje(F){const n=F.size;return n?`<div class="lvf">${ic('skip-forward')}<b>You nearly always skip ${n===1?'one':n} of these songs</b><span><button class="bt" data-do="lvbehold">Keep ${n===1?'it':'them'}</button><button class="bt bk" data-do="lvut">Take out ${fl(n,'song')}</button></span></div>`:''}
const lvMerke=h=>h?`<span class="lvm">Skipped ${h[0]} of ${h[1]} times</span>`:'';
const LVDO={lvsorter:lvSorter,
  lvbehold:()=>{const l=lstHer(),F=l&&lvForslag(l);if(!F?.size||venterPåFil())return;const N=new Set([...F.keys()].map(i=>lstNk(l.s[i]))),n=F.size;l.be=[...new Set([...(l.be||[]),...N])];undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(q?.be){q.be=q.be.filter(k=>!N.has(k));if(!q.be.length)delete q.be}};save();draw();say(n===1?'The song stays.':'The songs stay.',true)},
  lvut:()=>{const l=lstHer(),F=l&&lvForslag(l);if(!F?.size||venterPåFil())return;const ut=[...F.keys()].map(i=>[i,l.s[i]]),navn=lstNavn(...ut[0].toReversed());l.s=l.s.filter((_,i)=>!F.has(i));
    undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(!q)return;const S=[...q.s];for(const[i,x]of ut)if(!S.includes(x))S.splice(i,0,x);q.s=S};save();draw();say(ut.length>1?`${fl(ut.length,'song')} are out of ${l.n}.`:`${navn} is out of ${l.n}.`,true)}};
