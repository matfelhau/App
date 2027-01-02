/* Shortcuts: sett MAYA foreslår av det du åpner sammen (Mathias valgte A 2.1.2027). Settes inn foran start.js av build.py.
   Programmer som starter innen ti minutter, minst fem ganger på 30 dager. Høyst to forslag. Et kryss gjør at de aldri foreslås sammen igjen. */
const SFGDAGER=30,SFGTID=600,SFGMIN=5,SFGDEL=.6,SFGMAKS=5;let sfgL=[],sfgNokkel='';
const sfgPar=(a,b)=>[likt(a),likt(b)].sort().join('|');
// Når programmene startet en dag, i sekunder fra midnatt. .o sier hvilken time de ble åpnet i, og .f når de kom fram første gang etter det.
function sfgStart(d){
  const M=new Map;for(const n in d?.o||{}){const R=d.f?.[n];if(!Array.isArray(R))continue;const T=[];
    for(const h of Object.keys(d.o[n]||{}).map(Number).sort((a,b)=>a-b)){if(!(d.o[n][h]>0))continue;for(let i=0;i<R.length;i+=2)if(R[i]>=h*3600-60&&R[i]<h*3600+3600+SFGTID){if(!T.includes(R[i]))T.push(R[i]);break}}
    if(T.length)M.set(n,T)}
  return M;
}
// Det et sett kan åpne: programmer i Start-menyen eller med kjent programfil, og spill MAYA kan starte.
function sfgLenke(n,S){
  if(!n||catOf(n)===HIDE||vis(n)==='MAYA'||S(n)||skjultSpill(n))return null;
  if(catOf(n)==='Spill'){const x=medNavn(n);return x?.v&&x.s==='ok'?{n:navnEkte(x.m||x.n),u:'spill:'+(x.m||x.n),spill:1}:null}
  const a=finn(n);return a?avinst(a)?null:{n:a.n,u:'app:'+a.id}:okUrl(store.apps[n]?.p||'')?{n,u:store.apps[n].p}:null;
}
// Parene som ikke skal foreslås: de du har krysset bort, og de som alt ligger i et sett.
function sfgStengt(){
  const P=new Set,alle=L=>L.forEach((a,i)=>L.slice(i+1).forEach(b=>P.add(sfgPar(a,b))));
  for(const r of store.settnei||[])alle(r.split('|'));for(const g of grpNavn())alle(store.links.filter(l=>l.g===g&&!erSide(l)).map(l=>erSpill(l)?l.u.slice(6):snProg(l)));return P;
}
function sfgFinn(){
  const S=nSkjult(),D=[],L=new Map;
  for(let k=0;k<SFGDAGER;k++){const M=sfgStart(store.days[key(dayAt(k))]);for(const n of M.keys()){if(!L.has(n))L.set(n,sfgLenke(n,S));if(!L.get(n))M.delete(n)}if(M.size>1)D.push(M)}
  const nei=sfgStengt(),X=new Map;
  for(const M of D){const N=[...M.keys()].sort();N.forEach((a,i)=>{for(const b of N.slice(i+1)){if(L.get(a).spill&&L.get(b).spill||nei.has(sfgPar(a,b)))continue;const brukt=new Set;for(const t of M.get(a)){const u=M.get(b).find(u=>Math.abs(u-t)<=SFGTID&&!brukt.has(u));if(u===undefined)continue;brukt.add(u);const k=a+'|'+b;if(!X.has(k))X.set(k,{N:[a,b],G:[]});X.get(k).G.push({M,a:Math.min(t,u),b:Math.max(t,u)})}}})}
  const ut=[],tatt=new Set;
  for(const p of[...X.values()].filter(p=>p.G.length>=SFGMIN).sort((a,b)=>b.G.length-a.G.length||(a.N[0]<b.N[0]?-1:1))){
    if(p.N.some(n=>tatt.has(n)))continue;let{N,G}=p;const først=G.length;
    // Ett og ett program til, så lenge det er med de fleste gangene.
    while(N.length<SFGMAKS){
      let best=null;for(const[n,l]of L){if(!l||N.includes(n)||tatt.has(n)||l.spill&&N.some(m=>L.get(m).spill)||N.some(m=>nei.has(sfgPar(n,m))))continue;
        const H=G.flatMap(g=>{const t=g.M.get(n)?.find(t=>Math.max(g.b,t)-Math.min(g.a,t)<=SFGTID);return t===undefined?[]:[{M:g.M,a:Math.min(g.a,t),b:Math.max(g.b,t)}]});
        if(H.length>=Math.max(SFGMIN,først*SFGDEL)&&(!best||H.length>best.H.length))best={n,H}}
      if(!best)break;N=[...N,best.n];G=best.H;
    }
    for(const n of N)tatt.add(n);ut.push({N,V:N.map(n=>L.get(n)),ant:G.length,t:G.map(g=>g.a).sort((a,b)=>a-b)[G.length>>1]});if(ut.length===2)break;
  }
  return ut;
}
const sfgTid=(x,T=x.t/3600)=>x.N.some(n=>catOf(n)==='Lage')?'Work':x.V.some(l=>l.spill)?'Gaming':T<5?'Night':T<12?'Morning':T<17?'Afternoon':T<23?'Evening':'Night';
// Navnet er ledig: «Evening», så «Evening 2».
function sfgNavn(x,T){const A=new Set([...grpNavn().flatMap(g=>[likt(navnEkte(g)),likt(grp(g).ord||'')]),...T.map(likt)]),b=sfgTid(x);let n=b;for(let i=2;A.has(likt(n));i++)n=`${b} ${i}`;return n}
// Regnes ut på nytt når noe er startet, når settene endres, og når det er en ny dag.
function sfgListe(){
  if(demo||!loaded||!start.length)return[];const d=store.days[key(dayAt(0))],k=[key(dayAt(0)),JSON.stringify(d?.o||0),start.length,store.links.map(l=>l.u+l.g).join(),(store.settnei||[]).join(),(store.skjulte||[]).join(),(store.hide||[]).join(),BIB.length].join('¤');if(k!==sfgNokkel){sfgNokkel=k;const T=[];sfgL=medBuf(sfgFinn);for(const x of sfgL)T.push(x.navn=sfgNavn(x,T))}return sfgL;
}
function sfgKort(x,i){
  const n=esc(x.navn),inni=esc(x.V.map(l=>snNavn(l)).join(', '));
  return`<article class="snst" data-sfg="${i}"><header><b>${n}</b><button class="bt" data-do="sfglagre" data-id="${i}" aria-label="Save set ${n}" aria-description="${inni}">Save set</button><button class="bt ikon" data-do="sfgnei" data-id="${i}" aria-label="Don’t suggest ${n} again" data-tip="Don’t suggest again">${ic('x')}</button></header><div class="snsi sfgi">${x.V.map(l=>`<span class="er">${lenkeIko(l)}</span>`).join('')}<em>${x.ant} times in ${SFGDAGER} days</em></div><footer><span>${inni}</span></footer></article>`;
}
const sfgDel=()=>{const L=sfgListe();return L.length?`<section class="snsd sfgd"><h2>You often open these together</h2><div class="snss">${L.map(sfgKort).join('')}</div></section>`:''};
const sfgFok=()=>(document.querySelector('.sfgd [data-do=sfglagre]')||document.querySelector('[data-do=nysett]'))?.focus({preventScroll:true});
const SFGDO={
  sfglagre:i=>{const x=sfgL[i];if(!x||venterPåFil())return;const før=store.links;store.links=[...før,...[...x.V].sort((a,b)=>(a.spill||0)-(b.spill||0)).map(l=>({id:uid(),n:l.n,u:l.u,g:x.navn}))];undone=tilFør({links:før});save();draw();document.querySelector(`.snst[data-g="${CSS.escape(x.navn)}"] [data-do=group]`)?.focus({preventScroll:true});say(`Saved ${x.navn}.`,true)},
  sfgnei:i=>{const x=sfgL[i];if(!x||venterPåFil())return;const før=store.settnei;store.settnei=[...(før||[]).slice(-199),x.N.join('|')];undone=tilFør({settnei:før});save();draw();sfgFok();say('MAYA won’t suggest these together again.',true)}};
