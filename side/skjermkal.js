/* Screenshots som en kalender: måneden med et bilde på hver dag du spilte eller tok et bilde. Settes inn foran start.js av build.py. */
// sbkV er visningen: '' (Grid), '1' (Calendar) eller 'mo' (Moments, i skjermmoment.js), sbkM måneden ('' er den nyeste med bilder), og sbkD dagen som er åpen.
let sbkV='',sbkM='',sbkD='';try{const v=localStorage.getItem('altmulig-sbkal');if(v==='1'||v==='mo')sbkV=v}catch{}
const sbkVelger=na=>`<div class="ss" role="group" aria-label="Show">${[['','Grid'],['1','Calendar'],...(MO.size?[['mo','Moments']]:[])].map(([k,n])=>`<button data-do="sbkvis" data-id="${k}" aria-pressed="${na===k}">${n}</button>`).join('')}</div>`;
// Kalenderen har alt fra dagen: skjermbilder, klipp og det du spilte. Følger søket og spillet du har valgt.
// Dagen et tidspunkt hører til. Det som skjedde etter midnatt, står på kvelden det var en del av, med samme regel som kveldFor.
let sbkKv=new Map;const sbkHvilken=(t,e=t)=>{const k=key(t);if(new Date(t).getHours()>4)return k;const f=pluss(k,-1);if(!sbkKv.has(f))sbkKv.set(f,kveldFor(f));return sbkKv.get(f).some(x=>t>=x.s-6e4&&t<=x.e+GAP)?f:k};
function sbkAlt(){
  sbkKv=new Map;oqLes();const SK=skjulteNavn(),m=sbSpill&&medNavn(sbSpill),n=m&&likt(vis(m.m||m.n)),O=sbSok.toLowerCase().split(/\s+/).filter(Boolean),med=(navn,t='')=>!SK.has(likt(navn))&&!SK.has(likt(vis(navn)))&&(!n||likt(vis(navn))===n||likt(navn)===likt(sbSpill))&&O.every(o=>`${vis(navn)} ${t}`.toLowerCase().includes(o));
  return{P:SBV,K:(OQL||[]).filter(x=>med(x.n,x.navn)),S:gameSess().filter(x=>med(x.n))};
}
// Bare den første natten i måneden kan høre til måneden før, så resten trenger ikke slås opp.
const sbkMnd=(A=sbkAlt())=>{const M=new Set,inn=t=>{const d=new Date(t);M.add((d.getDate()===1&&d.getHours()<5?sbkHvilken(t):key(t)).slice(0,7))};for(const x of A.P)inn(x.t);for(const x of A.K)inn(x.s);for(const x of A.S)inn(x.s);return[...M].sort()};
// Alt fra én måned: {dag: {P: bilder, K: klipp, S: økter}}.
function sbkDager(m,A){
  const fra=+from(m+'-01'),til=+from(mndFlytt(m,1)+'-01')+5*36e5,D=new Map,inn=(f,x,t)=>{if(t<fra||t>til)return;const k=sbkHvilken(t);if(!k.startsWith(m))return;let d=D.get(k);if(!d)D.set(k,d={P:[],K:[],S:[]});d[f].push(x)};
  for(const x of A.P)inn('P',x,x.t);for(const x of A.K)inn('K',x,x.s);for(const x of A.S)inn('S',x,x.s);return D;
}
// Er måneden tom, for eksempel fordi du valgte et annet spill, vises den nærmeste før den.
const sbkNaa=M=>M.includes(sbkM)?sbkM:sbkM&&M.findLast(m=>m<sbkM)||(sbkM?M[0]:M.at(-1));
// Hele tiden i hvert spill, også når Sessions bare viser en del av dagen.
const sbkPer=S=>{const M=new Map;for(const x of S)M.set(x.n,(M.get(x.n)||0)+x.m);return rank(M)},sbkTid=S=>{const G=sbkPer(S);return`${dur(add(S.map(x=>x.m)))} in ${G.length>2?fl(G.length,'game'):G.map(g=>vis(g[0])).join(' and ')}`};
// Hva dagen har, i ord.
const sbkOrd=d=>[d.P.length?`${fl(d.P.length,'picture')} from ${sbkSpill(d.P)}`:'',d.K.length?fl(d.K.length,'clip'):'',d.S.length?sbkTid(d.S):''].filter(Boolean).join(', ');
// Bildet på dagen: et skjermbilde du har satt hjerte på, et opptak du har beholdt, det nyeste skjermbildet, et klipp, og til slutt spillet du spilte mest.
function sbkFlate(d){
  const f=d.P.find(x=>x.f),h=!f&&d.K.find(x=>x.hold),x=f||!h&&d.P[0],k=h||!x&&d.K[0];if(x)return[`data-sb="${x.id}"`,`<i>${ic(x.sky?'globe':'image')}</i>`];
  if(k)return[`data-oq="${k.id}"`,OQB.get(k.id)?`<img src="${OQB.get(k.id)}" alt="">`:`<i>${ic('video')}</i>`];const g=medNavn(sbkPer(d.S)[0][0]);VIST.set(g.id,g);return['',`<i class="skp">${spillPynt(g)}</i>`];
}
function sbkSide(){
  const A=sbkAlt(),M=sbkMnd(A);if(!M.length)return`<p class="oqav">Nothing matches. <button class="lnk" data-do="sbsokalt">Show everything</button></p>`;const m=sbkNaa(M),nå=key(Date.now()),D=sbkDager(m,A);if(!D.has(sbkD))sbkD='';
  const a=mandag(+from(m+'-01')),siste=pluss(mndFlytt(m,1)+'-01',-1),N=Math.ceil((until(siste)-until(a)+1)/7)*7,i=M.indexOf(m),V=[...D.values()],sum=add(V.map(d=>d.P.length)),spilt=V.filter(d=>d.S.length).length,klipp=add(V.map(d=>d.K.length));
  const pil=(d,t,av)=>`<button class="bt" data-do="sbkbla" data-id="${d}" aria-label="${t}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  const rute=k=>{if(!k.startsWith(m))return'<div class="ute"></div>';const d=D.get(k),t=+k.slice(8);if(!d)return`<div class="${k>nå?'kom':''}"${k===nå?' aria-current="date"':''}>${t}</div>`;const[at,bilde]=sbkFlate(d),n=d.P.length,kl=d.K.length;
    return`<button class="sbk" data-do="sbkdag" data-id="${k}" ${at} ${k===nå?'aria-current="date"':''} aria-expanded="${k===sbkD}" aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}, ${esc(sbkOrd(d))}">${bilde}<span class="skd">${t}</span>${n>1||kl?`<span class="sbnr${n>1?"":" kun"}">${n>1?ic('image')+nf(n):''}${kl?ic('video')+nf(kl):''}</span>`:''}</button>`};
  const dager=Array.from({length:N},(_,j)=>pluss(a,j)),etter=sbkD?Math.floor(dager.indexOf(sbkD)/7)*7+6:-1,om=[sum?`${fl(sum,'picture')} on ${fl(V.filter(d=>d.P.length).length,'day')}`:'',klipp?fl(klipp,'clip'):'',spilt?`${sum||klipp?'':'Played on '}${fl(spilt,'day')}${sum||klipp?' with games':''}`:''].filter(Boolean).join(', ');
  return`<section class="skm">${hdr(mnavn(m,{month:'long',year:'numeric'}),om,`<div class="pil">${pil(-1,'Earlier month',i<1)}${pil(1,'Later month',i>=M.length-1)}</div>`)}<div class="mdu" aria-hidden="true">${WD.map(d=>`<span>${d}</span>`).join('')}</div><div class="skr">${dager.map((k,j)=>rute(k)+(j===etter?sbkPanel(D.get(sbkD)):'')).join('')}</div></section>`;
}
const sbkSpill=L=>{const S=[...new Set(L.map(x=>x.n))];return S.length>2?`${S[0]} and ${S.length-1} more games`:S.join(' and ')};
// Alt fra dagen, rett under uka: det du spilte, klippene, og bildene i rekkefølgen de ble tatt.
const SBKMAKS=8,sbkPanel=d=>{const R=sbSerier([...d.P].reverse()),alle=sbAlle.has('k'+sbkD),S=[...d.S].sort((a,b)=>a.s-b.s),K=[...d.K].sort((a,b)=>a.s-b.s),mer=!alle&&(R.length>20||S.length>SBKMAKS||K.length>SBKMAKS),v=(L,n)=>alle?L:L.slice(0,n);
  return`<div class="sbp" id="sbkp2"><div><b>${fmt(from(sbkD),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}</b><span class="m el">${esc(sbkOrd(d))}</span><button class="bt" data-do="sbkdag" data-id="${sbkD}">Close</button></div>${S.length?`<div class="sko">${v(S,SBKMAKS).map(x=>`<button class="bt" data-do="sbkokt" data-id="${x.s}|${esc(x.n)}">${spillIko(medNavn(x.n))}<span class="el">${esc(vis(x.n))}</span><span class="sba">${klok(x.s)}, ${dur(x.m)}</span></button>`).join('')}</div>`:''}${K.length?`<div class="sbpg skk">${v(K,SBKMAKS).map(x=>oqBilde(x)).join('')}</div>`:''}${R.length?`<div class="sbpg">${v(R,20).map(r=>sbRute(r,{klokke:true})).join('')}</div>`:''}${mer?`<button class="bt" data-do="sballe" data-id="k${sbkD}">Show all</button>`:''}</div>`};
const SBKDO={sbkvis:k=>{sbkV=k;sbkM=sbkD='';sbBunke='';bsHusk('sbkal',k);draw()},
  sbkbla:d=>{const M=sbkMnd(),m=M[M.indexOf(sbkNaa(M))+ +d];if(!m)return;sbkM=m;sbkD='';draw()},
  sbkokt:id=>{const[s,...n]=id.split('|');eoGaa(store.sess.findLast(x=>x.s===+s&&x.n===n.join('|')))},
  // Er det bare ett bilde fra dagen, og ingenting annet, åpnes det rett opp.
  sbkdag:k=>{const A=sbkAlt(),d=sbkDager(k.slice(0,7),A).get(k);if(!d)return;if(d.P.length===1&&!d.K.length&&!d.S.length)return GDO.sbapne(d.P[0].id);sbkD=sbkD===k?'':k;draw();$('sbkp2')?.scrollIntoView({block:'nearest'})}};
