// Avtalene dine: Google-kalendere gjennom den hemmelige iCal-adressen, og vaktene fra filen MinGat lager. Ligger i utgaven og lastes av core.js.
// Bare lesing. Adressen til en Google-kalender gir tilgang til alt i den, så den behandles som en nøkkel: kryptert på PC-en sammen med avtalene, aldri til siden, aldri i en feil eller i loggen. Ingenting av dette er med i sikkerhetskopien.
// Fra vaktfilen lagres bare tid, vaktkode og om det er fri. Avdelingen og resten av teksten tas aldri med.
const DOGN=864e5,MAKS=10,FLEST=5000,FILMAKS=2e6;
const GOOGLE=/^https:\/\/calendar\.google\.com\/calendar\/ical\/[^/?#\s]{1,300}\/(?:private-[0-9a-z]{8,80}|public)\/basic\.ics$/i;
const p2=n=>String(n).padStart(2,'0'),dag=w=>{const d=new Date(w);return`${d.getUTCFullYear()}-${p2(d.getUTCMonth()+1)}-${p2(d.getUTCDate())}`};

/* ---------- Tid: w er klokka på veggen, regnet som om den var UTC ---------- */
const soner=new Map,sone=z=>{if(!soner.has(z)){let f=null;try{f=new Intl.DateTimeFormat('en-US',{...(z?{timeZone:z}:{}),hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'})}catch{}soner.set(z,f||(z?sone(''):null))}return soner.get(z)};
const vegg=(t,z)=>{const o={};for(const x of sone(z).formatToParts(t))o[x.type]=+x.value;return Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute,o.second)};
const ekte=(w,z)=>{const a=w-(vegg(w,z)-w),b=w-(vegg(a,z)-a);return vegg(b,z)===w?b:Math.max(a,b)};

/* ---------- Lese filen ---------- */
const tekst=s=>String(s??'').replace(/\\n/gi,' ').replace(/\\([,;\\])/g,'$1').replace(/\s+/g,' ').trim().slice(0,200);
// {dato:true,w} for en hel dag, ellers {w,z,t}.
function tid(v,P){
  const m=/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(\d\d)?(Z)?)?$/.exec(String(v).trim());if(!m)return null;const w=Date.UTC(+m[1],m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0));
  if(m[4]===undefined)return{dato:true,w};const z=m[7]?'UTC':P.TZID||'';return{w,z,t:m[7]?w:ekte(w,z)};
}
const lengde=s=>{const m=/^\+?P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(s||'');return m?((+m[1]||0)*7+(+m[2]||0))*DOGN+((+m[3]||0)*3600+(+m[4]||0)*60+(+m[5]||0))*1e3:0};
function les(t){
  const L=String(t).replace(/^\ufeff/,'').replace(/\r?\n[ \t]/g,'').split(/\r?\n/),V=[],ut={prod:'',navn:'',V};if(!/^BEGIN:VCALENDAR\s*$/i.test(L.find(x=>x.trim())||''))return null;
  let e=null,inni=0,slutt=false;
  for(const l of L){
    const m=/^([A-Za-z0-9-]+)((?:;[^=;:]+=(?:"[^"]*"|[^";:]*)(?:,(?:"[^"]*"|[^";:,]*))*)*):(.*)$/.exec(l);if(!m)continue;const n=m[1].toUpperCase(),v=m[3];
    if(n==='BEGIN'){const k=v.trim().toUpperCase();if(e)inni++;else if(k==='VEVENT')e={EXDATE:[],RDATE:[]};continue}
    if(n==='END'){const k=v.trim().toUpperCase();if(e&&inni)inni--;else if(e){V.push(e);e=null}else if(k==='VCALENDAR')slutt=true;continue}
    if(!e){if(n==='PRODID')ut.prod=v;else if(n==='X-WR-CALNAME')ut.navn=tekst(v).slice(0,60);continue}if(inni)continue;
    const P={};for(const x of m[2].matchAll(/;([^=;:]+)=("[^"]*"|[^;:]*)/g))P[x[1].toUpperCase()]=x[2].replace(/"/g,'');
    if(n==='EXDATE'||n==='RDATE')e[n].push(...v.split(',').map(x=>tid(x,P)).filter(Boolean));else if(/^(DTSTART|DTEND|RECURRENCE-ID)$/.test(n))e[n]=tid(v,P);else if(/^(UID|SUMMARY|DESCRIPTION|STATUS|DURATION|RRULE)$/.test(n))e[n]=v;
  }
  // En fil som er kuttet på veien, skal aldri erstatte en hel.
  return slutt?ut:null;
}

