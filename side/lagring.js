/* ---------- Lagring på PC-en ---------- */
const OLD='~/AppData/Local/AltMulig/data.json';let DIR='~/AppData/Local/AltMulig',FILE=OLD;let saving=Promise.resolve(),lastSave=0,dirty=false;
const gone=e=>e.message.startsWith('ENOENT');
// Sikkerhetskopier: data-kopi.json ved hver oppstart, én for hver ukedag, én for hver av de tretten siste ukene (u) og én for hver måned i et år (m). Uken og måneden vi er i, følger med dag for dag. En kopi byttes aldri ut med noe som har mindre målt tid.
const tolk=t=>{try{const d=JSON.parse(t);return d&&d.days&&typeof d.days==='object'&&!Array.isArray(d.days)?d:null}catch{return null}},lesFil=async f=>{try{return tolk(await desk.fs.readFile(f,'utf8'))}catch{return null}};
const tyngde=d=>add(Object.values(d.days).flatMap(x=>Object.values(x?.a||{})).filter(Number.isFinite)),KOPIER=['data-kopi',...Array.from({length:7},(_,i)=>'data-kopi-'+i),...Array.from({length:13},(_,i)=>'data-kopi-u'+i),...Array.from({length:12},(_,i)=>'data-kopi-m'+i)].map(n=>`/${n}.json`);
// Hovedprogrammet lager en kopi for hver ny utgave. De hentes fram når alt annet mangler, så de må også være med når noe slettes fra kopiene.
const utgaveKopier=()=>{const F=[];if(own){const[a,b]=own.version.split('.').map(Number);for(let m=b;m>=0;m--)for(let p=0;p<16;p++)F.push(`/data-for-${a}.${m}.${p}.json`)}return F};
// kopiert er dagen de fire kopiene sist ble tatt. data-kopi.json tas i tillegg hver time, så en ødelagt fil på kvelden ikke koster hele dagen. Svikter det, prøves det igjen etter en time.
let kopiert='',kopiFeil='',kopiT=0;
async function kopier(d,alle=true){kopiT=Date.now();const nå=new Date,uke=Math.floor((Math.round(Date.UTC(nå.getFullYear(),nå.getMonth(),nå.getDate())/864e5)+3)/7);for(const f of[KOPIER[0],...(alle?[KOPIER[1+nå.getDay()],KOPIER[8+uke%13],KOPIER[21+nå.getMonth()]]:[])]){const g=await lesFil(DIR+f);if(g&&(g.tilbake||0)===(d.tilbake||0)&&tyngde(g)>tyngde(d)+1)continue;try{await desk.fs.copyFile(FILE,DIR+f);if(f===KOPIER[0])kopiFeil=''}catch(e){console.warn(e);if(f===KOPIER[0]){kopiFeil=grunn(e);return}}}if(alle)kopiert=key(nå)}
const kopiTid=()=>Math.abs(Date.now()-kopiT)>=36e5;
async function finnKopi(){ // den kopien som går lengst fram i tid, og så den med mest målt. En kopi uten målt tid kan ha snarveier og valg, og teller også
  const F=[...KOPIER,...utgaveKopier()];
  const L=(await Promise.all(F.map(f=>lesFil(DIR+f)))).filter(Boolean).map(d=>({d,dag:Object.keys(d.days).sort().at(-1)||'',m:tyngde(d)}));return L.sort((a,b)=>(b.d.tilbake||0)-(a.d.tilbake||0)||b.dag.localeCompare(a.dag)||b.m-a.m)[0];
}
// Filen finnes, men lar seg ikke lese. Etter et minutt får du valget om å bruke den nyeste kopien. Filen blir liggende under et annet navn.
// Lukker du vinduet, kommer det igjen etter fem minutter, så lenge filen er låst. Det prøves hvert tiende sekund.
let lesFeil=0,lesNeste=6;
function lesSvikt(){if(++lesFeil===6)desk.notification?.show?.({title:'MAYA',body:'MAYA can’t open your numbers. Nothing is tracked until it can'});if(lesFeil>=lesNeste&&!$('dlg').open){lesNeste=lesFeil+30;lesHjelp()}}
async function lesHjelp(feil=''){
  if(loaded)return;const k=await finnKopi();if(loaded)return;
  box('MAYA can’t open your numbers',`<div class="lsh"><p>The file is there, but Windows doesn’t let MAYA read it. Another program may be using it, or the disk may be damaged. MAYA keeps trying, and nothing is tracked until it works.</p>${feil?`<p class="fm" role="alert">${esc(feil)}</p>`:''}${k?`<p class="m">The newest copy ${k.dag?`goes up to ${esc(fmt(from(k.dag),{weekday:'long',day:'numeric',month:'long'}))}`:'has no days yet'}. If you use it, the file stays in the same folder under another name.</p><div class="end"><button type="button" class="bt bk" id="lsk">Use the copy</button></div>`:'<p class="m">There is no copy to use instead.</p>'}</div>`);
  if(k)$('lsk').focus();if(k)$('lsk').onclick=async()=>{$('dlg').close();if(loaded)return;try{await desk.fs.readFile(FILE,'utf8')}catch(e){if(!gone(e))try{await desk.fs.rename(FILE,DIR+`/data-ulest-${Date.now()}.json`)}catch(e){return lesHjelp('The file couldn’t be moved: '+grunn(e).replace(/\.$/,'')+'. Try again in a moment.')}}run()};
}
// En dag må ha minutter for hvert program og 24 timer, ellers stopper både tegningen og målingen. Mangler det noe, hentes dagen fra kopien, eller timene regnes ut på nytt fra det hvert program har.
const erObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),helMin=v=>Number.isFinite(v)&&v>-1,helTall=o=>erObj(o)&&Object.values(o).every(helMin),helTimer=h=>Array.isArray(h)&&h.length===24&&h.every(Number.isFinite),helTid=o=>helTall(o)||Array.isArray(o)&&o.every(v=>v==null||helMin(v)),helKart=t=>erObj(t)&&Object.values(t).every(helTid),helDag=x=>erObj(x)&&helTall(x.a)&&helTimer(x.h)&&(x.t===undefined||helKart(x.t))&&(x.ai===undefined||Array.isArray(x.ai));
function reddDager(D,K={}){
  for(const k of Object.keys(D)){const x=D[k],g=helDag(K[k])?K[k]:null;if(helDag(x))continue;if(!erObj(x)){if(g)D[k]=g;else delete D[k];continue}
    if(!erObj(x.a))x.a=g?{...g.a}:{};for(const n in x.a)if(!helMin(x.a[n])){if(helMin(g?.a[n]))x.a[n]=g.a[n];else delete x.a[n]}
    if(!helTimer(x.h)){const T=erObj(x.t)?Object.values(x.t).filter(erObj):[];x.h=g?[...g.h]:Array.from({length:24},(_,i)=>add(T.map(o=>Number.isFinite(o[i])?o[i]:0)))}
    // Kartet over timene per program og listen over AI-økter er ekstra. Det skadde hentes fra kopien, ellers går bare det bort.
    if(x.t!==undefined&&!erObj(x.t)){if(g?.t)x.t=structuredClone(g.t);else delete x.t}for(const n in x.t)if(!helTid(x.t[n])){if(helTid(g?.t?.[n]))x.t[n]=structuredClone(g.t[n]);else delete x.t[n]}
    if(x.ai!==undefined&&!Array.isArray(x.ai))x.ai=g?.ai?[...g.ai]:[]}
}
// Det samme gjelder øktene: hver må ha et spill, en start, en slutt og en lengde. Slutt eller lengde som mangler, regnes ut av den andre. Resten hentes fra kopien, men aldri flere enn det som er borte.
const helOkt=x=>erObj(x)&&typeof x.n==='string'&&!!x.n&&[x.s,x.e,x.m].every(Number.isFinite)&&x.m>=0&&x.e>=x.s&&(x.b===undefined||Array.isArray(x.b)&&x.b.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[1]>=p[0]));
// Typen og stien til hvert program. Er kartet blitt en liste, forsvinner nye spill når det lagres, så da er det skadet selv om den er tom. Det som er borte, hentes fra kopien, ellers spørres det etter som for et nytt program.
const helApp=x=>erObj(x)&&(x.c===undefined||typeof x.c==='string'),helApps=d=>d.apps===undefined||erObj(d.apps)&&Object.values(d.apps).every(helApp);
function reddApps(d,K){
  if(d.apps===undefined)return;const k=erObj(K?.apps)?K.apps:{},hel=n=>has(k,n)&&helApp(k[n]);if(!erObj(d.apps)){d.apps={};for(const n in k)if(hel(n))d.apps[n]=structuredClone(k[n]);return}
  for(const n of Object.keys(d.apps)){const x=d.apps[n];if(helApp(x))continue;if(hel(n))d.apps[n]=structuredClone(k[n]);else if(erObj(x))delete x.c;else delete d.apps[n]}
}
// Valgfrie logger. Kontroller før kopiering med samme grenser som i renskInnst, pxRens, pbRens og renskLogg.
const loggTall=v=>Number.isFinite(v)&&v>=0,helPc=x=>Array.isArray(x)&&loggTall(x[0])&&loggTall(x[1])&&x[1]>=x[0];
function helBiter(L){
  if(!Array.isArray(L)||!L.length||L.length%2)return false;
  for(let i=0;i<L.length;i+=2)if(!loggTall(L[i])||!loggTall(L[i+1])||L[i+1]<L[i])return false;
  return true;
}
const loggFelt={f:helBiter,akt:helBiter,mic:loggTall,
  px:(v,k)=>k==='r'?Array.isArray(v)&&typeof v[0]==='string'&&loggTall(v[1]):/^[bwcgmoudst]$/.test(k)&&loggTall(v),
  fs:L=>Array.isArray(L)&&L.length===5&&L.every(v=>Number.isFinite(v)&&v>=-1)&&L[0]>=0&&L[1]>0,
  o:v=>erObj(v)&&Object.values(v).every(loggTall)};
