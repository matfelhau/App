// Prøver oppskriftene for sidene i spillene og jobben rundt dem. Alle navn, tall og datoer er funnet på.
const fs=require('fs'),os=require('os'),path=require('path'),SD=require('./src/sider.js')();let ok=0,feil=0;
const sjekk=(n,b,m='')=>{b?ok++:feil++;console.log(b?'ok  ':'FEIL',n,b?'':m)};
const G='Genshin Impact',S=SD.finnSpill(G),x=(t,x,y,b=120,h=26,mer={})=>({t,p:.98,x,y,b,h,...mer}),les=(...L)=>SD.bilde(S,L),har=(R,type,k,d)=>R.some(e=>e.type===type&&e.k===k&&JSON.stringify(e.d)===JSON.stringify(d)),j=JSON.stringify;
let R=les(x('Katheryne',900,800),x("Thank you for completing today's commissions. Here is your reward.",600,860,700));sjekk('belønningen hos Katheryne',har(R,'dagferdig','Commissions',{hentet:1}),j(R));
sjekk('Katheryne som sier noe annet, teller ikke',!les(x('Katheryne',900,800),x("Have you completed today's commissions?",600,860,700)).length);
R=les(x('Daily Training Progress',300,200,300),x('Daily Commission',320,300,200),x('3/4',560,300,50),x('Original Resin',320,380,180),x('60/200',540,380,80));sjekk('dagens oppdrag i boka',har(R,'dag','Commissions',{v:3,tak:4}),j(R));sjekk('5 av 4 blir ingenting',!les(x('Daily Training Progress',300,200,300),x('Daily Commission',320,300,200),x('5/4',560,300,50)).some(e=>e.k==='Commissions'));
R=les(x('Battle Pass / Missions',60,30,300),x('Log in',450,350),x('1/1',450,390,50),x('Claim Daily Commission',450,470,300),x('Rewards 4 times',450,500,200),x('4/4',450,540,50),x('Defeat a test boss',450,620,300),x('0/1',450,660,50));
sjekk('oppdrag over to linjer får hele navnet',har(R,'oppdrag','Claim Daily Commission Rewards 4 times',{v:4,tak:4,hver:'dag'}),j(R));sjekk('oppdraget under får ikke navnet over med seg',har(R,'oppdrag','Defeat a test boss',{v:0,tak:1,hver:'dag'}),j(R));
const fig=(...L)=>les(x('Hydro / Testina',60,30,200),...L);
R=fig(x('Level 42/50',1450,200,160),x('Max HP',1450,300,90),x('7,777',1750,300,70),x('ATK',1450,340,50),x('333',1760,340,50));sjekk('karakteren med nivå og tall',har(R,'karakter','Testina',{element:'Hydro',niva:42,maks:50,hp:7777,atk:333}),j(R));
sjekk('nivå over taket blir ingenting',!fig(x('Level 62/50',1450,200,160)).some(e=>e.type==='karakter'));
R=les(x('Adventure',100,200),x('Rank',110,230,60),x('33',120,262,40));sjekk('Adventure Rank',har(R,'rang','Adventure Rank',{v:33}),j(R));
sjekk('Mora leses bare fra en side med talenter',!les(x('123,456',1600,30,100)).length);
R=les(x('Character Archive',60,30,250),x('Testina',100,300,90,24,{lys:220}),x('Prøvemann',300,300,90,24,{lys:60}));sjekk('bare de lyse i arkivet er eid',R.length===1&&R[0].k==='Testina',j(R));
const obt=(...L)=>les(x('Obtained',900,300,130),x('Leave Domain',900,900,200),...L);R=obt(x('3',800,500,20),x('Test',780,535,60),x('Ore',785,560,50),x('250',960,500,50),x('Coin',955,535,60));sjekk('det du fikk',har(R,'fikk-ting','Domain',{'Test Ore':3,Coin:250}),j(R));
const f=(t,d)=>({t,e:[{type:'fikk-ting',k:'Domain',d}]});R=SD.samle([f(10,{Coin:20}),f(10.4,{Coin:20,'Test Ore':3}),f(10.8,{Coin:20,'Test Ore':3}),f(11.2,{Coin:26}),f(60,{Coin:20}),f(60.4,{Coin:20})]);sjekk('belønninger som bygges opp, blir én, og neste runde sin egen',R.length===2&&j(R[0].d)===j({Coin:20,'Test Ore':3})&&R[1].t===60,j(R));
R=SD.samle([{t:1,e:[{type:'rang',k:'Adventure Rank',d:{v:33}}]},{t:2,e:[{type:'rang',k:'Adventure Rank',d:{v:33}}]},{t:3,e:[{type:'rang',k:'Adventure Rank',d:{v:38}}]}]);sjekk('sett to ganger er sikkert, én gang er det ikke',R[0].sikker&&!R[1].sikker,j(R));
sjekk('andre spill har ingen oppskrift her',SD.finnSpill('Hades II')===null);sjekk('en rar linje velter ikke lesingen',Array.isArray(les(x('',0,0),x('/',1,1),x('Battle Pass / Missions',60,30))));

