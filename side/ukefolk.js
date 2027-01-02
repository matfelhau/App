/* Your characters this week på Your week: hvem som er ny, hvem som kom høyere, og nye hardeste slag (ho-folkuka A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Alt er det MAYA har lest i opptakene. Karakterer på lån er tatt bort før det kommer hit. Uten noe nytt finnes ikke delen. ufkAlle er uka der alle vises.
let ufkAlle='';const UFKVIS=5,UFKTYPER=['karakter','eier','talenter','constellation','affinitiv','vaapen','artifakter','fikk'];
// Lesingene av hver karakter i ett spill, eldst først: nøkkelen er navnet slik gkLik() skriver det.
function ufkLest(spill){
  const M=new Map;for(const e of gkL){if(e.spill!==spill||!UFKTYPER.includes(e.type))continue;const k=gkLik(spill===BRUSPILL?bruNavnet(e.k):e.k);(M.get(k)||M.set(k,[]).get(k)).push(e)}for(const L of M.values())L.sort((a,b)=>a.kl-b.kl);return M;
}
// Hva som skjedde med én karakter fra T til E: [rekkefølgen, teksten, under]. f sier hva lesingen er verdt. Den siste før uka måles mot den siste i uka. Er det ingen før uka, måles det mot den første i uka.
function ufkOpp(L,T,E,f){
  const A=L.map(e=>[e.kl,f(e)]).filter(x=>x[0]<E&&x[1]!==null),etter=A.filter(x=>x[0]>=T),naa=etter.at(-1)?.[1],før=(A.findLast(x=>x[0]<T)||etter[0])?.[1];return naa!==undefined&&før!==undefined?[før,naa]:null;
}
function ufkEn(L,u,T,E,hsr,forste){
  const heltall=v=>Number.isInteger(v)&&v>=0?v:null,slutt=pluss(u,7),dag=t=>`Since ${fmt(t,{weekday:'long'})}`,F=L.findLast(e=>e.type==='fikk'&&pzErDag(e.d.dag));
  // Spillet sier selv når du fikk den. Ellers er den ny når den ses for første gang på et lavt nivå, i et spill MAYA har lest fra før uka. En gammel karakter som åpnes for første gang, er ikke ny.
  if(F){if(F.d.dag>=u&&F.d.dag<slutt)return[0,'New',dag(from(F.d.dag))]}
  else if(L[0].kl>=T&&L[0].kl<E&&forste<T){const n=L.find(e=>e.kl<E&&(e.type==='karakter'||e.type==='eier')&&e.d.niva>0);if(n?.d.niva<=20)return[0,'New',dag(L[0].kl)]}
  const c=ufkOpp(L,T,E,e=>e.type==='constellation'?heltall(e.d.v):null);if(c&&c[1]>c[0])return[2,`${hsr?'Eidolon':'Constellation'} ${c[1]}`,c[0]?`Up from ${c[0]}`:'The first one'];
  const n=ufkOpp(L,T,E,e=>e.type==='karakter'||e.type==='eier'?heltall(e.d.niva)||null:null);if(n&&n[1]>n[0])return[3,`Level ${n[1]}`,`Up from ${n[0]}`,n[1]];
  // Den som kom høyest av dem som gikk opp.
  const t=ufkOpp(L,T,E,e=>e.type==='talenter'&&Array.isArray(e.d.nivaer)?e.d.nivaer:null);if(t){const O=t[1].map((v,i)=>[t[0][i],v]).filter(([a,b])=>heltall(a)!==null&&heltall(b)!==null&&b>a).sort((a,b)=>b[1]-a[1]||b[1]-b[0]-a[1]+a[0])[0];if(O)return[4,`${hsr?'Trace':'Talent'} ${O[1]}`,`Up from ${O[0]}`,O[1]]}
  return null;
}
function ufkRader(u){
  const T=+from(u),E=+from(pluss(u,7)),R=[];
  for(const n in store.apps){if(catOf(n)!=='Spill')continue;const hsr=SVSPILL.test(n),spill=hsr?'Honkai: Star Rail':gkSpill(n);if(!spill||R.some(x=>x.spill===spill))continue;const D=hsr?svData(n):gkData(n);if(!D)continue;
    const M=ufkLest(spill),forste=Math.min(...[...M.values()].map(L=>L[0].kl)),P=new Map(D.P.map(x=>[gkLik(hsr?svFolk(x.id):x.navn),x]));
    for(const[k,x]of P){const navn=hsr?svFolk(x.id):x.navn;if(!navn)continue;const L=M.get(k);let r=L?ufkEn(L,u,T,E,hsr,forste):null;
      // Et nytt hardeste slag må slå minst tre kamper fra før uka.
      if(hsr&&r?.[0]!==0){const S=x.kamper.map(q=>[q.s,Math.max(0,...q.angrep.filter(a=>a.hvem===x.id).map(a=>a.v))]).filter(q=>q[1]>0),F=S.filter(q=>q[0]<T).map(q=>q[1]),m=Math.max(0,...S.filter(q=>q[0]>=T&&q[0]<E).map(q=>q[1]));if(F.length>=3&&m>Math.max(...F))r=[1,nf(m),'New hardest hit',m]}
      if(r)R.push({spill,n,navn,r,bilde:hsr?svBilde(x.id,48):gkBilde(x,48),til:svAdr(D.n,'characters',x.id)})}}
  return R.sort((a,b)=>a.r[0]-b.r[0]||(b.r[3]||0)-(a.r[3]||0)||a.navn.localeCompare(b.navn));
}
function ufkDel(u){
  const R=ufkRader(u);if(!R.length)return'';const alle=ufkAlle===u;
  return`<section>${hdr('Your characters this week','',R.length>UFKVIS?`<button class="bt" data-do="ufkalle" data-id="${u}" aria-expanded="${alle}">${alle?'Show fewer':'Show all'}</button>`:'')}<div class="ufk">${(alle?R:R.slice(0,UFKVIS)).map(x=>`<a href="#${esc(x.til)}"><span>${x.bilde}<span><b class="el" title="${esc(x.navn)}">${esc(x.navn)}</b><small class="el" title="${esc(vis(x.n))}">${esc(dlrNavn(x.n))}</small></span></span><strong>${x.r[1]}</strong><small>${x.r[2]}</small></a>`).join('')}</div></section>`;
}
