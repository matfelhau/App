/* ---------- Lagring på PC-en ---------- */
const OLD='~/AppData/Local/AltMulig/data.json';let DIR='~/AppData/Local/AltMulig',FILE=OLD;let saving=Promise.resolve(),lastSave=0,dirty=false;
const gone=e=>e.code==='ENOENT'||e.message.startsWith('ENOENT');
// Sikkerhetskopier: data-kopi.json ved hver oppstart, én for hver ukedag, én for hver av de tretten siste ukene (u) og én for hver måned i et år (m). Uken og måneden vi er i, følger med dag for dag. Den siste plassen er reservert for en eldre kopi med mer målt tid.
const tolk=t=>{try{const d=JSON.parse(t);return d&&d.days&&typeof d.days==='object'&&!Array.isArray(d.days)?d:null}catch{return null}};
// I kopivelgeren kan en låst fil utelates. Ved automatisk redning må oppstarten prøve igjen før noe skrives.
async function lesFil(f,streng=false){
  try{return tolk(await desk.fs.readFile(f,'utf8'))}catch(e){if(streng&&!gone(e))throw e;return null}
}
const tilbakeNr=d=>Number.isSafeInteger(d?.tilbakeNr)&&d.tilbakeNr>0?d.tilbakeNr:0;
const tyngde=d=>add(Object.values(d.days).flatMap(x=>Object.values(x?.a||{})).filter(Number.isFinite)),KOPIER=['data-kopi',...Array.from({length:7},(_,i)=>'data-kopi-'+i),...Array.from({length:13},(_,i)=>'data-kopi-u'+i),...Array.from({length:12},(_,i)=>'data-kopi-m'+i),'data-kopi-vern'].map(n=>`/${n}.json`);
// Hovedprogrammet lager en kopi for hver ny utgave. De hentes fram når alt annet mangler, så de må også være med når noe slettes fra kopiene.
const utgaveKopier=()=>{const F=[];if(own){const[a,b]=own.version.split('.').map(Number);for(let m=b;m>=0;m--)for(let p=0;p<16;p++)F.push(`/data-for-${a}.${m}.${p}.json`)}return F};
// kopiert er dagen de fire kopiene sist ble tatt. data-kopi.json tas i tillegg hver time, så en ødelagt fil på kvelden ikke koster hele dagen. Svikter det, prøves det igjen etter en time.
let kopiert='',kopiFeil='',kopiT=0;
async function kopier(d,alle=true,t,kan=()=>true,fra=FILE){
  // Etter oppstart uten feltkontroll kan heller ikke en senere lagring erstatte den gode kopien.
  if(kopier.venter){kopiFeil='The backup couldn’t be checked.';kopiT=Date.now();return}
  if(litenLest)return;
  if(!helFil(d)){kopiFeil='The current file couldn’t be checked.';return}
  kopiT=Date.now();const nå=new Date,uke=Math.floor((Math.round(Date.UTC(nå.getFullYear(),nå.getMonth(),nå.getDate())/864e5)+3)/7);
  let vernFeil='';
  for(const f of[KOPIER[0],...(alle?[KOPIER[1+nå.getDay()],KOPIER[8+uke%13],KOPIER[21+nå.getMonth()]]:[])]){
    try{
      let g,r;
      try{r=await desk.fs.readFile(DIR+f,'utf8');g=tolk(r)}catch(e){if(!gone(e))throw e}
      if(g&&tilbakeNr(g)===tilbakeNr(d)&&(g.tilbake||0)===(d.tilbake||0)&&ksMer(g,d)&&helFil(g)){
        // Kan ikke den eldre kopien tas vare på, blir den stående der den er.
        try{if(!await ksVern(g,DIR+f,r,kan))continue}catch(e){vernFeil=grunn(e);continue}
      }
      t??=await desk.fs.readFile(FILE,'utf8');
      if(!kan()||!await ksBytt(DIR+f,t,kan,fra))return;
      if(await desk.fs.readFile(DIR+f,'utf8')!==t)throw Error('EIO: copy');
      if(f===KOPIER[0])kopiFeil=''
    }catch(e){console.warn(e);if(f===KOPIER[0]){kopiFeil=grunn(e);return}vernFeil=grunn(e)}
  }
  if(vernFeil){kopiFeil=vernFeil;kopiT=Date.now()-59*6e4;return} // prøv de samme plassene igjen om ett minutt
  if(alle)kopiert=key(nå)
}
const kopiTid=()=>Math.abs(Date.now()-kopiT)>=36e5;
async function finnKopi(hjelp=false){ // den kopien som går lengst fram i tid, og så den med mest målt. En kopi uten målt tid kan ha snarveier og valg, og teller også
  // Skallversjonen i navnet er ikke appens versjon. Sjekk utg i selve kopien.
  let U=[],feil;
  // Vent på låste filer før automatisk valg. Etter ett minutt kan en lesbar kopi brukes.
  function svikt(e){if(!hjelp&&lesFeil<6)throw e;feil=e;return null}
  if(own)try{
    const L=JSON.parse(await desk.fs.readFile('kopiutgaver:','utf8'));
    U=L.filter(n=>/^data-for-(?:skall-)?\d+(?:\.\d+){0,2}\.json$/.test(n)).map(n=>'/'+n)
  }catch(e){if(!gone(e))svikt(e);U=utgaveKopier()}
  const L=(await Promise.all([...KOPIER,...U].map(f=>lesFil(DIR+f,!hjelp).catch(svikt)))).filter(d=>d&&(!own||!d.utg||!nyereUtg(d.utg))).map(d=>({d,dag:Object.keys(d.days).sort().at(-1)||'',m:tyngde(d)}));
  if(!hjelp&&feil&&!L.length)throw feil;
  return L.sort((a,b)=>tilbakeNr(b.d)-tilbakeNr(a.d)||(b.d.tilbake||0)-(a.d.tilbake||0)||b.dag.localeCompare(a.dag)||b.m-a.m)[0];
}
// Filen finnes, men lar seg ikke lese. Etter et minutt får du valget om å bruke den nyeste kopien. Filen blir liggende under et annet navn.
// Lukker du vinduet, kommer det igjen etter fem minutter, så lenge filen er låst. Det prøves hvert tiende sekund.
let lesFeil=0,lesNeste=6;
function lesSvikt(){if(++lesFeil===6)desk.notification?.show?.({title:'MAYA',body:'MAYA can’t open your numbers. Nothing is tracked until it can'});if(lesFeil>=lesNeste&&!$('dlg').open){lesNeste=lesFeil+30;lesHjelp()}}
async function lesHjelp(feil=''){
  if(loaded)return;const k=await finnKopi(true);if(loaded)return;
  box('MAYA can’t open your numbers',`<div class="lsh"><p>The file is there, but Windows doesn’t let MAYA read it. Another program may be using it, or the disk may be damaged. MAYA keeps trying, and nothing is tracked until it works.</p>${feil?`<p class="fm" role="alert">${esc(feil)}</p>`:''}${k?`<p class="m">The newest copy ${k.dag?`goes up to ${esc(fmt(from(k.dag),{weekday:'long',day:'numeric',month:'long'}))}`:'has no days yet'}. If you use it, the file stays in the same folder under another name.</p><div class="end"><button type="button" class="bt bk" id="lsk">Use the copy</button></div>`:'<p class="m">There is no copy to use instead.</p>'}</div>`);
  if(k)$('lsk').focus();if(k)$('lsk').onclick=async()=>{$('dlg').close();if(loaded)return;try{await desk.fs.readFile(FILE,'utf8')}catch(e){if(!gone(e))try{await desk.fs.rename(FILE,DIR+`/data-ulest-${Date.now()}.json`)}catch(e){return lesHjelp('The file couldn’t be moved: '+grunn(e).replace(/\.$/,'')+'. Try again in a moment.')}}run()};
}
// En dag må ha minutter for hvert program og 24 timer, ellers stopper både tegningen og målingen. Mangler det noe, hentes dagen fra kopien, eller timene regnes ut på nytt fra det hvert program har.
const erObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),helMin=v=>Number.isFinite(v)&&v>-1,helTall=o=>erObj(o)&&Object.values(o).every(helMin),helTimer=h=>Array.isArray(h)&&h.length===24&&h.every(Number.isFinite),helTid=o=>helTall(o)||Array.isArray(o)&&o.every(v=>v==null||helMin(v)),helKart=t=>erObj(t)&&Object.values(t).every(helTid),helDag=x=>erObj(x)&&helTall(x.a)&&helTimer(x.h)&&(x.t===undefined||helKart(x.t))&&(x.ai===undefined||Array.isArray(x.ai)&&x.ai.every(id=>typeof id==='string'));
function reddDager(D,K={}){
  for(const k of Object.keys(D)){const x=D[k],g=helDag(K[k])?K[k]:null;if(helDag(x))continue;if(!erObj(x)){if(g){D[k]=structuredClone(g);if(g.ly!==undefined)D[k].ly=null}else delete D[k];continue}
    if(!erObj(x.a))x.a=g?{...g.a}:{};for(const n in x.a)if(!helMin(x.a[n])){if(helMin(g?.a[n]))x.a[n]=g.a[n];else delete x.a[n]}
    if(!helTimer(x.h)){const T=erObj(x.t)?Object.values(x.t).filter(erObj):[];x.h=g?[...g.h]:Array.from({length:24},(_,i)=>add(T.map(o=>Number.isFinite(o[i])?o[i]:0)))}
    // Kartet over timene per program og listen over AI-økter er ekstra. Det skadde hentes fra kopien, ellers går bare det bort.
    if(x.t!==undefined&&!erObj(x.t)){if(g?.t)x.t=structuredClone(g.t);else delete x.t}for(const n in x.t)if(!helTid(x.t[n])){if(helTid(g?.t?.[n]))x.t[n]=structuredClone(g.t[n]);else delete x.t[n]}
    if(x.ai!==undefined&&!Array.isArray(x.ai))x.ai=g?.ai?[...g.ai]:[];
    else if(x.ai?.some(id=>typeof id!=='string')){
      const L=x.ai.filter(id=>typeof id==='string'),B=(g?.ai||[]).filter(id=>!L.includes(id));
      x.ai=L.length+1===x.ai.length&&B.length===1?x.ai.map(id=>typeof id==='string'?id:B[0]):L
    }
  }
}
// Det samme gjelder øktene: hver må ha et spill, en start, en slutt og en lengde. Slutt eller lengde som mangler, regnes ut av den andre. Resten hentes fra kopien, men aldri flere enn det som er borte.
const helOkt=x=>erObj(x)&&(x.ap===undefined||erObj(x.ap)&&Object.values(x.ap).every(t=>Number.isFinite(t)&&t>=0))&&typeof x.n==='string'&&!!x.n&&[x.s,x.e,x.m].every(Number.isFinite)&&x.m>=0&&x.e>=x.s&&(x.b===undefined||Array.isArray(x.b)&&x.b.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[1]>=p[0]));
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
const loggListe=n=>v=>Array.isArray(v)&&v.length===n&&v.every(loggTall),loggTre=loggListe(3),loggFem=loggListe(5),loggAatte=loggListe(8);
const loggTime=(v,k)=>/^(1?\d|2[0-3])$/.test(k)&&loggTall(v);
const loggFelt={f:helBiter,akt:helBiter,aap:helBiter,mic:loggTall,cam:loggTall,v:loggTall,mt:loggTall,mp:loggTall,yt:(v,k)=>ytOk(v,k),
  l:v=>Array.isArray(v)&&v.length===7&&v.every(Number.isFinite),lo:v=>ymoOk(v),
  ak:v=>Array.isArray(v)&&v.length===4&&['c','x'].includes(v[0])&&typeof v[1]==='string'&&Number.isFinite(v[2])&&v[2]>0&&Number.isFinite(v[3])&&v[3]>0,
  kl:v=>Array.isArray(v)&&v.length===5&&v.slice(0,4).every(loggTall)&&Array.isArray(v[4])&&v[4].every(loggTall),
  my:(v,k)=>k==='s'?erObj(v)&&Object.values(v).every(loggTall):/^[anqk]$/.test(k)&&loggTall(v),
  ax:loggListe(6),aj:v=>Array.isArray(v)&&loggAatte(v[0])&&erObj(v[1])&&Object.values(v[1]).every(loggTall)&&erObj(v[2])&&Object.values(v[2]).every(loggTre),
  bt:loggTime,lh:(v,k)=>loggTime(0,k)&&loggFem(v),sv:(v,k)=>/^[cx]\|/.test(k)&&loggTre(v),
  px:(v,k)=>k==='r'?Array.isArray(v)&&typeof v[0]==='string'&&loggTall(v[1]):/^[bwcgmoudst]$/.test(k)&&loggTall(v),
  fs:L=>Array.isArray(L)&&L.length===5&&L.every(v=>Number.isFinite(v)&&v>=-1)&&L[0]>=0&&L[1]>0,
  o:v=>erObj(v)&&Object.values(v).every(loggTall)};