/* ---------- Avtaler som gjentas ---------- */
const UD=['SU','MO','TU','WE','TH','FR','SA'],tall=s=>String(s||'').split(',').filter(Boolean).map(Number);
// Alle dagene regelen gir, som w med klokka til den første. null når regelen bruker noe vi ikke kan.
function gjenta(s,regel,til){
  const R=Object.fromEntries(String(regel).split(';').map(x=>x.split('=')).filter(x=>x.length===2).map(([k,v])=>[k.trim().toUpperCase(),v.trim().toUpperCase()])),hver=Math.max(1,parseInt(R.INTERVAL)||1),antall=parseInt(R.COUNT)||Infinity,slutt=R.UNTIL?tid(R.UNTIL,{}):null;
  if(!/^(DAILY|WEEKLY|MONTHLY|YEARLY)$/.test(R.FREQ)||['BYWEEKNO','BYYEARDAY','BYHOUR','BYMINUTE','BYSECOND'].some(k=>R[k]))return null;
  const kl=s.w%DOGN,d0=s.w-kl,D0=new Date(d0),y0=D0.getUTCFullYear(),m0=D0.getUTCMonth(),md=tall(R.BYMONTHDAY),mnd=tall(R.BYMONTH),pos=tall(R.BYSETPOS),bd=String(R.BYDAY||'').split(',').filter(Boolean).map(x=>{const m=/^([+-]?\d+)?(SU|MO|TU|WE|TH|FR|SA)$/.exec(x);return m?[+m[1]||0,UD.indexOf(m[2])]:null});if(bd.includes(null))return null;
  const uk=w=>new Date(w).getUTCDay(),iMnd=w=>!mnd.length||mnd.includes(new Date(w).getUTCMonth()+1),sisteI=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate();
  const rekke=(a,n)=>Array.from({length:n},(_,i)=>a+i*DOGN),iMd=w=>{const d=new Date(w),n=sisteI(d.getUTCFullYear(),d.getUTCMonth());return md.some(x=>(x<0?n+1+x:x)===d.getUTCDate())};
  // Ukedager i et spenn, der 2MO er den andre mandagen og -1FR den siste fredagen.
  const ukedager=S=>S.filter(w=>bd.some(([n,u])=>{if(uk(w)!==u)return false;if(!n)return true;const A=S.filter(x=>uk(x)===u);return A[n>0?n-1:A.length+n]===w}));
  const maaned=(y,m)=>{const S=rekke(Date.UTC(y,m,1),sisteI(y,m));if(md.length&&bd.length)return ukedager(S).filter(iMd);if(md.length)return S.filter(iMd);if(bd.length)return ukedager(S);return S.filter(w=>new Date(w).getUTCDate()===D0.getUTCDate())};
  const wk=Math.max(0,UD.indexOf(R.WKST||'MO')),u0=d0-((uk(d0)-wk+7)%7)*DOGN;
  const periode=i=>{
    if(R.FREQ==='DAILY'){const w=d0+i*hver*DOGN;return[w,[w].filter(w=>iMnd(w)&&(!md.length||iMd(w))&&(!bd.length||bd.some(b=>b[1]===uk(w))))]}
    if(R.FREQ==='WEEKLY'){const a=u0+i*hver*7*DOGN;return[a,rekke(a,7).filter(w=>iMnd(w)&&(bd.length?bd.some(b=>b[1]===uk(w)):uk(w)===uk(d0)))]}
    if(R.FREQ==='MONTHLY'){const a=Date.UTC(y0,m0+i*hver,1),d=new Date(a);return[a,iMnd(a)?maaned(d.getUTCFullYear(),d.getUTCMonth()):[]]}
    const y=y0+i*hver,a=Date.UTC(y,0,1);if(bd.length&&!mnd.length)return[a,ukedager(rekke(a,sisteI(y,1)===29?366:365)).filter(w=>!md.length||iMd(w))];
    return[a,(mnd.length?mnd.map(x=>x-1):md.length?[...Array(12).keys()]:[m0]).sort((p,q)=>p-q).flatMap(m=>maaned(y,m))]};
  const ut=[];let n=0;
  for(let i=0;i<20000;i++){
    let[a,S]=periode(i);if(a>til)break;if(pos.length)S=S.filter((_,j)=>pos.some(p=>p>0?p-1===j:S.length+p===j));
    for(const d of S){const w=d+kl;if(w<s.w)continue;if(slutt&&(slutt.dato?d>slutt.w:s.dato?d>slutt.w:(slutt.z==='UTC'?ekte(w,s.z):w)>slutt.w))return ut;if(++n>antall)return ut;if(w<=til)ut.push(w)}
  }
  return ut;
}

