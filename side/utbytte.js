/* Game Market: utbyttet hver mandag, av alt du eier. Settes inn etter mynt.js av build.py. Satsene står i GM i mynt.js. */
// Et utbytte er en rad i store.market med «u» og mandagen som grunn: [tid, spill, andeler, 0, 'u2027-01-04', coins] når det kjøper mer, og [tid, spill, 0, coins, 'u2027-01-04', coins] når det blir coins.
// Slik følger det med når et spill får nytt navn eller slettes, og en mandag kan aldri gi det samme to ganger.
const utbRad=h=>typeof h[4]==='string'&&h[4][0]==='u',utbHandler=()=>handler().filter(h=>!utbRad(h)),utbKl=k=>{const d=from(k);return+new Date(d.getFullYear(),d.getMonth(),d.getDate(),GM.UTBKL)};
/* ---------- Satsen ---------- */
// uke er mandagen uken begynte. Var PC-en av hele uken, er satsen null.
// Hvor mye du spilte av det du pleier den uken, fra 0 til 1, eller null når PC-en var av hele uken.
function utbAndel(K,g,uke){
  const n=K.get(g)?.length||0,T=K.st?.get(g);let M=0,s=null,på=false;for(let j=0;j<7;j++){const k=pluss(uke,j),i=n-1-dgSiden(k);if(i<0||i>=n)continue;if(!bkAv(k))på=true;M+=mkMin(k,g);s||=T?.[i]}
  if(!på)return null;const U=s?.alder>=14?Math.max(GM.UTBMIN,s.E):Math.max(BK.MINUKE,s?.E||0);return Math.min(1,M/U);
}
const utbSpill=(K,g,uke)=>{const a=utbAndel(K,g,uke);return a===null?0:GM.UTB+GM.UTBTILL*a};
// Et fond får snittet av det som er i det, vektet slik fondet er.
function utbSats(K,g,uke){
  const S=K.utb||=new Map,id=g+'|'+uke;let v=S.get(id);if(v!==undefined)return v;
  const L=fnEr(g)?Object.entries(fnFinn(g)?.S.at(-1).u||{}).filter(x=>K.has(x[0])).map(([n,x])=>[n,x*naa(K,n)]):inEr(g)?inMed(inFinn(g)||{M:[]}).filter(n=>K.has(n)).map(n=>[n,inFinn(g).hv?1+add(Array.from({length:28},(_,i)=>mkTid(key(dayAt(i)),n))):1]):[[g,1]],sum=add(L.map(x=>x[1]));
  S.set(id,v=sum>0?add(L.map(([n,w])=>w*utbSpill(K,n,uke)))/sum:0);return v;
}
// Andelene i snitt fra mandag kl. 06:00 til mandagen etter. H er [tid, andeler inn eller ut]. Dagene før regelen kom, gir ingenting.
function utbSnitt(H,uke){const a=utbKl(uke),b=utbKl(pluss(uke,7)),f=Math.max(a,+from(pluss(store.mynt.d,1)));let s=0;for(const[t,n]of H)if(t<b)s+=n*(b-Math.max(t,f));return Math.max(0,s/(b-a))}
const utbMine=(K,g,uke)=>{const sats=utbSats(K,g,uke);return{sats,c:utbSnitt(hrRad(g).map(h=>[h[0],h[2]]),uke)*naa(K,g)*sats}};
// Uken det neste utbyttet er for, eller tomt når regelen ikke er i gang.
function utbUke(nå=Date.now()){if(!store.mynt)return'';const m=mandag(nå);return nå<utbKl(m)&&myPaa(pluss(m,-1))?pluss(m,-7):m}
/* ---------- Utbetalingen ---------- */
const utbValg=g=>store.mynt?.ug?.[g]||(store.mynt?.uc?'c':'m');
// Valget følger med når et spill får nytt navn.
function utbNavn(s,g,n){const V=s.mynt?.ug;if(!V||!has(V,g))return;if(!has(V,n))V[n]=V[g];delete V[g]}
// Den siste uken du var på før en lang pause, når den aldri ble betalt ut, eller tomt. ut er mandagen det sist kom, så en uke som er betalt, kommer aldri med.
function utbPause(mon,ut=store.mynt.ut){for(let u=pluss(mon,-14);knStille(pluss(u,6))&&myPaa(pluss(u,6))&&!(ut>u);u=pluss(u,-7))for(let j=0;j<7;j++)if(!bkAv(pluss(u,j)))return u;return''}
let utbSist=0;
function utbSjekk(nå=Date.now()){
  if(demo||!loaded||!store.mynt||nå-utbSist<2e4&&nå>=utbSist)return;utbSist=nå;const m=store.mynt,mon=mandag(nå);if(m.ut===mon||nå<utbKl(mon))return;
  // Uken som nettopp er over, og den siste før en lang pause. Andre uker MAYA ikke var åpen etterpå, hentes ikke inn.
  const R=[],P=m.ut>mon?'':utbPause(mon),uker=[...(P?[pluss(P,7)]:[]),...(!(m.ut>mon)&&myPaa(pluss(mon,-1))?[mon]:[])];for(const til of uker){const K=kurser(),grunn='u'+til;for(const g of new Set(handler().map(h=>h[1]))){
    if(!K.has(g)||!omsettes(g)||handler().some(h=>h[1]===g&&h[4]===grunn))continue;const c=myRund(utbMine(K,g,pluss(til,-7)).c);if(c<.01)continue;
    if(eier(g)>0&&utbValg(g)==='m')R.push([nå,g,Math.round(c/naa(K,g)*1e6)/1e6,0,grunn,c]);else R.push([nå,g,0,c,grunn,c])}}
  const F=!(m.ut>mon)?[...(P?fiUke(pluss(P,7),nå,true):[]),...fiUke(mon,nå)]:[];m.ut=mon;dirty=true;if(!R.length&&!F.length)return;if(R.length)store.market=[...handler(),...R];save();
  if(F.length){const s=utbVist([...R.map(h=>h[5]),...F.map(x=>x.c)]);if(s>=.05)varsle('utfordring',{id:'utb'+mon,T:`You got ${utbTall(s)} coins`,s:R.length?'From your company and your shares':'From your company',k:['Show',R.length?'utbvis':'fivis']});return}
  const sum=utbVist(R.map(h=>h[5])),best=[...R].sort((a,b)=>b[5]-a[5])[0];varsle('utfordring',{id:'utb'+mon,T:`Your shares paid ${utbTall(sum)} coins`,s:R.length>1?`Most from ${cnNavn(best[1])}`:`From ${cnNavn(best[1])}`,k:['Show','utbvis']});
}
// De andre spillerne får det samme på det samme tidspunktet, og kjøper alltid mer. S.N er handlene, S.E det de har.
function utbAndre(K,S,mon,pris){
  const uke=pluss(mon,-7),a=utbKl(uke),b=utbKl(mon),f=Math.max(a,+from(pluss(store.mynt.d,1))),U=new Map;for(let i=S.N.length-1;i>=0&&S.N[i][0]>=f;i--){const[t,g,n]=S.N[i];U.set(g,(U.get(g)||0)+n*(Math.min(t,b)-f))}
  for(const g of new Set([...S.E.keys(),...U.keys()])){const har=S.E.get(g)||0,v=Math.max(0,(har*(b-f)-(U.get(g)||0))/(b-a))*utbSats(K,g,uke);if(!(v>0))continue;if(har)S.E.set(g,har+v);else S.c+=v*pris(g)}
}
/* ---------- Siden ---------- */
// Summen av tallene slik de vises, så det øverst alltid stemmer med radene under.
const utbVist=L=>add(L.map(c=>c<100?Math.round(c*10)/10:Math.round(c))),utbTall=c=>c<.05?'0':c<100?ett(c):mtal(c),utbPst=s=>`${nf(s*100,2)}%`,utbNaar=()=>key(Date.now())===mandag(Date.now())&&Date.now()<utbKl(mandag(Date.now()))?'Today':'On Monday',utbSum=g=>add(handler().filter(h=>utbRad(h)&&(!g||h[1]===g)).map(h=>h[5]??h[3]));
const utbBytt=(v,g)=>`<div class="ss" role="group" aria-label="When it comes">${[['m','Buy more'],['c','Keep coins']].map(([k,t])=>`<button data-do="utbvalg" data-id="${k}|${esc(g)}" aria-pressed="${v===k}">${t}</button>`).join('')}</div>`;
// Er det ulike valg på det du eier, er ingen av de to valgt.
const utbAlle=()=>{const V=new Set([...new Set(handler().map(h=>h[1]))].filter(g=>eier(g)>0).map(utbValg));return V.size>1?'':[...V][0]||(store.mynt?.uc?'c':'m')};
// Under Trade på et spill, et program eller et fond.
function utbDel(K,g){
  const uke=utbUke(),far=utbSum(g);if(!uke||!eier(g)&&!far)return'';const rad=(a,b)=>`<div class="tr"><span>${a}</span><b>${b}</b></div>`;
  return`<div class="ubd"><h3>Dividend</h3>${rad(utbNaar(),`${utbTall(utbMine(K,g,uke).c)} coins`)}${far?rad('So far',`${utbTall(far)} coins`):''}${eier(g)?`<div class="tr"><span>When it comes</span>${utbBytt(utbValg(g),g)}</div>`:''}</div>`;
}
// Raden øverst i Automatic.
const utRad=()=>store.mynt?`<div class="ubr">${ic('coins')}<span><b>Dividends every Monday</b><span class="m">From everything you own</span></span>${utbBytt(utbAlle(),'')}</div>`:'';
function utbSide(K){
  const uke=utbUke(),L=[...new Set(handler().map(h=>h[1]))].filter(g=>K.has(g)&&omsettes(g)).map(g=>({g,n:eier(g),...(uke?utbMine(K,g,uke):{sats:0,c:0})})).filter(x=>x.n>0||x.c>=.05).sort((a,b)=>b.c-a.c),H=handler().filter(utbRad),pris=x=>x.n*naa(K,x.g);
  if(!L.length&&!H.length)return`<section>${hdr('Dividends','')}${tomSide('coins','No dividends yet','What you own pays you every Monday.','<button class="bt bk" data-do="mvis" data-id="t">See the prices</button>')}</section>`;
  const mon=mandag(Date.now()),neste=uke?pluss(uke,7):mon,kom=utbVist(L.map(x=>x.c)),U=Array.from({length:8},(_,i)=>{const k=pluss(neste,(i-7)*7);return{k,kom:i===7,c:i===7?kom:add(H.filter(h=>h[4]==='u'+k).map(h=>h[5]??h[3]))}}),topp=Math.max(.1,...U.map(u=>u.c)),første=U.findIndex(u=>u.c>0),V=U.slice(Math.min(første<0?7:første,4)); // tomme uker før den første vises ikke, men søylene blir ikke for brede
  return two(`${hdr(utbNaar(),'',L.some(x=>x.n)?utbBytt(utbAlle(),''):'')}<div class="ubl">${L.map(x=>`<button class="ubn" data-do="utbaapne" data-id="${esc(x.g)}">${cnIko(x.g)}<span><b class="el">${esc(cnNavn(x.g))}</b><span class="m">${x.n?`${krAnt(x.n)}, worth ${mtFl(pris(x))}`:'Sold this week'}</span></span><em data-tip="Of what it is worth">${utbPst(x.sats)}</em><strong>${utbTall(x.c)}</strong></button>`).join('')}<div class="ubn sum"><i></i><b>Together</b><em></em><strong>${utbTall(kom)} coins</strong></div></div>`,
    `${hdr('So far','',`<b class="pris">${utbTall(utbSum())}</b>`)}<div class="ubg" style="--n:${V.length}">${V.map((u,i)=>`<div data-tip="${esc(`${fmt(from(u.k),{day:'numeric',month:'long'})}\n${u.kom?'So far this week':'Dividend'}\t${utbTall(u.c)} coins`)}"><em>${u.c>=.05?utbTall(u.c):''}</em><i class="${u.kom?'kom':''}" style="height:${nf2(Math.max(u.c?3:0,u.c/topp*124))}px"></i><s>${(V.length-1-i)%2?'':fmt(from(u.k),SH)}</s></div>`).join('')}</div>${[...H].reverse().slice(0,5).map(h=>`<div class="hl">${cnIko(h[1])}<div><b class="el">${h[2]?`${utbAnt(h[2])} more ${esc(cnNavn(h[1]))}`:`${utbTall(h[5]??h[3])} coins from ${esc(cnNavn(h[1]))}`}</b><span class="m">${fmt(h[0],{day:'numeric',month:'long'})}</span></div></div>`).join('')}`);
}
const utbAnt=n=>nf(n,n<.01?4:n<1?2:1);
const UTBDO={utbvalg:v=>{const i=v.indexOf('|'),k=v.slice(0,i),g=v.slice(i+1),m=store.mynt;if(!m||venterPåFil())return;if(g)m.ug={...m.ug,[g]:k};else{delete m.ug;if(k==='c')m.uc=true;else delete m.uc}if(loaded)save();draw();document.dispatchEvent(new CustomEvent('utbvalg'))},
  utbvis:()=>cnAapne('u'),utbaapne:g=>fnEr(g)?DO.invelg(g):inEr(g)?DO.invelg(g.slice(4)):DO.maksje(g)};