// Manglende felt er gyldige i gamle filer og etter sletting. Bare skadde felt kan fylles fra kopien.
const helTf=loggListe(2),helEnergi=loggListe(2),helHake=(v,k)=>/^\d{4}-\d\d-\d\d$/.test(k)&&[0,1,2].includes(v);
function helHistorikk(x){
  if(!erObj(x))return true; // selve raden kontrolleres i helGacha
  for(const f of ['hd','hu'])if(x[f]!==undefined){
    if(!erObj(x[f]))return false;
    for(const k in x[f])if(!helHake(x[f][k],k))return false;
  }
  return x.he===undefined||Array.isArray(x.he)&&x.he.every(helEnergi);
}
function reddHistorikk(d,K){
  if(!Array.isArray(d.gacha))return;
  for(const x of d.gacha){
    if(helHistorikk(x))continue;
    const B=Array.isArray(K?.gacha)?K.gacha.find(y=>y?.n===x.n):null;
    for(const f of ['hd','hu'])if(x[f]!==undefined){
      const M=erObj(x[f])?x[f]:{},kilde=erObj(B?.[f])?B[f]:{};
      for(const k of Object.keys(erObj(x[f])?M:kilde)){
        if(helHake(M[k],k))continue;
        if(helHake(kilde[k],k))M[k]=kilde[k];else delete M[k];
      }
      x[f]=M;
    }
    if(x.he!==undefined){
      const b=Array.isArray(B?.he)?B.he.filter(helEnergi):[];
      x.he=Array.isArray(x.he)?x.he.flatMap((r,i)=>{
        if(helEnergi(r))return [r];
        const y=Array.isArray(r)&&loggTall(r[0])?b.find(z=>z[0]===r[0]):b[i];
        return y?[[...y]]:[];
      }):structuredClone(b);
    }
  }
}
// ly er tripler i døgnet, mu er par i økta. Den gamle sangtabellen hadde ikke app. Det var Spotify.
const loggSang=x=>Array.isArray(x)&&typeof x[0]==='string'&&!!x[0]&&typeof x[1]==='string';
const helLytt=(L,i,S,n)=>Number.isInteger(L[i])&&L[i]>=0&&loggSang(S?.[L[i]])&&loggTall(L[i+1])&&(n===2||L[i+1]<9e4&&loggTall(L[i+2])&&L[i+2]<36e3);
function helSpor(L,S,n){
  if(L===undefined)return true;
  if(!Array.isArray(L)||L.length%n)return false;
  for(let i=0;i<L.length;i+=n)if(!helLytt(L,i,S,n))return false;
  return true;
}
const loggId=x=>JSON.stringify([x[0],x[1],x[4]||'Spotify']);
const hoppNr=(S,i)=>String(+i)===i&&Number.isInteger(+i)&&+i>=0&&loggSang(S?.[i]);
function heleHopp(M,S){
  if(M===undefined)return true;
  if(!erObj(M))return false;
  for(const i in M)if(!hoppNr(S,i)||!loggTall(M[i]))return false;
  return true;
}
function reddSpor(d,K){
  // Registrer bare entydige treff. Numrene i kopien kan peke på helt andre sanger nå.
  const kart={};
  function flytt(f,i){
    const x=K?.[f]?.[i];if(!loggSang(x))return;
    if(!kart[f]){
      const M=kart[f]=new Map;
      if(Array.isArray(d[f]))d[f].forEach((y,j)=>{if(loggSang(y)){const k=loggId(y);M.set(k,M.has(k)?null:j)}});
    }
    return kart[f].get(loggId(x));
  }
  function rett(x,y,f,tab,n){
    const L=x[f],S=d[tab];if(helSpor(L,S,n))return;
    const B=Array.isArray(y?.[f])?y[f]:[],M=[];
    const rad=Array.isArray(L);
    for(let i=0;i<(rad?L:B).length;i+=n){
      if(rad&&helLytt(L,i,S,n)){M.push(...L.slice(i,i+n));continue}
      if(!helLytt(B,i,K?.[tab],n))continue;
      const j=flytt(tab,B[i]);if(j==null)continue;
      // Et friskt navn eller tidspunkt som avviker, er en nyere rad, ikke raden fra kopien.
      if(rad&&(loggSang(S?.[L[i]])&&L[i]!==j||loggTall(L[i+1])&&L[i+1]!==B[i+1]))continue;
      M.push(j,...B.slice(i+1,i+n));
    }
    if(M.length)x[f]=M;else delete x[f];
  }
  for(const k in d.days){
    const x=d.days[k],y=K?.days?.[k];
    rett(x,y,'ly','lytt',3);
    if(heleHopp(x.hs,d.lytt))continue;
    const M={},B=y?.hs;
    if(erObj(B))for(const i in B){
      if(!hoppNr(K.lytt,i)||!loggTall(B[i]))continue;
      const j=flytt('lytt',i);
      if(j!=null&&(!erObj(x.hs)||has(x.hs,j)))M[j]=has(M,j)?null:B[i];
    }
    for(const i in M)if(M[i]===null)delete M[i];
    if(erObj(x.hs))for(const i in x.hs)if(hoppNr(d.lytt,i)&&loggTall(x.hs[i]))M[i]=x.hs[i];
    if(Object.keys(M).length)x.hs=M;else delete x.hs;
  }
  if(!Array.isArray(d.sess))return;
  const id=x=>JSON.stringify([x.n,x.s,x.e]);let Y;
  for(const x of d.sess)if(erObj(x)&&!helSpor(x.mu,d.sanger,2)){
    if(!Y){
      Y=new Map;
      if(Array.isArray(K?.sess))for(const y of K.sess)if(helOkt(y)){const k=id(y);Y.set(k,Y.has(k)?null:y)}
    }
    rett(x,Y.get(id(x)),'mu','sanger',2);
  }
}
const loggRader={installert:r=>plOk(r),gpue:r=>stmOk(r)};
function helLogg(d){
  for(const f in loggRader)if(d[f]!==undefined&&(!Array.isArray(d[f])||!d[f].every(loggRader[f])))return false;
  if(Array.isArray(d.gacha)&&!d.gacha.every(helHistorikk))return false;
  if(Array.isArray(d.sess)&&!d.sess.every(x=>helSpor(x.mu,d.sanger,2)))return false;
  if(d.pc!==undefined&&(!Array.isArray(d.pc)||!d.pc.every(helPc)))return false;
  for(const k in d.days){
    const x=d.days[k];
    if(!heleHopp(x.hs,d.lytt)||x.mus!==undefined&&!loggTall(x.mus)||x.tf!==undefined&&!helTf(x.tf)||!helSpor(x.ly,d.lytt,3))return false;
    for(const f in loggFelt){
      const M=x[f];if(M===undefined)continue;if(!erObj(M))return false;
      for(const n in M)if(!loggFelt[f](M[n],n))return false;
    }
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
  // Navn eller starttid identifiserer raden. En hel liste som mangler er slettet.
  for(const f in loggRader){
    const L=d[f],ok=loggRader[f];
    if(L===undefined||Array.isArray(L)&&L.every(ok))continue;
    const B=Array.isArray(K?.[f])?K[f]:[],R=[];
    if(!Array.isArray(L)){d[f]=structuredClone(B.filter(ok));if(!d[f].length)delete d[f];continue}
    const treff=new Map,brukt=new Set;
    for(const y of B)if(ok(y))treff.set(y[0],treff.has(y[0])?null:y);
    for(const x of L)if(ok(x))brukt.add(x[0]);
    for(const [i,x] of L.entries()){
      if(ok(x)){R.push(x);continue}
      const id=Array.isArray(x)?x[0]:null,y=id==null?B[i]:treff.get(id);
      if(!ok(y)||brukt.has(y[0]))continue;
      if(Array.isArray(x)&&x[1]!=null&&x[1]!==y[1]&&ok([x[0],x[1],...y.slice(2)]))continue;
      R.push(y);brukt.add(y[0]);
    }
    if(R.length)d[f]=structuredClone(R);else delete d[f];
  }
  if(d.pc!==undefined&&(!Array.isArray(d.pc)||!d.pc.every(helPc)))d.pc=reddBiter(d.pc,K?.pc,false);
  function rett(M,B,ok,f){
    if(!erObj(B))B={};
    if(!erObj(M))M=structuredClone(B);
    for(const n of Object.keys(M)){
      if(ok(M[n],n))continue;
      const b=has(B,n)?B[n]:undefined;
      if((f==='o'||f==='my'&&n==='s')&&erObj(M[n]))M[n]=rett(M[n],b,loggTall);
      else if((f==='f'||f==='akt'||f==='aap')&&Array.isArray(M[n])&&M[n].length)M[n]=reddBiter(M[n],b,true).flat();
      else if(ok(b,n))M[n]=structuredClone(b);
      if(!ok(M[n],n))delete M[n];
    }
    return M;
  }
  for(const [k,x]of Object.entries(d.days)){
    const B=K?.days?.[k];
    for(const f in loggFelt)if(x[f]!==undefined)x[f]=rett(x[f],B?.[f],loggFelt[f],f);
    for(const [f,ok]of [['mus',loggTall],['tf',helTf]])if(x[f]!==undefined&&!ok(x[f])){
      if(ok(B?.[f]))x[f]=structuredClone(B[f]);else delete x[f];
    }
  }
  reddHistorikk(d,K);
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
  // Ved en hel økt fra kopien må også friske sangnumre knyttes til hovedfilens tabell.
  const hent=x=>x.mu===undefined?{...x}:{...x,mu:null};
  if(d.sess===undefined)return;const k=Array.isArray(K?.sess)?K.sess.filter(helOkt):[];if(!Array.isArray(d.sess)){d.sess=k.map(hent);return}
  // Ikke fyll på programmer som er fjernet med vilje. Hent bare skadde rader fra en entydig økt.
  for(const x of d.sess)if(erObj(x)&&x.ap!==undefined&&!helOkt(x)){
    const lik=y=>y?.n===x.n&&y.s===x.s&&y.e===x.e,treff=k.filter(lik),ap=treff.length===1&&d.sess.filter(lik).length===1?treff[0].ap:null;
    if(!erObj(x.ap)){if(ap)x.ap={...ap};else delete x.ap}
    else for(const [n,t] of Object.entries(x.ap))if(!Number.isFinite(t)||t<0){if(ap&&Object.hasOwn(ap,n))x.ap[n]=ap[n];else delete x.ap[n]}
  }
  const L=[];let borte=0;for(const x of d.sess){if(erObj(x)&&!helOkt(x)&&Number.isFinite(x.s))reddOkt(x,k.find(y=>y.s===x.s&&y.n===x.n));helOkt(x)?L.push(x):borte++}
  if(borte)L.push(...k.filter(x=>!L.some(y=>y.s===x.s&&y.n===x.n||osmInni(x,y))).slice(-borte).map(hent));d.sess=L.sort((a,b)=>a.s-b.s);
}
// Kopien kan selv være skadet. Ved ukjent form beholder vi både lister, kart og tilsiktet null.
const feltForm=v=>Array.isArray(v)?'L':erObj(v)?'O':'';
const feltUtenBytte=new Set(['days','sess','apps','pc','theme']);
const feltTyper=new Map([
  ...['market','ko','links','hide','fond','fullfort','koaar','lister','pauser','pass','pausedag','steam','varsler','slipp','slippnei','typer','grafer','hyller','kopidisk','slettdisk','mcokt'].map(k=>[k,'L']),
  ...['pris','vekst','foer','haand','bilder','musbild','selgved','kjopved','kjopregel','sjanger','sjegen','ledig','tfarge','mndvalg','serier','sider','lengde','mandag','autosist'].map(k=>[k,'O'])
]);
function feltSkadet(d,K){
  return Object.keys(K||{}).filter(k=>{
    if(d[k]===undefined||feltUtenBytte.has(k))return false;
    const form=feltTyper.get(k),kopi=feltForm(K[k]);
    if(!kopi||!(kopi==='L'?K[k].length:Object.keys(K[k]).length))return false;
    return form?kopi===form&&feltForm(d[k])!==form:d[k]!==null&&!feltForm(d[k]);
  });
}
// Manglende valg betyr ofte at brukeren har fjernet dem. En kopi er ingen liste over obligatoriske felt.
const feltGrupper={
  tall:'kasett samle oktfra oppe v fra ailest ailogg2 ailogg3 ailogg4 ailogg5 ailogg6 ailogg7 ailogg8 ailoggT avT away diskkopiT hjorne lyrside morktTil sbkol sbsett slippT storetall tilbake tilbakeNr tilbakeM tilbakeT',
  ja:'avSagt brikke chatfast faner gjem imported kalvanlig linje lstetter lyttav moslutt musikk off oktpc prnei ringav sbuten skyteam spklar steamnei tastspill vanlige snarny',
  tekst:'aisyn aivis dagfest diskkopi farge idepanel kmnd kortsort kosort lagvis meny mestkol morktV pcti ramme ringmaya tast tekst theme tidsform tidstor utg',
  navn:'ktall varselav linjetall topptall voksen mesterSett aistille alltid butikkerAv egne festet fold gratisnei gratissett hentet hide ikkespor kalskjul ko kopidisk korden kskjul menyrekke naaNei pausedag rekkepause settnei skjulte slettdisk slippnei spurt steam talord topp',
  liste:'aistopp diskforr diskmer egettall endret egnekom fullfort grafer hyller jaktmer koer links lister looks mcokt nettsted par pass slipp syv typer varsler',
  rader:'koaar pauser soner',
  kart:'fastuke rpreise aipro aisakc aisam aibort aipause aivekk aisett aifor aigrense aislett aiunder bibdeler bibmeny bild bildeform bilder bildetype borte boss butikk cup dagrunde evdato fantasy foer gaa graf grok grp haand itide jakt klsett klspilt knr koder koi kopisjekk kosett krig ksett league ledig lengde ligpar mbytt medspill merke merker mestbort mester mnd mndvalg morkt musbild norge npregler nsdel nxt onsker oppsett opptak plan planfl planlengde plannei sakrep samme serier sfarge sgtall sider sjanger sjegen spilldag spillik spillkl spilltid steamda steamliste steamtype sptype strom tfarge torn utf valg varsel varselMinne vgb',
  andre:'aiforav gpunaa lestVenter oktrute rad',
};
const feltSlag=new Map(Object.entries(feltGrupper).flatMap(([t,L])=>L.split(' ').map(k=>[k,t])));
const feltNavn=x=>typeof x==='string';
const feltDeler=new Map([
  ['links',{n:feltNavn,u:feltNavn}],
  ['fullfort',{n:v=>feltNavn(v)&&!!v,d:v=>feltNavn(v)&&/^\d{4}-\d\d-\d\d$/.test(v),
    k:v=>v===undefined||Number.isInteger(v)&&v>=0&&v<=10,m:v=>v==null||Number.isFinite(v)}]
]);
const feltRad=(k,x)=>{
  if(k==='rad'||k==='oktrute')return x===null||feltNavn(x);
  if(k==='gpunaa')return Number.isFinite(x)||feltNavn(x);
  if(k==='gratissett'||k==='gratisnei')return feltNavn(x)||Number.isFinite(x);
  if(k==='pauser')return Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&(!x[1]||x[1]>=x[0]);
  if(k==='soner')return Array.isArray(x)&&x.length===2&&Number.isFinite(x[0])&&x[0]>=0&&feltNavn(x[1])&&/^[\w+/-]{1,60}$/.test(x[1]);
  if(k==='koaar')return Array.isArray(x)&&feltNavn(x[0]);
  if(k==='mcokt')return Array.isArray(x)&&Number.isFinite(x[0]);
  if(feltSlag.get(k)==='navn')return feltNavn(x);
  if(!erObj(x))return false;
  if(k==='lister')return feltNavn(x.id)&&/^[a-z0-9]{1,20}$/.test(x.id)&&feltNavn(x.n)&&Array.isArray(x.s)&&x.s.every(feltListesang);
  if(feltDeler.has(k))return Object.entries(feltDeler.get(k)).every(([f,ok])=>ok(x[f]));
  if(['koer','typer','nettsted','slipp','hyller'].includes(k))return feltNavn(x.n);
  return true
};
const feltSangdel=[v=>feltNavn(v)&&!!v,v=>feltNavn(v)&&!!v,feltNavn,v=>Number.isFinite(v)&&v>=0];
// En sang limt inn fra Spotify har bare lenken til navnet er funnet.
const feltListesang=x=>feltSang(x)||Array.isArray(x)&&x[0]===''&&x[1]===''&&/^[A-Za-z0-9]{22}$/.test(x[4]);
const feltSang=x=>Array.isArray(x)&&feltSangdel.every((ok,i)=>i>=2&&x[i]===undefined||ok(x[i]));
// Kart med like rader. I et sammensatt valg kan underfeltene ha forskjellige typer.
const feltVerdi=new Map;
for(const [test,navn] of [
  [Number.isFinite,'aibort aipause aivekk aisett aislett foer haand klspilt lengde planlengde vgb'],
  [feltNavn,'aisam aiunder bilder bildetype butikk sjegen sfarge spillik tfarge mndvalg'],
  [Array.isArray,'aisakc klsett knr ligpar mbytt medspill merker mester plannei serier sjanger spilldag rpreise'],
  [erObj,'fastuke aipro aigrense bild gaa grp koi merke mnd musbild plan sider spillkl spilltid varsel bildeform sgtall']
])for(const k of navn.split(' '))feltVerdi.set(k,test);
// Opprinnelig tidssone er ikke lagret. Et døgn på 25 timer må også kunne leses i UTC.
const feltDato=n=>typeof n==='string'&&/^\d{4}-\d\d-\d\d$/.test(n)&&Number.isFinite(Date.parse(n))&&new Date(n).toISOString().startsWith(n);
const feltAiOkt=a=>Array.isArray(a)&&a.length===4&&['c','x'].includes(a[0])&&feltNavn(a[1])&&Number.isFinite(a[2])&&a[2]>0&&Number.isFinite(a[3])&&a[3]>=a[2];
const feltAiTid=t=>Array.isArray(t)&&!(t.length%2)&&t.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=90000&&(!i||v>=t[i-1]));
function feltAi(F,B){
  let tvil=false,rettet=false;
  for(const n of Object.keys(F.d)){
    let d=F.d[n];const b=B?.d?.[n];
    if(!feltDato(n))continue;
    if(!erObj(d)||!erObj(d.ak)||!erObj(d.akt)){
      if(JSON.stringify(d)===JSON.stringify(b))continue;
      tvil=true;
      if(!erObj(b)||!erObj(b.ak)||!erObj(b.akt)||!Object.keys(b.ak).every(id=>feltAiOkt(b.ak[id])&&feltAiTid(b.akt[id])))continue;
      if(!erObj(d))d=F.d[n]=structuredClone(b);
      for(const f of ['ak','akt'])if(!erObj(d[f]))d[f]=structuredClone(b[f]);
      rettet=true
    }
    for(const id of Object.keys(d.ak)){
      for(const [k,hel] of [['ak',feltAiOkt],['akt',feltAiTid]]){
        if(hel(d[k][id]))continue;
        const rad=b?.[k]?.[id];
        if(JSON.stringify(d[k][id])===JSON.stringify(rad))continue;
        tvil=true;
        if(hel(rad)){d[k][id]=[...rad];rettet=true}
      }
    }
  }
  return {tvil,rettet}
}
function feltHel(k,v){
  if(k==='aifor')return erObj(v)&&feltDato(v.til)&&erObj(v.d);
  if(v===null&&['league','fantasy','jakt','bibmeny'].includes(k))return true;
  if(k==='aiforav')return v===1||typeof v==='boolean';
  if(k==='lestVenter')return v==='alt'||Array.isArray(v)&&v.length>0&&v.every(laLestNavn);
  switch(feltSlag.get(k)){
    case 'ja':return typeof v==='boolean';
    case 'tall':return Number.isFinite(v);
    case 'tekst':return feltNavn(v);
    case 'kart':return erObj(v)&&(!feltVerdi.has(k)||Object.values(v).every(feltVerdi.get(k)));
    case undefined:return true;
    default:return Array.isArray(v)&&v.every(x=>feltRad(k,x))
  }
}
// Rader inne i et kart. Prisene i ønskelisten og rundene i Daily run kan ikke hentes på nytt, så en skadet rad hentes fra kopien før oppryddingen tar den bort.
// [delen, det som kjenner igjen raden, er raden hel]
const feltDag=r=>Array.isArray(r)&&feltDato(r[0])&&Number.isFinite(r[1])&&r[1]>=0;
const feltInni={
  onsker:['l',x=>typeof x?.s==='string'&&/^\d{1,10}$/.test(x.s)?x.s:null,x=>erObj(x)&&typeof x.s==='string'&&/^\d{1,10}$/.test(x.s)&&feltNavn(x.n)&&!!x.n&&Array.isArray(x.h)&&x.h.every(feltDag)&&['p','f','u','sa'].every(k=>x[k]==null||Number.isFinite(x[k])&&x[k]>=0)],
  dagrunde:['h',r=>Number.isFinite(r?.[0])?r[0]:null,r=>Array.isArray(r)&&Number.isFinite(r[0])&&Number.isFinite(r[1])&&Array.isArray(r[2])&&r[2].every(q=>Array.isArray(q)&&feltNavn(q[0])&&!!q[0]&&(q[1]===null||Number.isFinite(q[1])&&q[1]>=-2))],
  evdato:['l',x=>feltNavn(x?.i)?x.i:null,x=>erObj(x)&&['i','n','a','b','u'].every(k=>feltNavn(x[k]))]
};
function feltReddInni(k,v,b){
  const [del,id,hel]=feltInni[k],K=erObj(b)&&Array.isArray(b[del])?b[del].filter(hel):[];let tvil=false,rettet=false;
  if(v[del]===undefined)return{tvil,rettet};
  if(!Array.isArray(v[del])){tvil=true;if(erObj(b)&&Array.isArray(b[del])){v[del]=structuredClone(b[del]);rettet=true}return{tvil,rettet}}
  // Står det samme i kopien, er det ikke noe å hente, og den skal ikke meldes ved hver oppstart.
  const like=new Set((erObj(b)&&Array.isArray(b[del])?b[del]:[]).map(x=>JSON.stringify(x))),L=v[del],har=new Set(L.map(id).filter(x=>x!==null)),mangler=K.filter(x=>!har.has(id(x))),uten=L.filter(x=>!hel(x)&&id(x)===null).length;
  for(const [i,x] of L.entries()){
    if(hel(x)||like.has(JSON.stringify(x)))continue;tvil=true;const n=id(x);
    // Uten kjennetegn er treffet bare sikkert når det er én skadet rad, og én som mangler.
    const T=n===null?uten===1&&mangler.length===1?mangler:[]:L.filter(y=>id(y)===n).length===1?K.filter(y=>id(y)===n):[];if(T.length!==1)continue;
    const y=T[0];if(k==='onsker'&&erObj(x)&&n!==null){
      // Det du har endret siden kopien, blir stående. Bare det som er skadet, hentes.
      if(!feltNavn(x.n)||!x.n)x.n=y.n;for(const f of ['p','f','u','sa'])if(x[f]!=null&&!(Number.isFinite(x[f])&&x[f]>=0))if(y[f]===undefined)delete x[f];else x[f]=y[f];
      const H=new Map(y.h.map(r=>[r[0],r]));for(const r of Array.isArray(x.h)?x.h:[])if(feltDag(r))H.set(r[0],r);if(!Array.isArray(x.h)||!x.h.every(feltDag))x.h=[...H.values()].map(r=>[...r]).sort((p,q)=>p[0]<q[0]?-1:1)
    }else L[i]=structuredClone(y);rettet=true
  }
  return{tvil,rettet}
}
// Bare entydige treff. Verken en ny rekkefølge eller en slettet rad skal kunne hente tilbake en annen sang.
// Når vi ikke vet nok, lar vi både verdien og den gamle kopien stå.
// Bare en faktisk retting skal gi beskjed og legge den gamle filen til side.
function feltRedd(d,K){
  let tvil=false,rettet=false;
  const samme=JSON.stringify(d.aislett)===JSON.stringify(K?.aislett);
  for(const k of Object.keys(d)){
    const v=d[k];if(v===undefined)continue;
    if(feltHel(k,v)){if(Object.hasOwn(feltInni,k)){const inni=feltReddInni(k,v,K?.[k]);tvil||=inni.tvil;rettet||=inni.rettet}continue}
    // En gammel sletteordre kan gjelde flere spill, eller allerede være utført.
    if(k==='lestVenter'){laRensVenter(d);tvil=rettet=true;continue}
    const b=K?.[k];
    // Dato og historikk reddes hver for seg. En gammel kopi kan mangle nye økter.
    if(k==='aifor'&&erObj(v)&&erObj(v.d)){
      v.til=samme&&feltDato(b?.til)?b.til:Object.keys(d.days).filter(n=>feltDato(n)&&erObj(d.days[n]?.akt)&&Object.keys(d.days[n].akt).length).sort()[0]||key(Date.now());
      tvil=rettet=true;continue
    }
    const før=JSON.stringify(v);if(før===JSON.stringify(b))continue;
    tvil=true;
    if(k==='aifor'&&!samme)continue;
    if(erObj(v)&&feltVerdi.has(k)){
      const hel=feltVerdi.get(k);
      for(const n of Object.keys(v))if(!hel(v[n])){
        if(erObj(b)&&Object.hasOwn(b,n)&&hel(b[n]))v[n]=structuredClone(b[n]);
      }
    }else if(Array.isArray(v)&&['liste','navn','rader'].includes(feltSlag.get(k))){
      const rader=Array.isArray(b)?b:[];
      for(const [i,x] of v.entries()){
        if(feltRad(k,x))continue;
        if(k==='soner'){
          // Tidspunktet, ikke plassen i listen, identifiserer et sonebytte.
          const lik=y=>Array.isArray(y)&&y[0]===x?.[0];
          const L=Array.isArray(x)&&v.filter(lik).length===1?rader.filter(lik):[];
          if(L.length===1&&feltRad(k,L[0]))v[i]=[...L[0]];
          continue
        }
        const id=erObj(x)&&feltNavn(x.id)?x.id:null,lik=y=>y?.id===id;
        const treff=id!==null&&v.filter(lik).length===1?rader.filter(lik):[];
        const y=treff.length===1?treff[0]:null;
        if(k==='lister'&&y&&feltRad(k,y)){
          if(!feltNavn(x.n))x.n=y.n;
          if(!Array.isArray(x.s))x.s=structuredClone(y.s);
          else for(const [j,r] of x.s.entries())if(!feltListesang(r)&&Array.isArray(r)){
            const passer=s=>[0,1].every(h=>!feltNavn(r[h])||!r[h]||s[h]===r[h]);
            const L=y.s.filter(passer);
            if(L.length===1&&r.slice(0,2).some(t=>feltNavn(t)&&t)&&x.s.filter(s=>Array.isArray(s)&&passer(s)).length===1){
              const sang=[...L[0]];
              for(const [h,ok] of feltSangdel.entries())if(ok(r[h]))sang[h]=r[h];
              x.s[j]=sang
            }
          }
        }else if(y&&feltRad(k,y)){
          if(!feltDeler.has(k))v[i]=structuredClone(y);
          else for(const [f,ok] of Object.entries(feltDeler.get(k)))if(!ok(x[f]))x[f]=y[f]
        }
      }

    }else if(b!==undefined&&feltHel(k,b)){
      if(k==='aifor'&&erObj(v)&&feltDato(v.til))v.d=structuredClone(b.d);
      else d[k]=structuredClone(b)
    }
    if(JSON.stringify(d[k])!==før)rettet=true
  }
  if(feltHel('aifor',d.aifor)){
    const ai=feltAi(d.aifor,samme?K?.aifor:null);
    tvil||=ai.tvil;rettet||=ai.rettet
  }
  return {tvil,rettet}
}
// Filen blir stående ved strømbrudd mellom de to navnebyttene i gaaTilbake.
// Bare det første byttet øker nummeret. Før det skal forrige Angre-kopi beholdes.
const foerNy='/data-kopi-foer-ny.json';
let angreVenter=false;
async function prøvAngre(d){
  try{await fullførAngre(d);angreVenter=false}catch{angreVenter=true}
}
async function fullførAngre(d){
  const f=DIR+foerNy;
  let t;try{t=await desk.fs.readFile(f,'utf8')}catch(e){if(!gone(e))throw e;return}
  if(!t)return;
  const før=tolk(t);
  if(før&&tilbakeNr(d)===tilbakeNr(før)+1)await desk.fs.rename(f,DIR+FOER);
  else await desk.fs.writeFile(f,'','utf8')
}
// Egen teller, slik at innlasting av en eldre datafil aldri teller som en ny oppstart.
const kopiLaas=()=>DIR+'/data-kopi-vent.json';
const kopiSammen=(d,k)=>(k?.tilbake||0)===(d?.tilbake||0)&&(!Number.isFinite(d?.tilbakeNr)||d.tilbakeNr===(k?.tilbakeNr||0))?k:null;
async function kopiLeggBort(lesbar=false){
  const f=DIR+'/data-ulest-'+Date.now()+'-'+uid()+'.json';
  // Ingen erstatning, heller ikke ved tilbakeskrudd klokke eller låst mål.
  try{await desk.fs.readFile(f,'utf8');throw Error('EEXIST: backup')}catch(e){if(!gone(e))throw e}
  const fra=DIR+KOPIER[0];
  if(!lesbar)return desk.fs.rename(fra,f);
  // En lesbar kopi må fortsatt være tilgjengelig for finnKopi ved avbrudd.
  await desk.fs.copyFile(fra,f);
  if(await desk.fs.readFile(f,'utf8')!==await desk.fs.readFile(fra,'utf8'))throw Error('EIO: backup')
}
// Husk hvilke skadde felter rensingen kan ha tømt mens kopien var låst.
// Et nytt valg eller nye målinger skal ikke erstattes med eldre tall.
function kopiTomt(d,k,F){
  if(!k)return;
  let rettet=false;
  for(const f of F){
    const v=d[f],b=k[f];
    if((v===undefined||feltForm(v)&&!Object.keys(v).length)&&feltForm(b)===feltTyper.get(f)&&feltHel(f,b)){d[f]=structuredClone(b);rettet=true}
  }
  return rettet
}
async function kopiLesIgjen(s,F,tvil){
  if(!kopier.venter||!loaded||store!==s)return;
  try{
    if(playing())return;
    const første=await lesFil(DIR+KOPIER[0],true);
    if(store!==s||!loaded||!kopier.venter||playing()||!helFil(s))return;
    const k=kopiSammen(s,første);
    kopiTomt(s,k,F);
    const skade=feltRedd(s,k||{tilbake:første?.tilbake});
    for(const f of feltSkadet(s,k))if(!feltSlag.has(f))s[f]=structuredClone(k[f]);
    // Behold også selve originalen når en rensing kan ha tatt bort rader.
    if(første&&(F.length||skade.tvil||tvil))await kopiLeggBort(true);
    await desk.fs.writeFile(kopiLaas(),'0','utf8');
    if(store!==s||!loaded)return;
    kopier.venter=false;kopiFeil='';kopiert='';kopiT=0;
    await save()
  }catch(e){kopiFeil=grunn(e)}
  finally{if(kopier.venter&&store===s)kopier.timer=setTimeout(()=>kopiLesIgjen(s,F,tvil),36e5)}
}
// Hvem som er meldt direkte på Twitch, lagres aldri i data.json (strom.js). Det skal være borte etter et døgn, og kopiene av filen står i månedsvis.
const erLive=v=>/^live-/.test(v?.id),utenLive=s=>({...s,...(s.strom?.m?{strom:{...s.strom,m:{}}}:{}),...(Array.isArray(s.varsler)?{varsler:s.varsler.filter(v=>!erLive(v))}:{})}),harLive=s=>!!Object.keys(s.strom?.m||{}).length||Array.isArray(s.varsler)&&s.varsler.some(erLive);
// Id-ene i tallene holdes til vanlige tegn når de leses.
function tryggId(o,dyp=0){if(!o||typeof o!=='object'||dyp>8)return;for(const k in o){const v=o[k];if(k==='id'&&typeof v==='string'){if(/[<>"]/.test(v))o[k]=v.replace(/[<>"]/g,'')}else if(v&&typeof v==='object')tryggId(v,dyp+1)}}
async function load(){
  await bilKlar;
  let t=null;try{t=await desk.fs.readFile(FILE,'utf8')}catch(e){if(!gone(e))throw e} // låst eller uten tilgang: run() prøver igjen
  let d=await litenLes(t,t===null?null:tolk(t)),k=null;
  if(d)await prøvAngre(d);
  clearTimeout(kopier.timer);kopier.laas=null;
  try{kopier.laas=JSON.parse(await desk.fs.readFile(kopiLaas(),'utf8'))}catch(e){if(!gone(e))console.warn(e)}
  // Er en dag eller en økt skadet, legges filen til side som den er, og kopiene får stå til dagen er rettet.
  if(d)delete d._med;let friskStart=false;
  let første=null,hentet=false;
  const vent=kopier.laas,F=Array.isArray(vent?.felt)?vent.felt.filter(f=>feltTyper.has(f)):[];
  try{if(d)første=await lesFil(DIR+KOPIER[0],true);kopier.venter=false}
  catch(e){
    if(lesFeil<6)throw e;kopier.venter=true;
    for(const [f,form] of feltTyper)if(d[f]!==undefined&&feltForm(d[f])!==form&&!F.includes(f))F.push(f);
    if(vent?.ant===2&&helFil(d))try{await kopiLeggBort();kopier.venter=false}catch(e){kopiFeil=grunn(e)}
  }
  const K0=kopiSammen(d,første);
  if(!kopier.venter&&vent){
    if(d&&K0&&(F.length||vent.tvil)){
      hentet=kopiTomt(d,K0,F);
      try{await kopiLeggBort(true)}catch(e){kopiFeil=grunn(e);kopier.venter=true}
    }
    if(!kopier.venter)try{await desk.fs.writeFile(kopiLaas(),'0','utf8')}catch(e){console.warn(e)}
  }
  // Er selve merket skadet, kan vi redde merket, men ikke avgjøre om resten tilhører samme sletting.
  const skade=d&&feltRedd(d,K0||{tilbake:første?.tilbake}),F0=d?feltSkadet(d,K0).filter(k=>!feltSlag.has(k)):[];
  if(hentet)skade.rettet=true;
  if(d&&(skade.rettet||!helFil(d)||F0.length)){const K=(await finnKopi())?.d;await desk.fs.copyFile(FILE,DIR+`/data-skadet-${Date.now()}.json`);for(const k of F0)d[k]=structuredClone(K0[k]);reddDager(d.days,K?.days);reddLogg(d,K);reddOkter(d,K);reddApps(d,K);reddMus(d,K);reddSpor(d,K);reddDekning(d,K);reddPenger(d,K);reddGacha(d,K);kopiT=0;say('Some of your data was damaged. It has been repaired, and the damaged file is kept.')}
  else if(d){if(!skade.tvil){friskStart=!!d.imported;if(!kopier.venter){const L=harLive(d);await kopier(d,true,L?JSON.stringify(utenLive(d)):t,undefined,L?null:FILE)}}}
  else{
    k=await finnKopi();
    if(t!==null)await desk.fs.copyFile(FILE,DIR+`/data-skadet-${Date.now()}.json`);
    if(k){d=k.d;delete d.lestVenter;reddDager(d.days);reddOkter(d);reddApps(d);const fra=k.dag?' from '+fmt(from(k.dag),{day:'numeric',month:'long'}):'';say(`The file with your data was ${t===null?'missing':'damaged'}. Restored the backup${fra}.`)}
    else if(t!==null)say('The saved file was damaged. It has been kept, and MAYA started fresh.');
    else if(own)try{t=await desk.fs.readFile(OLD,'utf8');d=tolk(t);if(d)say('Brought along everything tracked before.')}catch(e){if(!gone(e))throw e} // første gang: ta med data fra utgaven i Claude
  }
  const s={...fresh(),...d};for(const x of['sess','links','hide'])if(!Array.isArray(s[x]))s[x]=[];for(const x in s)if(!['days','sess','lytt'].includes(x))tryggId(s[x]);s.links=s.links.filter(l=>l&&typeof l.u==='string'&&typeof l.n==='string').map(l=>typeof l.g==='string'&&l.id&&/^[\w-]{1,40}$/.test(l.id)?l:{...l,id:l.id&&/^[\w-]{1,40}$/.test(l.id)?l.id:uid(),g:typeof l.g==='string'?l.g:''});if(!s.apps||typeof s.apps!=='object')s.apps={};for(const k in s.days)if(!s.days[k]||typeof s.days[k]!=='object')delete s.days[k];else if(!s.days[k].a||typeof s.days[k].a!=='object')s.days[k].a={};
  reddDekning(s);renskAibort(s);renskAipro(s);renskNsdel(s);renskAisam(s);if(s.skyteam!==undefined&&typeof s.skyteam!=='boolean')delete s.skyteam;if(s.dagfest!==undefined&&(typeof s.dagfest!=='string'||!s.dagfest))delete s.dagfest;renskNavn(s);osmRens(s);renskEndret(s);renskSptype(s);renskTorn(s);renskStrom(s);renskPenger(s);renskGacha(s);renskDagrunde(s);renskEvdato(s);renskItide(s);renskUtfordringer(s);renskAuto(s);renskCoins(s);renskLdr(s);renskFond(s);renskMynt(s);renskUtf(s);renskBoss(s);renskKrig(s);renskNxt(s);renskCup(s);renskBibliotek(s);renskKo(s);renskKo2(s);renskGaa(s);renskPause(s);renskReise(s);renskSpillkl(s);renskPlanfl(s);renskFastuke(s);renskTall(s);renskLooks(s);renskMnd(s);renskSlipp(s);renskOnsker(s);renskPlan(s);renskSpilldag(s);renskSpilltid(s);renskPlanlengde(s);renskMester(s);renskWindows(s);renskLite(s);renskSider(s);renskBild(s);renskTyper(s);renskTfarge(s);renskNettsted(s);renskGrafer(s);renskPar(s);renskVarsler(s);renskNorge(s);renskInnst(s);renskLogg(s);renskMusokt(s);renskLytt(s);renskLister(s);renskMusbild(s);renskSjanger(s);renskSjegen(s);renskOpptak(s);renskKort(s);renskKortMer(s);renskSnar(s);
  for(const g in NAVN)flyttSpill(s,g,NAVN[g]);
  // Et kjent spill som ble målt under navnet på programfilen før MAYA kjente det igjen, får tiden sin på det riktige navnet.
  for(const g of Object.keys(s.apps)){const a=s.apps[g],n=has(GAMES,g.toLowerCase())?GAMES[g.toLowerCase()]:'';if(a?.c==='Annet'&&!a.u&&n&&n!==g){flyttSpill(s,g,n);if(s.apps[n]&&!s.apps[n].u)s.apps[n].c='Spill'}}
  ksRens(s);store=s;loaded=true;lesFeil=0;lesNeste=6;if($('dlg').open&&$('dlg').querySelector('.lsh'))$('dlg').close();demo=false;bibHent();spsRydd();oktMangler();prLes();sistInn();klarStart();look();cur=null;perf=null;PCL.length=0;info=null;ais=[];last=0;verdenStart();
  setTimeout(()=>hverFor(stTikk,tnTikk)); // Tilkoblingene leses med en gang. Ellers sto de som ikke koblet til i opptil ti sekunder, til den første runden.
  if(!store.imported)try{ // henter gamle spilløkter fra Spilldagbok én gang, uten å endre filen der
    const o=JSON.parse(await desk.fs.readFile('~/AppData/Local/Spilldagbok/okter.json','utf8'));let c=0;
    for(const x of o.sessions||[]){if(!x.n||!(x.m>0)||!x.s)continue;c++;store.sess.push({n:x.n,s:x.s,e:x.s+x.m*6e4,m:x.m});if(!has(store.apps,x.n))store.apps[x.n]={c:'Spill'};for(let t=x.s,slutt=x.s+x.m*6e4;t<slutt;){const neste=Math.min(slutt,new Date(t).setMinutes(60,0,0)),d=day(t),m=(neste-t)/6e4;d.a[x.n]=(has(d.a,x.n)?d.a[x.n]:0)+m;d.h[new Date(t).getHours()]+=m;t=neste}}
    store.sess.sort((a,b)=>a.s-b.s);store.imported=true;if(c)say(`Imported ${fl(c,'session')} from Spilldagbok.`)}catch(e){if(gone(e))store.imported=true;else console.warn(e)}
  osmStart();
  if(kopier.venter){
    const ant=vent?.ant===1||vent?.ant===2?2:1,tvil=!!(vent?.tvil||skade?.tvil);
    try{await desk.fs.writeFile(kopiLaas(),JSON.stringify({ant,felt:F,tvil}),'utf8')}catch(e){kopiFeil=grunn(e)}
    kopier.timer=setTimeout(()=>kopiLesIgjen(s,F,tvil),36e5)
  }
  // En import, redning eller gjenoppretting skal fortsatt skrives med en gang.
  save(friskStart&&starting&&!dirty&&!litenLest&&!litenFinnes&&!kopiFeil?'start':undefined);
}
// Den første hele skrivingen kan deles frem til øyeblikksbildet tas.
// Nye kall (også ved avslutning) slipper den straks gjennom og får samme svar.
let startKø=null;
// Svarer true når dataene ligger på disken, ellers false.
// Andelene i et fond lagres nøyaktig. Ellers ville kursen flyttet seg litt hver gang fila leses inn.
// Lister, dager og sanger der alle tall alt er runde, skrives uten å spørre for hvert tall. Teksten blir nøyaktig den samme.
function lagreTekst(s){s=utenLive(s);const NØY=new Set(fnAlle().flatMap(f=>f.S.map(x=>x.u))),rund=function(k,v){if(NØY.has(this))return v;const d=k==='3'&&typeof this[1]==='string'?1e3:k==='2'&&typeof this[1]==='string'?1e6:100;return typeof v==='number'?Math.round(v*d)/d:v},hel=(v,maks)=>{if(typeof v==='number')return Number.isInteger(v)&&v<maks&&v>-maks;if(!v||typeof v!=='object')return true;if(Array.isArray(v)){for(let i=0;i<v.length;i++)if(!hel(v[i],9e9))return false;return true}for(const k in v)if(!hel(v[k],k==='2'||k==='3'?9e9:9e13))return false;return true},tekst=v=>hel(v,9e13)?JSON.stringify(v):JSON.stringify(v,rund),R=[];for(const k of Object.keys(s)){const v=s[k],delt=v&&typeof v==='object'&&!v.toJSON,t=delt&&k==='days'&&!Array.isArray(v)?'{'+Object.keys(v).flatMap(d=>{const t=tekst(v[d]);return t===undefined?[]:[JSON.stringify(d)+':'+t]}).join(',')+'}':delt&&k==='lister'&&Array.isArray(v)?'['+v.map(l=>tekst(l)??'null').join(',')+']':tekst(v);if(t!==undefined)R.push(JSON.stringify(k)+':'+t)}return'{'+R.join(',')+'}'}
function save(slag){veGrunn=null;if(bibBuf)bibBuf.P=null;if(!loaded)return saving.then(()=>false);linje();laasSerier();laasMaaneder();laasMester();if(own)store.utg=own.version;dirty=false;lastSave=Date.now();
  if(startKø){
    startKø.klar();
    if(startKø.s===store)return saving;
    startKø=null
  }
  const kø=slag==='start'?{s:store}:null;
  if(kø){
    startKø=kø;
    kø.vent=new Promise(ok=>{
      kø.klar=ok;
      if(globalThis.scheduler?.postTask)scheduler.postTask(ok,{priority:'background',delay:150}).catch(ok);
      else ok()
    })
  }
  return saving=saving.then(async()=>{
    if(kø)await kø.vent;
    try{await desk.fs.mkdir(DIR,{recursive:true})}finally{if(kø&&startKø===kø)startKø=null}
    if(kø&&kø.s!==store)return false;
    if(angreVenter)await prøvAngre(store);
    await litenSkriv(slag==='minutt');lagreFeil=false;varselBorte(id=>id==='lagre');return true}).catch(e=>{
    // Det som lagres av seg selv, sier det i hjørnet bare første gang. Varselet står til det går igjen.
    const g=grunn(e);if(!lagreFeil||slag!=='minutt'&&slag!=='kopi')say('Couldn’t save: '+g);dirty=lagreFeil=true;varsle('feil',{id:'lagre',T:'Your numbers weren’t saved',s:'The file is locked or the disk is full. MAYA keeps trying',k:['Try again','lagre']});return false})}

