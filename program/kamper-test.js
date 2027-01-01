// Regningen av kamper i Star Rail. Alle tallene er oppdiktet. Kjør: node program/kamper-test.js
const K=require('./src/kamper.js');let feil=0;const J=JSON.stringify,ok=(n,a,b)=>{const g=J(a)===J(b);if(!g)feil++;console.log((g?'ok   ':'FEIL ')+n,g?'':J(a)+' skulle vært '+J(b))};
const rad=(L,k='tot',p=1,fra=0)=>L.map((x,i)=>({t:+(fra+i/5).toFixed(1),...(x===null?{}:{[k]:[String(x),p]})})),v=L=>K.angrep(rad(L)).map(a=>a.v),n=null;
ok('tallet teller opp i ett angrep',v([1200,3400,8000,8000,8000]),[8000]);
ok('et lavere tall er et nytt angrep',v([5000,5000,5000,900,900,900]),[5000,900]);
ok('et høyere tall etter en lang pause er et nytt angrep',v([5000,5000,n,n,n,n,n,9000,9000]),[5000,9000]);
ok('en kort pause slås sammen, så summen aldri blir for høy',v([5000,5000,n,n,9000,9000]),[9000]);
ok('siffer som mangler foran, teller ikke',v([26111222,26111222,111222,111222,26111222]),[26111222]);
ok('et tall sett i bare ett bilde teller ikke',v([n,7777,n,n,n,n]),[]);
ok('usikre tall teller ikke',K.angrep(rad([5000,5000,5000],'tot',.6)),[]);
ok('komma og mellomrom',v(['1,234,567','1 234 567','1.234.567']),[1234567]);
const sp=(L,s)=>K.skillpoints(rad(L,'sp'),s);
ok('skill points brukt',sp([5,5,4,4,3,3,5,5,2,2]),5);ok('også over ni',sp([12,12,10,10,11,11]),2);
ok('endret mens det var skjult: null, ikke et gjettet tall',sp([5,5,...Array(40).fill(n),2,2]),null);ok('uendret mens det var skjult er greit',sp([5,5,...Array(40).fill(n),5,5,4,4]),1);ok('ingenting lest er null, ikke 0',sp([n,n,n]),null);
const av=L=>K.turverdi(rad(L,'av'));ok('action value',av([1500,1500,1480,1480,1410,1410]),90);ok('går den opp, er noe lest feil',av([1500,1500,1400,1400,1450,1450]),null);ok('ikke lest er null',av([]),null);
const medSp=R=>R.map((r,i)=>({...r,sp:r.sp||[String(i%3+1),1]})); // Skill points som skifter hele tiden, er lest, men sier ikke hvor mange som ble brukt.
const finn=t=>({Slag:{hvem:'Ada',navn:'Slag'},Sving:{hvem:'Bo',navn:'Sving'}})[t]||null;
{const R=rad([n,n,4000,4000,...Array(30).fill(n),6000,6000]);R[0].navn=['Slag',.99];const A=K.hvem(R,K.angrep(R),finn);ok('angrepet får navnet som sto rett før',[A[0].hvem,A[0].v],['Ada',4000]);ok('et gammelt navn gjelder ikke neste angrep',A[1].hvem,undefined)}
{const R=[...rad([4000,4000,n,n,n,n,n,3000,3000]),...rad([7000,7000,7000],'tot',1,60)],L=K.kamper(medSp(R),finn);ok('to kamper med pause mellom',L.map(k=>[k.angrep.length,k.skade]),[[2,7000],[1,7000]]);ok('det som ikke er lest, er null',[L[0].sp,L[0].av],[null,null])}
{const R=rad([...Array(60).fill(4000)]);[5,5,4,4].forEach((x,i)=>R[i].sp=[String(x),1]);ok('skill points som er borte på slutten: null, ikke et for lavt tall',K.kamper(R,finn)[0].sp,null)}
ok('en side uten skill points er ingen kamp',K.kamper(rad([4000,4000,4000,4000])),[]);ok('et navn med et lite tall etter er ikke skade',K.kamper(medSp(rad(Array(9).fill('Test Reactor Core 102')))),[]);
ok('men små treff teller, og store tall med noe lest foran',[v(['Hit 102','Hit 102','Hit102']),v(['nconquerable"20724','nconquerable 20724','20724'])],[[102],[20724]]);
{const R=[{t:1,navn:['Slag',.99]},{t:3,navn:['Brand New Move',.95]},{t:3.2,navn:['Brand New Move',.95]}],T=[{t:1.5,v:4000},{t:3.5,v:9000}],A=K.hvem(R,T,finn);ok('et nytt navn MAYA ikke kjenner, gir ikke skaden til den forrige',[A[0].hvem,A[1].hvem,A[1].navn],['Ada',undefined,undefined]);R[1].navn=['12 x 4',.99];R.length=2;ok('tall og annet rot tar ikke navnet bort',K.hvem(R,T,finn)[1].hvem,'Ada');R[1].navn=['Brand New Move',.85];R.push({t:3.2,navn:['Brand New Move',.85]});ok('heller ikke et navn som er dårlig lest',K.hvem(R,T,finn)[1].hvem,'Ada')}
{const R=[{t:1,navn:['Slag',.99]},{t:2,navn:['Slag!gTwnerF',.95]},{t:2.2,navn:['Slag!gTwnerF',.95]},{t:2.6,navn:['Another Word',.95]}];ok('det samme navnet lest dårlig, og et som bare er sett én gang, tar ikke bort navnet',K.hvem(R,[{t:3,v:1}],finn)[0].hvem,'Ada')}
ok('uten kamp er listen tom',K.kamper(rad([n,n,n])),[]);
// Teksten rundt kampen. Navnene er funnet på.
const l=(t,x,y,h=36,p=.98)=>({t,x,y,h,b:t.length*14,p});
ok('hvor kampen er: en Calyx',K.sted([l('Calyx',93,46),l('Calyx (Golden): Bud of Testing',1205,117),l('Difficulty V',1218,165)]),{sted:'Calyx (Golden): Bud of Testing'});
ok('runde og vanskegrad i kampen',K.sted([l('· Copper Moon: Difficulty 4.',38,11)]),{runde:'Copper Moon',grad:4});
ok('modus, runde og node',K.sted([l('Pure Fiction: Copper Moon',600,400),l('Node 2  The Test Beast',300,200)]),{modus:'Pure Fiction',runde:'Copper Moon',node:2,mot:'The Test Beast'});
ok('annen tekst på skjermen tas aldri med',K.sted([l('Bob: hello there',60,800),l('Quest: Find the cat',60,300),l('UID:700000001',38,1000)]),null);
ok('laget, med et navn over to linjer',K.lagnavn([l('Ada',1670,304),l('Bo',1690,399),l('Bob',1690,399),l('Cato',1668,490),l('Lunar',1660,578),l('Dina',1660,610),l('View Details',69,300)])?.at(-1),'Lunar Dina');
ok('to navn er ikke et lag',K.lagnavn([l('Adam',1670,304),l('Berit',1690,399)]),null);
// Siden der laget velges. Navnene er funnet på.
const side=(...N)=>[l('Quick Lineup',1231,964),l('Start Challenge',1577,965),l('Most Used Teams',175,972),...N.flatMap(([i,n,v,y=760])=>[l(n,[169,620,1117,1465][i],y),...(v?[l(v,[170,621,1116,1466][i],y+35)]:[])])],fire=[[0,'Ada','Destruction',736],[1,'Bob · Berit','Elation',802],[2,'Cato','Newpath',762],[3,'Dina','Abundance',796]];
ok('laget fra siden før kampen',K.lagside(side(...fire)),[{n:'Ada',vei:'Destruction'},{n:'Bob · Berit',vei:'Elation'},{n:'Cato',vei:'Newpath'},{n:'Dina',vei:'Abundance'}]);
ok('nivået tas med når det er lest',K.lagside([...side(...fire),l('80',566,820,40)])?.[1].niva,80);
ok('et navn uten vei under er et bilde på vei bort',K.lagside(side(...fire.slice(0,3),[3,'Dina','',796])),null);
ok('uten knappen er det ikke den siden',K.lagside(side(...fire).filter(x=>x.t!=='Start Challenge')),null);
const res=(v,...m)=>[l('Challenge Ended',689,266,92),l('Copper Moon: Difficulty',805,244,33),l('4',1131,250,21),l('Score: '+v,847,337,53),l('1200',1298,446,52),l('Node 1',524,450,43),l('2300',1307,492,49),l('Node 2',524,496,43),...m];
ok('resultatet med poeng per node',K.resultat(res(3500,l('Starward Mode',862,192),l('New Record!',1094,218,29),l('Return to Apocalyptic Shadow',1042,932))),{poeng:3500,starward:true,rekord:true,modus:'Apocalyptic Shadow',runde:'Copper Moon',grad:4,noder:[1200,2300]});
ok('går ikke nodene opp med summen, tas de ikke med',K.resultat(res(3600)).noder,undefined);ok('uten overskriften er det ikke et resultat',K.resultat(res(3500).slice(1)),null);ok('uten poeng er det ikke noe resultat',K.resultat([l('Challenge Ended',689,266,92)]),null);
// Navnelisten: små lesefeil går an, men aldri et gjettet navn.
{const N=K.navneverk({1:['Ada','Fire','Harmony',5,{Skill:['Copper Hammer','Slam']}],2:['Bo • Winter','Ice','Harmony',4,{Ultimate:['Copper Hammers Fall','Big Wave One'],Talent:['Big Wave Two']}],3:['Bo Berg LV.999','Ice','Elation',5,{}]}),a=t=>N.angrep(t)?.navn,k=N.karakter;
ok('angrepet finnes, også med et tegn feil',[a('Copper Hammer'),a('Coppcr Hammer'),a('UCopper Hammer'),N.angrep('Copper Hammer').type],['Copper Hammer','Copper Hammer','Copper Hammer','Skill']);ok('to like nære navn, for korte og ukjente navn gir null',[a('Big Wave Onc'),a('Sla'),a('Something Else')].map(x=>x??null),['Big Wave One',null,null]);
ok('karakteren finnes uten prikk og mellomrom',[k('Bo Winter'),k('Bo Berg LV. 999'),k('Bo Berg LV.'),k('Someone')],['2','3',null,null]);const SR=require('./src/srnavn.js');ok('navnelisten har alle feltene',Object.values(SR).every(x=>x[0]&&x[1]&&x[2]&&(x[3]===4||x[3]===5)&&Object.keys(x[4]).length),true)}
console.log(feil+' feil');process.exit(feil?1:0);
