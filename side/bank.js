/* Game Market: lån i coins. Mathias sa ja 29.12.2026. Pengene går rett til aksjer, og går det galt, tar banken alt. Settes inn etter firma.js av build.py. */
// store.laan={L: lånene, B: det som er igjen å betale når du er blakk}. Bare coins i MAYA, aldri ekte penger.
// L=[{t: tatt opp, k: beløpet, f: del av de lånte andelene som er solgt, s: dagen det er regnet fram til, R: [[tid, coins, hva]], x: [tid, hva] når det er over}]. Kjøpet er en vanlig rad i store.market med den samme tiden, så navnet på spillet står bare der.
// R: r er rente (gjelden vokser), l er trukket fra lønnen, b er betalt. l og b trekkes fra det du har å bruke. x: b er betalt, k er at banken tok alt.
// B={t, d: å betale, j: det en oppgave gir, s: dagen lønnen er regnet fram til, m: det som var gjort den dagen fra før, T: det banken tok, R: [[tid, coins, hva, nøkkel]], u: ute av det}. Her er l lønn og o en oppgave, og en oppgave rører ikke det du har å bruke.
// Alt er rader med tid, og dagen s flyttes bare framover, så rente og avdrag aldri trekkes to ganger, heller ikke etter en kopi.
const BNK={GANGER:3,RENTE:.05,UKER:4,LONN:.5,GULV:1.05,MIN:50,STEG:50,BLAKK:2,DAGER:10};
const bnkL=(s=store)=>Array.isArray(s.laan?.L)?s.laan.L:[],bnkNaa=()=>bnkL().find(l=>!l.x)||null,bnkBlakk=()=>store.laan?.B&&!store.laan.B.u?store.laan.B:null;
/* ---------- Regnskapet ---------- */
const bnkRader=(s=store)=>[...bnkL(s).flatMap(l=>[[l.t,l.k],...l.R.filter(r=>r[2]!=='r').map(r=>[r[0],-r[1]])]),...(s.laan?.B?.R||[]).filter(r=>r[2]==='l').map(r=>[r[0],-r[1]]),...(s.laan?.g||[])];
// Det lånene har gjort med det du har å bruke. Lønnen fra et eldre oppgjør ligger igjen i g.
const bnkSum=til=>store.laan?add(bnkRader().filter(x=>x[0]<til).map(x=>x[1])):0;
const bnkRest=(l,til=Infinity)=>l.t>=til||l.x&&l.x[0]<til?0:Math.max(0,l.k+add(l.R.filter(r=>r[0]<til).map(r=>r[2]==='r'?r[1]:-r[1]))),bnkGjeld=(til=Infinity)=>store.laan?add(bnkL().map(l=>bnkRest(l,til))):0;
const bnkIgjen=(B=bnkBlakk())=>B?Math.max(0,B.d-add(B.R.map(r=>r[1]))):0;
// Det du eier selv, uten bedriftene. Så mange ganger det kan du låne.
const bnkEget=K=>verdi(K)-fiVerdi(K),bnkMaks=K=>bnkNaa()||bnkBlakk()?0:Math.max(0,Math.floor(bnkEget(K)*BNK.GANGER/BNK.STEG+1e-9)*BNK.STEG);
const bnkKjop=l=>handler().find(h=>h[0]===l.t&&h[2]>0&&!utbRad(h)),bnkFrist=l=>pluss(key(l.t),BNK.UKER*7);
// De lånte andelene du fortsatt har.
const bnkBundet=l=>{const h=bnkKjop(l);return h?Math.min(h[2]*(1-l.f),eier(h[1])):0};
const bnkUke=()=>{const u=store.mynt?.u?.[mandag(Date.now())];return u?.b>0?u.b*Math.max(LO.MINUKE,u.h):u?.s>0?u.s:50};
// Hvor mye spillet kan falle før banken tar alt, når du låner k og kjøper g.
const bnkFall=(K,g,k)=>{const W=verdi(K);return(W+k-BNK.GULV*k-bnkFast())/(k+eier(g)*naa(K,g))},bnkFast=()=>GM.FI.SALG*fiKost(fiL('h'));
/* ---------- Ta opp og betale ---------- */
function bnkTa(g,k,K=kurser()){
  const p=naa(K,g);if(klBak()||bnkNaa()||bnkBlakk()||!(k>=BNK.MIN)||k>bnkMaks(K)||!(p>0)||catOf(g)!=='Spill'||knBorte(K,g))return false;
  let t=Date.now();while(handler().some(h=>h[0]===t))t++;store.laan={...store.laan,L:[...bnkL(),{t,k,f:0,s:key(t),R:[]}]};store.market=[...handler(),[t,g,Math.floor(k/p*1e9)/1e9,p]];undone=null;save();return true;
}
function bnkBetal(l,c,hva='b'){
  c=Math.min(myNed(c),myRund(bnkRest(l)));if(c>0){l.R=[...l.R,[Date.now(),c,hva]];undone=null;dirty=true}
  if(bnkRest(l)<.01)bnkFerdig(l);
}
function bnkFerdig(l){l.x=[Date.now()+1,'b'];dirty=true;varsle('utfordring',{id:'laan'+l.t,T:'Your loan is paid back',s:`You borrowed ${mtFl(l.k)}`,k:['Show','marked']})}
// Kalles etter et salg. Dine egne andeler går først. Er det lånte solgt, får banken sitt av det.
function bnkSolgt(g,p){
  const l=bnkNaa(),h=l&&bnkKjop(l);if(!h||h[1]!==g)return;const bundet=h[2]*(1-l.f),n=bundet-eier(g);if(!(n>1e-9))return;l.f=Math.min(1,l.f+n/h[2]);dirty=true;bnkBetal(l,Math.min(n*p,Math.max(0,ubrukt())));
}
// Banken selger. Rekkefølgen er det lånte, det du har å bruke, resten av aksjene, og til sist det firmaet eier. Hovedkontoret blir alltid stående.
function bnkSelg(K,g,n){const t=Date.now(),p=naa(K,g);if(!(n>0)||!(p>0))return 0;store.market=[...handler(),[t,g,-n,p]];dirty=true;return n*p}
const bnkAksjer=()=>[...new Set(handler().map(h=>h[1]))].filter(g=>eier(g)>0);
function bnkInn(K,l){
  const rest=()=>bnkRest(l)-Math.max(0,ubrukt()),h=bnkKjop(l),del=(g,n)=>{const p=naa(K,g);if(rest()>0&&n>0&&p>0)bnkSelg(K,g,Math.min(n,Math.ceil(rest()/p*1e6)/1e6))};undone=null;
  if(h){const n=bnkBundet(l),p=naa(K,h[1]),a=Math.min(n,Math.ceil(bnkRest(l)/Math.max(p,.001)*1e6)/1e6);if(a>0){const c=bnkSelg(K,h[1],a);l.f=Math.min(1,l.f+a/h[2]);bnkBetal(l,Math.min(c,Math.max(0,ubrukt())))}}
  if(l.x)return;for(const g of bnkAksjer().sort((a,b)=>eier(b)*naa(K,b)-eier(a)*naa(K,a)))del(g,eier(g));
  for(const[f]of bnkFirma(K))if(rest()>0)f();bnkBetal(l,Math.max(0,ubrukt()));
}
// Det firmaet kan selge, det minste først: [selg, hva det gir].
const bnkFirma=K=>[...fiLev().map(b=>{const c=myRund(fiKost(b.l)*GM.FI.SALG);return[()=>{b.s=[Date.now(),c]},c]}),...fiFolk().map(a=>{const c=myRund(Math.max(0,fiNaa(K,a)));return[()=>{a.ut=[Date.now(),c]},c]})].sort((a,b)=>a[1]-b[1]);
function bnkTom(K,l){
  const aksjer=add(bnkAksjer().map(g=>eier(g)*naa(K,g))),coins=Math.max(0,ubrukt()),F=bnkFirma(K),firma=add(F.map(x=>x[1])),uke=bnkUke(),d=Math.max(20,Math.round(uke*BNK.BLAKK));
  for(const g of bnkAksjer())bnkSelg(K,g,eier(g));for(const[f]of F)f();const c=myNed(Math.max(0,ubrukt()));if(c>0)l.R=[...l.R,[Date.now(),c,'b']];l.f=1;l.x=[Date.now()+1,'k'];
  store.laan={...store.laan,g:[...(store.laan.g||[]),...(store.laan.B?.R||[]).filter(r=>r[2]==='l').map(r=>[r[0],-r[1]])],B:{t:Date.now(),d,j:Math.max(1,Math.round(d/BNK.BLAKK/BNK.DAGER)),s:key(Date.now()),m:bnkGjort(key(Date.now())),T:[['a',aksjer],['c',coins],['f',firma]].filter(x=>x[1]>=.5).map(([k,v])=>[k,myRund(v)]),R:[]}};
  undone=null;dirty=true;if($('dlg').open&&$('dlg').querySelector('.bnkd'))$('dlg').close();varsle('utfordring',{id:'blakk'+l.t,T:'You’re broke',s:'The bank took everything',k:['Show','marked']});
}
/* ---------- Dag for dag ---------- */
let bnkSist=0;
// Tatt opp mens klokka på PC-en sto fram i tid: da begynner det nå. Kjøpet følger med, så lånet finner det igjen.
function bnkKlokke(l,B,nå){
  const i=key(nå);if(l&&l.t>nå+36e5){const h=bnkKjop(l);let t=nå;while(handler().some(x=>x[0]===t))t++;if(h)h[0]=t;hrNy();l.t=t;l.s=i;l.R=l.R.map(([a,...r])=>[Math.min(a,t+1),...r]);delete l.v;dirty=true}
  if(B&&B.t>nå+36e5){B.t=nå;B.s=i;B.m=bnkGjort(i);B.R=B.R.map(([a,...r])=>[Math.min(a,nå+1),...r]);dirty=true}
}
function bnkSjekk(nå=Date.now()){
  if(demo||!loaded||!store.laan||nå-bnkSist<2e4&&nå>=bnkSist)return;const l=bnkNaa(),B=bnkBlakk();if(!l&&!B||klBak(nå))return;bnkSist=nå;bnkKlokke(l,B,nå);const K=kurser(),i=key(nå);let ny=false;
  const lonn=(o,rest,legg)=>{const c=Math.min(myRund(Math.min(myDagen(pluss(o.s,-1))*BNK.LONN,rest())),myNed(Math.max(0,ubrukt())));if(c>0)legg(c)};
  if(l){
    // Lånet følger dagene på kalenderen. Lønnen for en dag trekkes når dagen er over, og dagen lånet ble tatt opp er fri.
    while(!l.x&&l.s<i){l.s=pluss(l.s,1);ny=true;if(pluss(l.s,-1)>key(l.t))lonn(l,()=>bnkRest(l),c=>bnkBetal(l,c,'l'));if(l.x)break;
      const d=dgSiden(key(l.t))-dgSiden(l.s);if(d%7===0&&d<=BNK.UKER*7)l.R=[...l.R,[nå,myRund(bnkRest(l)*BNK.RENTE),'r']];if(l.s>=bnkFrist(l))break}
    if(!l.x&&!bnkKjop(l)&&ubrukt()>=.01){bnkBetal(l,Math.max(0,ubrukt()));ny=true}
    if(!l.x&&bnkEiendeler(K)<=bnkRest(l)*BNK.GULV){bnkTom(K,l);ny=true}
    else if(!l.x&&i>=bnkFrist(l)){bnkInn(K,l);if(!l.x)bnkTom(K,l);ny=true}
    else if(!l.x&&until(bnkFrist(l))<=3&&!l.v){l.v=true;ny=true;varsle('utfordring',{id:'frist'+l.t,T:'Your loan is due soon',s:`${mtFl(bnkRest(l))} by ${fmt(from(bnkFrist(l)),{day:'numeric',month:'long'})}`,k:['Show','marked']})}
  }
  const b=bnkBlakk();if(b){
    while(b.s<i){b.s=pluss(b.s,1);ny=true;const f=pluss(b.s,-1);bnkOppgjor(b,f,nå);if(f>key(b.t))lonn(b,()=>bnkIgjen(b),c=>b.R=[...b.R,[nå,c,'l','l'+f]])}
    if(bnkOppgjor(b,i,nå))ny=true;if(bnkIgjen(b)<.01){b.u=nå;ny=true;varsle('utfordring',{id:'jevn'+b.t,T:'You’re even',s:'The bank has what you owed',k:['Show','marked']})}
  }
  if(ny){dirty=true;save();autoNytt()}
}
// Alt banken kan ta. Hovedkontoret er ikke med, for det beholder du.
const bnkEiendeler=K=>verdi(K)+bnkGjeld()-bnkFast();
/* ---------- Oppgavene når du er blakk ---------- */
// Tre om dagen, de samme hele dagen, regnet ut av dagene før. De ber aldri om mer enn en vanlig dag.
const bnkMusikk=k=>{const L=store.days[k]?.ly||[];let s=0;for(let i=2;i<L.length;i+=3)s+=L[i]||0;return s/60};
const bnkGjort=k=>[mins(dgSiden(k),'c:Spill'),bnkMusikk(k),mins(dgSiden(k),''),Object.entries(store.days[k]?.a||{}).filter(([g,m])=>m>=5&&catOf(g)==='Spill').length].map(myRund);
function bnkOppgaver(k,B=bnkBlakk()){
  const d=dgSiden(k),m=k===key(B.t)?B.m:[0,0,0,0],n=bnkGjort(k),skjult=skjulteNavn(),tot=new Map,nylig=new Set;let musikk=0;for(const q in store.days){if(q>=k)continue;const ny=q>=pluss(k,-14);musikk+=ny?bnkMusikk(q):0;for(const[g,x]of Object.entries(store.days[q].a||{}))if(catOf(g)==='Spill'&&!nettSp(g)&&!skjult.has(likt(g))){tot.set(g,(tot.get(g)||0)+x);if(ny&&x>=1)nylig.add(g)}}
  const G=[...tot].filter(([g,x])=>x>=60&&!nylig.has(g)).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]),nr=Math.round(+from(k)/864e5),g=G.length?G[nr%G.length]:'',O=[];
  if(g)O.push({k:'g',g,i:'gamepad-2',t:`20 minutes of ${mkVis(g)}`,ok:mins(d,'a:'+g)>=20});
  const dly=gqOppgaver().map(o=>o.n).filter(n=>!skjult.has(likt(n))).sort();if(dly.length){const n=dly[nr%dly.length];O.push({k:'d',g:n,i:'star',t:`${mkVis(n)} dailies`,ok:!d&&!!gqOppgaver().find(o=>o.n===n)?.dag.ferdig})}
  if(musikk>=30)O.push({k:'m',i:'music',t:'45 minutes of music',ok:n[1]-m[1]>=45});
  O.push({k:'s',i:'gamepad-2',t:'20 minutes of any game',ok:n[0]-m[0]>=20},{k:'p',i:'monitor',t:'An hour at the PC',ok:n[2]-m[2]>=60},{k:'t',i:'layers',t:'5 minutes of two different games',ok:n[3]-m[3]>=2});return O.slice(0,3);
}
// Gir det som er gjort på dagen k, én gang per oppgave.
function bnkOppgjor(B,k,nå){let ny=false;if(k<key(B.t))return ny;for(const o of bnkOppgaver(k,B)){const id=k+o.k;if(!o.ok||B.R.some(r=>r[3]===id)||!(bnkIgjen(B)>0))continue;B.R=[...B.R,[nå,myRund(Math.min(B.j,bnkIgjen(B))),'o',id]];ny=true}return ny}
/* ---------- Vinduet ---------- */
let bnkV=null;
const bnkRad=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`,bnkDato=k=>fmt(from(k),{day:'numeric',month:'long'});
const bnkKnapp=()=>{const g=bnkGjeld();return`<button class="auk" data-do="bnkapne">${ic('coins')}Loan<em>${g?`${mtal(g)} to pay`:'None'}</em></button>`};
const bnkSpill=K=>{const G=[...K.keys()].filter(g=>catOf(g)==='Spill'&&!mkSkjult(g)&&!knBorte(K,g)&&naa(K,g)>0).sort((a,b)=>naa(K,b)-naa(K,a));return[...new Set([...(G.includes(aksje)?[aksje]:[]),...G.filter(g=>eier(g)>0),...G])]};
// Dine egne spill, og resten når du søker. Det du har valgt, står alltid der.
function bnkListe(K,G=bnkSpill(K)){
  const q=likt(bnkV.q||''),L=G.filter(g=>q?likt(mkVis(g)).includes(q):ktEgen(K,g)||g===bnkV.g||g===aksje),V=(L.length||q?L:G).slice(0,60);
  return V.map(g=>`<button type="button" data-do="bnkspill" data-id="${esc(g)}" aria-pressed="${g===bnkV.g}">${mkIko(g)}<span>${esc(mkVis(g))}</span></button>`).join('')||'<p class="tomt">No game with that name</p>';
}
function bnkTall(K){const{g,k}=bnkV,p=naa(K,g),f=Math.ceil(bnkFall(K,g,k)*100);return bnkRad('You get',`${gmsAnt(k/p)} ${esc(mkVis(g))} ${gmsAnt(k/p)==='1'?'share':'shares'}`)+bnkRad('Interest',`${BNK.RENTE*100}% a week`)+bnkRad(`To pay back by ${bnkDato(pluss(key(Date.now()),BNK.UKER*7))}`,mtFl(k*(1+BNK.RENTE)**BNK.UKER))+(f<100?bnkRad(`If ${esc(mkVis(g))} falls ${Math.max(1,f)}%`,'<span class="ned">The bank takes everything</span>'):'')}
function bnkVindu(){
  const K=kurser(),l=bnkNaa(),topp=(a,b)=>`<div class="oytopp oys"><div class="oyt"><span>${a}</span><b id="bnkt">${b}</b></div><button type="button" class="bt ikon bnkx" data-do="close" aria-label="Close">${ic('x')}</button></div>`;let h;
  if(l){const d=bnkRest(l),n=bnkKjop(l)?.[1],dager=until(bnkFrist(l)),i=7-(dgSiden(key(l.t))%7),kan=Math.max(0,ubrukt())+bnkBundet(l)*(n?naa(K,n):0)>=d-.01;
    h=topp('You owe',mtal(d))+`<div class="bnki">${n?bnkRad('Borrowed for',`${mkIko(n)}${esc(mkVis(n))}`):''}${bnkRad('Due',`${bnkDato(bnkFrist(l))}, ${dager<1?'today':`${fl(dager,'day')} left`}`)}${bnkRad('Next interest',`+${mtal(d*BNK.RENTE)} on ${fmt(from(pluss(key(Date.now()),i)),{weekday:'long'})}`)}${bnkRad('From your pay','Half of it, every day')}<button type="button" class="bt bk stor" data-do="bnkbetal" ${kan?'':'disabled'}>Pay it all back</button></div>`}
  else{const M=bnkMaks(K),G=bnkSpill(K);if(!(M>=BNK.MIN)||!G.length)h=topp('Borrow','0')+`<div class="bnki"><p>You need ${Math.ceil(BNK.MIN/BNK.GANGER)} coins of your own to borrow.</p></div>`;else{if(!G.includes(bnkV.g))bnkV.g=G[0];bnkV.k=Math.max(BNK.MIN,Math.min(M,bnkV.k||Math.floor(M/2/BNK.STEG)*BNK.STEG));
    h=topp('Borrow',nf(bnkV.k))+`<div class="bnki"><input type="range" id="bnkr" min="${BNK.MIN}" max="${M}" step="${BNK.STEG}" value="${bnkV.k}" aria-label="How much to borrow"><label class="sfl bnkq">${ic('search')}<input id="bnkq" class="in" autocomplete="off" spellcheck="false" placeholder="Search games" aria-label="Search games" value="${esc(bnkV.q||'')}"></label><div class="bnkg" id="bnkg" role="group" aria-label="Game">${bnkListe(K,G)}</div></div><div class="bnkf"><div id="bnkn">${bnkTall(K)}</div><button type="button" class="bt bk stor" data-do="bnkta">Borrow and buy</button></div>`}}
  $('dlg').innerHTML=`<div class="bnkd">${h}</div>`;
}
document.addEventListener('input',e=>{if(e.target.id==='bnkq'&&bnkV){bnkV.q=e.target.value;$('bnkg').innerHTML=bnkListe(kurser());$('bnkg').scrollTop=0;return}if(e.target.id!=='bnkr'||!bnkV)return;bnkV.k=+e.target.value;$('bnkt').textContent=nf(bnkV.k);$('bnkn').innerHTML=bnkTall(kurser())});
/* ---------- Siden når du er blakk ---------- */
const BNKTOK={a:'Shares',c:'Coins',f:'Company'},BNKHVELV='<svg class="bnkh" viewBox="0 0 420 400" aria-hidden="true"><defs><linearGradient id="bnka" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d9deea"/><stop offset=".5" stop-color="#8b92a8"/><stop offset="1" stop-color="#4a4f63"/></linearGradient><radialGradient id="bnkb"><stop stop-color="#0b0c12"/><stop offset="1" stop-color="#262938"/></radialGradient></defs><ellipse cx="210" cy="386" rx="200" ry="16" fill="#0006"/><rect x="20" y="30" width="330" height="350" rx="16" fill="url(#bnka)"/><circle cx="185" cy="205" r="142" fill="#3a3e50"/><circle cx="185" cy="205" r="126" fill="url(#bnkb)"/><path d="M78 268h214M92 292h186" stroke="#5b6078" stroke-width="5" stroke-linecap="round"/><g transform="translate(290 60)"><path d="M0 30Q60-6 118 26V270Q60 304 0 262Z" fill="url(#bnka)" stroke="#5a5f74" stroke-width="3"/><ellipse cx="62" cy="146" rx="33" ry="50" fill="none" stroke="#454a5e" stroke-width="10"/><path d="M62 96v100M33 146h58" stroke="#454a5e" stroke-width="8"/></g><ellipse cx="238" cy="271" rx="19" ry="7" fill="#e0a92c"/><ellipse cx="238" cy="267" rx="19" ry="7" fill="#ffd978"/></svg>';
function bnkSide(){
  const B=store.laan?.B;if(!B||B.sett)return'';if(B.u)return`<section class="bnkb oys klar"><h2>You’re even.</h2><button class="bt" data-do="bnkvidere">Back to Game Market</button></section>`;
  const r=bnkIgjen(B),i=key(Date.now()),O=bnkOppgaver(i,B);
  return`<section class="bnkb"><h2>You’re broke.</h2><div class="bnkp"><b>${nf(Math.ceil(r-1e-6))} left to pay</b><u role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((1-r/B.d)*100)}" aria-label="Paid"><i style="width:${nf2(Math.max(1.5,(1-r/B.d)*100))}%"></i></u></div>${BNKHVELV}</section><section class="bnko">${O.map(o=>{const x=o.g?bnkFinn(o.g):null,ok=B.R.some(q=>q[3]===i+o.k);return`<div><div>${o.g?mkIko(o.g):`<i class="app">${ic(o.i)}</i>`}<b class="opp">+${nf(B.j)}</b></div><h3>${esc(o.t)}</h3>${ok?`<button class="bt" disabled>${ic('check')}Done</button>`:o.k==='m'?'<a class="bt" href="#musikk">Open Music</a>':o.g&&x?`<button class="bt" data-do="bnkspillna" data-id="${esc(o.g)}">Open game</button>`:o.k==='p'?'':'<a class="bt" href="#spill">Open Games</a>'}</div>`}).join('')}</section><section class="bnkt">${hdr('The bank took','')}${B.T.map(([k,v])=>bnkRad(BNKTOK[k],nf(Math.round(v)))).join('')||bnkRad('Coins','0')}</section>`;
}
const bnkFinn=g=>{const x=medNavn(g);return x&&!mkSkjult(g)?x:null};
const BNKDO={
  bnkapne:()=>{if(demo||!loaded)return say('This is only sample data.');if(klStopp())return;bnkV={g:aksje,k:0,q:''};bnkVindu();$('dlg').showModal();($('bnkr')||$('dlg').querySelector('.bk:not(:disabled)')||$('dlg').querySelector('.bnkx'))?.focus({preventScroll:true})},
  bnkspill:g=>{bnkV.g=g;for(const b of $('dlg').querySelectorAll('[data-do=bnkspill]'))b.setAttribute('aria-pressed',b.dataset.id===g);$('bnkn').innerHTML=bnkTall(kurser())},
  bnkta:()=>{if(venterPåFil()||klStopp())return;const{g,k}=bnkV;if(!bnkTa(g,k)){bnkVindu();return say('The price moved. Try again.')}$('dlg').close();gmsFire=false;MDO.maksje(g);say(`You borrowed ${mtFl(k)} for ${mkVis(g)}.`)},
  bnkbetal:()=>{const l=bnkNaa();if(!l||venterPåFil()||klStopp())return;const K=kurser(),d=bnkRest(l);if(ubrukt()>=d-1e-6)bnkBetal(l,d);else{const h=bnkKjop(l),p=h&&naa(K,h[1]),n=h?Math.min(bnkBundet(l),Math.ceil((d-Math.max(0,ubrukt()))/p*1e6)/1e6):0;if(n)bnkSelg(K,h[1],n),l.f=Math.min(1,l.f+n/h[2]);bnkBetal(l,Math.max(0,ubrukt()))}save();$('dlg').close();draw();say(l.x?'Your loan is paid back.':`You owe ${mtFl(bnkRest(l))}.`)},
  bnkvidere:()=>{if(store.laan?.B){store.laan.B.sett=true;save()}draw()},
  bnkspillna:g=>{const x=medNavn(g);if(x.v)startSpill(x);else location.hash=sideAdr(x)}};
