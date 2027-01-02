/* Mens du var borte: hva som ble ferdig, hva sjefen gjorde for deg, og hva som venter på deg. Øverst på AI, Now (Mathias valgte A 2.1.2027, natt-100: ai-borte). Settes inn foran start.js av build.py.
   Bare to klokkeslett huskes, i localStorage. Titlene og spørsmålene er de samme som på radene under, og lagres aldri. */
// MBT={s: sist du så MAYA, f og t: fra og til du var borte, eller 0}. Du ser MAYA når vinduet synes og PC-en er i bruk. Er målingen av eller på pause, holder det at vinduet synes.
const MBTMIN=18e5,MBTN='maya-mensborte';let MBT=null,mbtRort=0;
const mbtLes=()=>{if(MBT)return MBT;let o;try{o=JSON.parse(localStorage.getItem(MBTN))}catch{}const T=x=>Number.isFinite(x)&&x>0&&x<=Date.now()?x:0;return MBT={s:T(o?.s),f:T(o?.f),t:T(o?.t)}},mbtSkriv=()=>{try{localStorage.setItem(MBTN,JSON.stringify(MBT))}catch{}};
const mbtBruk=()=>{const P=store.pc||[],nå=Date.now();return!child||pauset||!P.length||nå-mbtRort<18e4||nå-P.at(-1)[1]<18e4},mbtSer=()=>!roBorte()&&(roHer()||!roDekket)&&mbtBruk();
function mbtTikk(){
  if(!own||demo||!loaded||!mbtSer())return;const m=mbtLes(),nå=Date.now(),ny=m.s&&nå-m.s>=MBTMIN;if(ny){m.f=m.s;m.t=nå}if(ny||nå-m.s>=3e4||nå<m.s){m.s=nå;mbtSkriv()}if(ny&&page==='ai')soft();
}
for(const n of['pointerdown','keydown'])addEventListener(n,()=>{const før=mbtRort;mbtRort=Date.now();if(mbtRort-før>3e4)mbtTikk()},true);
setInterval(mbtTikk,15e3);roNaar(mbtTikk);
/* ---------- Det som skjedde ---------- */
const mbtRad=(id,t)=>`<li><button data-do="acapne" data-id="${id}">${t}</button></li>`;
function mbtFerdig(f,t){
  const R=new Map((AINAA?.L||[]).map(r=>[r.id,r])),L=[];for(const r of R.values()){const k=aiKol(r);if(r.svart>f&&r.svart<=t&&['tur','lest','selv'].includes(k)&&!ayFast(r)&&!rsAlle(r)&&!LT.erSjef(r.id)&&!aiSkjult(r)&&!aiVekk(r))L.push([r.svart,r.id,aiTit(r)])}
  // Listen på Now går ett døgn tilbake. Var du borte lenger, kommer resten fra historikken.
  if(f<Date.now()-828e5)for(const o of aiAlleOkter())if(!R.has(o.id)&&o.e>f&&o.e<=t&&!auHar(o.id)&&!aiBorte(o.w||'')&&!aiNaa(o))L.push([o.e,o.id,pjsTit(o)]);
  L.sort((a,b)=>b[0]-a[0]);const uten=L.slice(0,3).map(x=>x[1]).filter(id=>!R.has(id));if(uten.length)setTimeout(auNavn,0,uten);return L;
}
// Det samme flere ganger blir én linje.
function mbtSjef(f,t){
  const H=LT.gjorde(f,t),ut=[];for(const s of['oppgave','ferdig']){const L=H.filter(h=>h.s===s),n=new Set(L.map(h=>h.id)).size;if(!L.length)continue;
    if(H.length<4&&n===L.length)for(const h of L)ut.push([h.t,h.id,h.T]);else ut.push([L[0].t,L[0].id,s==='oppgave'?`Gave out ${fl(L.length,'task')}`:`Checked ${n>1?fl(n,'chat'):LT.navnet(L[0].id)}${L.length>n?`, ${fl(L.length,'time')}`:''}`])}
  return{n:H.length,L:ut.sort((a,b)=>b[0]-a[0])};
}
const mbtVenter=()=>rsRekke((AINAA?.L||[]).filter(r=>!ayFast(r)&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id)&&(rsAlle(r)||aiKol(r)==='vent'))).map(r=>{const k=rsKort(r);return[r.e,r.id,k.html?k.q:rsVent(r)?k.q:esc(k.q)]});
const mbtKl=t=>{const d=key(t)===key(Date.now())?'':`${nearT(t)} `;return d+klok(t)};
function mbtVis(){
  const m=own&&!demo?mbtLes():null;if(!m?.f)return'';const F=mbtFerdig(m.f,m.t),S=mbtSjef(m.f,m.t),V=mbtVenter(),D=[['check','gr','Finished',F.length,F],['bot','bl','Your boss answered',S.n,S.L],['message-circle','or','Needs you',V.length,V]].filter(d=>d[3]);
  // Skjedde det ingenting mens du var borte, er det heller ikke noe å vise. Det som venter, står uansett rett under.
  if(!F.length&&!S.n)return'';
  return`<div class="mbt" role="region" aria-label="While you were away"><header><h2>While you were away</h2><span>${mbtKl(m.f)} to ${key(m.f)===key(m.t)?klok(m.t):mbtKl(m.t)}</span><button class="bt ikon" data-do="mbtlukk" aria-label="Close" title="Close">${ic('x')}</button></header><div class="mbtr n${D.length}">${D.map(([i,f,n,a,L])=>`<div><h3><i class="mbt-${f}">${ic(i)}</i>${n}<span>${nf(a)}</span></h3><ul>${L.slice(0,3).map(x=>mbtRad(x[1],x[2])).join('')}</ul></div>`).join('')}</div></div>`;
}
const MBTDO={mbtlukk:()=>{const m=mbtLes();m.f=m.t=0;mbtSkriv();draw();$('csq')?.focus({preventScroll:true})}};
