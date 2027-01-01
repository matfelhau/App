/* Spillets egne tall fra Steam over tid: uke for uke på siden for spillet, etter hver økt, og i rutene øverst. Settes inn foran start.js av build.py. */
// Endringene i h regnes om til {tall: [[tid, før, etter], ...]}, eldst først. Neste kjente verdi for tallet er det det ble endret til.
const PTE=new WeakMap;let ptValgt='',ptAlle=false;
function ptEndret(g){
  if(PTE.has(g))return PTE.get(g);const N=new Map(g.tall),R=Object.create(null);for(let i=g.h.length-1;i>=0;i--){const[t,o]=g.h[i];if(Number.isFinite(t))for(const k in o)if(Number.isFinite(o[k])&&N.has(k)){(R[k]||=[]).unshift([t,o[k],N.get(k)]);N.set(k,o[k])}}PTE.set(g,R);return R;
}
// En endring hører til den siste økta som var slutt da Steam ble spurt.
const ptOkt=(n,t,S=store.sess)=>S.findLast(s=>s.s<=Date.now()&&s.n===n&&s.e<=t&&s.m>=1),ptGrei=v=>nf(v,v%1?1:0);
// Øktene til ett spill, så det ikke letes gjennom alle for hver prestasjon og hver endring. Listen huskes mens siden tegnes.
const ptEgne=n=>{const M=bibBuf?bibBuf.PE||=new Map:new Map;if(!M.has(n))M.set(n,store.sess.filter(s=>s.n===n));return M.get(n)};
// Tall som bare vokser, vises som hvor mye de vokste hver uke. Går et tall opp og ned, vises det tallet var på slutten av uken.
function ptUker(x,g,k){
  const E=ptEndret(g)[k],alle=g.h.map(q=>q[0]).filter(Number.isFinite);if(!alle.length)return null;const n=x.m||x.n,EG=ptEgne(n),naar=t=>ptOkt(n,t,EG)?.e??t,start=mandag(naar(Math.min(...alle))),slutt=mandag(Date.now()),teller=!E||E.every(e=>e[2]>=e[1]),U=[];for(let u=start;u<=slutt;u=pluss(u,7))U.push(u);
  const VU=new Map;for(const e of E||[]){const u=mandag(naar(e[0]));VU.has(u)||VU.set(u,[]);VU.get(u).push(e)}
  let nivaa=E?.[0][1]??g.tall.find(q=>q[0]===k)?.[1]??0;const D=U.map(u=>{const L=VU.get(u)||[];if(L.length)nivaa=L.at(-1)[2];return teller?add(L.map(e=>e[2]-e[1])):nivaa}).slice(-26);return{U:U.slice(-26),D,teller};
}
function prTallfelt(g){
  const T=prTallene(g),x=medNavn(sideNavn),E=ptEndret(g),h=g.h.at(-1)?.[1],L=ptAlle?T:[...T].sort((a,b)=>!!E[b.k]-!!E[a.k]).slice(0,12),valgt=T.find(o=>o.k===ptValgt)||L.find(o=>E[o.k])||null;
  let graf='';if(valgt){const u=ptUker(x,g,valgt.k);graf=u&&u.U.length>1&&u.D.some(v=>v)?`<div class="ptg"><div class="t"><div><h3>${esc(valgt.n)}, week by week</h3><p class="m">${u.teller?`${ptGrei(u.D.at(-1))} this week, ${ptGrei(u.D.at(-2))} the week before`:'What it was when each week ended'}</p></div></div>${linjer([{n:valgt.n,f:spillTone(x),D:u.D}],u.U.map(k=>({l:fmt(from(k),SH),full:`Week from ${fmt(from(k),{day:'numeric',month:'long'})}`})),{tid:false,flate:true,naa:u.teller,ord:u.teller?'New':valgt.n,vis:ptGrei})}</div>`:`<p class="m ptv">${esc(valgt.n)} gets its own graph when MAYA has followed it for two weeks.</p>`}
  return`<section>${hdr('Numbers from the game',`Updated ${prSist(g.t)}`)}<div class="prt">${L.map(o=>`<button data-do="pttall" data-id="${esc(o.k)}" aria-pressed="${valgt===o}"><span class="m el" title="${esc(o.n)}">${esc(o.n)}</span><b>${ptGrei(o.v)}</b>${h&&Number.isFinite(h[o.k])&&o.v>h[o.k]?`<span class="m">${nf(o.v-h[o.k],1)} more than last time</span>`:''}</button>`).join('')}</div>${T.length>12?`<button class="bt ptm" data-do="ptalle">${ptAlle?'Show fewer':`Show all ${nf(T.length)}`}</button>`:''}${graf}</section>`;
}
/* Det en økt ga i spillet. Er det hentet flere ganger etter samme økt, legges det sammen. */
function ptOktTall(x){
  if(!own||demo)return[];if(!PR){prLes();return[]}const g=PR[prId(medNavn(x.n))];if(!g?.h?.length)return[];const E=ptEndret(g),R=[];
  for(const o of prTallene(g)){const L=E[o.k];if(!L||L.some(e=>e[2]<e[1]))continue;const v=add(L.filter(e=>e[0]>=x.e&&ptOkt(x.n,e[0])===x).map(e=>e[2]-e[1]));if(v>0)R.push([o.n,v])}return R;
}
const ptOktFelt=x=>{const L=ptOktTall(x);return L.length?`<section>${hdr('In the game','What went up in this session, from Steam')}<div class="ptk">${L.slice(0,12).map(([n,v])=>`<span><b>${ptGrei(v)}</b><span class="m">${esc(n)}</span></span>`).join('')}</div></section>`:''};
/* Rutene øverst: pilen bytter ruta med et av tallene fra spillet. store.sgtall={spill: {rute: tallet}}. */
const renskSgtall=o=>o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.entries(o).filter(([,v])=>v&&typeof v==='object'&&!Array.isArray(v)).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([i,t])=>/^[0-3]$/.test(i)&&typeof t==='string'&&t))])):{};
const ptMitt=x=>PR&&!demo?PR[prId(x)]:null;
function ptRuter(x,K){
  const g=ptMitt(x),T=g?prTallene(g):[];if(!T.length)return K;const V=valgtFor(store.sgtall,x)||{},n=x.m||x.n;
  return K.map((r,i)=>{const o=T.find(o=>o.k===V[i]),pil=`<button class="bt ikon ptp" data-do="ptvelg" data-id="${i}" aria-haspopup="menu" aria-label="Change ${esc(o?o.n:r[2])} to a number from the game" title="Show another number">${ic('chevron-down')}</button>`;if(!o)return[...r.slice(0,4),(r[4]||'')+pil,r[5]];
    const uke=add((ptEndret(g)[o.k]||[]).filter(e=>e[2]>e[1]&&until(key(e[0]))>-7&&until(key(ptOkt(n,e[0],ptEgne(n))?.e??e[0]))>-7).map(e=>e[2]-e[1]));return['gamepad-2',r[1],`<span class="el" title="${esc(o.n)}">${esc(o.n)}</span>`,ptGrei(o.v),pil,uke>0?`${ptGrei(uke)} more the last 7 days`:`Updated ${prSist(g.t)}`]});
}
function ptMeny(i){
  const x=medNavn(sideNavn),g=ptMitt(x),b=document.querySelector(`[data-do=ptvelg][data-id="${i}"]`)?.getBoundingClientRect();if(!g||!b)return;const V=valgtFor(store.sgtall,x)||{},E=ptEndret(g),T=[...prTallene(g)].sort((a,b)=>!!E[b.k]-!!E[a.k]).slice(0,14),sett=k=>()=>{if(venterPåFil())return;const n={...V};if(k)n[i]=k;else delete n[i];const f=utenNavn(store.sgtall,x);store.sgtall=Object.keys(n).length?{...f,[fastNavn(x)]:n}:f;save();draw()};
  meny([`From ${x.n}`,...T.map(o=>['',o.n,sett(o.k),{h:ptGrei(o.v),valgt:V[i]===o.k}]),...(V[i]?[null,['undo-2','Back to the usual number',sett('')]]:[])],b.right-230,b.bottom+4);
}
/* Fra en prestasjon til økta du fikk den i. Målte ikke MAYA da, åpnes dagen når den finnes. */
function ptTil(t){const n=medNavn(sideNavn),s=ptEgne(n.m||n.n).findLast(s=>s.s<=Date.now()&&t>=s.s-6e4&&t<=s.e+6e4),k=key(t);return s?`<button class="ptl" data-do="eogaa" data-id="${mid(s)}" title="Open the session">`:k<=key(Date.now())&&Object.keys(store.days[k]?.a||{}).length?`<button class="ptl" data-do="ukokt" data-id="${k}" title="See the day in Sessions">`:''}
const PTDO={pttall:k=>{ptValgt=k;draw()},ptalle:()=>{ptAlle=!ptAlle;draw()},ptvelg:ptMeny};
