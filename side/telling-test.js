// Telles tiden riktig i utgangspunktet? Ferdige forløp med fasit sendes gjennom den samme veien som målingen: launcher før spillet, to spill samtidig, minimert, låst PC, dvale,
// klokka som stilles, midnatt, MAYA som starter midt i spillet, en travel PC, og et spill som kommer på listen etterpå. Alt er oppdiktet.
// Bruk: node telling-test.js. Bygg siden først.
process.env.TZ='Europe/Oslo';const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const mock=fs.readFileSync(path.join(__dirname,'test.js'),'utf8').replaceAll('\r\n','\n').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),FIL='~/AppData/Local/AltMulig/app/data.json';
const H=path.join(__dirname,`telling-test-${process.pid}.html`),h=fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),i=h.lastIndexOf('</script>');fs.writeFileSync(H,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i));
let ok=0,feil=0;const prov=(n,c,x)=>{c?ok++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,900))},nær=(a,b,s=.2)=>Math.abs((a||0)-b)<=s;
const S=n=>`C:\\S\\steamapps\\common\\${n}\\${n.toLowerCase()}.exe`;
const P={Alfa:['alfa',S('Alfa')],Beta:['beta',S('Beta')],Start:['AlfaLauncher','C:\\S\\steamapps\\common\\Alfa\\AlfaLauncher.exe'],Nett:['chrome','C:\\c\\chrome.exe'],Laas:['LockApp','C:\\Windows\\LockApp.exe'],Ingen:['',''],
  Kappa:['kappa64','D:\\Spill\\Kappa\\bin\\kappa64.exe','Kappa Application'],Hovedstart:['launcher_main','C:\\S\\steamapps\\common\\Gamma\\launcher_main.exe'],Rho:['RhoLauncher','D:\\X\\RhoLauncher.exe','Rho'],Krasj:['UnityCrashHandler64','C:\\S\\steamapps\\common\\Alfa\\UnityCrashHandler64.exe']};
// Oppdiktede filnavn, i Riot sin egen mappe og i en mappe du har valgt selv
const RG='C:\\Riot Games\\League of Legends\\',RE='D:\\Spill\\League of Legends\\';Object.assign(P,{LolK:['LeagueClientUx',RG+'LeagueClientUx.exe'],LolS:['League of Legends',RG+'Game\\League of Legends.exe'],NyK:['Testnavn',RG+'Testnavn.exe'],NyS:['Annetnavn',RG+'Game\\Annetnavn.exe'],EgS:['League of Legends',RE+'Game\\League of Legends.exe'],EgN:['Annetnavn',RE+'Game\\Annetnavn.exe','Ukjent']});
const BIBL={alfa:{b:'Steam',id:'77',n:'Alfa',d:'C:\\S\\steamapps\\common\\Alfa',gb:1,s:'ok'},kappa:{b:'Epic',id:'a:b:c',n:'Kappa',d:'D:\\Spill\\Kappa',gb:1,s:'ok'}};
// Steg: {f: foran, w: åpne vinduer, s: sekunder}, {sov}, {klokke: sekunder klokka stilles}, {travel: sekunder uten måling, PC-en våken}, {bib: liste}, {kjent: sti}
const KJOR=`(function(steg,t0,P){let ekte=t0,av=0,b=1000,nr=0;store.apps={};store.samme={};store.days={};store.sess=[];store.pc=[];BIB=[];EGNE=[];KJENT.clear();last=0;forrige=null;cur=null;loggSist=0;LOGGSETT.clear();
 for(const g of steg){if(g.klokke){av+=g.klokke*1e3;continue}if(g.sov){ekte+=g.sov*1e3;continue}if(g.travel){ekte+=g.travel*1e3-5e3;b+=g.travel-5;continue}if(g.bib){bibSett(g.bib);continue}if(g.kjent){KJENT.add(g.kjent);continue}
  for(let s=0;s<g.s;s+=5){ekte+=5e3;b+=5;const x=P[g.f],nå=ekte+av;seen({k:'t',n:x[0],p:x[1],d:x[2]||'',t:'',i:0,b},nå);if(nr++%3===0){VINDU=new Set((g.w||[g.f]).map(w=>P[w][0].toLowerCase()));loggApne(VINDU,nå)}}}
 const a={},aap={};for(const k in store.days){const d=store.days[k];for(const n in d.a)(a[n]||={})[k]=d.a[n];for(const n in d.aap||{})for(let i=0;i<d.aap[n].length;i+=2)aap[n]=(aap[n]||0)+(d.aap[n][i+1]-d.aap[n][i])/60}
 return{a,aap,o:store.sess.map(x=>[x.n,x.m,x.s,x.e]),apnet:store.days[Object.keys(store.days)[0]]?.o||{},siden:aapentSiden('Beta',ekte+av),slutt:ekte+av,bib:bibliotek().map(x=>[x.n,x.m,x.min]),c:Object.fromEntries(Object.keys(store.apps).map(n=>[n,catOf(n)]))}})`;
