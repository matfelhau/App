/* Settings: utseendet (mørkt om kvelden, farge, tekststørrelse), hvordan tid skrives, når du regnes som borte, siden MAYA åpner på, og å slette bare noe. Settes inn foran start.js av build.py. */
/* ---------- Mørkt om kvelden ---------- */
// store.morkt={paa, fra: '20:00', til: '07:00'}. Bytter du selv mens det er kveld, gjelder det til kvelden er over: store.morktV er valget og store.morktTil når det går ut.
const klMin=t=>{const[h,m]=String(t).split(':');return+h*60+ +m},morktFra=()=>store.morkt?.fra||'20:00',morktSlutt=()=>store.morkt?.til||'07:00';
const erKveld=(t=new Date())=>{const M=store.morkt,a=klMin(morktFra()),b=klMin(morktSlutt()),n=t.getHours()*60+t.getMinutes();return!!M?.paa&&a!==b&&(a<b?n>=a&&n<b:n>=a||n<b)};
const kveldSlutt=()=>{const d=new Date(),m=klMin(morktSlutt());d.setHours(Math.floor(m/60),m%60,0,0);if(d<=Date.now())d.setDate(d.getDate()+1);return+d};
const tema=()=>erKveld()?store.morktTil>Date.now()&&store.morktV?store.morktV:'dark':store.theme||'system';
let temaVist='',temaSendt='';
// «Evening» er et av de fire valgene: som Windows om dagen, og mørkt mellom de to klokkeslettene.
// Fra søket: er det kveld, gjelder byttet til kvelden er over.
function temaNaa(id){if(!erKveld())return velgTema(id);store.morktV=id;store.morktTil=kveldSlutt();if(loaded)save();glTema(()=>{look();draw()})}
function velgTema(id){const kveld=id==='kveld';if(kveld){if(store.theme==='dark')store.theme='system'}else store.theme=id;if(kveld||store.morkt)store.morkt={fra:morktFra(),til:morktSlutt(),paa:kveld};delete store.morktV;delete store.morktTil;if(loaded)save();glTema(()=>{look();draw()})}
// Vinduet rundt siden følger med, og husker det til neste gang MAYA starter.
function look(){
  const t=tema(),R=document.documentElement;temaVist=t;const k=ylKveld();ylSett(R,{...(k||ylNaa()),theme:k&&k.theme!=='system'?k.theme:t});
  if(own&&loaded&&t!==temaSendt){temaSendt=t;desk.fs.writeFile('tema:',t).catch(e=>say('Couldn’t change the appearance: '+grunn(e)))}if(own&&loaded&&(store.tekst||'n')!==tekstSendt){tekstSendt=store.tekst||'n';desk.fs.writeFile('tekst:',tekstSendt).catch(e=>say('Couldn’t change the text size: '+grunn(e)))}
}
setInterval(()=>{if(tema()!==temaVist)glTema(()=>{look();soft()});roDato()},2e4);
/* ---------- Farge og tekst ---------- */
const INNFARGE=[['blue','Blue'],['purple','Purple'],['pink','Pink'],['orange','Orange'],['green','Green'],['grey','Grey']],TEKST=[['s','Small'],['n','Normal'],['l','Large']];let tekstSendt='n';
/* ---------- Slik skrives tiden ---------- */
// store.tidsform gjelder alle tall, og store.tidstor det som er over et døgn. Uten noe er det «1 h 45 min».
const TIDF={kl:m=>`${nf(Math.floor(m/60))}:${p2(m%60)}`,d:m=>`${nf(m/60,1)} h`,m:m=>`${nf(m)} min`},TIDS={t:m=>`${nf(Math.floor(m/60))} h`,dt:m=>{const d=Math.floor(m/1440),h=Math.floor(m%1440/60);return fl(d,'day')+(h?` ${h} h`:'')},d:m=>{const d=Math.round(m/144)/10;return`${nf(d,1)} ${d===1?'day':'days'}`}};
const egenTid=m=>{const S=m>=1440&&has(TIDS,store.tidstor||'')?TIDS[store.tidstor]:has(TIDF,store.tidsform||'')?TIDF[store.tidsform]:null;return S&&S(m)};
// Hele timer, der det ikke er plass til minuttene. Følger valget når du har gjort et.
// Tallene langs en graf. Lange tall står uten «min», så de får plass ved siden av.
const akseTid=m=>{const f=store.tidsform||'';return!has(TIDF,f)?'':f==='m'&&m>=1000?nf(m):TIDF[f](m)};
const heleTimer=m=>egenTid(Math.floor(m))||`${nf(Math.floor(m/60))} h`;
/* ---------- Borte fra PC-en ---------- */
// store.borte={typer: {AI: 10}, prog: {'Visual Studio Code': 20}} i minutter. Et program går foran typen sin, og typen foran store.away.
const BORTE=[2,5,10,20,30,60],gyldigBorte=v=>BORTE.includes(v)?v:0,borteEtter=(n,k)=>60*(gyldigBorte(has(store.borte?.prog||{},n)?store.borte.prog[n]:0)||gyldigBorte(has(store.borte?.typer||{},k)?store.borte.typer[k]:0)||store.away||5);
function borteBoks(){
  const V=v=>[['','Same as the rest'],...BORTE.map(m=>[m,m===60?'1 hour':m+' minutes'])],P=Object.keys(store.borte?.prog||{}).filter(n=>has(store.apps,n)&&!['Spill','Video',HIDE].includes(catOf(n))),K=['Nett','AI','Lage','Prat','Musikk','Annet'].filter(k=>Object.keys(store.apps).some(n=>catOf(n)===k)),kan=[...rank(group(89,0,'','a'))].map(x=>x[0]).filter(n=>!P.includes(n)&&!['Spill','Video',HIDE].includes(catOf(n))).slice(0,40);
  return`<div class="row brt"><div>${K.map(k=>`<div><span class="sy">${ic(TIKON[k]||(k==='Lage'?'pencil':'layers'))}</span><b>${visT(k)}</b>${sel('bt-'+k,store.borte?.typer?.[k]||'',V(),visT(k)+', away after')}</div>`).join('')}<div><span class="sy">${ic('gamepad-2')}</span><b>Games</b><span class="m">Never stops</span></div><div><span class="sy">${ic('video')}</span><b>Video</b><span class="m">2 hours</span></div>${P.map(n=>`<div>${ico(n)}<b class="el">${esc(vis(n))}</b><span class="ctl">${sel('bp-'+esc(n),store.borte.prog[n],V().slice(1),esc(vis(n))+', away after')}<button class="lx" data-do="bortefri" data-id="${esc(n)}" aria-label="Remove ${esc(vis(n))}">✕</button></span></div>`).join('')}${kan.length?`<div><span class="sy">${ic('plus')}</span>${sel('btny','',[['','Add a program',1],...kan.map(n=>[n,vis(n)])],'Add a program')}</div>`:''}</div></div>`;
}
/* ---------- Der du var sist ---------- */
// Ligger i vinduet og ikke i filen, så siden er klar før tallene er lest. Fanen i faner.js husker hele adressen og hvor langt du hadde rullet. Dette er siden når fanen sto på Settings.
const sistSide=()=>{try{const s=localStorage.getItem('altmulig-side');return PAGES.find(p=>p[0]===s)?s:''}catch{return''}};
let sisteSide=sistSide();const huskSide=()=>{try{const s=PAGES.find(p=>p[0]===page)?page:'';if(s&&s!=='innstillinger')localStorage.setItem('altmulig-side',s)}catch{}};
// En ny utgave laster siden på nytt med adressen i behold. Da skal undersiden i fanen du sto på, fortsatt være åpen.
const startSide=()=>{if(location.protocol!=='app:')return;if(location.hash){const t=faAktiv();if(!t||location.hash!=='#'+t.h)return}const h=faStart()||!location.hash&&sisteSide;if(h&&location.hash!=='#'+h)history.replaceState(null,'','#'+h)};
/* ---------- Slett bare noe ---------- */
// Fjerner alt som er målt på spillene og programmene i N fra s. Det du har laget selv, som snarveier og «finished», blir stående.
function slettMaalt(s,N,alle=utfNavn(N)){const saldo=mkSaldo(s);utfSlett(s,alle);bibGlemTid();
  const S=new Set(N);endrSlett(s,S);const uten=o=>{if(o&&typeof o==='object')for(const n of N)if(has(o,n))delete o[n]};
  for(const d of Object.values(s.days||{})){if(!d?.a)continue;for(const n of N){if(!has(d.a,n))continue;const T=has(d.t||{},n)?d.t[n]:null,H=Array.isArray(d.h)?d.h:[],sum=add(H.map(x=>x||0));H.forEach((x,i)=>{H[i]=Math.max(0,x-(T?T[i]||0:sum?d.a[n]*x/sum:0))});delete d.a[n]}uten(d.t);uten(d.mp)}loggSlett(s,uten,N);krig.slett(s,S);bossSlett(s,S);
  s.sess=(s.sess||[]).filter(x=>!S.has(x?.n));for(const k of['foer','haand','mester','selgved','kjopved','mandag','autosist','kjopregel'])uten(s[k]);uten(s.steamda?.m);krSlett(s,S);fnSlett(s,uten);inSlett(s,S);ulSlett(s,S);syvSlett(s,S);drnSlett(s,S);ksSlett(s,S);vaSlett(s,N);fiSlett(s,S);if(S.has(s.maya?.f?.[0]))delete s.maya;uten(s.varselMinne?.r);if(Array.isArray(s.steam))s.steam=s.steam.filter(n=>!S.has(n));if(Array.isArray(s.market)){s.market=s.market.filter(h=>!S.has(h[1]));mkKvitt(s,saldo)}
  for(const y in s.serier||{}){s.serier[y]=s.serier[y].filter(x=>!S.has(x[0]));if(!s.serier[y].length)delete s.serier[y]}for(const x of Object.values(s.mnd||{}))if(S.has(x?.n))for(const k of['n','m','b','l'])delete x[k];
  if(Array.isArray(s.jaktmer))s.jaktmer=s.jaktmer.filter(j=>!S.has(j?.n));if(S.has(s.jakt?.n))s.jakt=s.jaktmer?.shift()||null;if(Array.isArray(s.varsler))s.varsler=s.varsler.filter(v=>!S.has(v?.n));if(Array.isArray(s.mesterSett))s.mesterSett=s.mesterSett.filter(n=>!S.has(n));const mb=mxBorte(s);return mb.length?slettMaalt(s,mb):s;
}
const maaltPaa=n=>add(Object.values(store.days).map(d=>has(d.a,n)?d.a[n]:0))+foer(n);
// Minuttene for alle på én gang. Skal mange sammenlignes, er det mye raskere enn maaltPaa for hver.
const maaltAlle=()=>{const T=new Map;for(const d of Object.values(store.days))for(const n in d.a)T.set(n,(T.get(n)||0)+d.a[n]);return T};
function slettSkjema(){
  const T=maaltAlle(),L=[...new Set([...Object.keys(store.foer||{}),...T.keys()])].map(n=>[n,(T.get(n)||0)+foer(n)]).filter(x=>x[1]>=1).sort((a,b)=>b[1]-a[1]);
  // Bryteren for Steam i Settings heter også slf, så skjemaet finnes inne i boksen.
  $('dlg').innerHTML=`<form id="slf"><h2>Delete tracked time</h2>${L.length>8?'<label class="sfl sflb">'+ic('search')+'<input class="in" id="sls" placeholder="Find a game or program" aria-label="Find a game or program"></label>':''}<div class="mgl" tabindex="0">${L.map(([n,m])=>`<label data-n="${esc(vis(n).toLowerCase())}"><input type="checkbox" value="${esc(n)}">${ico(n)}<span><b class="el">${esc(vis(n))}</b></span><span class="gb">${heleEl(m)}</span></label>`).join('')}${store.aifor&&!store.aiforav?`<label><input type="checkbox" id="slai">${ico('Claude')}<span><b class="el">AI sessions from before MAYA</b></span><span class="gb"></span></label>`:''}<label class="alt"><input type="checkbox" id="sla"><span><b>Everything</b></span><span class="gb">Your shortcuts stay</span></label></div><p class="m" id="slt"></p>${kryss.replace('<button','<button type="button"')}<div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt red" id="slk" disabled>Delete</button></div></form>`;
  const F=$('dlg').querySelector('form'),valgt=()=>[...F.querySelectorAll('.mgl input:checked:not(#sla,#slai)')].map(e=>e.value),vis2=()=>{const N=valgt(),A=$('sla').checked,ai=!!$('slai')?.checked;F.querySelectorAll('.mgl input:not(#sla)').forEach(e=>e.disabled=A);$('slk').disabled=!A&&!N.length&&!ai;$('slk').textContent=A?'Delete everything':N.length?`Delete ${heleEl(add(N.map(maaltPaa)))}`:'Delete';$('slt').textContent=A?'This can’t be undone, and no copy is saved first.':ai&&!N.length?'You can read them in again under Settings, AI, as long as Claude Code and Codex still have them.':'MAYA saves a copy first, so you can get it back.'};
  F.onchange=vis2;vis2();if($('sls'))$('sls').oninput=e=>{const q=e.target.value.trim().toLowerCase();F.querySelectorAll('.mgl label[data-n]').forEach(l=>l.hidden=!!q&&!l.dataset.n.includes(q))};
  F.onsubmit=async e=>{e.preventDefault();if($('sla').checked)return DO.wipe();const N=valgt(),ai=$('slai')?.checked;if(venterPåFil())return;if(ai){aiForBryter(false);if(!N.length){$('dlg').close();return say('AI sessions from before MAYA are deleted from MAYA.')}}if(N.length)await slettNoe(N)};if(!$('dlg').open)$('dlg').showModal();
}
// Legger det som er målt mellom a og b, til f: tallene legges sammen, og nye økter kommer med. f er dagene fra før slettingen.
function tilMed(f,a,b){
  if(Array.isArray(b)&&b.some(x=>typeof x!=='number')){for(const x of b.slice(Array.isArray(a)?a.length:0))f.push(x);return f}
  for(const k of Object.keys(b)){const v=b[k],g=a?.[k];if(typeof v==='number'){const d=v-(Number(g)||0);if(d)f[k]=(Number(f[k])||0)+d}else if(v&&typeof v==='object')f[k]=tilMed(f[k]&&typeof f[k]==='object'?f[k]:Array.isArray(v)?[]:{},g,v);else if(v!==g)f[k]=v}
  return f;
}
// Legger tilbake bare det slettingen endret, fra etter til før, og lar alt nytt i nå stå.
// Undo for det som ligger rett i store: F er feltene slik de var, {felt: verdi}. Det som er endret i de samme feltene imens, blir stående. så er resten som skal gjøres.
// Hvordan feltene ble, leses når handlingen er ferdig, så det er det samme om dette kalles før eller etter endringen.
function tilFør(F,så){
  F=structuredClone(F);let E=null;queueMicrotask(()=>{E={};for(const k in F)E[k]=structuredClone(store[k])});
  return()=>{for(const k in F){const v=E?trefletting(F[k],E[k],store[k]):F[k];if(v===undefined)delete store[k];else store[k]=v}så?.()};
}
// Det en rad kjennes igjen på, når alle radene i alle listene har hver sin id.
const flettId=L=>{const S=new Set;return L.every(l=>l.every(x=>x&&typeof x==='object'&&typeof x.id==='string'&&x.id))&&L.every(l=>{S.clear();return l.every(x=>!S.has(x.id)&&S.add(x.id))})};
function trefletting(før,etter,nå){
  const J=x=>JSON.stringify(x),kopi=x=>x===undefined?x:structuredClone(x),obj=x=>x&&typeof x==='object'&&!Array.isArray(x);if(J(før)===J(etter))return kopi(nå);if(J(nå)===J(etter))return kopi(før);
  if([før,etter,nå].every(Array.isArray)&&flettId([før,etter,nå])){
    const M=L=>new Map(L.map(x=>[x.id,x])),A=M(før),E=M(etter),N=M(nå);
    return[...før.filter(x=>!E.has(x.id)||N.has(x.id)).map(x=>N.has(x.id)?trefletting(x,E.get(x.id),N.get(x.id)):kopi(x)),...nå.filter(x=>!A.has(x.id)&&!E.has(x.id)).map(kopi)];
  }
  // Er lista like lang alle tre stedene, har hver plass sin egen mening eller er den samme raden. Er den bare sortert om, er den en samling.
  if([før,etter,nå].every(Array.isArray)&&før.length===etter.length&&nå.length===etter.length&&J(etter.map(J).sort())!==J(nå.map(J).sort()))return før.map((x,i)=>trefletting(x,etter[i],nå[i]));
  if(Array.isArray(før)&&Array.isArray(nå)){const E=new Set((etter||[]).map(J)),N=new Set(nå.map(J)),F=new Set(før.map(J));return kopi([...før.filter(x=>!E.has(J(x))||N.has(J(x))),...nå.filter(x=>!E.has(J(x))&&!F.has(J(x)))])}
  if(!obj(før)||!obj(nå))return kopi(nå===undefined?før:nå);const f={};for(const k of new Set([...Object.keys(før),...Object.keys(nå)])){const v=trefletting(før[k],etter?.[k],nå[k]);if(v!==undefined)f[k]=v}return f;
}
// Sletting beholder tomme plasser i sanglisten, unntatt når alle appene slettes.
// Nummeret i en ny avspilling gjelder derfor bare listen slik den er nå.
function angreSanger(f,før,nå,felt){
  if(!før[felt]&&!nå[felt])return [];
  // I dagslisten betyr manglende app Spotify. Eldre økter kan ha ukjent app.
  const id=x=>JSON.stringify([x[0],x[1],x[4]||(felt==='lytt'?'Spotify':'')]);
  const S=f[felt]=structuredClone(før[felt]||[]),nr=new Map;
  S.forEach((x,i)=>{if(x[0])nr.set(id(x),i)});
  return (nå[felt]||[]).map((x,j)=>{
    if(!x[0])return;
    const k=id(x);let i=S[j]&&id(S[j])===k?j:nr.get(k);
    if(i===undefined){i=S.push(x.slice())-1;nr.set(k,i)}
    else{if(!S[i][2]&&x[2])S[i][2]=x[2];if(!S[i][3]&&x[3])S[i][3]=x[3]}
    return i;
  });
}
function angreLytt(f,før,etter,nå){
  const flytt=angreSanger(f,før,nå,'lytt');
  for(const [k,d] of Object.entries(nå.days)){
    if(!d.ly&&!d.hs)continue;
    const E=etter.days[k],L=f.days[k],a=E?.ly||[],b=d.ly||[],r=[...(før.days[k]?.ly||[])];
    // En avspilling som fortsatte etter slettingen får bare de nye sekundene.
    let j=0;
    for(let i=0;i<b.length;i+=3){
      const n=flytt[b[i]];if(n===undefined)continue;
      if(i<a.length){
        while(j<r.length&&(r[j]!==n||r[j+1]!==a[i+1]))j+=3;
        if(j<r.length)r[j+2]+=b[i+2]-a[i+2];
        j+=3;
      }else r.push(n,b[i+1],b[i+2]);
    }
    if(r.length)L.ly=r;
    if(d.hs){
      const H={...før.days[k]?.hs};
      for(const i in d.hs){
        const n=flytt[i],pluss=d.hs[i]-(E?.hs?.[i]||0);
        if(n!==undefined&&pluss)H[n]=(H[n]||0)+pluss;
      }
      L.hs=H;
    }
  }
}
function medNytt(før,etter,nå){
  const uten=({days,sess,lytt,sanger,...o})=>o,f={...trefletting(uten(før),uten(etter),uten(nå)),days:structuredClone(før.days),sess:structuredClone(før.sess||[])};for(const [k,{ly,hs,...d}] of Object.entries(nå.days))tilMed(f.days[k]||={},etter.days[k],d);
  // Skaden er tilbake, så det som ble gitt for den, skal bort.
  if(før.boss?.fra&&f.boss?.fra===før.boss.fra)for(const k of['naa','gitt'])if(før.boss[k]===undefined)delete f.boss[k];else f.boss[k]=før.boss[k];
  angreLytt(f,før,etter,nå);
  const flytt=angreSanger(f,før,nå,'sanger'),id=x=>x.n+'|'+x.s;
  const G=new Map((etter.sess||[]).map(x=>[id(x),x])),plass=new Map(f.sess.map((x,i)=>[id(x),i]));
  for(const x of nå.sess||[]){
    const g=G.get(id(x)),i=g?plass.get(id(x)):undefined,start=g?.mu?.length||0;
    if(g&&x.m===g.m&&x.e===g.e&&(x.mu?.length||0)===start)continue;
    // De gamle parene har allerede riktig sangnummer. Bare nye par skal flyttes.
    const y=structuredClone(x),M=i===undefined?[]:f.sess[i].mu||[];
    for(let j=start;j+1<(x.mu?.length||0);j+=2){
      const n=flytt[x.mu[j]];if(n!==undefined)M.push(n,x.mu[j+1]);
    }
    if(M.length)y.mu=M;else delete y.mu;
    if(i===undefined)f.sess.push(y);else f.sess[i]=y;
  }
  f.sess.sort((x,y)=>x.s-y.s);return f;
}
const heleEl=m=>m<600?dur(m):heleTimer(m);
async function slettNoe(N){
  const start=store,samme=()=>loaded&&store===start;if(!samme())return;
  const m=add(N.map(maaltPaa)),navn=N.length>3?`${N.length} games and programs`:ramse(N.map(vis));$('dlg').close();const klar=await save();if(!samme())return;if(!klar)return say('Nothing was deleted. The file is locked or the disk is full, so try again in a moment.');
  if(own)try{await desk.fs.copyFile(FILE,DIR+FOER)}catch(e){if(!samme())return;return say('Nothing was deleted, because the copy couldn’t be saved: '+grunn(e))}
  if(!samme())return;
  const før=structuredClone(store),alle=utfNavn(N);mkSplitt(()=>slettMaalt(store,N,alle));laBestill(N);store.tilbake=Date.now();if(own){store.tilbakeT=Date.now();store.tilbakeM=tyngde(store)}cur=null;laast='';
  const lagret=await save();if(!samme())return;if(!lagret){store=før;draw();return say('Nothing was deleted. The file is locked or the disk is full, so try again in a moment.')}
  const etter=structuredClone(store),A=['Spotify','Apple Music','TIDAL','YouTube Music'].filter(n=>N.includes(n)),klipp=A.length?oqSangBort(A):null,lest=await laLestSlett(N);
  if(!samme())return;draw();$('dlg').innerHTML=`<div class="f"><h2>Deleted ${heleEl(m)}</h2>${lest.ok?'':'<p>'+laFeil+'</p>'}<p class="m">${esc(navn)} ${N.length>1?'start':'starts'} from zero again.${own?` The older copies still have the old time${kopidisker().length?`, also on ${ogListe(kopidisker())}`:''}.`:''}</p><div class="end">${own?'<button class="bt" id="slr">Delete it from the copies too</button>':''}<button class="bt" id="slu">Undo</button><button class="bt bk" data-do="close">Done</button></div></div>`;$('dlg').showModal();
  // Har du brukt PC-en siden, blir den nye tiden med når du angrer.
  $('slu').onclick=async()=>{
    if(!samme())return;const nå=store,økt=cur;store=medNytt(før,etter,nå);laAvslutt(store,N);laRunde++;store.tilbake=Date.now();cur=null;laast='';
    const ny=store,angret=()=>loaded&&store===ny,ok=await save();if(!angret())return;if(!ok){store=nå;cur=økt;draw();return say('Nothing was brought back. The file is locked or the disk is full, so try again in a moment.')}
    lySist=null;lyNr++;klipp?.();try{await lest.angre?.()}catch(e){if(!angret())return;console.warn(e);say('The numbers from your recordings couldn’t be restored.');return}if(!angret())return;$('dlg').close();draw();say(`${navn} ${N.length>1?'are':'is'} back.`)};
  if($('slr'))$('slr').onclick=()=>samme()&&slettFraKopier(N,navn,alle);
}
// Tar det bort i hver kopi på denne PC-en. Kopiene på en annen disk kan bare slettes hele, så der lages en ny med en gang.
async function slettFraKopier(N,navn,alle){
  $('dlg').close();let feil=0,uleste=0;let S=[];try{S=JSON.parse(await desk.fs.readFile('skadet:','utf8')).map(n=>'/'+n)}catch{}
  const L=await Promise.all([...KOPIER,FOER,...utgaveKopier(),...S].map(async f=>{try{return[f,await desk.fs.readFile(DIR+f,'utf8')]}catch(e){if(!gone(e))feil++;return[f,null]}}));
  for(const[f,t]of L){if(t===null)continue;const d=tolk(t);if(!d){uleste++;continue}try{await desk.fs.writeFile(DIR+f+'.tmp',JSON.stringify(slettMaalt(d,N,alle)),'utf8');await desk.fs.rename(DIR+f+'.tmp',DIR+f)}catch{feil++}}
  store.tilbakeT=undefined;store.tilbakeM=undefined;const D=kopidisker();if(D.length){if(!await slettDisk(D))return;await diskKopi(true)}save();draw();const rest=uleste?` ${fl(uleste,'copy is','copies are')} damaged and couldn’t be checked.`:'';if(feil){undone=()=>slettFraKopier(N,navn,alle);return say(`${fl(feil,'copy','copies')} couldn’t be changed, so the old time is still there.${rest}`,true,'Try again')}say(`${navn} ${N.length>1?'are':'is'} gone from the copies too.${rest}`);
}
/* ---------- What's new ---------- */
// Tegningen til venstre følger det nyheten handler om.
const NYIKON=[[/search|alt\b/i,'search'],[/shortcut|group/i,'zap'],[/market|share|coin/i,'trending-up'],[/league|fantasy|challenge/i,'trophy'],[/norway|mouse|stop/i,'map-pin'],[/card|frame/i,'layers'],[/session/i,'history'],[/screenshot|picture/i,'image'],[/up next|queue|release|free/i,'list'],[/notif|told/i,'bell'],[/copy|copies|backup|delete/i,'download'],[/colou?r|dark|text|look|settings/i,'settings'],[/week|month|calendar/i,'calendar'],[/pc time|program/i,'monitor'],[/time|hour|graph/i,'chart-line'],[/game|library/i,'gamepad-2']];
const nyheter=N=>`<div class="nyl">${N.map(t=>{const[a,...b]=t.split(/:\s+/),kort=b.length&&a.length<28,B=has(NYBILDER,t)&&NYBILDER[t];return`<div>${B?`<img class="nybi" alt="" src="data:image/webp;base64,${B[morkNaa()?1:0]}">`:`<i>${ic(NYIKON.find(([r])=>r.test(t))?.[1]||'star')}</i>`}<p>${kort?`<b>${esc(a)}</b>${esc(b.join(': ').replace(/^./,c=>c.toUpperCase()))}`:esc(t)}</p>${vfKnapp(t)}</div>`}).join('')}</div>`;
// Kildene må alltid kunne leses, for lisensene krever det.
const KILDER='Artists, albums and genres from <a class="under" href="https://musicbrainz.org/doc/About/Data_License" target="_blank" rel="noopener">MusicBrainz</a> (genres CC BY-NC-SA 3.0). Covers from the <a class="under" href="https://coverartarchive.org" target="_blank" rel="noopener">Cover Art Archive</a>. Artist photos from Wikimedia Commons and texts from Wikipedia (CC BY-SA 4.0), credited on each artist. Speech recognition from <a class="under" href="https://github.com/ggml-org/whisper.cpp" target="_blank" rel="noopener">whisper.cpp</a> (MIT) with NB-Whisper from the National Library of Norway and Nordlyd (both Apache 2.0). Pronunciation of Japanese lyrics from <a class="under" href="https://www.npmjs.com/package/kuromoji" target="_blank" rel="noopener">kuromoji</a> (Apache 2.0) with the IPADIC dictionary, and of Chinese lyrics from <a class="under" href="https://github.com/zh-lx/pinyin-pro" target="_blank" rel="noopener">pinyin-pro</a> (MIT). Place names from <a class="under" href="https://www.geonames.org" target="_blank" rel="noopener">GeoNames</a> (<a class="under" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, shortened and adapted). The League of Legends picture is made by Riot Games, who don’t endorse MAYA. Maps from Natural Earth. Icons from Lucide. Font Geist. Recording with FFmpeg (GPLv3). Text in screenshots read with RapidOCR (Apache 2.0) and onnxruntime-web (MIT)';
/* ---------- Siden ---------- */
const TIMER24=Array.from({length:24},(_,h)=>`${p2(h)}:00`);
// Alle delene i rekkefølge, som {n: navnet, i: ikonet, u: delen den ligger under, html}. innstdel.js tegner den som er valgt, og søket leser dem alle.
// Bare de uten u står i listen til venstre. De andre åpnes fra en rad i delen over.
// Tolv valg er tatt bort (Mathias 29.12.2026). Har du valgt noe annet enn det vanlige der, gjelder valget ditt fortsatt, og raden står til du tar det tilbake.
function innstDeler(){
  const sw=(id,on)=>`<input type="checkbox" class="sw" role="switch" id="${id}" ${on?'checked':''}>`,row=(n,d,r,id='')=>`<div class="row"><div><label ${id?`for="${id}"`:''}>${n}</label>${d?`<p class="m">${d}</p>`:''}</div><div class="ctl">${r??''}</div></div>`,btn=(t,k,c='')=>`<button class="bt ${c}" data-do="${k}">${t}</button>`;
  const P=(n,i,R,u='',etter='')=>({n,i,u,html:`<section class="set"><div>${idTilbake(u)}<h2>${n}</h2></div><div class="bx">${R.join('')}</div></section>${etter}`}),til=(n,t='Open')=>`<button class="bt" data-do="idel" data-id="${n}" aria-label="${t}, ${n}">${t}</button>`;
  const ss=(k,v,O,l)=>`<div class="ss" role="group" aria-label="${l}">${O.map(([i,n])=>`<button data-do="${k}" data-id="${i}" aria-pressed="${i===v}">${n}</button>`).join('')}</div>`,M=store.morkt||{},lik=morktFra()===morktSlutt(),t0=Math.max(iDag('c:Spill'),iDag('')),mest=samling()[0],eks=t0>=1?t0:105,stor=mest?.m>=1440?mest.m:19404;
  const tid=(f,g,m)=>{const a=store.tidsform,b=store.tidstor;store.tidsform=f;store.tidstor=g;const r=dur(m);store.tidsform=a;store.tidstor=b;if(a===undefined)delete store.tidsform;if(b===undefined)delete store.tidstor;return r};
  const K=kobRader(row,btn),O=own?oqRader(row,sw,btn):null,B=bibButikker(row,sw),F=foerRader(row,btn,sw),tall=tpAlle().length+(ltPaa()?ltAlle().length:0),gacha=gqRader(row);
  return[
  P('General','settings',[own?row('Start with Windows','',sw('login',auto),'login'):'',row('Track my time',own?'':'Leave the app open or minimised',sw('measure',!!child),'measure'),gjemRad(row,sw),tastRad(row,sw),own?row('Keyboard','',til('Keyboard')):'',row('Calendars','Google Calendar and work shifts',til('Calendars','Choose')),own?autoRad(row,sw):'']),
  P('Calendars','',avDel(row,sw,btn),'General'),
  ...(own?[P('Keyboard','',tslRader(),'General')]:[]),
  P('Look','sun',[row('Appearance','',temaValg(M.paa?'kveld':store.theme||'system')),M.paa?row('Dark in the evening',lik?'Pick two different times':'',`${sel('morktfra',morktFra(),TIMER24.map(t=>[t,t]),'Dark from')}<span class="m">to</span>${sel('morkttil',morktSlutt(),TIMER24.map(t=>[t,t]),'Dark until')}`):'',
    row('Your look','Colour, corners, text and picture size',btn('Change','ylapne')),
    row('How time is written',`${t0>=1?'Today':'For example'}: ${dur(eks)}`,sel('tidsform',store.tidsform||'',[['',tid('','',105)],...Object.keys(TIDF).map(k=>[k,tid(k,'',105)])],'How time is written')),store.tidstor?row('Large numbers',`${mest?.m>=1440?esc(vis(mest.n))+' in total':'For example'}: ${dur(stor)}`,sel('tidstor',store.tidstor,[['','Same as the rest'],...Object.keys(TIDS).map(k=>[k,tid('',k,19404)])],'Large numbers')):'',
    row('Boxes on Overview','',btn('Choose','oppsett'))]),
  P('Menu and bars','panel-right',[menyVelger(),row('Tabs','Several pages open at once',sw('faner',store.faner!==false),'faner'),row('Numbers at the top and bottom','',btn(tall?`${tall} chosen`:'Choose','tpvelg')),store.linje===false?row('Line at the bottom','',sw('linje',false),'linje'):'',store.brikke===false?row('Game at the top','',sw('brikke',false),'brikke'):'']),
  vDel(P),...(tnRader(row,sw)?[P('Torn notifications','',[tnRader(row,sw)],'Notifications')]:[]),
  P('Games','gamepad-2',[...(O?O.topp:[]),B?row('Where games come from','',til('Where games come from','Choose')):'',row('Each game','',til('Each game','Choose')),row('Gacha games','',til('Gacha games','Choose')),F?row('Hours from before MAYA','',til('Hours from before MAYA',store.steam?.length||Object.keys(store.haand||{}).length?'Change':'Add')):'',K.steam,K.torn,K.twitch,K.mc,row('Parts of Library','',btn('Choose','bdvis')),own?sbValg(row,sw):'',
    store.bibmeny?row('Right-click menu on games','',btn('Change','bmapne')):'',store.kalskjul?.some(k=>k!=='avtale')||store.kalvanlig||ksNoe()?kalVisDel():'',store.utf?ufDel():'']),
  ...(O?.mer.length?[P('Recording settings','',O.mer,'Games')]:[]),...(B?[P('Where games come from','',[B],'Games')]:[]),P('Each game','',[],'Games',evgValgDel()),P('Gacha games','',gacha,'Games'),...(F?[P('Hours from before MAYA','',F,'Games')]:[]),...(K.steamMer?[P('Steam','',K.steamMer,'Games')]:[]),
  own?P('Music','music',[row('Spotify','The song at the bottom',sw('musikk',store.musikk!==false),'musikk'),row('Keep the music going','When a playlist or album ends',sw('lstetter',store.lstetter!==false),'lstetter'),row('Lyrics','',ss('lyrvalg',store.lyrside?'side':'boks',[['boks','Small box'],['side','Right side']],'Where lyrics open')),row('Music history','What you listen to, on this PC only. MusicBrainz gets the artist’s name, for genres',sw('lytt',lyPaa()),'lytt')]):null,
  P('Tracking','clock',[row('Count me as away after','Doesn’t apply to games and video',sel('away',store.away||5,BORTE.slice(0,4).map(m=>[m,m+' minutes']),'Away after'),'away'),osmInnst(row,ss),row('Own limit for each program','',til('Own limit for each program','Choose')),row('Games and programs','What counts, and what is hidden',btn('Open','types')),pcPst?pcEnhetValg(row,ss):'']),
  P('Own limit for each program','',[borteBoks()],'Tracking'),
  own&&!demo?P('AI','sparkles',[...sjfbInnst(row,sw),...K.ai,sxcInnst(row),row('Rules','For Claude and Codex',til('Rules')),row('Answer Claude Code from MAYA','MAYA shows the whole question, with Allow once and Deny',btn('Set up','achook')),altInnst(row),ncInnst(row,sw),ringInnst(row,sw),atInnst(row,sw),taInnst(row),tlkInnst(row),store.aiforav?row('AI sessions from before MAYA','',sw('aifor',false),'aifor'):'']):null,
  own&&!demo?{n:'Rules',i:'',u:'AI',html:rgDel(idTilbake('AI'))}:null,
  P('Data','hard-drive',own?[plbDel(),dmLagret(),diskRad(row,sw),row('Bring back a copy','',(kanAngre()?btn('Undo','angrekopi'):'')+til('Bring back a copy','Choose')),row('Save a copy now','One file in Downloads. It also shows where programs are on your PC',btn('Save','export')),K.hva,typeof lestside==='function'?row('Is everything read right?','What MAYA read in your recordings',btn('Check','lestapne')):'',row('Data folder','',btn('Open','dir')),row('Delete tracked time','One game, one program or everything',btn('Delete','slettnoe','red'))]:[row('Save and delete','Available in the app on your PC',''),K.hva],'',endrDel()),
  own?P('Bring back a copy','',[row('From MAYA’s own copies','One for each of the last seven days, one a week for three months, and one a month for a year',btn('Choose day','hentkopi')),row('From a file','Google Drive, another disk or your old PC. You see what changes first',btn('Choose a file','kopifil'))],'Data'):null,
  own?P(IDOM,'',[row(`Version ${esc(own.version)}`,newV?`${esc(newV)} is ready`:'You have the latest version',newV?btn('Update now','update','bk'):btn('Check now','check')),row('What’s new','',btn('Version history','vlapne')+btn('Show','news')),LOGG.length?row('Error log',`${fl(LOGG.length,'error')} saved, in case you want to send ${LOGG.length===1?'it':'them'}`,btn('Show','logg')):'',row('Sources and licences','',btn('Show','lisenser'))],'General'):null].filter(x=>x);
}
const settValg=(k,v)=>{if(v)store[k]=v;else delete store[k];if(loaded)save();draw()};
document.addEventListener('change',e=>{
  const t=e.target,i=t.id||'';if(!/^(linje|brikke|faner|musikk|lstetter|lytt|aifor|skyteam|morkt(fra|til)|tidsform|tidstor|btny|b[tp]-.+)$/.test(i))return;if(venterPåFil())return draw();
  if(i.startsWith('morkt')){store.morkt={paa:!!store.morkt?.paa,fra:morktFra(),til:morktSlutt(),[i.slice(5)]:t.value};delete store.morktV;delete store.morktTil;if(tema()!==temaVist)glTema(look);else look()}
  else if(i==='lytt')return lyBryter(t.checked);else if(i==='aifor')return aiForBryter(t.checked);
  else if(['linje','brikke','faner','musikk','lstetter'].includes(i)){if(t.checked)delete store[i];else store[i]=false}
  else if(i==='skyteam'){store.skyteam=t.checked;atT=0}
  else if(i==='tidsform'||i==='tidstor')return settValg(i,t.value);
  else{const typer={...store.borte?.typer},prog={...store.borte?.prog};if(i==='btny'){if(!t.value)return;prog[t.value]=store.away||5}else{const o=i[1]==='t'?typer:prog,n=i.slice(3);if(t.value)o[n]=+t.value;else delete o[n]}store.borte={typer,prog}}
  if(loaded)save();draw();
});
const INDO={lestapne:()=>{location.hash='lest'},tekst:k=>{store.tekst=k;look();if(loaded)save();draw()},bortefri:n=>{const prog={...store.borte?.prog};delete prog[n];store.borte={...store.borte,prog};if(loaded)save();draw()},slettnoe:slettSkjema};
// Det som er lagret, må ha riktig form når filen er endret eller skadet.
function renskInnst(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),kl=t=>TIMER24.includes(t);if(s.morkt!==undefined)s.morkt=obj(s.morkt)?{paa:s.morkt.paa===true,fra:kl(s.morkt.fra)?s.morkt.fra:'20:00',til:kl(s.morkt.til)?s.morkt.til:'07:00'}:undefined;if(!['system','light','dark'].includes(s.morktV))delete s.morktV;if(!Number.isFinite(s.morktTil))delete s.morktTil;
  if(!INNFARGE.some(x=>x[0]===s.farge))delete s.farge;if(!TEKST.some(x=>x[0]===s.tekst))delete s.tekst;if(!has(TIDF,String(s.tidsform)))delete s.tidsform;if(!has(TIDS,String(s.tidstor)))delete s.tidstor;
  if(s.borte!==undefined){const R=o=>obj(o)?Object.fromEntries(Object.entries(o).filter(([,v])=>BORTE.includes(v))):{};s.borte=obj(s.borte)?{typer:R(s.borte.typer),prog:R(s.borte.prog)}:undefined}
  if(!has(KOL,String(s.mestkol)))delete s.mestkol;if(s.fold!==undefined&&!Array.isArray(s.fold))delete s.fold;if(s.mestbort!==undefined)s.mestbort=obj(s.mestbort)?Object.fromEntries(Object.entries(s.mestbort).filter(([,v])=>v==='alltid'||dekDato(v)&&v>=key(Date.now()))):undefined;
  if(s.grp!==undefined)s.grp=obj(s.grp)?Object.fromEntries(Object.entries(s.grp).filter(([,o])=>obj(o)).map(([g,o])=>[g,{...(typeof o.ord==='string'&&o.ord?{ord:o.ord.slice(0,30)}:{}),...(['mest','min','az'].includes(o.orden)?{orden:o.orden}:{})}])):undefined;if(s.naaNei!==undefined&&!Array.isArray(s.naaNei))delete s.naaNei;
  if(s.pc!==undefined)s.pc=Array.isArray(s.pc)?s.pc.filter(x=>Array.isArray(x)&&Number.isFinite(x[0])&&Number.isFinite(x[1])&&x[1]>=x[0]):undefined;if(s.pcti!==undefined&&!dekDato(s.pcti))delete s.pcti;if(s.ledig!==undefined&&!obj(s.ledig))delete s.ledig;
}