/* ---------- Fra filen til det kalenderen viser ---------- */
// En avtale er {a,b,t,d?}: start og slutt i millisekunder, eller som datoer når den varer hele dager (d:1, b er dagen etter den siste).
function avtaler(ut,fra,til){
  const B=new Map,nk=x=>x.dato?'d'+x.w:'t'+x.t,A=[];for(const e of ut.V)if(e['RECURRENCE-ID']&&e.UID){if(!B.has(e.UID))B.set(e.UID,new Set);B.get(e.UID).add(nk(e['RECURRENCE-ID']))}
  for(const e of ut.V){
    const s=e.DTSTART;if(!s||/^CANCELLED$/i.test((e.STATUS||'').trim()))continue;
    const slutt=e.DTEND,varer=s.dato?Math.max(DOGN,slutt?.dato?slutt.w-s.w:lengde(e.DURATION)||DOGN):Math.max(0,slutt&&!slutt.dato?slutt.t-s.t:lengde(e.DURATION)),t=tekst(e.SUMMARY)||'Busy';
    const inn=(w,t0)=>{if(s.dato){if(w+varer>fra&&w<=til)A.push({a:dag(w),b:dag(w+varer),t,d:1})}else if(t0+Math.max(varer,1)>fra&&t0<=til)A.push({a:t0,b:t0+varer,t})};
    if(e['RECURRENCE-ID']||!e.RRULE&&!e.RDATE.length){inn(s.w,s.t);continue}
    const W=new Map;for(const w of(e.RRULE&&gjenta(s,e.RRULE,til+DOGN))||[s.w]){const x=s.dato?{dato:true,w}:{w,t:ekte(w,s.z)};W.set(nk(x),x)}
    for(const x of e.RDATE)if(!!x.dato===!!s.dato)W.set(nk(x),x);for(const x of e.EXDATE)W.delete(nk(x));for(const k of B.get(e.UID)||[])W.delete(k);
    for(const x of W.values()){inn(x.w,x.t);if(A.length>FLEST*2)break}
  }
  const n=x=>x.d?Date.parse(x.a):x.a;return A.sort((x,y)=>n(x)-n(y)).slice(0,FLEST);
}
// Vaktene: {u,a,b,t,s,d?}. t er vaktkoden (A1, D3), s er 'fri' når det er en fridag.
function vakter(ut){
  const L=[];for(const e of ut.V){const s=e.DTSTART,u=tekst(e.UID).slice(0,100);if(!s||!u||/^CANCELLED$/i.test((e.STATUS||'').trim()))continue;const t=tekst(e.SUMMARY).slice(0,60),fri=/Status:\s*Fri\b/i.test(e.DESCRIPTION||'')||!!s.dato&&/^F\d*\b/.test(t);
    if(s.dato)L.push({u,a:dag(s.w),b:dag(e.DTEND?.dato&&e.DTEND.w>s.w?e.DTEND.w:s.w+DOGN),t,d:1,...(fri?{s:'fri'}:{})});else{const b=e.DTEND&&!e.DTEND.dato?e.DTEND.t:s.t+lengde(e.DURATION);if(b>s.t)L.push({u,a:s.t,b,t,...(fri?{s:'fri'}:{})})}}
  return[...new Map(L.map(x=>[x.u,x])).values()];
}
const midnatt=(t,n=0)=>new Date(typeof t==='string'?t+'T00:00':t).setHours(n*24,0,0,0),naar=x=>x.d?midnatt(x.a):x.a,lik=(a,b)=>['a','b','t','s'].every(k=>a[k]===b[k]);
// Den nye filen gjelder fra starten av den første dagen i den til slutten av den siste, så en byttet vakt på en av de to dagene ikke blir stående. Det som var før, beholdes. Vakter etter den siste dagen i filen beholdes også, og telles i etter, for en fil kan være laget for en kort periode, og en vakt som mangler er verre enn en for mye.
function flett(gml,ny){
  const fra=Math.min(...ny.map(x=>midnatt(x.a))),til=Math.max(...ny.map(x=>x.d?midnatt(x.b):midnatt(x.a,1)))-1,N=new Map(ny.map(x=>[x.u,x])),G=new Map(gml.map(x=>[x.u,x])),før=gml.filter(x=>!N.has(x.u)&&naar(x)<fra),etter=gml.filter(x=>!N.has(x.u)&&naar(x)>til);
  return{E:[...før,...ny,...etter].sort((a,b)=>naar(a)-naar(b)),nye:ny.filter(x=>!G.has(x.u)).length,endret:ny.filter(x=>G.has(x.u)&&!lik(x,G.get(x.u))).length,borte:gml.length-før.length-etter.length-gml.filter(x=>N.has(x.u)).length,etter:etter.length,til};
}

