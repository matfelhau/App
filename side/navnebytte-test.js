// Spill som bytter navn, slås sammen, angres, startes på nytt og slettes, i 5000 tilfeldige runder: minuttene stemmer, og ingenting peker på et navn som er borte. Skrevet av Codex 2.1.2027, tilpasset av Claude.
// Sier den «Nye felt må undersøkes», ser du om feltet har spillnavn. Har det det, må flyttSpill flytte det. Så legges feltet i vurdert.
// Kjør: node side/navnebytte-test.js. Ren Node. Bare kildekode leses fra disk.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const les=f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8').replaceAll('\r','');
function del(f,a,b='\n'){
  const s=les(f)+'\n',i=s.indexOf(a),j=s.indexOf(b,i+a.length);
  assert(i>=0&&j>i,f+' '+a);return s.slice(i,j);
}
const fn=(f,n)=>del(f,'function '+n+'(','\n}')+'\n}';
const last=del('lagring','async function load()', '// Den første hele');
const nå=Date.UTC(2026,10,20,12);
class Klokke extends Date{constructor(...a){super(...(a.length?a:[nå]))}static now(){return nå}}
// Tilleggsmoduler uten data i prøven og tjenester utenfor minnet.
const uten=new Set('endrNavnBytt endrFlyttet endrSlett bibGlemTid krigFlytt krPrisBytt fiBytt oqSend draw save say vsPaa vsAv mkSaldo utfSlett bossSlett krSlett fnSlett inSlett ulSlett syvSlett drnSlett ksSlett vaSlett fiSlett musSlett laSlett plSlett stmSlett prøvAngre kopier reddDekning ksRens bibHent spsRydd oktMangler osmStart prLes sistInn klarStart look verdenStart osmRens osmStart setTimeout clearTimeout'.split(' '));
for(const [n] of last.matchAll(/\brensk\w+/g))if(!['renskBibliotek','renskKo','renskKo2'].includes(n))uten.add(n);
const kode=[
  les('sammen'),del('bibliotek','const liktM='),del('bibliotek','const navnene='),
  fn('bibliotek','renskBibliotek'),del('start','const EN='),
  fn('oktsamle','osmRens'),  del('ko','const foer='),fn('ko','renskKo'),del('steamtimer','const haand='),
  fn('kodel','renskKo2'),del('kodel','const koQ='),fn('kodel','koSammen'),
  del('innst','function tilMed(','// Sletting beholder'),fn('innst','slettMaalt'),
  del('logg','const loggObj='),fn('logg','loggSlaaI'),fn('logg','loggFlytt'),
  del('logg','const loggSlett='),fn('pcbruk','pbFlytt'),fn('aardata','adFlytt'),
  del('aardata','function adSlett('),fn('boss','bossFlytt'),
  del('challenges','function nyttSpillnavn('),fn('kortmer','kortMerNavn'),
  ...Object.entries({penger:'pzFlytt',gacha:'gqFlytt',topptall:'tpBytt',varselstopp:'vsBytt',mesterskap:'mesterNavn',dagrunde:'drnListe'}).map(([f,n])=>del(f,'const '+n+'=')),
  ...Object.entries({dagrunde:'drnNavn',spillgraf:'sgFlytt',klipp:'oqBytt',fond:'fnNavn',borskurs:'bkNavn',indeks:'inBytt',ligamer:'cupNavn',ligsyv:'syvNavn',regelkjop:'krBytt',utbytte:'utbNavn',utflogg:'ulBytt'}).map(([f,n])=>del(f,'function '+n+'(')),
  del('lagring','const tolk='),del('lagring','const erObj='),del('lagring','const helOkt='),
  del('lagring','const feltGrupper=','const feltNavn='),del('lagring','const feltForm='),del('lagring','const feltUtenBytte='),del('lagring','const feltTyper=new Map([','const feltNavn=').split('\nfunction ')[0],del('lagring','function tryggId('),last
].join('\n');
function miljø(){
  let store,undone,cur,loaded,lesFeil,lesNeste,demo,perf,info,ais,last,fil;
  const has=Object.hasOwn,add=L=>L.reduce((a,b)=>a+b,0),visX=x=>x.n,mkSplitt=f=>f(),
    krig={slett:()=>{}},mxBorte=()=>[],utfNavn=x=>x,VERKTOY=new Set,dekDato=()=>true,
    FILE='data',DIR='',desk={fs:{writeFile:async()=>{},readFile:async f=>f===FILE?fil:'null'}},bilKlar=true,
    litenLes=(t,d)=>d,lesFil=async()=>null,kopiLaas=()=>'',KOPIER=['kopi'],kopiSammen=()=>null,
    feltRedd=()=>({}),feltSkadet=()=>[],helFil=d=>Object.values(d.days).every(helDag)&&d.sess.every(helOkt),
    harLive=()=>false,fresh=()=>({links:[],hide:[]}),NAVN={},GAMES={},PCL=[],$=()=>({}),starting=false,grunn=e=>{throw e};
  const spill=n=>({id:n,n,m:n,k:[]});
  return {sett:s=>store=s,hent:()=>store,likt,navn:n=>navnene(spill(n)),felt:[...feltSlag.keys()],
    bytt:(g,n)=>angreNavn(store,[g],n,()=>flyttSpill(store,g,n)),
    slå:(g,n)=>{slaaSammen(spill(g),spill(n));return undone},
    slett:g=>slettMaalt(store,[g]),start:async()=>{fil=JSON.stringify(store);loaded=false;await load();if(!loaded)throw Error('load')}
  };
}
const app=new Function('Date',...uten,'"use strict";\n'+kode+'\n'+miljø.toString().slice('function miljø(){'.length,-1))(Klokke,...[...uten].map(()=>()=>{}));