// Vakten som velger hvilke bilder som leses. Rutene er funnet på: et tall er en skjerm, og null er spill i full bevegelse.
const ulike=(a,b,g)=>{if(!a||!b)return 1;let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>g)n++;return n/a.length},skjerm=(nr,i)=>Array.from({length:100},(_,j)=>nr===null?(j*37+i*91)%251:(nr*53+j*17)%251);
const gaa=(L,side)=>{const V=SD.vakt(ulike),ut=[];L.forEach((nr,i)=>{const k=V.se(skjerm(nr,i),i/10);if(k){ut.push([i,nr,k]);V.svar(side(nr)?[{type:'rang',k:'r',d:{v:nr}}]:[])}});return ut},spill=n=>Array(n).fill(null),side=(nr,n)=>Array(n).fill(nr);
R=gaa([...spill(50),...side(1,4),...spill(20),...side(2,3),...side(3,3),...side(4,40),...spill(20)],n=>n);sjekk('sider som står i tre tideler, leses alle',[1,2,3,4].every(n=>R.some(x=>x[1]===n)),j(R));sjekk('en side som står stille, leses ikke om og om igjen',R.filter(x=>x[1]===4).length<=2,j(R));sjekk('full bevegelse leses ikke',!R.some(x=>x[1]===null),j(R));