function helLogg(d){
  if(d.pc!==undefined&&(!Array.isArray(d.pc)||!d.pc.every(helPc)))return false;
  for(const k in d.days)for(const f in loggFelt){
    const M=d.days[k]?.[f];if(M===undefined)continue;if(!erObj(M))return false;
    for(const n in M)if(!loggFelt[f](M[n],n))return false;
  }
  return true;
}
// En kjent start identifiserer raden selv om kopien er eldre. Uten start må slutt eller plass mellom naboene passe.
function reddBiter(L,K,flat){
  const par=A=>!Array.isArray(A)?[]:flat?Array.from({length:Math.ceil(A.length/2)},(_,i)=>A.slice(2*i,2*i+2)):A;
  const P=par(L),B=par(K),R=[];
  if(!Array.isArray(L))return structuredClone(B.filter(helPc));
  for(const [i,x] of P.entries()){
    if(helPc(x)){R.push(x);continue}
    const [s,e]=Array.isArray(x)?x:[],y=loggTall(s)?B.find(p=>helPc(p)&&p[0]===s):loggTall(e)?B.find(p=>helPc(p)&&p[1]===e):B[i];
    if(helPc(y)&&(!R.length||R.at(-1)[1]<=y[0])&&(!helPc(P[i+1])||y[1]<=P[i+1][0]))R.push(y.slice());
  }
  return R;
}
function reddLogg(d,K){
  if(d.pc!==undefined&&(!Array.isArray(d.pc)||!d.pc.every(helPc)))d.pc=reddBiter(d.pc,K?.pc,false);
  function rett(M,B,ok,f){
    if(!erObj(B))B={};
    if(!erObj(M))M=structuredClone(B);
    for(const n of Object.keys(M)){
      if(ok(M[n],n))continue;
      const b=has(B,n)?B[n]:undefined;
      if(f==='o'&&erObj(M[n]))M[n]=rett(M[n],b,loggTall);
      else if((f==='f'||f==='akt')&&Array.isArray(M[n])&&M[n].length)M[n]=reddBiter(M[n],b,true).flat();
      else if(ok(b,n))M[n]=structuredClone(b);
      if(!ok(M[n],n))delete M[n];
    }
    return M;
  }
  for(const [k,x]of Object.entries(d.days))for(const f in loggFelt)if(x[f]!==undefined)x[f]=rett(x[f],K?.days?.[k]?.[f],loggFelt[f],f);
}
const helFil=d=>helDekning(d)&&helApps(d)&&Object.values(d.days).every(helDag)&&(d.sess===undefined||Array.isArray(d.sess)&&d.sess.every(helOkt))&&helLogg(d)&&helPenger(d)&&helGacha(d)&&helMus(d);
// y er den samme økta i kopien. Den brukes bare når den slutter likt, for den kan være tatt mens økta fortsatt gikk. Pausene som er hele, blir stående og telles ikke som spilletid.
// Er en pause ødelagt, og kopien ikke har den, vet vi ikke lenger når du var borte. Da må hele listen vekk, ellers kunne et privat bilde fra pausen bli regnet som et bilde fra spillet.
function reddOkt(x,y){
  const helM=()=>Number.isFinite(x.m)&&x.m>=0,helE=()=>Number.isFinite(x.e)&&x.e>=x.s,lik=y&&(helE()?Math.abs(y.e-x.e)<1e3:!helM()||Math.abs(y.m-x.m)<.02)?y:null;
  const helP=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[1]>=p[0],P=(Array.isArray(x.b)?x.b:[]).filter(helP),alle=x.b===undefined||Array.isArray(x.b)&&P.length===x.b.length,B=!alle&&lik?.b?lik.b:P,borte=add(B.map(p=>p[1]-p[0]));
  if(!helE())x.e=lik?lik.e:helM()?x.s+x.m*6e4+borte:NaN;if(!helM())x.m=lik?lik.m:Math.max(0,(x.e-x.s-borte)/6e4);if(!alle){if(lik?.b)x.b=lik.b.map(p=>[...p]);else delete x.b}
}
function reddOkter(d,K){
  if(d.sess===undefined)return;const k=Array.isArray(K?.sess)?K.sess.filter(helOkt):[];if(!Array.isArray(d.sess)){d.sess=k;return}
  const L=[];let borte=0;for(const x of d.sess){if(erObj(x)&&!helOkt(x)&&Number.isFinite(x.s))reddOkt(x,k.find(y=>y.s===x.s&&y.n===x.n));helOkt(x)?L.push(x):borte++}
  if(borte)L.push(...k.filter(x=>!L.some(y=>y.s===x.s&&y.n===x.n)).slice(-borte));d.sess=L.sort((a,b)=>a.s-b.s);
}
// Kopien kan selv være skadet. Ved ukjent form beholder vi både lister, kart og tilsiktet null.
const feltForm=v=>Array.isArray(v)?'L':erObj(v)?'O':'';
const feltUtenBytte=new Set(['days','sess','apps','pc','theme']);
const feltTyper=new Map([
  ...['market','ko','links','hide','fond','fullfort','koaar','lister','pauser','pass','pausedag','steam','varsler','slipp','slippnei','typer','grafer','hyller','kopidisk','slettdisk','mcokt'].map(k=>[k,'L']),
  ...['pris','vekst','foer','haand','bilder','musbild','selgved','kjopved','kjopregel','sjanger','ledig','tfarge','mndvalg','serier','sider','lengde','mandag','autosist'].map(k=>[k,'O'])
]);
function feltSkadet(d,K){
  return Object.keys(K||{}).filter(k=>{
    if(d[k]===undefined||feltUtenBytte.has(k))return false;
    const form=feltTyper.get(k),kopi=feltForm(K[k]);
    if(!kopi||!(kopi==='L'?K[k].length:Object.keys(K[k]).length))return false;
    return form?kopi===form&&feltForm(d[k])!==form:d[k]!==null&&!feltForm(d[k]);
  });
}
async function load(){
  await bilKlar;
  let t=null;try{t=await desk.fs.readFile(FILE,'utf8')}catch(e){if(!gone(e))throw e} // låst eller uten tilgang: run() prøver igjen
  let d=t===null?null:tolk(t),k=null;
  // Er en dag eller en økt skadet, legges filen til side som den er, og kopiene får stå til dagen er rettet.
  if(d)delete d._med;const K0=d&&await lesFil(DIR+KOPIER[0]),F0=d?feltSkadet(d,K0):[];
  if(d&&(!helFil(d)||F0.length)){await desk.fs.copyFile(FILE,DIR+`/data-skadet-${Date.now()}.json`);const K=(await finnKopi())?.d;for(const k of F0)d[k]=structuredClone(K0[k]);reddDager(d.days,K?.days);reddLogg(d,K);reddDekning(d,K);reddOkter(d,K);reddApps(d,K);reddMus(d,K);reddPenger(d,K);reddGacha(d,K);kopiT=0;say('Some of your data was damaged. It has been repaired, and the damaged file is kept.')}
  else if(d)await kopier(d);
  else{
    if(t!==null)await desk.fs.copyFile(FILE,DIR+`/data-skadet-${Date.now()}.json`);
    k=await finnKopi();if(k){d=k.d;reddDager(d.days);reddOkter(d);reddApps(d);const fra=k.dag?' from '+fmt(from(k.dag),{day:'numeric',month:'long'}):'';say(`The file with your data was ${t===null?'missing':'damaged'}. Restored the backup${fra}.`)}
    else if(t!==null)say('The saved file was damaged. It has been kept, and the app started fresh.');
    else if(own)try{t=await desk.fs.readFile(OLD,'utf8');d=tolk(t);if(d)say('Brought along everything tracked before.')}catch(e){if(!gone(e))throw e} // første gang: ta med data fra utgaven i Claude
  }
  const s={...fresh(),...d};for(const x of['sess','links','hide'])if(!Array.isArray(s[x]))s[x]=[];s.links=s.links.filter(l=>l&&typeof l.u==='string'&&typeof l.n==='string').map(l=>typeof l.g==='string'&&l.id?l:{...l,id:l.id||uid(),g:typeof l.g==='string'?l.g:''});if(!s.apps||typeof s.apps!=='object')s.apps={};for(const k in s.days)if(!s.days[k]||typeof s.days[k]!=='object')delete s.days[k];else if(!s.days[k].a||typeof s.days[k].a!=='object')s.days[k].a={};
  reddDekning(s);renskAibort(s);if(s.skyteam!==undefined&&typeof s.skyteam!=='boolean')delete s.skyteam;if(s.dagfest!==undefined&&(typeof s.dagfest!=='string'||!s.dagfest))delete s.dagfest;renskNavn(s);renskTorn(s);renskStrom(s);renskPenger(s);renskGacha(s);renskUtfordringer(s);renskAuto(s);renskCoins(s);renskLdr(s);renskFond(s);renskMynt(s);renskUtf(s);renskBoss(s);renskNxt(s);renskCup(s);renskBibliotek(s);renskKo(s);renskKo2(s);renskGaa(s);renskPause(s);renskTall(s);renskLooks(s);renskMnd(s);renskSlipp(s);renskPlan(s);renskSpilldag(s);renskSpilltid(s);renskPlanlengde(s);renskMester(s);renskWindows(s);renskLite(s);renskSider(s);renskBild(s);renskTyper(s);renskTfarge(s);renskNettsted(s);renskGrafer(s);renskPar(s);renskVarsler(s);renskNorge(s);renskInnst(s);renskLogg(s);renskMusokt(s);renskLytt(s);renskLister(s);renskMusbild(s);renskSjanger(s);renskOpptak(s);renskKort(s);renskKortMer(s);
  for(const g in NAVN)flyttSpill(s,g,NAVN[g]);
  // Et kjent spill som ble målt under navnet på programfilen før MAYA kjente det igjen, får tiden sin på det riktige navnet.
  for(const g of Object.keys(s.apps)){const a=s.apps[g],n=has(GAMES,g.toLowerCase())?GAMES[g.toLowerCase()]:'';if(a?.c==='Annet'&&!a.u&&n&&n!==g){flyttSpill(s,g,n);if(s.apps[n]&&!s.apps[n].u)s.apps[n].c='Spill'}}
  store=s;loaded=true;lesFeil=0;lesNeste=6;if($('dlg').open&&$('dlg').querySelector('.lsh'))$('dlg').close();demo=false;bibHent();prLes();look();cur=null;perf=null;PCL.length=0;info=null;ais=[];last=0;
  if(!store.imported)try{ // henter gamle spilløkter fra Spilldagbok én gang, uten å endre filen der
    const o=JSON.parse(await desk.fs.readFile('~/AppData/Local/Spilldagbok/okter.json','utf8'));let c=0;
    for(const x of o.sessions||[]){if(!x.n||!(x.m>0)||!x.s)continue;c++;store.sess.push({n:x.n,s:x.s,e:x.s+x.m*6e4,m:x.m});if(!has(store.apps,x.n))store.apps[x.n]={c:'Spill'};for(let t=x.s,slutt=x.s+x.m*6e4;t<slutt;){const neste=Math.min(slutt,new Date(t).setMinutes(60,0,0)),d=day(t),m=(neste-t)/6e4;d.a[x.n]=(has(d.a,x.n)?d.a[x.n]:0)+m;d.h[new Date(t).getHours()]+=m;t=neste}}
    store.sess.sort((a,b)=>a.s-b.s);store.imported=true;if(c)say(`Imported ${fl(c,'session')} from Spilldagbok.`)}catch(e){if(gone(e))store.imported=true;else console.warn(e)}
  save();
}
// Svarer true når dataene ligger på disken, ellers false.
// Andelene i et fond lagres nøyaktig. Ellers ville kursen flyttet seg litt hver gang fila leses inn.
function save(){if(bibBuf)bibBuf.P=null;if(!loaded)return saving.then(()=>false);linje();laasSerier();laasMaaneder();laasMester();if(own)store.utg=own.version;dirty=false;lastSave=Date.now();return saving=saving.then(async()=>{await desk.fs.mkdir(DIR,{recursive:true});const NØY=new Set(fnAlle().flatMap(f=>f.S.map(x=>x.u)));await desk.fs.writeFile(FILE+'.tmp',JSON.stringify(store,function(k,v){if(NØY.has(this))return v;const d=k==='3'&&typeof this[1]==='string'?1e3:k==='2'&&typeof this[1]==='string'?1e6:100;return typeof v==='number'?Math.round(v*d)/d:v}),'utf8');await desk.fs.rename(FILE+'.tmp',FILE);{const ny=kopiert!==key(Date.now());if(kopiTid()||ny&&!kopiFeil)await kopier(store,ny)}lagreFeil=false;varselBorte(id=>id==='lagre');return true}).catch(e=>{dirty=lagreFeil=true;say('Couldn’t save: '+grunn(e));varsle('feil',{id:'lagre',T:'Your numbers weren’t saved',s:'The file is locked or the disk is full. MAYA keeps trying'});return false})}

