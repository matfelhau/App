// Alt du velger, skal være der etter omstart: hver kjente verdi går to ganger gjennom den ekte opprydningen ved oppstart (renskX i load). Skrevet av Codex 2.1.2027, utvidet av Claude.
// Kjør: node side/omstartvalg-test.js. Ingen bygget side, nettleser eller brukerfiler. Sier den «Nye felt uten eksempel», legger du et eksempel i øvrige, eller navnet i egne når feltet har sin egen prøve.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const les=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const filer=les('build.py').match(/^FILER='([^']+)'/m)[1].split(' ');
const kilde=Object.fromEntries(filer.map(f=>[f,les(f+'.js')]));
const load=kilde.lagring.split('async function load(){')[1];
const runde=load.slice(load.indexOf('const s={...fresh()'),load.indexOf('for(const g in NAVN)'));
assert.match(runde,/renskSnar\(s\)/);
const tom=()=>{},element=new Proxy(function(){},{get(t,k){
  if(k===Symbol.iterator)return [][Symbol.iterator].bind([]);
  if(k==='then')return tom;
  if(k===Symbol.toPrimitive)return ()=>'';
  return element
},apply(){return element},construct(){return element}});
class Klokke extends Date{
  static now(){return Date.UTC(2027,0,2,12)}
  constructor(...args){super(...(args.length?args:[Klokke.now()]))}
}
const miljø={Date:Klokke,URL,URLSearchParams,structuredClone,console,performance,
  document:element,navigator:{},location:{protocol:'app:',hash:'',search:''},history:element,
  innerWidth:1200,innerHeight:900,devicePixelRatio:1,screen:{width:1200,height:900},
  cancelAnimationFrame:tom,Image:element,Audio:element,CSS:element,TextEncoder,TextDecoder,
  localStorage:{getItem:()=>null,setItem:tom,removeItem:tom},sessionStorage:element,
  addEventListener:tom,matchMedia:()=>({matches:false,addEventListener:tom}),
  setTimeout:tom,clearTimeout:tom,setInterval:tom,clearInterval:tom,requestAnimationFrame:tom,
  ResizeObserver:element,IntersectionObserver:element,MutationObserver:element,
  NETTBILDER:{},NYBILDER:{},VLOGG:[]};
miljø.window=miljø;
// Stopp før tegning og tilkobling til skrivebordet. Behold deklarasjonene i byggerekkefølge.
const kode=filer.filter(f=>f!=='app').map(f=>f==='hendelser'
  ?kilde[f].split("document.fonts.load(")[0]:kilde[f]).join('\n');
const menyer=`INNFARGE,TEKST,TIDF,TIDS,KOL,TIMER24,BORTE,MFORMER,YLRAMME,TASTER,
  SFARGER,BDEL,BMRAD,ETNAAR,ETMOT,LTNAAR,TPFAST,TPTORN,FARGER,PCFARGE,
  KVALG,KRSORT,MBYTTE,AYVIS,LTVIS,APRIKON,NPSTED,NXKILDER,VTYPER,
  EV,EP,EL,eLov,GFV,GSTD,GTIL,TSORT,KTALL,OQSEK,OQTAST,OQBILDE,OQOKT,OQKVAL,OQSTED,OQSTR,OQPLASS,OQMODUS,
  TNBAR,TNSI,TNPAN,TESTAT,TEORD,TNPST`;