// Det som ble annerledes, dag for dag: N[dag] er vaktene slik du så dem sist, og en tom liste er en ny vakt. Bare dager fra i dag som den gamle filen også dekket, ellers ville hver ny måned sett ut som nye vakter.
// Kommer det enda en fil før du har sett merkene, står det du så sist, og er vakten tilbake der den var, går merket bort.
const dagN=x=>x.d?x.a:dag(midnatt(x.a)-new Date(midnatt(x.a)).getTimezoneOffset()*6e4),jobbPaa=(E,k)=>E.filter(x=>x.s!=='fri'&&dagN(x)===k).map(({a,b,d})=>({a,b,...(d?{d}:{})}));
function merker(gml,E,ny,N={},nå=Date.now()){
  const idag=dagN({a:nå}),ut={};for(const k in N)if(k>=idag)ut[k]=N[k];if(!gml.length)return ut;
  const D=L=>L.map(dagN).sort(),G=D(gml),F=D(ny),fra=[G[0],F[0],idag].sort().at(-1),til=[G.at(-1),F.at(-1)].sort()[0],s=L=>JSON.stringify(L);
  for(const k of new Set([...G,...F])){if(k<fra||k>til)continue;const før=ut[k]||jobbPaa(gml,k);if(s(før)===s(jobbPaa(E,k)))delete ut[k];else ut[k]=før}return ut;
}

