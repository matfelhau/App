// Prøver reglene som stopper tall som ikke kan stemme: hver regel med noe umulig og noe lovlig rett ved siden av. Alle navn, tall og datoer er funnet på. Kjør: node program/umuligetall-test.js
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),S=n=>require('./src/'+n),SD=S('sider.js')(),O=S('oppskrifter.js')(S('battlepass.js'));let ok=0,feil=0;
const j=JSON.stringify,sjekk=(n,b,m='')=>{b?ok++:feil++;console.log(b?'ok  ':'FEIL',n,b?'':typeof m==='string'?m:j(m))},lik=(n,a,b)=>sjekk(n,j(a)===j(b),a);
const T0=Date.UTC(2027,0,5,18),D=864e5,ROT=fs.mkdtempSync(path.join(os.tmpdir(),'umulig-')),G='Genshin Impact',SR='Honkai: Star Rail',N='Neverness to Everness',E='Arknights: Endfield',Z='Zenless Zone Zero',B='Brown Dust 2',W='Wuthering Waves',SS='StarSavior',SP='Silver Palace';
// Oppdiktede karakterer i navnelistene, med våpentype.
const GI={Testina:['Testina','Pyro','Bow',5],Odalinde:['Odalinde','Cryo','Sword',5],Kariella:['Kariella','Geo','Bow',4]};
// Ett opptak for hver dag, lagt i filer slik en eldre utgave lagret dem, og lest gjennom den ekte koden i leseopptak.js.
let nr=0;const app=(n,...dager)=>{const DIR=path.join(ROT,'p'+nr++),liste=[];dager.forEach((e,i)=>{if(!e)return;const id='okt'+String(i).padStart(4,'0'),s=T0+i*D,f=path.join(DIR,'opptak/sider',id+'.json');fs.mkdirSync(path.dirname(f),{recursive:true});
    fs.writeFileSync(f,j({v:1,n,type:'okt',s,l:600,e:e.map(([type,k,d,x],q)=>({t:10+q*10,til:12+q*10,type,k,d,n:3,sikker:true,...x}))}));fs.mkdirSync(path.join(DIR,'opptak/funn'),{recursive:true});fs.writeFileSync(path.join(DIR,'opptak/funn',id+'.json'),j({v:O.VERSJON,n,type:'okt',s,l:600,e:[]}));liste.push({id,n,type:'okt',s,l:600,f:__filename})});
  const L=S('leseopptak.js')({fs,path,DIR,crypto,kode:{},spawn(){},oppskrifter:O,opptak:{exe:'ff',klar:async()=>{},liste:()=>liste,logg(){},rydd:async()=>{}},sidejobb:S('sidejobb.js'),sider:SD,kampjobb:S('kampjobb.js'),kamper:S('kamper.js'),kontroll:S('kontroll.js'),ginavn:GI,ledig:async()=>true,gittOpp:()=>false}),les=k=>JSON.parse(L.LES[k]());
  return{DIR,sider:()=>les('lestsider:'),siste:()=>les('lestsiste:')[n]||{},kontroll:id=>les('lestkontroll:').find(x=>x.id===id).K,rett:(id,nr,v)=>L.SKRIV['lestkontrollrett:'](j({id,nr,v}))}};
const verdi=e=>e.d.niva??e.d.nivaer?.join('/')??e.d.v??e.d.igjen??e.d.pst??e.d.pluss??e.d.navn??e.d.hvem??e.d.dag??e.d.kjopt,ser=(n,...d)=>app(n,...d).sider().map(verdi).join(' '),vis=(navn,n,d,fasit)=>{const s=ser(n,...d);sjekk(navn,s===fasit,s+' og ikke '+fasit)};
const kar=(niva,maks,x={})=>['karakter','Testina',{niva,maks,...x}],rang=(k,v)=>['rang',k,{v}],val=(k,v)=>['valuta',k,{v}];