function start(k){
  return vm.runInNewContext("'use strict';\n"+k+'\n;({rens(d){'+runde+
    'return JSON.stringify(s)},feltSlag,'+menyer+'})',miljø,{timeout:5000});
}
// --uten-linje fjerner bare navnet i opprydningen i minnet. Neste kjøring leser originalen.
const uten=process.argv.includes('--uten-linje');
const prøveKode=uten?kode.replace("['timer','linje'].includes(s.kosort)","['timer'].includes(s.kosort)"):kode;
if(uten)assert.notEqual(prøveKode,kode,'Fant ikke listen i renskGaa');
const m=start(prøveKode);
const køMeny=kilde.ko.split("sel('kosort',")[1].split("'Order of the queue'")[0];
const køvalg=[...køMeny.matchAll(/\[['"]([^'"]+)['"],['"]/g)].map(x=>x[1]);
assert.ok(køvalg.includes('linje'));
const eksempler=[],keys=Object.keys,id=L=>L.map(x=>x[0]);
const serie=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const dag='2027-01-03',navn='Alfa',type={n:'Prøvetype',f:'ga'};
function prøv(d){eksempler.push(JSON.parse(JSON.stringify(d)))}
function valg(k,L){assert.ok(L.length,k);for(const v of L)prøv({[k]:v})}
const tema=['light','dark','system'];
const enkle={
  farge:id(m.INNFARGE),tekst:id(m.TEKST),theme:tema,morktV:tema,
  tidsform:keys(m.TIDF),tidstor:keys(m.TIDS),mestkol:keys(m.KOL),meny:keys(m.MFORMER),
  hjorne:serie(0,8),storetall:serie(85,120),ramme:id(m.YLRAMME),tast:['',...id(m.TASTER)],
  away:m.BORTE,sbkol:serie(3,6),kosort:køvalg,kmnd:['ruter'],kortsort:keys(m.KRSORT),
  aisyn:id(m.AYVIS).filter(Boolean),lagvis:keys(m.LTVIS),dagfest:[navn],
  oppe:[Klokke.now()],pcti:[dag],diskkopi:['D:'],idepanel:['https://claude.ai/project/example']
};
for(const [k,L] of Object.entries(enkle))valg(k,L);
for(const [k,t] of m.feltSlag){
  if(t==='ja')valg(k,['kalvanlig','lyttav','moslutt','sbuten','snarny'].includes(k)?[true]:[true,false]);
  if(t==='tall'&&!enkle[k])valg(k,k==='samle'?[0,15,30,60]:[1]);
}
for(const k of 'alltid egne festet fold gratisnei gratissett hentet hide ikkespor ko korden kskjul mesterSett menyrekke naaNei skjulte spurt steam topp varselav aistille butikkerAv'.split(' '))prøv({[k]:[navn]});
prøv({slippnei:['123']});
prøv({fastuke:{'3|alfa':{n:navn,d:3,s:dag,m:90,kl:1200,f:{[dag]:''}}}});prøv({rpreise:{'2027-01-01|2027-01-03':[dag]}});prøv({rpreise:{'2027-01-01|2027-01-03':[]}});prøv({aisakc:{'eier/lager#12':['c0123456789ab']}});prøv({sptype:{'892970':'Adventure'}});
for(const k of ['slettdisk','kopidisk'])prøv({[k]:['D:']});
for(const k of ['pausedag','rekkepause'])prøv({[k]:[dag]});
for(const k of ['fra','til'])for(const t of m.TIMER24)for(const paa of [true,false])
  prøv({morkt:{paa,fra:'20:00',til:'07:00',[k]:t}});
for(const v of m.BORTE)prøv({borte:{typer:{Spill:v},prog:{Alfa:v}}});
for(const orden of ['mest','min','az'])prøv({grp:{Alfa:{ord:'Test',orden}}});
for(const k of ['farge','theme','ramme','meny','hjorne','storetall'])for(const v of enkle[k])
  prøv({looks:[{navn:'Test',farge:'blue',theme:'dark',ramme:'maya',meny:'liste',hjorne:3,tall:100,kveld:true,[k==='storetall'?'tall':k]:v}]});
for(const f of id(m.FARGER))prøv({typer:[{...type,f}]});
for(const f of id(m.PCFARGE))prøv({typer:[type],tfarge:{[type.n]:f}});
for(const f of keys(m.SFARGER))prøv({sfarge:{Alfa:f}});
for(const v of ['banner','scene','staa'])prøv({bildetype:{Alfa:v}});
for(const k of keys(m.BDEL))prøv({bibdeler:{r:[k],f:[k],a:k==='rest'?[]:[k]}});
for(const k of keys(m.BMRAD))prøv({bibmeny:{r:[k],b:[k]}});
for(const k of id(m.KVALG))prøv({kalskjul:[k]});
for(const v of ['nei','om'])prøv({gaa:{Alfa:{v,t:1,n:navn}}});
for(const n of [2,3])prøv({planlengde:{'2027-1':n}});
prøv({spilldag:{[dag]:[navn]},spilltid:{[dag]:{Alfa:60}}});
prøv({ko:[navn,'Beta'],koer:[{id:'',n:'Test'},{id:'b',n:'Ny'}],koi:{alfa:{t:1,q:'b',par:'beta',l:1}}});
for(const k of keys(m.MBYTTE))for(const i of serie(0,4))prøv({mbytt:{Alfa:[i,k]}});
for(const k of id(m.NXKILDER))prøv({nxt:{av:[k],over:false,skjul:{Alfa:dag}}});
for(const k of id(m.VTYPER))for(const w of [false,true])prøv({varsel:{[k]:{m:!w,w}}});
for(const sted of keys(m.NPSTED))prøv({npregler:{sted,t:{},egne:[],av:{}}});
for(const i of keys(m.APRIKON))for(const f of serie(0,7))prøv({aipro:{test:{n:navn,i,f,p:1}}});
for(const mot of m.ETMOT)for(const naar of keys(m.ETNAAR))for(const plass of serie(0,7))
  prøv({egettall:[{plass,hva:'a:Alfa',naar,mot}]});
const tid=keys(m.LTNAAR).flatMap(n=>['','a:Alfa','c:Spill'].map(h=>'t|'+h+'|'+n));
for(const k of [...tid,'rekke','lengst','kort','stopp'])prøv({linjetall:[k]});
for(const k of [...tid,...m.TPFAST,...m.TPTORN,'g:Alfa'])prøv({topptall:[k]});
const graf={id:'a',navn,n:[navn],v:'t',p:'u',l:'12'};
for(const v of id(m.EV))for(const p of id(m.EP))for(const l of id(m.EL))
  if(m.eLov(p,l))prøv({grafer:[{...graf,v,p,l}]});
for(const [k,L] of Object.entries({st:['m','l'],se:['n','0'],de:['g','u','m'],kl:keys(m.GFV),f:[{Alfa:'#123abc'}],mk:[1],an:[['Beta']]}))
  for(const v of L)prøv({grafer:[{...graf,[k]:v}]});
for(const w of [true,false])for(const l of [true,false])prøv({par:[{id:'a',n:[navn,'Beta'],w,l}]});
for(const k of keys(m.KTALL))prøv({ktall:[k,...keys(m.KTALL).filter(x=>x!==k).slice(0,2)]});
for(const [k,L] of Object.entries({v:['k','s','l'],foer:[false,true],til:id(m.GTIL).map(x=>[x]),
  dager:serie(3,30),lin:[0,15,1440],to:['s','l'],sort:id(m.TSORT),strekk:[2,4,366],
  kv:['for','alle','etter'],uker:['s','d']}))for(const v of L)prøv({graf:{...m.GSTD,[k]:v}});
const opptak={paa:true};
for(const [k,L] of Object.entries({sek:m.OQSEK,tast:m.OQTAST,bildetast:m.OQBILDE,okttast:m.OQOKT,
  kval:m.OQKVAL,kamsted:m.OQSTED,kamstr:m.OQSTR}))for(const v of id(L))prøv({opptak:{...opptak,[k]:v}});
for(const [k,L] of Object.entries({psek:m.OQSEK,pkval:m.OQKVAL,spill:m.OQMODUS}))
  for(const v of id(L))prøv({opptak:{...opptak,[k]:{Alfa:v}}});
for(const plass of m.OQPLASS)prøv({opptak:{...opptak,plass}});
for(const k of ['okt','mik','discord','bilde','bareb'])prøv({opptak:{...opptak,[k]:true}});
// Nye brytere i endringshendelsen lagres under navnet etter «oq».
const brytere=kilde.klipp.match(/\^oq\(([^)]+)\)\$/);
assert.ok(brytere,'Finner ikke bryterne for opptak');
for(const k of brytere[1].split('|').filter(x=>/^\w+$/.test(x)))
  prøv({opptak:{...opptak,[k]:k!=='les'}});
// Det som settes rett i oqSett({navn: …}), for eksempel «Gachas in full». Et nytt navn må stå i renskOpptak.
const oqKjent=new Set('paa les sek tast bildetast okttast kval kamsted kamstr plass kampos disk kam ute spill psek pkval utatt rydd v'.split(' '));
// Ryddingen etter lesing er et objekt: {paa, v}, og v er det som beholdes.
for(const paa of [false,true])for(const v of ['k','kp','kpd','r'])prøv({opptak:{...opptak,rydd:{paa,v}}});
for(const f of Object.values(kilde))for(const [,o] of f.matchAll(/\boqSett\(\{([^}]*)\}/g))for(const [,k] of o.matchAll(/(?:^|,)(\w+):/g))
  if(!oqKjent.has(k))prøv({opptak:{...opptak,[k]:true}});
prøv({opptak:{paa:false,les:false,kam:'Test',kampos:[0.2,0.4,0.3],disk:'D:',ute:[navn]}});
const torn={av:{},naar:{},pan:{}};
for(const k of id([...m.TNBAR,...m.TNSI]))for(const v of [true,false])prøv({torn:{...torn,av:{[k]:v}}});
for(const k of id(m.TNBAR))for(const p of m.TNPST)prøv({torn:{...torn,naar:{v:2,[k]:p+'%'}}});
for(const k of id(m.TNPAN))for(const v of [true,false])prøv({torn:{...torn,pan:{[k]:v}}});
for(const status of id(m.TESTAT))for(const orden of id(m.TEORD))for(const dager of [90,365])
  prøv({torn:{...torn,status,orden,dager,timer:24}});
const fil='spillbilde-test.txt',dato='2027-01',bilde=[50,50,1],nå=Klokke.now();
const øvrige={
  links:[{n:navn,id:'a',g:'',u:'app:alfa'}],apps:{Alfa:{c:'Annet',navn:'Test'}},
  aibort:{test:nå},aisakc:{'me/town#31':['c0123456789ab']},aisam:{test:'prosjekt'},aislett:{x:nå},aiforav:1,
  soner:[[0,'UTC']],aiunder:{x123456abcdef:''},aifor:{til:dag,d:{}},
  aipause:{x123456abcdef:nå},aivekk:{x123456abcdef:nå},aisakc:{'eier/lager#1':['x123456abcdef']},nsdel:{[dag]:{Chrome:{GitHub:5}}},aisett:{x123456abcdef:nå},
  rad:[null,navn],oktrute:[navn],lestVenter:['alt'],gpunaa:[nå,12,5,'abc'],
  mester:{Alfa:[dag,'','','','']},steamda:{d:dag,m:{Alfa:2}},serier:{2027:[[navn,1,2,3]]},
  mcokt:[[nå,'a',navn,{},[]]],utf:{r:[],av:[]},varselMinne:{test:nå},
  varsler:[{id:'test',t:'feil',T:'Test',s:'',at:nå,l:false,a:1}],
  oppsett:{r:['test'],av:[],v:2},kopisjekk:{dag,svar:'ukjent'},
  onsker:{t:nå,l:[{s:'123',n:navn,d:dag,e:1,w:1,x:1,k:1,g:1,p:null,f:null,til:0,h:[]}]},
  bild:{'12345678901234567890':{n:navn,f:true}},bildeform:{Alfa:{s:bilde,l:bilde}},
  bilder:{Alfa:fil},butikk:{Alfa:'steam'},dagrunde:{u:[navn]},evdato:{t:{},l:[],f:{a:'b'}},
  rpreise:{'2026-12-20|2026-12-22':['2026-12-21']},aisakc:{'eier/lager#12':['c0123456789ab']},nsdel:{[dag]:{'Google Chrome':{GitHub:5}}},
  foer:{Alfa:60},haand:{Alfa:60},itide:{naar:'time',e:{a:nå}},lengde:{Alfa:5},
  fullfort:[{id:'a',n:navn,d:dag,k:10,m:60}],hyller:[{id:'a',n:navn,s:[navn]}],
  koaar:[[navn,dag]],kosett:{t:nå,g:[navn],d:{}},ledig:{Alfa:1},
  lister:[{id:'a',n:navn,s:[['Sang','Artist','Album',120]]}],medspill:{Test:[navn]},
  mestbort:{Alfa:'alltid',Beta:dag},mnd:{[dato]:{d:''}},mndvalg:{[dato]:navn},
  musbild:{'a|Test':{f:fil,u:bilde}},nettsted:[{n:'Eksempelside',fra:nå}],
  norge:{naer:true,maal:{n:navn,tur:1}},pc:[[1,2]],pauser:[[1,2]],plan:{2027:{1:navn}},
  plannei:{2027:[navn]},sakrep:{eldst:1,egne:[]},samme:{Beta:navn},sgtall:{Alfa:{0:'test'}},
  sider:{Alfa:{lenker:[]}},spillik:{Alfa:'data:image/png;base64,AAAA'},
  steamliste:{o:1,f:1,k:'1',t:nå},strom:{L:[['test','Test']],av:{test:true},ov:false,m:{}},
  vgb:{123:5},diskforr:[{d:'E:',T:nå}],penger:{kj:[],ab:[],val:'kr'}
};
for(const [k,v] of Object.entries(øvrige))prøv({[k]:v});
// Nyere felt, prøvd der utgaven har dem.
for(const [k,v] of Object.entries({talord:[navn],sjegen:{artist:'Pop'},voksen:['alfa'],settnei:['alfa|beta']}))if(m.feltSlag.has(k))prøv({[k]:v});
if(m.feltSlag.has('planfl'))prøv({planfl:{d:dag,f:{[dag]:{alfa:'2027-01-02'}}}});
if(m.feltSlag.has('spillkl'))prøv({spilldag:{[dag]:[navn]},spillkl:{[dag]:{alfa:1140}}});
prøv({diskkopi:'D:',diskmer:[{d:'E:',T:nå}]});
prøv({tekst:'l',theme:'dark'});
prøv({ringmaya:'https://claude.ai/project/exampletest'});
// Nye feltnavn skal ha et eksempel selv om både skriver og leser er nye.
// Resten er målinger, mellomlagring og egne formater med separat kontroll.
const egne=new Set('endret egnekom aivis utg aistopp jaktmer pass slipp syv aigrense boss cup fantasy grok jakt klsett klspilt knr koder krig ksett league ligpar merke merker sjanger steamtype valg'.split(' '));
const dekket=new Set(eksempler.flatMap(keys));
const ukjent=[...m.feltSlag.keys()].filter(k=>!dekket.has(k)&&!egne.has(k));
// Fang også nye skrivinger som mangler helt i feltGrupper.
const typer=les('felt-test.js').split('const typer={')[1].split('};')[0];
const andre=new Set([...typer.matchAll(/:\s*'([^']+)'/g)].flatMap(x=>x[1].split(' ')));
for(const [f,s] of Object.entries(kilde))for(const [i,l] of s.split('\n').entries()){
  if(l.trimStart().startsWith('//'))continue;
  for(const [,k] of l.matchAll(/\bstore\.(\w+)(?=[.[]|\s*(?:\?\?|\|\||[+-])?=(?![=>]))/g)){
    if(!dekket.has(k)&&!andre.has(k)&&!m.feltSlag.has(k)&&k!=='steampowered')
      ukjent.push(f+'.js:'+(i+1)+' '+k);
  }
}
const rens=(d,app=m)=>JSON.parse(app.rens(structuredClone(d)));
function behold(d,app=m){
  let s={days:{},snarny:true,...d};
  for(let i=1;i<=2;i++){
    s=rens(s,app);
    for(const k of keys(d))assert.deepEqual(s[k],d[k],k+' etter oppstart '+i+' med '+JSON.stringify(d));
  }
}
for(const [a,b] of [['Typer','Tfarge'],['Spilldag','Spilltid'],['Ko','Ko2'],['Navn','Opptak'],['Lytt','Sjanger']]){
  const i=runde.indexOf('rensk'+a+'(s)'),j=runde.indexOf('rensk'+b+'(s)');
  assert.ok(i>=0&&i<j,a+' skal komme før '+b);
}
const gammel=rens({days:{},tekst:'l'});
assert.equal(gammel.tekst,'l');
assert.equal(gammel.snarny,true);
assert.deepEqual(rens(gammel),gammel);
for(const k of ['farge','tekst','tast','ramme','sbkol','morkt','opptak','dagfest','skyteam']){
  const s=rens({days:{},[k]:[],kosort:'timer'});
  assert.ok(!Object.hasOwn(s,k),k);
  assert.equal(s.kosort,'timer');
  assert.deepEqual(rens(s),s);
}
assert.deepEqual(rens({days:{},opptak:{paa:true,sek:'30',mik:true}}).opptak,{paa:true,mik:true});
assert.deepEqual(rens({days:{},spilldag:{[dag]:null},spilltid:{[dag]:{Alfa:60}}}).spilltid,undefined);
const feil=[];
for(const d of eksempler)try{behold(d)}catch(e){feil.push(e.message)}
if(ukjent.length)feil.push('Nye felt uten eksempel: '+ukjent.join(', '));
if(feil.length)throw Error(feil.length+' feil\n'+feil.join('\n'));
console.log(eksempler.length,'eksempler,',dekket.size,'felt, to oppstarter hver');