module.exports=d=>{
  const{fs,path,DIR,hent,laas,spiller}=d,FIL=path.join(DIR,'kalender.bin'),G=d.google||GOOGLE,feil=k=>Error('KALENDER: '+k),nå=()=>Date.now();
  let minne=null,for_=null,kø=Promise.resolve();
  const erO=x=>!!x&&typeof x==='object'&&!Array.isArray(x),tom=()=>({v:1,L:[],J:null,ned:true,m:0});
  const hentInn=async()=>{if(minne)return minne;if(!fs.existsSync(FIL))return minne=tom();const t=await laas.les(FIL,t=>Array.isArray(JSON.parse(t).L));if(t===null)throw feil('last');const o=JSON.parse(t);return minne={v:1,L:o.L.filter(x=>erO(x)&&typeof x.id==='string'&&typeof x.u==='string'&&Array.isArray(x.E)),J:erO(o.J)&&Array.isArray(o.J.E)?o.J:null,ned:o.ned!==false,m:Number.isFinite(o.m)?o.m:0}};
  // Alt som endrer noe, går etter tur, så to svar aldri skriver over hverandre.
  const etter=f=>{const p=kø.then(f,f);kø=p.catch(()=>{});return p};
  const skriv=async o=>{if(!o.L.length&&!o.J&&o.ned&&!o.m)laas.slett(FIL);else{if(!await laas.kan())throw feil('kryptering');if(!await laas.lagre(FIL,JSON.stringify(o)))throw feil('lagre')}minne=o};
  // Det siden får. Aldri adressene.
  const vis=o=>JSON.stringify({K:[...o.L.map(x=>({id:x.id,n:x.n,t:x.t,...(x.f?{f:x.f}:{})})),...(o.J?[{id:'jobb',n:'Work',t:o.J.t,til:o.J.E.length?naar(o.J.E.at(-1)):0}]:[])],ned:o.ned,N:o.J?.N||{},E:[...o.L.flatMap(x=>x.E.map(e=>({...e,k:x.id}))),...(o.J?o.J.E.map(({u,s,...e})=>({...e,k:'jobb',s:s||'jobb'})):[])]});
  const spor=async u=>{
    let r,t;try{r=await hent(u)}catch{throw feil('nett')}if([401,403,404,410].includes(r.status))throw feil('borte');if(!r.ok)throw feil('svar');try{t=Buffer.from(await r.arrayBuffer()).toString('utf8')}catch{throw feil('nett')}
    const ut=les(t);if(!ut)throw feil('svar');return{navn:ut.navn,E:avtaler(ut,nå()-62*DOGN,nå()+400*DOGN)}};
  const kode=e=>/^KALENDER: (\w+)$/.exec(e.message)?.[1]||'svar';
  const ny=u=>etter(async()=>{u=String(u).trim();if(!G.test(u))throw feil('form');if(spiller())throw feil('spill');const o=await hentInn();if(o.L.some(x=>x.u===u))throw feil('finnes');if(o.L.length>=MAKS)throw feil('mange');if(!await laas.kan())throw feil('kryptering');const s=await spor(u);
    let i=1;while(o.L.some(x=>x.id==='g'+i))i++;await skriv({...o,L:[...o.L,{id:'g'+i,n:s.navn||'Google Calendar',u,t:nå(),E:s.E}]});return true});
  // Svikter én, beholder den avtalene sine, og de andre hentes likevel.
  const hentAlle=()=>etter(async()=>{const o=await hentInn();if(spiller())throw feil('spill');const L=[];for(const x of o.L)try{const s=await spor(x.u);L.push({id:x.id,n:x.n,u:x.u,t:nå(),E:s.E})}catch(e){L.push({...x,f:kode(e)})}if(L.length)await skriv({...o,L});return vis(minne)});
  const leggInn=async(f,m)=>{let t;try{if((await fs.promises.stat(f)).size>FILMAKS)throw feil('fil');t=await fs.promises.readFile(f,'utf8')}catch(e){throw/^KALENDER/.test(e.message)?e:feil('fil')}
    const ut=les(t);if(!ut)throw feil('fil');if(!/gatsoft/i.test(ut.prod))throw feil('ikkevakt');const N=vakter(ut);if(!N.length)throw feil('tom');const o=await hentInn(),r=flett(o.J?.E||[],N);for_=o.J;await skriv({...o,m,J:{E:r.E,t:nå(),N:merker(o.J?.E||[],r.E,N,o.J?.N,nå())}});const{E,...s}=r;return s};
  const velg=()=>etter(async()=>{const f=await d.velg();if(!f)return'';let m=nå();try{m=(await fs.promises.stat(f)).mtimeMs}catch{}return JSON.stringify(await leggInn(f,m))});
  // Bare filer som heter det MinGat kaller dem, også den første gangen. Det er på til du slår det av (Mathias 1.1.2027). Filen leses, og røres ellers ikke.
  const ned=()=>etter(async()=>{const o=await hentInn();if(!o.ned||spiller())return'';const D=d.nedlastinger();let N=[];try{N=(await fs.promises.readdir(D)).filter(n=>/^ShiftCalendar.*\.ics$/i.test(n))}catch{return''}let b=null;for(const n of N)try{const f=path.join(D,n),s=await fs.promises.stat(f);if(s.isFile()&&s.mtimeMs>o.m&&(!b||s.mtimeMs>b.m))b={f,m:s.mtimeMs}}catch{}
    if(!b)return'';try{return JSON.stringify(await leggInn(b.f,b.m))}catch(e){/* En fil som ikke kan leses, prøves ikke igjen hvert femte minutt. */if(['fil','ikkevakt','tom'].includes(kode(e)))await skriv({...minne,m:b.m});throw e}});
  const settNed=t=>etter(async()=>{const o=await hentInn();await skriv({...o,ned:t==='1'});return true});
  const bort=id=>etter(async()=>{if(id==='*'){for_=null;laas.slett(FIL);const o={...tom(),m:nå()};minne=o;/* Bare tidspunktet lagres, så vaktfilen som ligger i Nedlastinger, ikke kommer inn igjen. */try{if(await laas.kan())await laas.lagre(FIL,JSON.stringify(o))}catch{}return true}const o=await hentInn();if(id==='jobb'){for_=null;await skriv({...o,J:null,m:Math.max(o.m,nå())})}else await skriv({...o,L:o.L.filter(x=>x.id!==id)});return true});
  const angre=()=>etter(async()=>{const o=await hentInn();/* Tiden til filen (m) beholdes, ellers ville den samme filen blitt hentet inn igjen. */await skriv({...o,J:for_});for_=null;return true});
  // Vakter etter den siste dagen i filen, når du sier at de skal bort.
  const kort=t=>etter(async()=>{const o=await hentInn(),til=+t;if(o.J&&til>0)await skriv({...o,J:{...o.J,E:o.J.E.filter(x=>naar(x)<=til)}});return true});
  // Dagene du har sett merkene på.
  const sett=t=>etter(async()=>{const o=await hentInn(),D=t.split(',');if(!o.J?.N||!D.some(k=>Object.hasOwn(o.J.N,k)))return true;await skriv({...o,J:{...o.J,N:Object.fromEntries(Object.entries(o.J.N).filter(([k])=>!D.includes(k)))}});return true});
  return{LES:{'avtaler:':async()=>{await kø;return vis(await hentInn())},'avthent:':hentAlle,'avtvelg:':velg,'avtned:':ned},SKRIV:{'avtny:':ny,'avtbort:':bort,'avtsettned:':settNed,'avtangre:':angre,'avtkort:':kort,'avtsett:':sett}};
};
Object.assign(module.exports,{les,avtaler,vakter,flett,merker,gjenta});
