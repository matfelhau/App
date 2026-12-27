/* PC time: når du var på PC-en hver dag, dagen du trykker på i grafen, og om tida er vanlig for deg. Settes inn foran start.js av build.py. */
// pcDag er dagen ringen viser, som 'ÅÅÅÅ-MM-DD'. Den gjelder bare så lenge dagen er med i perioden.
let pcDag='';
const pcDagK=()=>{const k=pcDag&&page==='pc-tid'?-until(pcDag):-1,e=pB();return k>=e&&k<e+len()&&k>=0?k:-1};
/* ---------- Fra og til ---------- */
// Et opphold på tre timer skiller to kvelder, ikke midnatt. Begynner kvelden mellom 00 og 04, hører den til dagen før.
let pcSpennFor='',pcSpennM=new Map;
function pcSpenn(k){
  const P=store.pc||[],id=P.length+'|'+P.at(-1);
  if(id!==pcSpennFor){
    pcSpennFor=id;pcSpennM=new Map;const K=[];for(const[a,b]of P.filter(x=>Array.isArray(x)&&x[1]>=x[0]).sort((x,y)=>x[0]-y[0])){const s=K.at(-1);if(s&&a-s[1]<108e5)s[1]=Math.max(s[1],b);else K.push([a,b])}
    for(const[a,b]of K){const d=key(new Date(a).getHours()<4?a-144e5:a),m=pcSpennM.get(d);if(m)m[1]=b;else pcSpennM.set(d,[a,b])}
  }
  const d=key(dayAt(k));return store.pcti&&d>store.pcti?pcSpennM.get(d)||null:null; // eldre dager har bare hele timer
}
const pcNaa=(k,e)=>!k&&Date.now()-e<GAP,pcKlokke=k=>{const s=pcSpenn(k);return!s?'':s[1]-s[0]>=864e5?'All day':`${klok(s[0])}–${pcNaa(k,s[1])?'now':klok(s[1])}`};
const pcUnder=(b,n,f)=>page==='pc-tid'&&!f&&n<=7&&b.a===b.b&&pcKlokke(b.a)?`<small>${pcKlokke(b.a)}</small>`:'';
// Typene i dagene du peker på, med fargen foran, og når du satte deg og ga deg.
function pcTips(a,b){
  const L=rank(group(a,b,'','c')).filter(x=>x[1]>=1),R=L.slice(5),s=a===b&&pcKlokke(a);return L.slice(0,5).map(([c,m])=>`\n\u0002${ringF(c)}|${visT(c)}\t${dur(m)}`).join('')+(R.length?`\n${R.length} more\t${dur(add(R.map(x=>x[1])))}`:'')+(s?`\nOn the PC\t${s}`:'');
}
/* ---------- Dagen du trykker på ---------- */
const pcTrykk=b=>page==='pc-tid'&&b.a===b.b&&!b.no?`data-do="pcdag" data-id="${key(dayAt(b.a))}" aria-pressed="${pcDagK()===b.a}"`:'';
const pcMerke=(B,x,y)=>{const i=pcDagK()<0?-1:B.findIndex(b=>b.a===b.b&&b.a===pcDagK());return i<0?'':`<i class="pcstr" style="left:${x(i)}%"></i><i class="pk" style="left:${x(i)}%;top:${y(B[i].m)}%"></i><span class="tp ${i===B.length-1?'h':i?'':'v'}" style="left:${x(i)}%;top:${y(B[i].m)}%">${dur(B[i].m)}</span>`};
function pcVelgDag(k){pcDag=pcDagK()===-until(k)?'':k;draw();document.querySelector(`#plot>.col[data-id="${k}"]`)?.focus({preventScroll:true})}
function pcDagBort(){const k=pcDag;pcDag='';draw();document.querySelector(`#plot>.col[data-id="${k}"]`)?.focus({preventScroll:true})}
const PCDAGDO={pcdag:pcVelgDag,pcdagbort:pcDagBort};
// Enter på en dag virker som et trykk, se forsiden.js.
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!e.defaultPrevented&&pcDagK()>=0&&!merke&&!perApen&&!grafStor&&!toppApen&&!zoom&&!$('dlg').open&&!$('smeny')&&!$('sf').contains(e.target)&&!e.target.closest?.('input,select'))pcDagBort();
});
addEventListener('hashchange',()=>{pcDag=''});
// Uker og måneder har ingen dag å merke i grafen, så da viser ringen hele perioden.
document.addEventListener('click',e=>{if(/^[um]$/.test(e.target.closest?.('[data-do=grain]')?.dataset.id||''))pcDag=''},true);
/* ---------- Er det vanlig? ---------- */
// De samme ukedagene i de åtte ukene før. I dag er ikke ferdig, så den er ikke med. null før det er åtte uker å måle mot.
function pcVanlig(f){
  const N=len(),e=pB()||(N>1?1:0),n=N-(e-pB());if(N>7||n<1||!e||age()<e+n-1+56)return null;
  let s=0;for(let i=1;i<9;i++)s+=span(e+n-1+7*i,e+7*i,f);const v=s/8,m=span(e+n-1,e,f);if(v<1&&m<1)return null;
  return{v,m,n,ord:Math.abs(m-v)<Math.max(20,v*.15)?'Usual':m<v?'Low':'High'};
}
const pcOrd=f=>{const u=pcVanlig(f);return u?`<b class="ovl ${u.ord==='Low'?'lav':u.ord==='High'?'hoy':''}" tabindex="0" data-tip="${esc(`${u.n===7?'A usual week':u.n===1?'A usual day like this':`Usual for these ${u.n} days`}\t${dur(u.v)}\nThis time\t${dur(u.m)}${pB()?'':'\nToday is not counted yet'}`)}">${u.ord}</b>`:''};
/* ---------- Knappene for perioden ---------- */
const PCPER=[['uke','This week'],['forrige','Last week']];
const pcPeriode=()=>`<span class="pcper"><span class="ss" role="group" aria-label="Period">${PCPER.map(([v,t])=>`<button data-do="perfast" data-id="${v}" aria-pressed="${peri?.v===v}" ${fastPeri(v)?'':sperret(t,fastHvorfor())}>${t}</button>`).join('')}<button data-do="per" data-id="7" aria-pressed="${!peri&&per===7}">Last 7 days</button></span>${period(peri?!PCPER.some(x=>x[0]===peri.v):per!==7)}</span>`;