const ROT=fs.mkdtempSync(path.join(os.tmpdir(),'sidejobb-')),V=path.join(ROT,'v.mp4'),T0=Date.UTC(2027,0,5,18);fs.writeFileSync(V,'x');let liste=[{id:'aaaaaa',n:G,type:'okt',s:T0,l:600,f:V},{id:'bbbbbb',n:'Hades II',type:'okt',s:T0,l:600,f:V}],paa=true,borte=new Set,kjor;
const lesf=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch{return null}},skriv=(f,o)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(o))},F=(id,d='')=>path.join(ROT,'sider',id+d+'.json');
const lag=()=>require('./src/sidejobb.js')({fs,path,ROT,SD,opptak:{exe:'ff',klar:async()=>{},liste:()=>liste},klar:async()=>{},kjor:(...a)=>kjor(...a),les:lesf,skriv,iro:f=>f(),slettet:i=>borte.has(i),dekket:()=>false,paa:()=>paa,logg(){}});
const c=(t,v)=>({t,e:[{type:'dag',k:'Commissions',d:{v,tak:4}}]});
(async()=>{
  let J=lag();const finn=()=>J.jobb.finn().map(x=>x.for).join();sjekk('bare spill med oppskrift leses',finn()==='aaaaaa',finn());paa=false;sjekk('av er av',finn()==='');paa=true;
  kjor=async(o,s,m)=>{m({til:100,R:[c(50,0),c(51,0)]});throw Error('stopp')};await J.jobb.kjor({for:'aaaaaa'},{pst(){}}).catch(()=>{});sjekk('avbrutt: ikke ferdig, men det leste er der',!fs.existsSync(F('aaaaaa'))&&lesf(F('aaaaaa','.del')).R.length===2);
  let fra;J=lag();kjor=async(o,s,m)=>{fra=o.fra;m({til:600,R:[c(500,4),c(501,4),{t:560,e:[{type:'dagferdig',k:'Commissions',d:{hentet:1},ett:1}]}],ferdig:true})};await J.jobb.kjor({for:'aaaaaa'},{pst(){}});
  sjekk('fortsetter der den slapp',fra===100,fra);sjekk('mellomfila er borte',!fs.existsSync(F('aaaaaa','.del')));sjekk('leses ikke på nytt',finn()==='');
  sjekk('tre funn med riktig klokkeslett',J.funn().length===3&&J.funn()[1].kl===T0+501e3,j(J.funn()));const D=J.daglig('aaaaaa');sjekk('dagens oppdrag gjort og hentet',D.length===2&&D.every(e=>e.felt==='daglig'&&e.v===4&&e.tak===4&&e.sikker)&&D[1].hentet===1,j(D));
  // Det som bare sto i ett bilde, leses om igjen, og bare det.
  liste.push({id:'ffffff',n:G,type:'okt',s:T0,l:60,f:V});const kall=[],R5=v=>({type:'rang',k:'Adventure Rank',d:{v}});kjor=async(o,s,m)=>{kall.push([o.gjor,o.T]);if(o.gjor==='sider')m({til:60,R:[c(5,2),c(6,2),{t:20,e:[R5(33)]},{t:30,e:[{type:'lager',k:'Weapons',d:{v:7,tak:9}}]}],ferdig:true});else{m({om:20,R:[{t:20,e:[R5(38)]},{t:20.1,e:[R5(38)]}]});m({om:30,R:[]});m({ferdig:true})}};await J.jobb.kjor({for:'ffffff'},{pst(){}});
  sjekk('usikre tall leses om igjen',j(kall)===j([['sider',null],['siderom',[20,30]]]).replace('null','null'),j(kall));const O5=J.alt().ffffff.e;sjekk('og den nye lesingen gjelder når to er enige',O5.some(e=>e.d.v===38&&e.sikker)&&!O5.some(e=>e.d.v===33),j(O5));sjekk('det som fortsatt er uklart, vises ikke',!J.funn().some(e=>e.type==='lager'));J.slett(o=>o.l===60);liste.pop();J.slett(o=>o.l===60);
  const kopi=JSON.parse(j(J.alt()));J.slett(o=>o.n==='Hades II');sjekk('et annet spill slettes: tallene står',J.funn().length===3);
  J.slett(o=>o.n===G);sjekk('slettet er slettet, og leses ikke på nytt',!J.funn().length&&finn()===''&&!j(lesf(F('aaaaaa'))).includes('Commissions'));J=lag();sjekk('også etter omstart',!J.funn().length&&finn()==='');
  J.hent(kopi,()=>true);sjekk('angre gir tallene tilbake',J.funn().length===3);liste=[];J.slett(o=>o.n===G);sjekk('finnes ikke opptaket, går fila også',!fs.existsSync(F('aaaaaa')));
  J.hent({...kopi,'../../x':kopi.aaaaaa,cccccc:{...kopi.aaaaaa,n:'Hades II'},dddddd:{...kopi.aaaaaa,e:[{t:1}]},eeeeee:null});sjekk('ugyldig i en kopi hoppes over',Object.keys(J.alt()).join()==='aaaaaa',Object.keys(J.alt()).join());
  fs.writeFileSync(F('aaaaaa'),'{"v":1,');liste=[{id:'aaaaaa',n:G,type:'okt',s:T0,l:600,f:V}];J=lag();sjekk('en skadet fil leses på nytt',finn()==='aaaaaa');
  fs.rmSync(ROT,{recursive:true,force:true});console.log(ok,'ok',feil,'feil');process.exit(feil?1:0)})();
