/* Månedens kort: ett mål per måned fra januar 2027, og et kort som aldri kommer igjen. Settes inn foran start.js av build.py. */
// store.mnd={'2027-01': {n: spill, m: minutter, b: dager på rad, l: lengste økt, d: dagen målet ble nådd}, bare {d} til måneden er over, eller {d: ''} når måneden ble bommet på}
const MND0='2027-01',MMAAL=[['Play on 15 different days','15 different days',15,'day'],['Play 3 different games','3 different games',3,'game'],['Play on 4 weekends','4 weekends',4,'weekend'],['Play one session of 3 hours','A 3 hour session',180,'min'],['Beat your longest session','Beat your record',0,'min'],['Play 5 different games','5 different games',5,'game']];
const MFARGE=[['#1789c4',['#c4f2ff','#4cc3ff','#d3f6ff','#2fa4dc']],['#c2417c',['#ffe0ee','#f58ab8','#fff0f6','#d95f95']],['#3d8a3f',['#dcf7c9','#86cf6a','#edfbe2','#5aa844']],['#7a52c9',['#ebe0ff','#b093f2','#f4edff','#8a66d9']],['#1c8f78',['#c9f7ea','#58cfb2','#e2fbf4','#2fa98b']],['#c95468',['#ffdfe3','#ff8b9d','#fff0f2','#e4657a']],['#b06a12',['#ffeccb','#f5b04e','#fff5e3','#d98c22']],['#4a63d0',['#dfe5ff','#8fa3f7','#eef1ff','#5f78e0']],['#a05428',['#ffe2cf','#e89a68','#fff1e7','#c4713c']],['#8f3fb0',['#f6dcff','#d08bea','#fbefff','#a95cc9']],['#56707a',['#e0ecf0','#9dbac5','#f0f6f8','#6f909c']],['#b8323f',['#ffd9d6','#ef7a78','#fff3e4','#c74450']]];
const mDato=ym=>from(ym+'-01'),mNavn=(ym,aar)=>fmt(mDato(ym),aar?{month:'long',year:'numeric'}:{month:'long'}),mNeste=ym=>{const d=mDato(ym);return key(new Date(d.getFullYear(),d.getMonth()+1,1)).slice(0,7)},mNaa=()=>key(Date.now()).slice(0,7),mNr=ym=>(+ym.slice(0,4)-2027)*12+ +ym.slice(5)-1,mRegel=ym=>MMAAL[mNr(ym)%6];
const mFerdig=x=>!!x?.d,MIN15=14.995,MIN3=180;
// Hvor langt målet er kommet. d er dagen det ble nådd, n det som teller så langt, og H hva det er. En dag, et spill og en helg teller fra 15 minutter.
function mMaal(ym){
  const i=mNr(ym)%6,H=[];let maal=MMAAL[i][2],n=0,d='',spill='';
  if(i===3||i===4){ // hele økta teller i måneden den startet
    const t0=+mDato(ym),t1=+mDato(mNeste(ym)),G=gameSess(),R=new Map;if(i===4)for(const s of G)if(s.s<t0)R.set(s.n,Math.max(R.get(s.n)||0,s.m));const krav=g=>!R.size?MIN3:R.has(g)?Math.min(240,Math.floor(R.get(g))+1):0;
    if(i===3||!R.size)maal=MIN3;else{const[g]=[...R].sort((a,b)=>krav(a[0])-krav(b[0]))[0];maal=krav(g);spill=g}
    let q=-1;for(const s of G)if(s.s>=t0&&s.s<t1){const k=i===3?MIN3:krav(s.n);if(!k)continue;if(s.m/k>q){q=s.m/k;n=s.m;maal=k;spill=R.size?s.n:''}if(!d&&s.m>=k-.005)d=key(s.e)}
  }else{
    const T=new Map,legg=(x,m,k)=>{const f=T.get(x)||0;T.set(x,f+m);if(f<MIN15&&f+m>=MIN15){H.push(x);if(H.length===maal)d=k}};
    for(const k of Object.keys(store.days).sort()){const u=from(k).getDay(),hel=i===2&&u%6===0?u?k:pluss(k,-1):'';if(!(i===2?hel:k).startsWith(ym)||i===2&&!hel)continue;
      for(const g in store.days[k].a)if(catOf(g)==='Spill')legg(i===0?k:i===2?hel:g,store.days[k].a[g],k)}n=H.length}
  return{i,maal,n,d,H,spill};
}
const mKort=ym=>{const L=samling(ym).filter(x=>x.m>=1),v=store.mndvalg?.[ym],g=L.find(x=>x.n===v)||L[0];return g&&{n:g.n,m:g.m,b:g.best,l:g.long}};
// En økt som startet i måneden og fortsatt går, kan nå målet etter midnatt. Da avgjøres måneden først når økten er slutt.
const mVarer=k=>gameSess().some(s=>s.s>=+mDato(k)&&s.s<+mDato(mNeste(k))&&Date.now()-s.e<GAP);
// Kortet er sikret når målet er nådd. Hvilket spill som står på det, avgjøres når måneden er over. Sto klokka feil fram i tid, fjernes måneder som ikke er kommet.
function laasMaaneder(){
  const nå=mNaa();if(!loaded&&own||demo)return;const M={...store.mnd};let e=false;for(const k in M)if(k>nå||k<MND0||k===nå&&!mFerdig(M[k])){delete M[k];e=true}
  if(nå>=MND0&&age()>=0)for(let k=[MND0,key(dayAt(age())).slice(0,7)].sort()[1];k<=nå;k=mNeste(k)){if(!has(M,k)){const d=mMaal(k).d;if(d||k<nå&&!mVarer(k)){M[k]={d};e=true}}if(k<nå&&mFerdig(M[k])&&!M[k].n&&!mVarer(k)){const x=mKort(k);if(x){M[k]={...x,d:M[k].d};e=true}}}
  if(e)store.mnd=M;
}
function renskMnd(s){if(s.mnd===undefined)return;const o=s.mnd;s.mnd=o&&typeof o==='object'&&!Array.isArray(o)?Object.fromEntries(Object.entries(o).filter(([k,x])=>/^\d{4}-(0[1-9]|1[0-2])$/.test(k)&&x&&typeof x==='object'&&(x.d===''||/^\d{4}-\d\d-\d\d$/.test(x.d)&&(x.n===undefined||typeof x.n==='string'&&x.n&&Number.isFinite(x.m)))).map(([k,x])=>[k,x.d&&!x.n?{d:x.d}:x.d?{n:x.n,m:x.m,b:+x.b||0,l:+x.l||0,d:x.d}:{d:''}])):{}}
const mTegn=(ym,x,stor)=>kort({n:x.n,m:x.m,best:x.b,long:x.l,serie:ym,ramme:[mNavn(ym),0,...MFARGE[+ym.slice(5)-1]]},stor,'m'+ym+':');
// Spillene en dag, mest først.
const mDagens=k=>rank(new Map(Object.entries(store.days[k]?.a||{}).filter(([n,m])=>catOf(n)==='Spill'&&m>=1)));
// Målet for neste måned, som en tom plass først i rekka.
const mPlass=ym=>{const d=until(ym+'-01');return`<div><div class="ny kom">${ic('calendar')}<b>${d===1?'Tomorrow':`In ${d} days`}</b></div><b>${mNavn(ym)}</b><span class="m">${mRegel(ym)[0]}</span></div>`};
function maaneder(y){
  const nå=mNaa();if(demo)return['',''];if(nå<MND0)return['',mNeste(nå)>=MND0&&(y==='alle'||y===iAar())?`<section>${hdr('Cards of the month','')}<div class="kg al mdr">${mPlass(mNeste(nå))}</div></section>`:''];const M=store.mnd||{},R=y==='alle'||y===iAar();let ut='',liste='';
  if(R){
    const r=mMaal(nå),L=mFerdig(M[nå])?M[nå]:null,x=mKort(nå),T=mRegel(nå),dager=new Date(+nå.slice(0,4),+nå.slice(5),0).getDate(),idag=new Date().getDate(),igjen=dager-idag+1,nesteM=mNavn(mNeste(nå));
    const hva=r.i===3||r.i===4,fram=hva?r.i===3||!r.spill?r.n>=1?`Your longest this month is ${dur(r.n)}`:'No session this month yet':`${r.n>=1?`Closest: ${dur(r.n)} in ${esc(vis(r.spill))}`:esc(vis(r.spill))}, ${dur(r.maal)} ${r.maal<240?'beats your record':'is enough'}`:`${Math.min(r.n,r.maal)} of ${r.maal}`,mangler=r.maal-r.n;
    const slutt=L?`You got it on ${fmt(from(L.d),{day:'numeric',month:'long'})}. ${x&&store.mndvalg?.[nå]===x.n?`${esc(vis(x.n))} ends up on it.`:`The game you play the most in ${mNavn(nå)} ends up on it.`}`:r.i===0&&mangler>igjen-(r.H.includes(key(Date.now()))?1:0)?`${fram}. The next card starts on 1 ${nesteM}.`:`${fram}. ${fl(igjen,'day')} left in ${mNavn(nå)}.`;
    const spilt=new Set(r.H),ruter=r.i===0?`<div class="mru" role="img" aria-label="${fl(r.n,'day')} played">${Array.from({length:dager},(_,i)=>{const k=nå+'-'+p2(i+1),g=spilt.has(k)&&mDagens(k);return g?`<span class="mdg" data-tip="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}${g.map(([n,m])=>`\n${esc(n)}\t${dur(m)}`).join('')}">${ico(g[0][0])}</span>`:`<i class="${i+1>=idag?'ko2':''}"></i>`}).join('')}</div>`:hva?`<div class="mst">${bar(r.n/r.maal*100)}</div>`:r.i===2?`<div class="mru" role="img" aria-label="${fl(r.n,'weekend')} played">${Array.from({length:Math.max(r.maal,r.n)},(_,i)=>`<i class="${i<r.n?'ja':'ko2'}"></i>`).join('')}</div>`:`<div class="mru sp2">${r.H.slice(0,8).map(g=>ico(g)).join('')}${Array.from({length:Math.max(0,r.maal-r.n)},()=>'<i class="ko2"></i>').join('')}</div>`;
    ut+=`<section class="mdk"><div>${x?mTegn(nå,x,false):`<div class="ny">${ic('lock')}<b>${mNavn(nå)}</b><span class="m">Play a game<br>to see the card</span></div>`}${mVelg(nå)}</div><div><h2>${mNavn(nå)} card</h2><p class="m">Only this month. It never comes back.</p><b class="mgo">${T[0]}</b><p class="m">${slutt}</p>${ruter}</div></section>`;
  }
  const F=Object.keys(M).filter(k=>k<nå&&(y==='alle'||k.startsWith(y))).sort().reverse(),tatt=F.filter(k=>mFerdig(M[k])).length+(R&&mFerdig(M[nå])?1:0);
  const V=ktoAlt==='mnd'?F:F.slice(0,R?2:3);if(F.length||R)liste=`<section>${hdr('Cards of the month',!F.length?'Next month’s goal':`${tatt} of ${F.length+(R&&mFerdig(M[nå])?1:0)}${y==='alle'?'':y===iAar()?' this year':' in '+y}`,F.length>(R?2:3)?seAlle('mnd',F.length):'')}<div class="kg al mdr">${R?mPlass(mNeste(nå)):''}${V.map(k=>`<div>${mFerdig(M[k])&&M[k].n?!serieVises(M[k].n)?`<div class="ny">${ic('eye-off')}<b>Hidden</b></div>`:mTegn(k,M[k],false):`<div class="ny">${ic('lock')}<b>${mFerdig(M[k])?'Almost ready':'Missed'}</b>${mFerdig(M[k])?'<span class="m">When this session<br>is over</span>':''}</div>`}<b>${mNavn(k,y==='alle'&&!k.startsWith(iAar()))}</b><span class="m">${mRegel(k)[1]}</span></div>`).join('')}</div></section>`;
  return[ut,liste];
}