(async()=>{
  /* ---------- Ett funn alene ---------- */
  const dag=(k,v,tak,type='dag')=>[type,k,{v,tak}];
  for(const[n,k,tak]of[[G,'Commissions',4],[N,'Participation',100],[Z,'Engagement',400],['NIKKE','Daily Mission',100],[B,'Daily Mission',5],[W,'Activity',100],[SP,'City Roaming',100]]){vis(n+': dagens over 100 %',n,[[dag(k,tak*10,tak)]],'');vis(n+': dagens akkurat ferdig',n,[[dag(k,tak,tak)]],String(tak))}
  for(const[n,k,tak]of[[G,'Original Resin',200],[N,'Character Pixels',360],[E,'Sanity',300],[SP,'Vitality',240],[Z,'Battery Charge',240],[SS,'Willpower',240],[B,'Rice',90]])vis(n+': energien kan stå over taket',n,[[dag(k,tak+60,tak)]],String(tak+60));
  {const a=app(Z,[dag('Engagement',4000,400),dag('Battery Charge',301,240)]),s=a.siste();sjekk('Zenless: heller ikke på Gacha',!s.daglig&&s.energi?.v===301&&s.energi.sikker,s);const K=a.kontroll('okt0000');sjekk('Zenless: kontrollsiden sier at tallet ikke er sikkert, og viser det likevel',K.find(k=>k.felt==='dag'&&k.v===4000)?.sikker===false&&K.find(k=>k.v===301)?.sikker===true,K)}
  for(const t of['uke','oppdrag','pass','garanti','lager','samling']){vis(t+' over taket',N,[[[t,'Test',{v:71,tak:70}]]],'');vis(t+' på taket',N,[[[t,'Test',{v:70,tak:70}]]],'70')}
  vis('nivå over taket',B,[[kar(90,80)]],'');vis('nivå på taket',B,[[kar(80,80)]],'80');
  vis('utforsket mer enn alt',G,[[['utforsk','Test',{pst:101}]]],'');vis('utforsket alt',G,[[['utforsk','Test',{pst:100}]]],'100');
  for(const n of[N,E]){vis(n+': 8 av 80 mangler et siffer',n,[[kar(8,80)]],'');vis(n+': det laveste nivået etter en heving',n,[[kar(60,80)],[kar(60,70)].slice(1)],'60');vis(n+': nivå 1 av 20',n,[[kar(1,20)]],'1')}
  const ban=x=>['banner','Test Banner',{hvem:'Oda',...x}];for(const[n,x,y]of[[Z,{igjenDager:110},{igjenDager:42}],['NIKKE',{igjenDager:200},{igjenDager:20}],[SS,{igjenDager:100},{igjenDager:99}],[N,{igjenMin:135*1440},{igjenMin:35*1440}],[W,{igjenMin:210*1440},{igjenMin:21*1440}],[SP,{igjenMin:300*1440},{igjenMin:30*1440}]]){vis(n+': banneret varer for lenge',n,[[ban(x)]],'');vis(n+': banneret',n,[[ban(y)]],'Oda')}
  vis('den betalte rekken varer for lenge',N,[[['passkjop','Test',{kjopt:0,igjenMin:140*1440}]]],'');vis('den betalte rekken',N,[[['passkjop','Test',{kjopt:0,igjenMin:40*1440}]]],'0');
  vis('en dato som ikke finnes, og et årstall som er lest feil',B,[[ban({slutt:'2027-02-31'}),ban({slutt:'2037-01-20'})]],'');vis('et banner som slutter i neste måned, og et som er over',B,[[ban({slutt:'2027-02-20'}),ban({slutt:'2026-12-31'})]],'Oda Oda');
  vis('en karakter du fikk i fremtiden',G,[[['fikk','Testina',{dag:'2028-01-05'}]]],'');vis('en karakter du fikk i dag',G,[[['fikk','Testina',{dag:'2027-01-05'}]]],'2027-01-05');
  const vaap=(k,navn,x={})=>['vaapen',k,{navn,niva:90,maks:90,rang:1,...x}];vis('våpenet har navnet til en karakter',G,[[vaap('Testina','Odalinde')]],'');vis('våpenet har sitt eget navn',G,[[vaap('Testina','Odalinde’s Example')]],'90');

  /* ---------- Komma ---------- */
  {const x=(t,x,y,b,h)=>({t,p:.98,x,y,b,h}),gems=t=>SD.bilde(SD.finnSpill('NIKKE'),[x('Recruit',20,20,100,25),x(t,860,20,90,25)]).filter(e=>e.type==='valuta').map(e=>e.d.v).join();
    lik('komma på feil plass er ikke et tall',['12,34+','1,2345+','12,,345+'].map(gems),['','','']);lik('komma på rett plass, og uten komma',['12,345+','12345+','345+'].map(gems),['12345','12345','345'])}

  /* ---------- Det som aldri går ned ---------- */
  for(const[n,k]of[[G,'Adventure Rank'],[SR,'Trailblaze Level'],[N,'Hunter Level'],[E,'Authority Level'],[Z,'Inter-Knot Level'],[SP,'Crisis Level'],[SS,'Level'],[B,'Glupy Diner']]){vis(n+': nivået på kontoen mister et siffer',n,[[rang(k,42)],[rang(k,4)]],'42');vis(n+': nivået går opp',n,[[rang(k,42)],[rang(k,43)]],'42 43')}
  vis('Equilibrium Level får gå ned',SR,[[rang('Equilibrium Level',6)],[rang('Equilibrium Level',5)]],'6 5');
  for(const n of[G,SR,N,E,B]){vis(n+': nivået til en karakter går ned',n,[[kar(80,80)],[kar(70,80)]],'80');vis(n+': nivået går opp',n,[[kar(70,80)],[kar(80,80)]],'70 80');vis(n+': en annen karakter kan ha et lavere nivå',n,[[kar(80,80)],[['karakter','Kariella',{niva:20,maks:20}]]],'80 20')}
  vis('taket går ned',N,[[kar(60,70)],[kar(60,60)]],'60');vis('taket heves',N,[[kar(60,60)],[kar(60,70)]],'60 60');
  for(const n of[G,SR,E]){vis(n+': Constellation, Eidolon eller Potential går ned',n,[[['constellation','Testina',{v:3}]],[['constellation','Testina',{v:1}]]],'3');vis(n+': og opp',n,[[['constellation','Testina',{v:1}]],[['constellation','Testina',{v:3}]]],'1 3')}
  vis('en karakter med flere veier har ett tall for hver',SR,[[['constellation','Testina',{v:6,vei:'Harmony'}]],[['constellation','Testina',{v:1,vei:'The Hunt'}]]],'6 1');
  const tal=(...L)=>['talenter','Testina',{nivaer:L}];vis('et talent mister et siffer',G,[[tal(1,10,8)],[tal(1,1,8)]],'1/10/8');vis('Genshin: laget kan gi ett nivå til, og det kan gå bort',G,[[tal(10,10,8)],[tal(9,9,8)]],'10/10/8 9/9/8');vis('Genshin: men aldri på det tredje',G,[[tal(9,9,8)],[tal(9,9,7)]],'9/9/8');
  vis('Star Rail: et trace går ned',SR,[[tal(6,10,10,10)],[tal(6,10,9,10)]],'6/10/10/10');vis('Star Rail: et trace går opp',SR,[[tal(6,10,9,10)],[tal(6,10,10,10)]],'6/10/9/10 6/10/10/10');
  vis('samlingen i Data Bank går ned',SR,[[['samling','Characters',{v:45,tak:80}]],[['samling','Characters',{v:5,tak:80}]]],'45');vis('samlingen går opp',SR,[[['samling','Characters',{v:45,tak:80}]],[['samling','Characters',{v:46,tak:82}]]],'45 46');
  const eier=v=>['eier','Testina',{niva:v}],drakt=(k,v)=>['drakt',k,{pluss:v}];vis('Brown Dust 2: nivået i oversikten går ned',B,[[eier(100)],[eier(10)]],'100');vis('Brown Dust 2: og opp',B,[[eier(10)],[eier(100)]],'10 100');vis('Brown Dust 2: en drakt mister pluss',B,[[drakt('Oda | Test',3)],[drakt('Oda | Test',0)]],'3');vis('Brown Dust 2: samme navn på drakten til to ukjente',B,[[drakt('Test',3)],[drakt('Test',0)]],'3 0');
  vis('du kan bytte til et annet våpen av samme slag',G,[[vaap('Testina','Test Bow')],[vaap('Testina','Test Bow',{niva:20,maks:40})]],'90 20');
  // Det gamle tallet kan være det som er feil.
  const ar=v=>[rang('Adventure Rank',v)];vis('ett for høyt tall stenger ikke for dem som kommer etter',G,[ar(59),ar(45),ar(46)],'45 46');vis('et for høyt tall midt i',G,[ar(44),ar(54),ar(45),ar(46)],'44 45 46');vis('et for lavt tall først',G,[ar(4),ar(45)],'4 45');
  vis('tre nye opptak sier det samme: en ny konto',G,[...Array(6).fill(ar(55)),ar(21),ar(22),ar(23)],'55 55 55 55 55 55 21 22 23');vis('to er ikke nok',G,[...Array(6).fill(ar(55)),ar(21),ar(22)],'55 55 55 55 55 55');vis('et siffer som mangler, blir ikke en ny konto av tre like feil',G,[...Array(6).fill(ar(55)),ar(5),ar(5),ar(5)],'55 55 55 55 55 55');
  vis('den samme feilen mange ganger i ett opptak har bare én stemme',N,[[kar(80,80)],Array(5).fill(kar(70,80))],'80');vis('i ett opptak gjelder det som sto i flest bilder',N,[[[...kar(80,80),{n:2}],[...kar(70,80),{n:30}]]],'70');
  {const a=app(N,[kar(80,80)],[kar(70,80)]);sjekk('kontrollsiden ber deg sjekke det som ikke stemmer med de andre opptakene',a.kontroll('okt0001')[0]?.sikker===false&&a.kontroll('okt0000')[0]?.sikker===true,a.kontroll('okt0001'));const fil=path.join(a.DIR,'opptak/sider/okt0001.json');sjekk('det som er lagret, røres ikke',JSON.parse(fs.readFileSync(fil)).e[0].sikker===true)}

  /* ---------- HP, ATK og CRIT ---------- */
  const st=(hp,atk,x={})=>['karakter','Testina',{niva:80,maks:80,hp,atk,def:912,krit:61.2,kritskade:150.4,...x}],hp=(navn,d,fasit)=>{const s=app(N,...d).sider().map(e=>[e.d.hp,e.d.atk,e.d.krit].join('/')).join(' ');sjekk(navn,s===fasit,s)};
  hp('HP mister et siffer',[[st(13111,2222)],[st(1311,2222)]],'13111/2222/61.2');hp('HP får et siffer for mye',[[st(13111,2222)],[st(113111,2222)]],'13111/2222/61.2');hp('uten utstyr er HP mye lavere',[[st(13111,2222)],[st(4020,888)]],'13111/2222/61.2 4020/888/61.2');hp('et vanlig bytte av utstyr',[[st(13111,2222)],[st(15202,1980,{krit:48.5})]],'13111/2222/61.2 15202/1980/48.5');
  hp('det gamle tallet var feil',[[st(1311,2222)],[st(13111,2222)],[st(13111,2230)]],'13111/2222/61.2 13111/2230/61.2');hp('CRIT får et siffer for mye',[[st(13111,2222)],[st(13111,2222,{krit:161.2})]],'13111/2222/61.2');hp('CRIT fra 5 til 55 med nytt utstyr',[[st(13111,2222,{krit:5})],[st(13900,2310,{krit:55})]],'13111/2222/5 13900/2310/55');
  hp('et annet nivå har andre tall',[[st(911,222,{niva:40,maks:50})],[st(9110,2222)]],'911/222/61.2 9110/2222/61.2');

  /* ---------- Penger ---------- */
  const fons=(...L)=>L.map(v=>[val('Fons',v)]);vis('et siffer mangler i ett opptak, og er tilbake i det neste',N,fons(123456,12345,123900),'123456 123900');vis('et siffer for mye i ett opptak',N,fons(12345,123450,12400),'12345 12400');vis('penger som er brukt',N,fons(123456,12345,13000),'123456 12345 13000');vis('det nyeste tallet står',N,fons(123456,12345),'123456 12345');vis('penger som er brukt og tjent igjen',N,fons(5000,1200,5010),'5000 1200 5010');vis('to opptak som sier det samme, blir trodd',N,fons(123456,12345,12345,123900),'123456 12345 12345 123900');

  /* ---------- Våpentypen ---------- */
  const hvem=(navn,n,d,fasit)=>{const s=app(n,...d).sider().map(e=>e.k+':'+e.d.navn).join(' ');sjekk(navn,s===fasit,s)};
  hvem('Genshin: våpenet til en annen står under navnet',G,[[vaap('Testina','Test Bow')],[vaap('Odalinde','Test Bow')]],'Testina:Test Bow');hvem('Genshin: to med samme våpentype kan ha det samme våpenet',G,[[vaap('Testina','Test Bow')],[vaap('Kariella','Test Bow')]],'Testina:Test Bow Kariella:Test Bow');hvem('Genshin: flest opptak bestemmer',G,[[vaap('Odalinde','Test Bow')],[vaap('Testina','Test Bow')],[vaap('Testina','Test Bow')]],'Testina:Test Bow Testina:Test Bow');hvem('Genshin: en som ikke står i listen, er ikke feil',G,[[vaap('Testina','Test Bow')],[vaap('Nykommer','Test Bow')]],'Testina:Test Bow Nykommer:Test Bow');
  hvem('Endfield: en annen type våpen enn før',E,[[vaap('Testina','Test One',{slag:'Sword'})],[vaap('Testina','Test Two',{slag:'Polearm'})]],'Testina:Test One');hvem('Endfield: et nytt våpen av samme type',E,[[vaap('Testina','Test One',{slag:'Sword'})],[vaap('Testina','Test Two',{slag:'Sword'})]],'Testina:Test One Testina:Test Two');

  /* ---------- Månedskort og pass ---------- */
  for(const[n,k]of[[G,'Welkin Moon'],[W,'Lunite Subscription'],[N,'Riftcrystal Mining Permit']]){const kort=v=>['kort',k,{igjen:v}];vis(n+': dagene som er igjen, mister et siffer',n,[[kort(25)],[kort(4)]],'25');vis(n+': én dag mindre, og så fornyet',n,[[kort(25)],[kort(24)],[kort(53)]],'25 24 53');sjekk(n+': heller ikke på Gacha',app(n,[kort(25)],[kort(4)]).siste().kort?.v===25)}
  vis('kortet gikk ut og ble kjøpt på nytt',G,[[['kort','Welkin Moon',{igjen:1}]],null,null,null,[['kort','Welkin Moon',{igjen:12}]]],'1 12');
  const pass=(v,d)=>['pass','Test Pass',{v,poeng:10,avPoeng:100,igjenDager:d}];vis('StarSavior: passet går ned i samme sesong',SS,[[pass(20,20)],[pass(2,19)]],'20');vis('StarSavior: en ny sesong',SS,[[pass(20,1)],[pass(20,1)].slice(1),[pass(2,40)]],'20 2');
  for(const n of[N,E,SP]){const p=(v,d)=>['pass','Test Pass',{v,tak:60,poeng:10,avPoeng:1000,igjenMin:d*1440}];sjekk(n+': passet på Gacha går ikke ned i samme sesong',app(n,[p(20,20)],[p(2,19)]).siste().pass?.forrige?.v===20);sjekk(n+': men i en ny',app(n,[p(20,1)],null,[p(2,40)]).siste().pass?.v===2)}
  {const d=v=>[dag('Participation',v,100)];const a=app(N,d(100),d(10)).siste().daglig;sjekk('en ny dag begynner på nytt',a?.v===10&&a.sikker,a);const b=app(N,[...d(100),...d(10)]).siste().daglig;sjekk('samme dag går ikke ned',b?.sikker===false&&b.forrige?.v===100,b)}

  /* ---------- Det du har rettet ---------- */
  {const a=app(N,[kar(80,80)],[kar(70,80)]);await a.rett('okt0001','s|karakter|Testina|10',60);sjekk('det du har rettet, går foran flere eldre opptak',a.sider().map(verdi).join()==='60',a.sider().map(verdi).join());sjekk('og er sikkert på kontrollsiden',a.kontroll('okt0001')[0].sikker&&a.kontroll('okt0001')[0].rettet===1)}
  {const a=app(N,[kar(8,80)]);await a.rett('okt0000','s|karakter|Testina|10',8);sjekk('også et tall reglene sier er umulig',a.sider().map(verdi).join()==='8',a.sider())}
  {const a=app(N,...[80,80,80,80].map(v=>[kar(v,80)]));await a.rett('okt0000','s|karakter|Testina|10',79);await a.rett('okt0003','s|karakter|Testina|10',70);sjekk('to rettelser som står mot hverandre, står begge',/^79.*70$/.test(a.sider().map(verdi).join()),a.sider().map(verdi).join())}
  // En kopi med rare felt skal ikke velte noe.
  {const a=app(N,[['talenter','Testina',{nivaer:'x'}],['karakter','Testina',{}],['vaapen','Testina',{}],['kort','Test',{}],['pass','Test',{}],['valuta','Test',{v:'1'}],['banner','Test',{slutt:5}],['fikk','Testina',{}],rang('Hunter Level',9)],[rang('Hunter Level',10)]);sjekk('skadede felt stopper ingenting',a.sider().filter(e=>e.type==='rang').length===2)}
  fs.rmSync(ROT,{recursive:true,force:true});console.log(ok,'ok',feil,'feil');process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