const T='2026-12-29T20:00',sum=x=>Object.values(x||{}).reduce((a,b)=>a+b,0),AB=['Alfa','Beta'];
const FORLOP=[
 ['launcheren først, så spillet',T,[{bib:[BIBL.alfa]},{f:'Start',s:300},{f:'Alfa',s:1200}],r=>[['bare spillet får spilletid',nær(sum(r.a.Alfa),20)&&r.o.length===1],['ett kort i Library, med tiden fra spillet',r.bib.length===1&&r.bib[0][1]==='Alfa'&&nær(r.bib[0][2],20)]]],
 ['bare launcheren er åpnet',T,[{bib:[BIBL.alfa]},{f:'Start',s:300}],r=>[['spillet er ikke spilt',r.bib.length===1&&!r.bib[0][2]&&!r.o.length]]],
 ['et startvindu som heter launcher_main',T,[{f:'Hovedstart',s:600}],r=>[['er ikke spilletid',!r.o.length&&!Object.values(r.c).includes('Spill')]]],
 ['et startvindu Windows kjenner som spill',T,[{kjent:P.Rho[1].toLowerCase()},{f:'Rho',s:600}],r=>[['er ikke spilletid',!r.o.length]]],
 ['spillet får et nytt vindu (krasjmelding)',T,[{f:'Alfa',s:600},{f:'Krasj',s:60},{f:'Alfa',s:600}],r=>[['krasjvinduet er ikke spilletid',nær(sum(r.a.Alfa),20)&&r.o.length===1]]],
 ['to spill samtidig',T,[{f:'Alfa',s:900,w:AB},{f:'Beta',s:900,w:AB},{f:'Alfa',s:900,w:AB}],r=>[['bare det som er foran får spilletid',nær(sum(r.a.Alfa),30)&&nær(sum(r.a.Beta),15)],['begge er åpne',nær(r.aap.Alfa,45,.5)&&nær(r.aap.Beta,30,.5)]]],
 ['minimert i 20 minutter',T,[{f:'Alfa',s:900},{f:'Nett',s:1200,w:['Alfa','Nett']},{f:'Alfa',s:900}],r=>[['minimert er åpent, ikke spilt',nær(sum(r.a.Alfa),30)&&nær(r.aap.Alfa,50,.5)&&r.o.length===2]]],
 ['PC-en låst i åtte timer',T,[{f:'Alfa',s:900},{f:'Laas',s:60,w:['Alfa']},{f:'Ingen',s:28800,w:['Alfa']},{f:'Alfa',s:900}],r=>[['låst er ikke spilt',nær(sum(r.a.Alfa),30)&&r.o.length===2]]],
 ['dvale i åtte timer med spillet foran',T,[{f:'Alfa',s:900},{sov:28800},{f:'Alfa',s:900}],r=>[['dvale er verken spilt eller åpent',nær(sum(r.a.Alfa),30)&&nær(r.aap.Alfa,30,.5)&&r.o.length===2]]],
 ['dvale i fire minutter, et annet spill bak',T,[{f:'Beta',s:300},{f:'Alfa',s:600,w:AB},{sov:240},{f:'Alfa',s:600,w:AB}],r=>[['dvale er ikke åpen tid for spillet bak',nær(r.aap.Beta,25,.6),r.aap]]],
 ['klokka to timer tilbake',T,[{f:'Alfa',s:3600},{klokke:-7200},{f:'Alfa',s:3600}],r=>[['tiden stemmer',nær(sum(r.a.Alfa),120)]]],
 ['klokka to timer fram',T,[{f:'Alfa',s:3600},{klokke:7200},{f:'Alfa',s:3600}],r=>[['tiden stemmer',nær(sum(r.a.Alfa),120)]]],
 ['Windows retter klokka 30 sekunder tilbake',T,[{f:'Alfa',s:3600},{klokke:-30},{f:'Alfa',s:3600}],r=>[['tiden stemmer',nær(sum(r.a.Alfa),120)],['det er fortsatt én økt',r.o.length===1&&r.o[0][3]>=r.o[0][2]&&nær(r.o[0][1],120)]]],
 ['midnatt på nyttårsaften','2026-12-31T23:30',[{f:'Alfa',s:3600}],r=>[['30 minutter på hver dag, én økt',nær(r.a.Alfa?.['2026-12-31'],30)&&nær(r.a.Alfa?.['2027-01-01'],30)&&r.o.length===1]]],
 ['MAYA starter mens spillet går',T,[{f:'Alfa',s:1800}],r=>[['bare den første målingen mangler',nær(sum(r.a.Alfa),30,.1)]]],
 ['PC-en er for travel til å måle i fire minutter',T,[{f:'Beta',s:600},{f:'Alfa',s:600,w:AB},{travel:240},{f:'Alfa',s:600,w:AB}],r=>[['spillet foran får hele tiden',nær(sum(r.a.Alfa),24)],['spillet bak var åpent hele tiden',nær(r.aap.Beta,34,.6),r.aap],['det er ikke åpnet på nytt',sum(r.apnet.Beta)<=1&&nær((r.slutt-r.siden)/6e4,34,.6),[r.apnet,r.siden]]]],
 ['et spill fra Epic i en egen mappe',T,[{bib:[BIBL.kappa]},{f:'Kappa',s:1200}],r=>[['er et spill, med økt og navnet fra butikken',r.c.Kappa==='Spill'&&r.o.length===1&&nær(r.o[0][1],20)&&r.bib.length===1]]],
 ['spillet kommer på listen midt i økta',T,[{f:'Kappa',s:600},{bib:[BIBL.kappa]},{f:'Kappa',s:600}],r=>[['hele økta er med, på det samme navnet',r.o.length===1&&nær(r.o[0][1],20)&&r.bib.length===1&&nær(r.bib[0][2],20)]]],
 ['spillet kommer på listen etter at det er lukket',T,[{f:'Kappa',s:1200},{f:'Nett',s:60},{bib:[BIBL.kappa]}],r=>[['økta fra før er med',r.o.length===1&&nær(r.o[0][1],20)]]],
 ['League får nye filnavn',T,[{f:'LolK',s:600},{f:'LolS',s:1200,w:['LolK','LolS']},{f:'NyK',s:600},{f:'NyS',s:1200,w:['NyK','NyS']}],r=>[['alt står på League, i én økt',nær(sum(r.a['League of Legends']),60)&&Object.keys(r.a).length===1&&r.o.length===1&&r.bib.length===1],['åpen tid går også videre',nær(r.aap['League of Legends'],60,.6)]]],
 ['klienten til League forsvinner, og spillet ligger i en egen mappe',T,[{f:'EgS',s:1200},{f:'EgN',s:1200}],r=>[['alt står på League, i én økt',nær(sum(r.a['League of Legends']),40)&&Object.keys(r.a).length===1&&r.o.length===1],['åpen tid går også videre',nær(r.aap['League of Legends'],40,.6)]]]
];
(async()=>{const b=await chromium.launch();try{const p=await(await b.newContext({timezoneId:'Europe/Oslo',locale:'en-GB'})).newPage();await p.clock.install({time:new Date(T)});
 await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify({v:1,own:1,imported:true,hide:[],off:false,links:[],apps:{},days:{},sess:[]})})})`);await p.goto(pathToFileURL(H).href);
 for(let i=0;i<80&&!await p.evaluate(()=>INNE('!!(store&&loaded)')).catch(()=>0);i++)await p.clock.runFor(200);
 for(const[navn,t,steg,sjekk]of FORLOP){const r=await p.evaluate(([k,s,t,P])=>INNE(`${k}(${s},${t},${P})`),[KJOR,JSON.stringify(steg),+new Date(t),JSON.stringify(P)]);for(const[n,c,x]of sjekk(r))prov(`${navn}: ${n}`,c,x||{a:r.a,aap:r.aap,o:r.o.length,bib:r.bib,c:r.c})}
}finally{await b.close();fs.rmSync(H,{force:true})}console.log(ok,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