/* ---------- Filen ---------- */
function renskLaan(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),tall=Number.isFinite,dag=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d),q=s.laan;if(q===undefined)return;if(!obj(q)){delete s.laan;return}
  const rad=(L,H)=>(Array.isArray(L)?L:[]).filter(r=>Array.isArray(r)&&tall(r[0])&&tall(r[1])&&r[1]>=0&&H.includes(r[2])),S=new Set,N=new Set;
  const L=(Array.isArray(q.L)?q.L:[]).filter(l=>obj(l)&&tall(l.t)&&tall(l.k)&&l.k>0&&!S.has(l.t)&&S.add(l.t)).map(l=>({t:l.t,k:l.k,f:tall(l.f)?Math.max(0,Math.min(1,l.f)):0,s:dag(l.s)?l.s:key(l.t),R:rad(l.R,['r','l','b']),...(Array.isArray(l.x)&&tall(l.x[0])&&['b','k'].includes(l.x[1])?{x:[l.x[0],l.x[1]]}:{}),...(l.v===true?{v:true}:{})})),b=q.B;
  const B=obj(b)&&tall(b.t)&&tall(b.d)&&b.d>0?{t:b.t,d:b.d,j:tall(b.j)&&b.j>0?b.j:1,s:dag(b.s)?b.s:key(b.t),m:Array.isArray(b.m)&&b.m.length===4&&b.m.every(tall)?b.m:[0,0,0,0],T:(Array.isArray(b.T)?b.T:[]).filter(x=>Array.isArray(x)&&has(BNKTOK,x[0])&&tall(x[1])).map(x=>[x[0],x[1]]),R:rad(b.R,['l','o']).filter(r=>typeof r[3]==='string'&&!N.has(r[3])&&N.add(r[3])),...(tall(b.u)?{u:b.u}:{}),...(b.sett===true?{sett:true}:{})}:null;
  s.laan={L,...(B?{B}:{}),...(Array.isArray(q.g)?{g:q.g.filter(x=>Array.isArray(x)&&x.length===2&&x.every(tall))}:{})};
}
