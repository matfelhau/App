/* Kvelden som tidslinje: spillene, sangene, og klipp og skjermbilder på minuttet de ble tatt. Settes inn foran start.js av build.py. */
// Én del, brukt på siden for en økt og på #kveld/<dag>. Dagen er den kvelden begynte, etter kveldFor(). Ingenting lagres.
const AFPAUSE=12e5; // pauser over 20 minutter klemmes sammen til samme bredde, uansett hvor lange de er
const afHer=()=>page==='kveld'&&/^\d{4}-\d\d-\d\d$/.test(location.hash.split('/')[1]||'')?location.hash.split('/')[1]:'',afGaa=k=>{location.hash='kveld/'+k};
// Kvelden på dagen, ellers øktene den dagen. En økt etter midnatt som hører til kvelden før, står bare der.
const afOkter=k=>{const S=kveldFor(k);return S.length?S:gameSess().filter(x=>key(x.s)===k&&x.m>=1&&afDag(x)===k)},afDag=x=>{const k=key(x.s);return[k,pluss(k,-1)].find(q=>kveldFor(q).includes(x))||k};
// Skalaen: minuttene i øktene er like brede hele veien. Svarer {p: tid til prosent, t: prosent til tid, min, K: de klemte pausene}.
function afSkala(S){
  const D=[];for(const x of S){const d=D.at(-1);if(d&&x.s-d[1]<=AFPAUSE)d[1]=Math.max(d[1],x.e);else D.push([x.s,Math.max(x.e,x.s+6e4)])}
  const kl=Math.max(9,add(D.map(([a,b])=>(b-a)/6e4))*.075);let v=0;const P=D.map(([a,b],i)=>{const o={a,b,v};v+=(b-a)/6e4;if(i<D.length-1)v+=kl;return o}),W=v,p=t=>{for(const[i,d]of P.entries()){if(t<d.a)return(i?d.v-kl/2:d.v)/W*100;if(t<=d.b)return(d.v+(t-d.a)/6e4)/W*100}return 100},tid=q=>{const m=q/100*W;for(const d of P){if(m<d.v)return null;const l=(d.b-d.a)/6e4;if(m<=d.v+l)return d.a+(m-d.v)*6e4}return P.at(-1).b};
  return{P,W,p,tid,K:P.slice(1).map((d,i)=>[P[i].b,d.a])};
}
// Skjermbilder og klipp fra kvelden. Det som er slettet eller skjult, er ikke i listene.
function afBilder(a,b){
  const inne=t=>t>=a-6e4&&t<=b+6e4,B=SB?.length?sbListe().L.filter(x=>inne(x.t)):[],F=(OQL||[]).length?(OQL||[]).filter(oqSkjult()).filter(x=>x.type==='klipp'&&inne(x.s+x.l*1e3)):[];
  return[...B.map(x=>({t:x.t,b:x})),...F.map(x=>({t:x.s+x.l*1e3,k:x}))].sort((x,y)=>x.t-y.t);
}
const afOrd=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L.at(-1);
let afNaa=null;
function kveldFelt(S,x=null,tittel='The evening'){
  S=[...S].sort((a,b)=>a.s-b.s);if(own){hentSkjerm(3e5);oqLes()}
  const a=S[0].s,slutt=Math.max(...S.map(y=>y.e)),Z=afSkala(S),{p}=Z,G=new Set(S.map(y=>y.n)),L=lyPaa()?S.flatMap(eoSanger).sort((q,r)=>q.s-r.s):[],B=afBilder(a,slutt),F=B.filter(q=>q.k).length,nå=S.some(pagar),T=S.flatMap(eoPrest);
  const bredde=Math.min(4e3,Math.max(620,S.length*70,L.length*30,Z.W*1.6)),synlig=bredde,br=(s,e)=>`left:${p(s).toFixed(2)}%;width:${Math.max(.1,p(e)-p(s)).toFixed(2)}%`;
  // Bilder som ville ligget oppå hverandre, blir én bunke.
  const H=[];for(const q of B){const l=p(q.t)/100*synlig,h=H.at(-1);if(h&&l-h.l<74)h.L.push(q);else H.push({l,L:[q]})}
  if(own&&page!=='spill'){const V=B.filter(q=>q.b).map(q=>q.b).reverse();if(V.length){SBV=V;SBB=sbBunker(V)}}
  const A=[];for(const q of L){const g=A.at(-1);if(g&&g.a===q.a&&!Z.K.some(([f,t])=>f<q.s&&t>g.s))g.e=q.e;else A.push({a:q.a,s:q.s,e:q.e})}
  const st=Z.W>420?60:Z.W>150?60:Z.W>60?30:15,TT=[];for(const d of Z.P){const f=new Date(d.a);f.setMinutes(Math.ceil(f.getMinutes()/st)*st,0,0);for(let t=+f;t<=d.b;t+=st*6e4)if(p(t)/100*synlig>52&&(100-p(t))/100*synlig>52&&(!TT.length||(p(t)-p(TT.at(-1)))/100*synlig>52))TT.push(t)}
  const setning=`From ${klok(a)} to ${nå?'now':klokE({s:a,e:slutt})}, ${afOrd([fl(G.size,'game'),...(L.length?[fl(L.length,'song')]:[]),...(F?[fl(F,'clip')]:[]),...(B.length-F?[fl(B.length-F,'picture')]:[])])}`;
  afNaa={S,L,Z};
  return`<section>${hdr(tittel,setning)}<div class="afr"><div class="afb" data-aften style="min-width:${Math.round(bredde)}px"><u class="afs" hidden><b></b></u>
    <div class="afg">${Z.K.map(([f,t])=>`<s style="${br(f,t)}">${dur((t-f)/6e4)}</s>`).join('')}${S.map(y=>{const w=(p(y.e)-p(y.s))/100*synlig,g=medNavn(y.n);VIST.set(g.id,g);return`<${y===x?'b':`button data-do="eogaa" data-id="${mid(y)}"`} class="blokk" data-aft="${y.s}" data-spill="${esc(y.n)}" ${y===x?'tabindex="0"':''} style="${br(y.s,y.e)};--q:${spillfarge(y.n)}" aria-label="${esc(vis(y.n))}, ${eoKl(y)}, ${dur(y.m)}">${w>26?ico(y.n):''}${w>70?`<span class="el">${esc(vis(y.n))}</span>`:''}${w>165?`<span class="m">${dur(y.m)}</span>`:''}</${y===x?'b':'button'}>`}).join('')}${T.map(o=>`<u style="left:${p(o.t).toFixed(2)}%" title="${esc(o.n)}">${prIkon(o)}</u>`).join('')}${page==='kveld'?khlStreker(S,p,synlig):''}</div>
    ${L.length?`<div class="afl eosl">${L.map(q=>`<a href="${sangAdr(q.a,q.t)}" data-aft="${q.s}" style="${br(q.s,q.e)}" aria-label="${esc(q.t)}, ${esc(q.a)}, ${klok(q.s)}">${omsl(q.a,q.al||q.t)}</a>`).join('')}</div><div class="afa" aria-hidden="true">${A.filter(g=>(p(g.e)-p(g.s))/100*synlig>24).map(g=>`<span class="el" style="${br(g.s,g.e)};--q:${artFarge(sjNokkel(g.a))}">${esc(g.a)}</span>`).join('')}</div>`:''}
    ${H.length?`<div class="afk">${H.map(h=>{const q=h.L[0],m=h.L.length>1?`<em>${h.L.length}</em>`:'',s=`style="left:clamp(0px,calc(${p(q.t).toFixed(2)}% - 32px),calc(100% - 64px))"`;return q.k?`<button class="oqb" data-do="oqvis" data-id="${esc(q.k.id)}" data-oq="${esc(q.k.id)}" data-aft="${q.t}" ${s} aria-label="Watch the clip from ${klok(q.t)}">${OQB.get(q.k.id)?`<img src="${OQB.get(q.k.id)}" alt="">`:`<i>${ic('video')}</i>`}${ic('play')}${m}</button>`:`<button class="sbk" data-do="sbapne" data-id="${esc(q.b.id)}" data-sb="${esc(q.b.id)}" data-aft="${q.t}" ${s} aria-label="Open the picture from ${klok(q.t)}"><i>${ic('image')}</i>${m}</button>`}).join('')}</div>`:''}
    <div class="aft m" aria-hidden="true"><s style="left:0;translate:0">${klok(a)}</s>${TT.map(t=>`<s style="left:${p(t).toFixed(2)}%">${klok(t)}</s>`).join('')}<s style="left:100%;translate:-100%">${nå?'Now':klok(slutt)}</s></div></div></div></section>`;
}
/* ---------- Minuttet under musa, og piltastene ---------- */
function afVis(b,t){
  const u=b?.querySelector('.afs');if(!u||!afNaa)return;const{S,L,Z}=afNaa;if(t===null||t===undefined){u.hidden=true;return}
  const y=S.findLast(y=>t>=y.s&&t<=y.e),q=L.find(q=>t>=q.s&&t<q.e),x=Z.p(t);u.hidden=false;u.style.left=x+'%';const l=u.firstElementChild;l.textContent=[klok(t),y&&vis(y.n),q&&`${q.t}, ${q.a}`].filter(Boolean).join('   ');
  const B=b.getBoundingClientRect(),w=l.offsetWidth,r=b.parentElement.getBoundingClientRect(),px=B.left+x/100*B.width;l.style.translate=Math.max(r.left-px,Math.min(-w/2,r.right-px-w))+'px 0';
}
document.addEventListener('pointermove',e=>{const b=e.target.closest?.('[data-aften]');for(const o of document.querySelectorAll('[data-aften]'))if(o!==b&&!o.contains(document.activeElement))afVis(o,null);if(!b||!afNaa)return;const r=b.getBoundingClientRect();afVis(b,afNaa.Z.tid(Math.max(0,Math.min(100,(e.clientX-r.left)/r.width*100))))});
document.addEventListener('focusin',e=>{const t=e.target.closest?.('[data-aft]');if(t&&t.matches(':focus-visible'))afVis(t.closest('[data-aften]'),+t.dataset.aft)});
document.addEventListener('focusout',e=>{const t=e.target.closest?.('[data-aft]');if(t)afVis(t.closest('[data-aften]'),null)});
document.addEventListener('keydown',e=>{
  const t=e.target.closest?.('[data-aft]');if(!t||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;e.preventDefault();
  const A=[...t.closest('[data-aften]').querySelectorAll('[data-aft]')].sort((a,b)=>a.dataset.aft-b.dataset.aft),i=A.indexOf(t),n=A[e.key==='Home'?0:e.key==='End'?A.length-1:Math.max(0,Math.min(A.length-1,i+(e.key==='ArrowRight'?1:-1)))];n.focus();n.scrollIntoView({block:'nearest',inline:'nearest'});
});
/* ---------- Kvelden for seg selv: #kveld/<dag> ---------- */
const afTittel=k=>fmt(from(k),{weekday:'long',day:'numeric',month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})});
function kveldSide(){
  const k=afHer(),S=k?afOkter(k):[],D=[...new Set(gameSess().filter(x=>x.m>=1).map(afDag))].sort(),før=D.findLast(d=>d<k),etter=D.find(d=>d>k),pil=(d,n,i)=>`<button class="bt ikon" data-do="kveldgaa" data-id="${d||''}" aria-label="${n}" ${d?'':'aria-disabled="true"'}>${ic(i)}</button>`;
  const knapper=`<div class="pil">${pil(før,'The evening before','chevron-left')}${pil(etter,'The evening after','chevron-right')}</div>`;
  if(!S.length)return[k?afTittel(k):'Evening','',knapper,`<section>${tomSide('history','No games that day','',`<a class="bt" href="#okter">All sessions</a>`)}</section>`];
  return[afTittel(k),'',knapper,kveldFelt(S,null,kveldFor(k).length?'The evening':'The day')+khlDel(S)+ukRader(S)];
}
const ukRader=S=>`<section>${hdr('Sessions',`${dur(add(S.map(x=>x.m)))} in all`)}<ol class="uwo">${S.map((x,i)=>ukRad(x,i+1,`${klok(x.s)} to ${pagar(x)?'now':klokE(x)}`)).join('')}</ol></section>`;
const AFDO={kveldgaa:afGaa};