const A="Måne's™",B='Solbris',C='Fjellvind',dato='2026-11-20';
let frø=20270102;
const velg=L=>L[((frø=(Math.imul(frø,1664525)+1013904223)>>>0)>>>8)%L.length];
function lag(){
  const L=[A,B,C,'Nordlys','Elveløp'],kart=f=>Object.fromEntries(L.map((n,i)=>[n,f(i,n)]));
  const a=kart(()=>velg([2,7,11,16])),h=Array(24).fill(0);
  h[12]=Object.values(a).reduce((x,y)=>x+y);
  return {imported:true,links:[],hide:[],apps:kart(i=>({c:'Spill',sf:i,bid:['id'+i]})),
    days:{[dato]:{a,h,t:kart((i,n)=>({12:a[n]})),mp:{...a},mic:{...a},cam:{...a},o:kart(()=>({12:1})),v:{...a},
      kl:kart(i=>[1,2,3,4,[i]]),fs:kart(()=>[1,2,3,4,5]),l:kart(()=>[1,2,3,4,5,6,7]),
      f:kart(i=>[100*i,100*i+5]),aap:kart(i=>[10*i,10*i+5]),px:{r:[A,2]}}},
    sess:L.map((n,i)=>({n,s:nå+i*36e5,e:nå+i*36e5+a[n]*6e4,m:a[n],ap:{[n]:1}})),
    foer:kart(i=>10+i),egne:L.slice(),korden:L.slice(),kskjul:[A],mesterSett:[B],ikkespor:[],
    sider:kart(i=>({lenker:[{u:'lenke'+i}]})),merker:kart(i=>i+1),
    egettall:L.map(n=>({hva:'a:'+n})),linjetall:L.map(n=>'t|a:'+n+'|1'),topptall:L.map(n=>'g:'+n),
    penger:{kj:L.map(n=>({n}))},grafer:[{n:L.slice(),an:[A],f:kart(()=>1)}],
    opptak:{psek:kart(()=>10)},fantasy:{lag:L.slice(),neste:[A],hist:[{L:[A,B]}]}};
}
// Kildene i samme er historiske. Mål og også ukjente nøstede felt må peke på levende spill.
function spor(s,kjente){
  const aktive=new Set(Object.keys(s.apps)),utgått=[...kjente].filter(n=>!aktive.has(n));
  function sjekk(x,sti){
    if(typeof x==='string'){
      for(const g of utgått)if(x===g||x.endsWith(':'+g)||x.includes(':'+g+'|'))throw Error(sti+' peker på '+g);
    }else if(x&&typeof x==='object')for(const [k,v] of Object.entries(x)){
      if(sti!=='store.samme')sjekk(k,sti+'.'+k);
      sjekk(v,sti+'.'+k);
    }
  }
  sjekk(s,'store');
  for(const n of Object.values(s.samme||{}))assert(aktive.has(n),n);
}
// Stopp også når lagringen får et felt som ennå ikke finnes i prøvedata.
const vurdert=new Set([
  'oktfra oppe v fra ailest ailogg2 ailogg3 ailogg4 ailogg5 ailogg6 ailogg7 ailogg8 ailoggT avT away diskkopiT hjorne lyrside morktTil sbkol sbsett slippT storetall tilbake tilbakeNr tilbakeM tilbakeT',
  'avSagt brikke faner gjem imported kalvanlig linje lstetter lyttav moslutt musikk off oktpc prnei ringav sbuten skyteam spklar steamnei tastspill vanlige snarny',
  'aisyn aivis dagfest diskkopi farge idepanel kmnd kortsort kosort lagvis meny mestkol morktV pcti ramme ringmaya tast tekst theme tidsform tidstor utg',
  'ktall varselav linjetall topptall mesterSett aistille alltid butikkerAv egne festet fold gratisnei gratissett hentet hide ikkespor kalskjul ko kopidisk korden kskjul menyrekke naaNei pausedag rekkepause skjulte slettdisk slippnei spurt steam topp',
  'aistopp diskforr diskmer egettall fullfort grafer hyller jaktmer koer links lister looks mcokt nettsted par pass slipp syv typer varsler',
  'koaar pauser soner',
  'aipro aisam aibort aipause aivekk aisett aifor aigrense aislett aiunder bibdeler bibmeny bild bildeform bilder bildetype borte boss butikk cup dagrunde evdato fantasy foer gaa graf grok grp haand itide jakt klsett klspilt knr koder koi kopisjekk kosett krig ksett league ledig lengde ligpar mbytt medspill merke merker mestbort mester mnd mndvalg morkt musbild norge npregler nxt onsker oppsett opptak plan planlengde plannei sakrep samme serier sfarge sgtall sider sjanger spilldag spillik spilltid steamda steamliste steamtype strom tfarge torn utf valg varsel varselMinne vgb',
  'aiforav gpunaa lestVenter oktrute rad',
  'endret talord sjegen kasett samle sptype',
  // Lister med flere navn i samme rad, eller navn som leses gjennom navnene() som hyllene og ukeplanen.
  'fastuke chatfast voksen settnei egnekom rpreise aisakc nsdel planfl spillkl fastuke',
  // Tall, og sjangeren etter id-en på Steam. Ingen spillnavn.
  'kasett samle sptype',
].join(' ').split(' '));
const ant={},feil=new Map();
function avvik(i,e){
  const grunn=e.message.includes('peker på')?e.message.split(' peker på')[0]:e.stack.split('\n').find(x=>x.includes(' at '));
  if(!feil.has(grunn))feil.set(grunn,{runde:i,feil:e});
}
async function runde(i){
  const s=app.sett(lag()),kjente=new Set(Object.keys(s.apps));
  let økter=structuredClone(s.sess),før={...s.foer},angre;
  function kontroller(){
    const t=app.hent(),d=t.days[dato],m={};
    for(const x of økter)m[x.n]=(m[x.n]||0)+x.m;
    assert.deepEqual(d.a,m);assert.deepEqual(d.mp,m);assert.deepEqual(t.foer,før);
    assert.deepEqual(d.t,Object.fromEntries(Object.entries(m).map(([n,v])=>[n,{12:v}])));
    assert.equal(d.h.reduce((a,b)=>a+b),økter.reduce((a,x)=>a+x.m,0));
    assert.equal(new Set(t.sess.map(x=>x.s)).size,økter.length);
    assert.deepEqual(t.sess,økter);spor(t,kjente);
  }
  async function steg(type,g,n){
    ant[type]=(ant[type]||0)+1;
    if(type==='Undo'){angre();angre=null}
    else if(type==='omstart'){angre=null;await app.start()}
    else if(type==='slett'){
      angre=null;app.slett(g);økter=økter.filter(x=>x.n!==g);delete før[g];
    }else{
      const gammel=structuredClone(app.hent()),O=structuredClone(økter),F={...før};
      kjente.add(n);
      const tilbake=type==='bytt'?app.bytt(g,n):app.slå(g,n);
      angre=()=>{tilbake();assert.deepEqual(app.hent(),gammel);økter=O;før=F};
      for(const x of økter)if(x.n===g){x.n=n;x.ap={[n]:1}}
      if(g!==n&&før[g]){før[n]=(før[n]||0)+før[g];delete før[g]}
      if(type==='slå'){
        assert(app.navn(n).includes(app.likt(g)));
        assert.equal(app.hent().sider[n].lenker.length,gammel.sider[n].lenker.length+gammel.sider[g].lenker.length);
      }
    }
    try{kontroller()}catch(e){avvik(i,e)}
  }
  if(i===0){
    s.apps[A].c='Ikke mål';s.ko=[A,B];s.alltid=[A,B];
    await steg('slå',A,B);assert.equal(s.apps[B].c,'Spill');assert.deepEqual(s.ko,[B]);
    await steg('slå',B,C);await steg('Undo');return;
  }
  if(i===1){
    await steg('bytt',A,'MÅNE’S');await steg('bytt','MÅNE’S',A);
    await steg('bytt',A,A);return;
  }
  if(i===2){await steg('slå',A,B);await steg('bytt',B,'Isvind');return}
  if(i===3){
    s.league={lag:[B],hist:[],ut:{[A]:dato}};
    await steg('slå',A,B);await steg('Undo');return;
  }
  for(let j=0;j<6;j++){
    const L=Object.keys(app.hent().apps),g=velg(L);
    const type=velg(['bytt','omstart',...(angre?['Undo']:[]),...(L.length>1?['slå']:[]),...(Object.keys(før).length?['slett']:[])]);
    await steg(type,type==='slett'?velg(Object.keys(før)):g,type==='slå'?velg(L.filter(x=>x!==g)):'Tåke'+j);
  }
}
(async()=>{
  assert.equal(app.likt(A),app.likt('MÅNE’S'));
  const s=app.sett(lag());s.nyttFelt=[{spill:A}];app.bytt(A,'Ny');
  assert.throws(()=>spor(s,[A]),/nyttFelt.*peker/);
  console.log('Fanget glemt spillnavn i nyttFelt[0].spill');
  assert.deepEqual(app.felt.filter(k=>!vurdert.has(k)),[],'Nye felt må undersøkes for spillnavn');
  for(let i=0;i<5004;i++)try{await runde(i)}catch(e){console.error('Runde',i,ant);throw e}
  console.log('5000 tilfeldige runder og 4 faste',ant);
  for(const f of feil.values())console.error('Runde',f.runde,f.feil);
  if(feil.size)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
