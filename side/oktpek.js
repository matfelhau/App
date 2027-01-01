/* Sessions: trykk, høyreklikk og peking på en økt, streken gjennom uka, tidsrommet du drar, og hele kvelden. Settes inn foran start.js av build.py. */
// oktMrk er økta som er markert, [start, spill] som tekst, som merkelappene bruker.
let oktMrk='',oktDrar=null;
const oktId=x=>JSON.stringify([x.s,x.n]);
/* ---------- Raden til en økt i den åpne dagen ---------- */
// Raden åpner økta. Ikonet starter spillet, navnet går til spillet, og klokkeslettet og merkelappen endres der de står. Mellomrom på raden er en titt.
function oktRad(x,na,rek){
  const id=oktId(x),p=startValg(medNavn(x.n)).find(v=>v[0]==='play'),lengde=delV&&visMin(delMin(x))<visMin(x.m)?`${dur(delMin(x))} of ${dur(x.m)}`:dur(x.m);
  return`<div class="ok okx${oktMrk===id?' ovm':''}${opnApen(id)?' opnv':''}" data-do="oktut" data-id="${mid(x)}" data-okt="${mid(x)}" tabindex="0" role="group" aria-label="${esc(vis(x.n))}, ${dur(x.m)}, ${klok(x.s)} to ${na(x)?'now':klokE(x)}. Enter opens it, Space shows it here"><div class="n">${p&&!na(x)?`<button class="osp" data-do="kortspill" data-id="${esc(x.n)}" aria-label="${esc(p[1]==='Play'?'Play '+vis(x.n):p[1])}" title="${p[1]}">${ico(x.n)}${ic('play')}</button>`:ico(x.n)}<b class="el">${tilSpill(x.n)}</b></div>${tidFelt(x)}${merkKnapp(x)}<span>${na(x)?tag('Playing now','gr'):rek.has(x)?tag('New record','or'):''}${oktLapper(x)}<b class="okl2">${na(x)&&!delV?dur(x.m):lengde}</b></span>${slettKnapp(x)}</div>`;
}
// Alle merkene står i den åpne dagen. På streken er det høyst ett.
function oktLapper(x){const N=nyttIOkta(x),P=eoPrest(x);return(N.ramme?`<span class="okm2" data-tip="New frame\n${N.ramme[0]}">${ic('layers')}</span>`:'')+(P.length?`<span class="okm2" data-tip="${esc(P.slice(0,6).map(o=>o.n).join('\n'))}">${ic('trophy')}${P.length}</span>`:'')}
/* ---------- Hele kvelden ---------- */
// Økter som slutter etter klokka 17, til det blir to timer uten spill, og høyst til klokka 5. Kvelden står på dagen den begynte.
// Øktene ligger etter dagen de begynte, og hver kveld regnes bare ut én gang for hver tegning.
const kveldDager=()=>{const F=()=>{const M=new Map;for(const x of gameSess()){const k=key(x.s);M.has(k)?M.get(k).push(x):M.set(k,[x])}return M};return bibBuf?bibBuf.KD||=F():F()};
function kveldFor(k){const H=bibBuf&&(bibBuf.KV||=new Map);if(H?.has(k))return H.get(k);const R=kveldLag(k);H?.set(k,R);return R}
function kveldLag(k){
  const kl=(h,d=0)=>+new Date(from(k).getFullYear(),from(k).getMonth(),from(k).getDate()+d,h),[a,b,c]=[kl(5),kl(5,1),kl(17)],D=kveldDager(),S=[...D.get(k)||[],...D.get(pluss(k,1))||[]].filter(x=>x.s>=a&&x.s<b&&x.e>c).sort((a,b)=>a.s-b.s),R=[];let e=0;
  for(const x of S){if(R.length&&x.s-e>=72e5)break;R.push(x);e=Math.max(e,x.e)}return R;
}
function kveldBoks(k){
  const S=kveldFor(k);if(S.length<2||delV||valgteS.length)return'';const a=S[0].s,b=Math.max(...S.map(x=>x.e)),m=add(S.map(x=>x.m)),G=perSpill(S),pause=Math.max(0,(b-a)/6e4-m);
  return`<div class="kvo"><div class="t"><div><a class="kvoa" href="#kveld/${k}"><b>The whole evening</b>${ic('chevron-right')}</a><span class="m">${klok(a)} to ${S.some(pagar)?'now':klokE({s:a,e:b})}</span></div><span class="sg">${G.slice(0,4).map(g=>ico(g[0])).join('')}</span></div><div class="kvs" aria-hidden="true">${S.map(x=>`<i style="left:${((x.s-a)/(b-a)*100).toFixed(2)}%;width:${((x.e-x.s)/(b-a)*100).toFixed(2)}%;background:${spillfarge(x.n)}"></i>`).join('')}</div><p><b>${dur(m)} in ${fl(G.length,'game')}</b>${pause>=1?` <span class="m">${dur(pause)} of breaks</span>`:''}</p></div>`;
}
/* ---------- Høyreklikk ---------- */
// Det samme på streken, i den åpne dagen og på siden for økta.
function oktValg(x){
  const na=pagar(x),n=vis(x.n),her=page==='okt',G=valgteS.length===1&&valgteS[0]===x.n,vis1=v=>()=>{velgSpill(v);if(page==='okter')draw();else{UDO.ukokt(key(x.s));velgSpill(v);ukeBare(key(x.s))}};
  return[...(her?[]:[['arrow-right','Open session',()=>eoGaa(x)]]),...startValg(medNavn(x.n)).filter(v=>v[0]==='play'),null,['tag',x.k?'Change tag':'Add tag',()=>MERKDO.merkvelg(oktId(x))],...(na?[]:[['clock','Change when it ended',()=>oktRett(x)],['scissors','Split session',()=>eoDelVindu(x)]]),...(!na&&eoNabo(x)?[['link','Join again',()=>eoSlaaSammen(x)]]:[]),['sliders',G?'Show all games':'Show only '+n,vis1(G?'':x.n)],['gamepad-2','Open game page',()=>{location.hash=sideAdr(x.n)}],null,['trash-2','Delete session',()=>oktSlett(x)]];
}
// Fra siden for økta går du til dagen, der Undo står.
function oktTilDagen(x,f){if(page==='okter'){f();return}UDO.ukokt(key(x.s));addEventListener('hashchange',f,{once:true})}
function oktSlett(x){oktTilDagen(x,()=>{apen=key(x.s);if(oktV!=='mnd'&&!ukeErOp(mandag(x.s)))ukeOp.set(mandag(x.s),true);RETTDO.slett(oktId(x))})}
function oktMeny(e){
  const o=e.closest?.('[data-okt]'),x=o&&merkOkt(o.dataset.okt);
  if(x)return oktValg(x);
  const u=e.closest?.('.ukf>button,.uk>.t');if(!u||e.closest('[data-uspi]'))return null;const k=u.dataset.id||u.parentElement.dataset.uke,alle=v=>()=>{ukeKun='';const S=gameSess();for(let q=mandag(Date.now());S.length&&q>=mandag(S[0].s);q=pluss(q,-7))ukeOp.set(q,v);if(!v)apen='';draw()};
  return[['calendar','See the week',()=>UDO.uke(k)],null,['chevron-down','Expand all',alle(true)],['minus','Collapse all',alle(false)]];
}
function oktRett(x){if(opnRett(x))return;oktTilDagen(x,()=>{if(oktV!=='mnd'){oktV='';ukeOp.set(mandag(x.s),true)}apen=key(x.s);oktMrk=oktId(x);if(erKort(x))korteVis=apen;RETTDO.rett(oktId(x))})}
/* ---------- Boksene ved peking ---------- */
function oktTitt(id,dag=''){
  const x=merkOkt(id);if(!x)return'';const N=nyttIOkta(x),R=[...(N.ramme?[`${N.ramme[0]} frame`]:[]),...(N.rekord?['Longest so far']:[]),...(eoPrest(x).length?[fl(eoPrest(x).length,'achievement')]:[]),...(x.k?[x.k]:[])];
  return boksTopp(ico(x.n),esc(vis(x.n)),dur(x.m),`${dag}${klok(x.s)} to ${pagar(x)?'now':klokE(x)}`)+boksMerker(R);
}
function vanligTitt(u){
  const V=vanligUke(u,UKA);if(!V)return'';const B=[...V.W].reverse().concat([[u,V.m]]),top=Math.max(1,...B.map(b=>b[1]));
  return`<div class="okw">${B.map(([k,m])=>`<i class="${k===u?'ja':''}" style="height:${Math.max(3,m/top*100).toFixed(0)}%"></i>`).join('')}</div><p>A usual week${V.nå?' by now':''} is <b>${dur(V.v)}</b>.</p><p class="m">That is the last ${V.W.length} weeks.</p>`;
}
TITT.unshift(['.dgn i[data-okt]',0,e=>oktTitt(e.dataset.okt),e=>'okt'+e.dataset.okt],['.ukf .ust u',0,e=>{const x=ukeStrekOkt(e);return x?oktTitt(oktId(x),fmt(x.s,{weekday:'short',...SH})+', '):''},e=>'ust'+e.closest('[data-id]').dataset.id+e.style.left],['[data-ukvn]',0,e=>vanligTitt(e.dataset.ukvn),e=>'ukvn'+e.dataset.ukvn]);
// Et spill øverst i uka: de andre blir svake på streken.
let oktPekt=null;
document.addEventListener('pointerover',e=>{
  const s=e.target.closest?.('[data-uspi]'),u=s?.closest('.uk');if(oktPekt&&oktPekt!==s){for(const i of document.querySelectorAll('.dgn .svk'))i.classList.remove('svk')}oktPekt=s||null;if(u)for(const i of u.querySelectorAll('.dgn i'))i.classList.toggle('svk',i.dataset.n!==s.dataset.uspi);
});
/* ---------- Streken gjennom uka, og tidsrommet ---------- */
const oktStrekBort=()=>document.querySelector('.ukst')?.remove();
// Streken går fra klokken øverst og ned til økta du peker på. I tomrommet er det ingen strek, og ikonene til høyre står alltid.
function oktStrek(i,X){
  const u=i.closest('.uk'),l=u?.querySelector('.akl'),q=i.closest('.dgn');if(!l)return oktStrekBort();const r=l.getBoundingClientRect(),U=u.getBoundingClientRect(),d=q.getBoundingClientRect(),o=i.getBoundingClientRect(),x=Math.max(o.left,Math.min(o.right,X)),p=Math.max(0,Math.min(1,(x-r.left)/r.width));let e=u.querySelector('.ukst');
  if(!e){oktStrekBort();e=document.createElement('div');e.className='ukst';e.innerHTML='<span></span>';u.append(e)}e.style.left=r.left-U.left+p*r.width+'px';e.style.top=r.top-U.top+'px';e.style.height=d.bottom-r.top+'px';e.firstChild.textContent=tidTekst(Math.min(1439,Math.round(p*1440)));
}
document.addEventListener('pointermove',e=>{
  if(oktDrar){const r=oktDrar.l.getBoundingClientRect(),m=Math.round(Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*96)*15;oktDrar.til=m;const[a,b]=[oktDrar.fra,m].sort((x,y)=>x-y);let v=oktDrar.l.querySelector('.akv');if(!v){v=document.createElement('u');v.className='akv';oktDrar.l.append(v)}v.style.left=a/14.4+'%';v.style.width=(b-a)/14.4+'%';v.textContent=b-a>=120?`${tidTekst(a)}–${tidTekst(b)}`:'';oktStrekBort();return}
  const i=page==='okter'&&e.pointerType!=='touch'&&e.target.closest?.('.uk .dgn i[data-okt]');i?oktStrek(i,e.clientX):document.querySelector('.ukst')&&oktStrekBort();
});
document.addEventListener('pointerdown',e=>{const l=e.target.closest?.('.akl');if(!l||e.button)return;e.preventDefault();const r=l.getBoundingClientRect(),m=Math.round((e.clientX-r.left)/r.width*96)*15;oktDrar={l,fra:Math.max(0,Math.min(1440,m)),til:m}});
addEventListener('pointerup',()=>{if(!oktDrar)return;const[a,b]=[oktDrar.fra,oktDrar.til].sort((x,y)=>x-y);oktDrar=null;document.querySelector('.akv')?.remove();if(b-a<15)return;shown=30;delV=b-a===1440?'':b-a===360&&a%360===0?String(a/60):`${a}-${b}`;draw()});
for(const t of['pointercancel','blur'])addEventListener(t,()=>{oktDrar=null;document.querySelector('.akv')?.remove()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&oktDrar){oktDrar=null;document.querySelector('.akv')?.remove()}});
// Tilbake til Sessions er du der du var: samme visning, spill, uker og sted på siden. Det gjelder tilbakeknappen fra alle sider, og veien opp fra en økt eller en kveld.
const oktSteder=new Map,oktNokkel=()=>globalThis.navigation?.currentEntry?.key||'';// oktNk er plassen i historikken du nettopp forlot. Visningene har hver sin, uten at adressen byttes.
let oktNk='',oktSist=null;globalThis.navigation?.addEventListener('currententrychange',e=>{oktNk=e.from?.key||''});
const oktStedet=()=>({V:JSON.stringify([oktV,valgteS,delV,mnd,apen,oaV]),sett:((a,b,c,d,e,f,g,h,i,j,k)=>()=>{oktV=a;valgteS=b;delV=c;mnd=d;apen=e;oaV=f;ukeOp=g;ukeKun=h;ukedagV=i;shown=j;oktMrk=k})(oktV,valgteS,delV,mnd,apen,oaV,ukeOp,ukeKun,ukedagV,shown,oktMrk),r:faRuller().scrollTop});
addEventListener('hashchange',e=>{
  oktDrar=null;const fra=new URL(e.oldURL||location.href).hash,til=location.hash,nk=oktNokkel(),under=h=>/^#(okt|kveld)\//.test(h);
  if(fra==='#okter'&&til!=='#okter'&&page==='okter'){oktSist=oktStedet();if(oktNk)oktSteder.set(oktNk,oktSist)}
  if(til==='#okter'&&fra!=='#okter'){const t=nk&&oktSteder.get(nk),s=t||under(fra)&&oktSist?.V===oktStedet().V&&oktSist;if(t)t.sett();if(s?.r)setTimeout(()=>{if(page==='okter')faRuller().scrollTo({top:s.r,behavior:'instant'})})}
  else if(til!=='#okter'&&!under(til)){oktMrk='';ukeBare('');oktSist=null}
});
const OKPDO={
  // Trykk på en økt på streken: dagen åpnes med økta markert. Trykk igjen lukker.
  oktmrk:id=>{const x=merkOkt(id);if(!x)return;const k=key(x.s);if(oktMrk===id&&apen===k){apen='';oktMrk=''}else{apen=k;oktMrk=id;ukeOp.has(mandag(x.s))||ukeErOp(mandag(x.s))||ukeOp.set(mandag(x.s),true);if(erKort(x))korteVis=k}rettV='';draw();document.querySelector('.ovm')?.scrollIntoView({block:'nearest'})},
  oktut:id=>{if(window.event?.target?.closest?.('a,input,label,.rtf'))return;eoGaa(merkOkt(id))},
  ukeapen:u=>{const op=!ukeErOp(u);ukeOp.set(u,op);if(!op&&apen&&mandag(+from(apen))===u)apen='';draw();document.querySelector(`[data-do=ukeapen][data-id="${u}"]`)?.focus({preventScroll:true})}};
