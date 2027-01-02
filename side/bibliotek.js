/* Alle spillene på ett sted: listene fra butikkene koblet sammen med det MAYA har målt. Settes inn foran start.js av build.py. */
// Hver oppføring fra måleskriptet: b=butikk, n=navn, d=mappe, id, gb, s=ok|venter|borte. Bare id-er i kjent form slipper gjennom.
let BIB=[],bibKlar=false;
// Verktøy som selges i spillbutikkene. De er ikke spill, om du ikke selv har valgt det.
const VERKTOY=new Set(['crosshairx','crosshairv2','wallpaperengine','losslessscaling','3dmark','soundpad','aseprite','blender','obsstudio','fpsmonitor','steamvr','vtubestudio','sharemouse','displayfusion','borderlessgaming','steamworkscommonredistributables','vroidstudio','warudo','animaze','unityhub','sharex','fences','start11','voicemod','krita','godotengine','gamemaker','rpgmakermv','rpgmakermz','virtualdesktop','unrealengine','fpsvr','xsoverlay','ovrtoolkit','livelywallpaper']),erVerktoy=e=>VERKTOY.has(likt(e.n))||e.b==='Epic'&&/^(UE_\d|Unreal Engine)/i.test(e.n)||e.b==='Steam'&&/ (dedicated server|(original )?soundtrack|OST)$/i.test(e.n);
const BUTIKK={Steam:/^\d{1,20}$/,Epic:/^[\w.-]+:[\w.-]+:[\w.-]+$/,HoYoPlay:/^\w+$/,Xbox:/^[\w.-]+![\w.-]+$/};
// Er disken til et spill koblet fra, sier ikke Windows noe om spillet, for filene ligger på disken. Da beholdes det fra sist til disken er tilbake. Før diskene er kjent, beholdes alt som ligger på en disk ingen av de andre er på.
const diskFor=d=>/^[a-z]:/i.exec(d||'')?.[0].toLowerCase()||'',diskMangler=d=>!!diskFor(d)&&!!info?.disks?.length&&!info.disks.some(x=>String(x[0]).toLowerCase().startsWith(diskFor(d)));
const diskBehold=(gml,ny,nk)=>{const N=new Set(ny.map(nk)),P=new Set(ny.filter(e=>e.s!=='borte').map(e=>diskFor(e.d)));return gml.filter(e=>diskFor(e.d)&&!N.has(nk(e))&&!P.has(diskFor(e.d))&&(!info?.disks?.length||diskMangler(e.d)))};
// Mappene til verktøy og servere butikkene har, så de heller ikke telles som spill mens de er åpne. Deler de mappe med et spill, er det spillet som gjelder.
let bibVerktoy=[];const erVerktoyMappe=p=>!!p&&bibVerktoy.some(e=>iMappen(p,e.d));
let bibRaa=null,egRaa=null;const bibDisker=()=>{if(bibRaa)bibSett(bibRaa);if(egRaa)egneSett(...egRaa)}; // når diskene blir kjent
// Et spill som er flyttet, kan stå igjen på den gamle disken også. Da gjelder det som er klart.
function bibSett(L){const gml=BIB;BIB=L.filter(x=>x&&has(BUTIKK,x.b)&&BUTIKK[x.b].test(x.id)&&x.n&&!(erVerktoy({b:x.b,n:String(x.n)})&&!Object.keys(store.apps).some(n=>likt(n)===likt(String(x.n))&&catOf(n)==='Spill'))).map(x=>({b:x.b,n:butNavn(String(x.n),x.b),d:String(x.d||''),id:String(x.id),gb:+x.gb||0,s:['ok','venter'].includes(x.s)?x.s:'borte',...(+x.o>0?{o:+x.o}:{})})).map(x=>x.b==='Xbox'&&/^minecraft( launcher)?$/i.test(x.n)?{...x,n:'Minecraft'}:x);BIB.push(...diskBehold(gml,BIB,e=>e.b+':'+e.id).map(e=>({...e,s:'borte'})));{const M=new Map,nr=e=>['ok','venter','borte'].indexOf(e.s);for(const e of BIB){const f=M.get(bibId(e));if(!f||nr(e)<nr(f))M.set(bibId(e),e)}BIB=[...M.values()]}bibVerktoy=L.filter(x=>x?.d&&typeof x.n==='string'&&has(BUTIKK,x.b)&&erVerktoy(x)&&!/ (soundtrack|OST)$/i.test(x.n)&&!BIB.some(e=>e.d&&(iMappen(e.d+'\\',x.d)||iMappen(x.d+'\\',e.d))));bibKlar=true;bibBlittSpill();bibHuskId();huskSett();try{localStorage.setItem('altmulig-spill',JSON.stringify(BIB))}catch{}}
// De samme navnene spørres om mange tusen ganger for hver tegning, så svarene huskes.
const liktM=new Map,likt=n=>{let l=liktM.get(n);if(l===undefined){l=n.toLowerCase().replace(/[™®©]/g,'').replace(/[^\p{L}\p{N}]+/gu,'');if(liktM.size>2e4)liktM.clear();liktM.set(n,l)}return l};
// Det du har valgt for et spill (skjult, bilde, butikk) lagres på det målte navnet uten tegn, og finnes igjen på alle navnene spillet har. Da tåler det at en butikk slås av.
const navnene=x=>[...new Set([x.m,x.n,...x.k.flatMap(e=>e.g?[e.n,...e.g]:[e.n]),...Object.keys(store.samme||{}).filter(n=>store.samme[n]===(x.m||x.n))].filter(Boolean).map(likt))],fastNavn=x=>likt(x.m||x.n),valgtFor=(o,x)=>{const k=navnene(x).find(k=>has(o||{},k));return k?o[k]:''};
function renskBibliotek(s){
  const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),tekst=(o,re)=>obj(o)?Object.fromEntries(Object.entries(o).filter(([,v])=>typeof v==='string'&&re.test(v))):{};
  // En dag uten innhold skal ikke stoppe resten.
  if(obj(s.days))for(const k in s.days){const d=s.days[k];if(!obj(d))delete s.days[k];else if(!obj(d.a))d.a={}}
  for(const k of['skjulte','butikkerAv','steam','festet','spurt','egne'])if(s[k]!==undefined)s[k]=Array.isArray(s[k])?s[k].filter(n=>typeof n==='string'&&n):[];
  if(s.spillik!==undefined)s.spillik=tekst(s.spillik,/^data:image\/png;base64,[\w+/]{1,40000}=*$/);if(s.sfarge!==undefined)s.sfarge=tekst(s.sfarge,/^(rod|gronn|blaa|lilla|gul|tur)$/);if(s.bildetype!==undefined)s.bildetype=tekst(s.bildetype,/^(banner|scene|staa)$/);if(s.bildeform!==undefined)s.bildeform=obj(s.bildeform)?Object.fromEntries(Object.entries(s.bildeform).filter(([,v])=>obj(v)).map(([k,v])=>[k,Object.fromEntries(['s','l','t'].filter(f=>Array.isArray(v[f])&&v[f].length===3&&v[f].every(Number.isFinite)).map(f=>[f,[Math.max(0,Math.min(100,v[f][0])),Math.max(0,Math.min(100,v[f][1])),Math.max(1,Math.min(4,v[f][2]))]]))])):{};
  if(obj(s.apps))for(const n in s.apps){const a=s.apps[n];if(obj(a)&&a.c==='Spill'&&!a.u&&VERKTOY.has(likt(n)))a.c='Annet'}
  if(s.hyller!==undefined)s.hyller=renskHyller(s.hyller);if(s.voksen!==undefined)s.voksen=Array.isArray(s.voksen)?[...new Set(s.voksen.filter(n=>typeof n==='string'&&n))]:[];if(s.sgtall!==undefined)s.sgtall=renskSgtall(s.sgtall);if(s.mcokt!==undefined)s.mcokt=renskMcokt(s.mcokt);if(s.bibdeler!==undefined)s.bibdeler=renskDeler(s.bibdeler);if(s.bibmeny!==undefined)s.bibmeny=renskMeny(s.bibmeny);
  if(s.bilder!==undefined)s.bilder=tekst(s.bilder,/^spillbilde-\w+\.txt$/);if(s.samme!==undefined){s.samme=tekst(s.samme,/./);for(const k in s.samme)if(has(s.samme,s.samme[k]))delete s.samme[k]}if(s.butikk!==undefined)s.butikk=tekst(s.butikk,/^\w+$/);
}
// Ett kort per spill. Spillet kjennes igjen på mappen programmet ligger i, og på navnet når mappen ikke hjelper.
// Mens siden tegnes, brukes den samme listen hele veien (bibBuf i ko.js).
// Id-ene et målt spill har hatt i butikkene, lagres i store.apps[spill].bid. Da er det samme spillet også når butikken gir det nytt navn, eller det flyttes, avinstalleres og legges inn igjen.
const bibId=e=>e.b+':'+e.id,bidAv=n=>Array.isArray(store.apps[n]?.bid)?store.apps[n].bid:[],bidKart=()=>{const M=new Map;for(const n in store.apps)for(const i of bidAv(n))if(!M.has(i))M.set(i,n);return M};
// Et spill som ble målt før listen fra butikkene kom, er et spill hele veien.
function bibBlittSpill(){
  if(!loaded||demo)return;for(const n in store.apps){const a=store.apps[n];if(a?.c!=='Annet'||a.u||!a.p||!BIB.some(e=>iMappen(a.p,e.d)))continue;if(whoProg({n:a.p.split('\\').pop().replace(/\.exe$/i,''),p:a.p})[1]==='Spill'){a.c='Spill';oktFraFoer(n);dirty=true}}
}
function bibHuskId(){
  if(!loaded||demo)return;for(const n in NETTSPILL)for(const f of['bid','p'])if(store.apps[n]?.[f]){delete store.apps[n][f];dirty=true}const M=bidKart();for(const x of bibLag())if(x.m&&has(store.apps,x.m)&&catOf(x.m)==='Spill')for(const e of x.k)if(e.b&&!M.has(bibId(e))){M.set(bibId(e),x.m);store.apps[x.m].bid=[...bidAv(x.m),bibId(e)];dirty=true}
}
// Det målte navnet til spillet i en butikk: id-en først, så mappen, så navnet.
const iMappen=(p,d)=>{d=d.toLowerCase().replace(/\\+$/,'')+'\\';return d.length>4&&String(p||'').toLowerCase().startsWith(d)};
// Det målte programmet i mappen til et spill. Startvinduet ligger i den samme mappen og måles ofte først, men er ikke spillet.
const bibIMappe=(S,f)=>S.find(n=>catOf(n)==='Spill'&&f(n))||S.find(n=>f(n)&&!FORAN.test(String(store.apps[n].p).split('\\').pop().replace(/\.exe$/i,'').toLowerCase()));
// K er navnene slik de slås opp: stiene med små bokstaver, og navnene uten tegn. De regnes ut én gang for hele listen.
const bibOppslag=S=>{const sti=[],navn=new Map;for(const n of S){const p=store.apps[n].p,l=spsNok(n);if(p&&!nettSp(n))sti.push([n,String(p).toLowerCase()]);if(!navn.has(l))navn.set(l,n)}return{sti,navn}};
const bibSti=(K,d)=>{d=d.toLowerCase().replace(/\\+$/,'')+'\\';if(d.length<5)return'';const T=K.sti.filter(q=>q[1].startsWith(d)).map(q=>q[0]);return T.length?bibIMappe(T,()=>true):''};
function bibMaalt(e,S,M,K){const al=spsFelles(e.n);return al!==e.n&&S.includes(al)?al:M.get(bibId(e))||bibSti(K,e.d)||K.navn.get(likt(al))||''}
// Alle spillene i butikkene med det målte navnet. Et spill som ligger i to butikker, er ett spill, også når bare den ene er spilt.
function bibMaalte(S){
  const M=bidKart(),K=bibOppslag(S),L=BIB.filter(e=>!(store.butikkerAv||[]).includes(e.b)).map(e=>[e,bibMaalt(e,S,M,K)]),N=new Map;for(const[e,m]of L)if(m&&!N.has(likt(e.n)))N.set(likt(e.n),m);
  return L.map(([e,m])=>[e,m||N.get(likt(e.n))||''])
}
// Et navn som ikke er målt før, i mappen til et spill som er det. Da fortsetter timene og øktene på det samme spillet.
function bibSamme(n,p){
  if(!BIB.some(e=>iMappen(p,e.d)))return;const m=bibMaalte(Object.keys(store.apps).filter(n=>store.apps[n])).find(([e])=>iMappen(p,e.d))?.[1];if(!m||m===n||!['Spill',HIDE].includes(catOf(m)))return;
  store.samme={...store.samme,[n]:m};const g=store.apps[m];if(!BIB.some(e=>e.s==='ok'&&iMappen(g.p,e.d)))g.p=p;dirty=true;
}
const bibliotek=()=>bibBuf?bibBuf.B||=bibLag():bibLag();
// Behold bare rå tall for avsluttede dager. En måling over midnatt kan
// fremdeles endre gårsdagen. Navn, kategorier og skjuling avgjøres etterpå.
let bibTidMinne=null;
// bibTidNr teller hver gang tid er rettet, så det som er husket fra øktene kan regnes på nytt.
let bibTidNr=0;
function bibGlemTid(){bibTidNr++;bibTidMinne=null;tdMin=haRMin=null}
function bibTider(){
  const {days,sess}=store,idag=key(dayAt(0)),igar=key(dayAt(1)),nå=Date.now();
  function legg(k,tid,sist){
    const a=days[k].a,t=+from(k);
    for(const n in a){const v=a[n];tid.set(n,(tid.get(n)||0)+v);if(v>=1&&!(sist.get(n)>=t))sist.set(n,t)}
  }
  let b=bibTidMinne;
  if(!b||b.days!==days||b.sess!==sess||b.ant!==sess.length||b.idag!==idag||nå<b.nå||nå>=b.neste){
    const tid=new Map,sist=new Map,okt=new Map;
    for(const k in days)if(k<igar)legg(k,tid,sist);
    // En pågående økt kan få ny slutt uten at lista vokser.
    let neste=Infinity;
    for(const x of sess)if(x.s>nå)neste=Math.min(neste,x.s);else if(!(okt.get(x.n)?.e>x.e))okt.set(x.n,x);
    b=bibTidMinne={days,sess,ant:sess.length,idag,nå,neste,tid,sist,okt};
  }
  const tid=new Map(b.tid),sist=new Map(b.sist);
  for(const k of [igar,idag])if(days[k])legg(k,tid,sist);
  for(const [n,x] of b.okt)sist.set(n,Math.max(sist.get(n)||0,x.e));
  return{tid,sist};
}
function bibLag(){
  const S=Object.keys(store.apps).filter(n=>n!==undefined&&store.apps[n]),{tid,sist}=bibTider(),G=new Map;
  for(const[e,m]of bibMaalte(S)){const al=spsFelles(e.n);if(m&&catOf(m)===HIDE)continue;
    const g=m?'m:'+m:'l:'+likt(al),x=G.get(g);if(x)x.k.push(e);else G.set(g,{n:al!==e.n?navnEkte(al):e.n,m,k:[e]})}
  for(const n of S)if(catOf(n)==='Spill'&&!G.has('m:'+n)&&(tid.get(n)||0)+foer(n)>=1){const a=fraStart(n);G.set('m:'+n,{n:navnEkte(n),m:n,k:a?[{b:'',n,d:'',id:a.id,gb:0,s:'ok'}]:[]})}
  // Spill som ikke kom fra noen butikk, men som er installert.
  const AV=BIB.filter(e=>(store.butikkerAv||[]).includes(e.b));for(const e of EGNE){const d=e.d.toLowerCase()+'\\';if(AV.some(k=>iMappen(d,k.d))||[...G.values()].some(x=>x.k.some(k=>k.d&&(d.startsWith(k.d.toLowerCase().replace(/\\+$/,'')+'\\')||k.d.toLowerCase().startsWith(d)))))continue;
    const al=spsFelles(e.n),l=egetNavn(al),m=al!==e.n&&S.includes(al)?al:bibIMappe(S,n=>String(store.apps[n].p||'').toLowerCase().startsWith(d))||S.find(n=>egetNavn(n)===l)||S.find(n=>spsNok(n)===likt(al))||'';if(m&&catOf(m)!=='Spill'&&(store.apps[m].u||catOf(m)===HIDE))continue;
    const g=m?'m:'+m:'l:'+likt(al),a=fraStart(m||al,e)||fraStart(e.n,e),k={b:'',n:e.n,...(e.g?{g:e.g}:{}),d:e.d,id:a?a.id:'',p:e.p,gb:0,s:e.v?'borte':'ok'},x=G.get(g);if(x){if(!x.k.length)x.k.push(k);else if(e.v&&x.k.every(q=>!q.b&&!q.d))x.k=[k]}else G.set(g,{n:navnEkte(m||al),m,k:[k]})}
  egneLag(G,S);
  return[...G].map(([id,x])=>{const ok=x.k.filter(e=>e.s==='ok'),p=String(store.apps[x.m]?.p||'').toLowerCase(),v=ok.find(e=>e.b===valgtFor(store.butikk,x))||ok.find(e=>e.d&&p.startsWith(e.d.toLowerCase()))||ok[0]||x.k.find(e=>e.s==='venter')||x.k[0]||null;return{...x,id,v,s:v?v.s:'ikke',gb:v?v.gb:0,min:(tid.get(x.m)||0)+(foer(x.m)||foer(x.n)),sist:sist.get(x.m)||0}});
}
const BIBSORT={lenge:(a,b)=>a.sist-b.sist||a.n.localeCompare(b.n,'en'),sist:(a,b)=>b.sist-a.sist||a.n.localeCompare(b.n,'en'),mest:(a,b)=>b.min-a.min||a.n.localeCompare(b.n,'en'),navn:(a,b)=>a.n.localeCompare(b.n,'en')};
// Kommandoen som starter spillet gjennom butikken. HoYoPlay kan ikke starte et spill utenfra, så der åpnes launcheren med spillet valgt (Mathias 1.1.2027), og Start trykkes for hånd. Et eldre skall ser bare den siste delen, og åpner HoYoPlay uten valg.
// Neverness to Everness må startes fra sin egen launcher, ellers blir det feil i spillet (Mathias 29.12.2026). Steam og Epic åpner launcheren selv. Ellers brukes snarveien, filen Windows kjenner, eller filen ytterst i mappen til spillet, og aldri spillfilen (htgame).
const erNte=n=>likt(n||'').endsWith('nevernesstoeverness'),NTELF=/\\nte(?:global)?launcher\.exe$/i,NTELN=/^(?:nte(?:global)?|(?:nte\W*)?neverness to everness)(?: ?launcher)?$/i;
const nteStart=e=>{const a=start.find(a=>NTELF.test(a.id))||start.find(a=>NTELN.test(a.n.trim())&&!/htgame\.exe$/i.test(a.id)&&!/^steam:|^com\.epic/i.test(a.id)),p=STIER.find(p=>NTELF.test(p)),r=/^([a-z]:\\.+?)\\Client\\WindowsNoEditor\\/i.exec(e.p||'')?.[1];return a?['explorer.exe',['shell:AppsFolder\\'+a.id]]:p||r?['explorer.exe',[p||r+'\\NTEGlobalLauncher.exe']]:null};
// Arknights skal også alltid åpne launcheren (Mathias 31.12.2026). Endfield har GRYPHLINK, som ligger to mapper over spillet, og det første Arknights har sin egen fra Yostar.
// Kommer spillet fra Steam eller Epic, åpner butikken launcheren selv. Finnes ikke launcheren, sier MAYA fra, og spillfilen startes aldri.
// Flere spill vil bare åpnes fra launcheren sin: MONGIL: STAR DIVE svarer «open the game through the launcher» (Mathias 2.1.2027), og NIKKE har launcheren i mappen ved siden av spillet. De andre i Library åpnes med snarveien sin, som før.
// [navnet på launcheren, programfilen, navnet i startmenyen, filen regnet ut fra mappen til spillet]
const LNKRAV={mongilstardive:['Netmarble Launcher',/\\netmarble launcher\.exe$/i,/^netmarble launcher$/i,p=>{const r=/^([a-z]:\\(?:.+?\\)?netmarble)\\/i.exec(p)?.[1];return r?r+'\\Netmarble Launcher\\Netmarble Launcher.exe':''}],nikke:['the NIKKE launcher',/\\nikke_launcher\.exe$/i,/^nikke launcher$/i,p=>{const r=/^(.+?)\\(?:nikke\\)?game\\nikke\.exe$/i.exec(p)?.[1];return r?r+'\\Launcher\\nikke_launcher.exe':''}]};
const lnKrav=n=>{const l=spsNok(n||'');return has(LNKRAV,l)?LNKRAV[l]:null},lnStart=e=>{const[,F,N,R]=lnKrav(e.n),a=start.find(a=>F.test(a.id))||start.find(a=>N.test(a.n.trim())),m=Object.values(store.apps).find(a=>a&&F.test(a.p||''))?.p,p=STIER.find(p=>F.test(p))||m||R(e.p||store.apps[spsMaalt(e.n)]?.p||(e.d||'')+'\\');return a?['explorer.exe',['shell:AppsFolder\\'+a.id]]:p?['explorer.exe',[p]]:null};
const ARKNAVN={arknightsendfield:'GRYPHLINK',endfield:'GRYPHLINK',arknights:'the Arknights launcher'},arkL=n=>has(ARKNAVN,likt(n||''))?ARKNAVN[likt(n)]:'',GRYPHLF=/\\gryphlink\\launcher\.exe$/i,ARKLF=/\\arknights[^\\]*launcher\.exe$/i;
const arkStart=e=>{const g=arkL(e.n)==='GRYPHLINK',F=g?GRYPHLF:ARKLF,a=start.find(a=>F.test(a.id))||g&&start.find(a=>/^gryphlink$/i.test(a.n.trim())&&!/endfield\.exe$/i.test(a.id)),d=e.p||(has(store.apps,e.n)&&store.apps[e.n].p)||(e.d||'')+'\\',r=g&&/^([a-z]:\\(?:.+\\)?gryphlink)\\games\\/i.exec(d)?.[1],p=STIER.find(p=>F.test(p))||(F.test(e.p||'')?e.p:'')||(r?r+'\\Launcher.exe':'');return a?['explorer.exe',['shell:AppsFolder\\'+a.id]]:p?['explorer.exe',[p]]:null};
// Launcheren der du selv trykker Start, eller tom når spillet åpnes rett.
const launcherFor=(x,e=x?.v)=>!e?'':e.b==='HoYoPlay'?'HoYoPlay':e.u?'':erNte(x.n)?'the NTE launcher':e.b?'':lnKrav(x.n)?.[0]||arkL(x.n);
function startKommando(e){
  if(!e||e.s!=='ok')return null;if(!e.b&&erNte(e.n))return nteStart(e);if(!e.b&&arkL(e.n))return arkStart(e);if(!e.b&&lnKrav(e.n))return lnStart(e);const app=id=>['explorer.exe',['shell:AppsFolder\\'+id]],url=u=>['rundll32.exe',['url.dll,FileProtocolHandler',u]];
  if(e.b==='Steam')return url('steam://rungameid/'+e.id);if(e.b==='Epic')return url(`com.epicgames.launcher://apps/${e.id.split(':').join('%3A')}?action=launch&silent=true`);
  if(!e.b&&!e.id)return e.p?['explorer.exe',[e.p]]:null;if(e.b==='Xbox'||!e.b)return app(e.id);const h=start.find(a=>/^hoyoplay$/i.test(a.n));if(!h)return null;const k=app(h.id);if(/^[a-z0-9]{2,12}_global$/.test(e.id||''))k[1].unshift('--game='+e.id);return k;
}
// Spill uten butikk startes med snarveien fra startmenyen, når den finnes.
// Snarveien kan ha et litt annet navn enn spillet. Da kjennes den igjen på at den peker inn i mappen til spillet.
const egetNavn=n=>likt(n).replace(/ii$/,'2');
// Startmenyen slås opp én gang per spill, så navnene i den regnes ut bare når den er ny.
let stNavnM=null;const stOpp=()=>{if(stNavnM?.L===start&&stNavnM.n===start.length)return stNavnM.M;const M=new Map;for(const a of start){const l=egetNavn(a.n);if(l&&!M.has(l))M.set(l,a)}stNavnM={L:start,n:start.length,M};return M};
const fraStart=(n,e)=>{const l=egetNavn(n);return l&&((n==='Minecraft'?start.find(a=>egetNavn(a.n)===l||/^minecraft launcher$/i.test(a.n)):stOpp().get(l))||e?.d&&start.find(a=>a.id.toLowerCase().startsWith(e.d.toLowerCase()+'\\')&&!HJELP.test(a.n.toLowerCase())))};
// Spill med egen installasjon, uten Steam, Epic, HoYoPlay eller Xbox: [{n: navn, d: mappen, p: programfilen, eller tom, v:1 når disken er koblet fra}]. Måleskriptet ser bare etter filene som viser at mappen er et spill laget med Unity eller Unreal, og åpner dem aldri.
let EGNE=[];
// Får spillet det kjente navnet, følger det gamle med (g). Det du har skjult, merket eller lagt på en hylle, kan ligge under det.
function egneSett(L,R=[],I=[]){
  const sti=/^[a-z]:\\[^"<>|?*]+$/i,ut=new Map,kjente=new Map(Object.values(GAMES).map(n=>[likt(n),n])),legg=(g0,d,p,v)=>{const n=spsNavn(g0);if(n!==g0)spsSkjul(g0,n);const l=egetNavn(n);if(!l||NOT.test(n)||erVerktoy({b:'',n})||/^(maya|altmulig)$/.test(l))return;const x=ut.get(l),g=[...new Set([...(x?.g||[]),...(g0===n?[]:[g0])])];if(!x||!x.p&&p)ut.set(l,{n,d,p,...(v?{v:1}:{}),...(g.length?{g}:{})});else if(g.length)x.g=g};
  for(const x of L){const p=String(x?.p||''),f=p.split('\\').pop().replace(/\.exe$/i,'');if(!sti.test(p)||HJELP.test(f.toLowerCase())||FORAN.test(f.toLowerCase()))continue;const w=who({n:f,p,d:String(x.n||'')});if(!w||!['Spill','Annet'].includes(w[1]))continue;
    KJENT.add(p.toLowerCase());legg(spsSti(w[0],p),p.slice(0,p.lastIndexOf('\\')),p)}
  for(const p of STIER){const f=p.split('\\').pop().replace(/\.exe$/i,'').toLowerCase();if(!sti.test(p)||HJELP.test(f)||FORAN.test(f)||/\\(steamapps|epic games|windowsapps|xboxgames)\\/i.test(p)||KJENT.has(p.toLowerCase())&&!has(GAMES,f)&&!FOLD.test(p))continue;const w=who({n:f,p});if(w?.[1]==='Spill')legg(w[0],p.slice(0,p.lastIndexOf('\\')),p)}
  for(const x of R){const d=String(x?.p||''),n=String(x?.n||'').trim(),f=FOLD.exec(d+'\\x\\');if(!sti.test(d)||!n)continue;const k=kjente.get(likt(n));if(x.u&&!diskMangler(d))continue;if(k||f&&!/launcher|client|connect|redist/i.test(n))legg(k||n,d,'',x.u)} // u: mappen finnes ikke
  // Spill der Windows bare vet navnet, for eksempel når det er launcheren som er installert. De står i Library med snarveien fra startmenyen.
  for(const n of I){const k=EGNEKJENT.get(likt(plNavn(n)));if(k)legg(k,'','')}
  const nye=[...ut.values()];EGNE=[...nye,...diskBehold(EGNE,nye.map(e=>({...e,s:e.v?'borte':'ok'})),e=>egetNavn(e.n)).map(e=>({...e,v:1}))];for(const e of EGNE)for(const n of Object.keys(store.apps)){const a=store.apps[n];if(a.c==='Annet'&&!a.u&&egetNavn(n)===egetNavn(e.n)){a.c='Spill';oktFraFoer(n);dirty=true}}
  try{localStorage.setItem('altmulig-egne',JSON.stringify(EGNE))}catch{}
}
// Siste kjente liste, så spillene er der med en gang appen åpnes og også når målingen er av.
function bibHent(){BIB=[];EGNE=[];bibKlar=false;START.clear();try{const L=JSON.parse(localStorage.getItem('altmulig-egne'));if(Array.isArray(L))EGNE=L.filter(e=>e&&typeof e.n==='string'&&e.n&&typeof e.d==='string'&&typeof e.p==='string').map(e=>{const n=spsNavn(e.n),g=[...new Set([...(Array.isArray(e.g)?e.g.filter(x=>typeof x==='string'&&x):[]),...(n===e.n?[]:[e.n])])],u={...e,n};delete u.g;return g.length?{...u,g}:u}).filter((e,i,A)=>!erVerktoy({b:'',n:e.n})&&A.findIndex(x=>likt(x.n)===likt(e.n))===i)}catch{}try{const L=JSON.parse(localStorage.getItem('altmulig-spill'));if(Array.isArray(L)&&L.length)bibSett(L)}catch{}}
