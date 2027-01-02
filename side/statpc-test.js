// All stats: The PC og MAYA. Kjør etter build.py: node side/statpc-test.js
// Alle tall er oppdiktet. Fasiten regnes her, uten koden fra MAYA, og tallene måles også mot sidene de står på fra før.
const fs=require('fs'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const hode=require('./testhjelp.js').hode(),kode=require('./testhjelp.js').start()+'\n'+new Function('return`'+hode+'`')()+'\n;await('+(async function(apne,ok,errs,dg,fart){
  // Klokka i testen står på lørdag 26. desember 2026.
  const idag='2026-12-26',ms=(k,t,m=0)=>+new Date(k+'T00:00:00+01:00')+(t*60+m)*6e4,H=o=>Array.from({length:24},(_,i)=>o[i]||0);
  const dag=(a,h,x={})=>({a,h:H(h),ai:[],...x});
  const APPS={Valheim:{c:'Spill'},'Hades II':{c:'Spill'},Hemmelig:{c:'Spill'},Discord:{c:'Prat'},Notepad:{c:'Annet'},Borte:{c:'Ikke mål'}};
  const DAGER={
    '2026-10-30':dag({Notepad:30},{12:30}),
    '2026-12-18':dag({Notepad:60,Borte:500},{10:60},{t:{Notepad:{10:60},Borte:{11:500}},mus:200,o:{Notepad:{10:3},Borte:{11:90}}}),
    '2026-12-19':dag({Valheim:300,Discord:60},{18:60,19:200,20:100},{mus:900,o:{Valheim:{18:1},Discord:{18:5}},l:{Valheim:[100,3000,100,6000,4000,71,93]}}),
    '2026-12-20':dag({Valheim:120},{19:120},{mus:1500,l:{Valheim:[50,900,50,1000,2000,71,80]}}),
    '2026-12-22':dag({'Hades II':90,Notepad:.4},{21:90},{mus:42195,o:{'Hades II':{21:2}},l:{'Hades II':[80,900,80,7600,2000,55,99],Hemmelig:[80,900,80,8000,2000,100,100]}}),
    '2026-12-23':dag({'Hades II':30},{21:30}),
    [idag]:dag({Discord:15},{9:15},{o:{Discord:{9:1}}}),
  };
  const PC=[[ms('2026-12-18',9),ms('2026-12-18',10)],[ms('2026-12-19',18),ms('2026-12-20',2,30)],[ms('2026-12-20',6,30),ms('2026-12-20',8)],[ms('2026-12-20',8,20),ms('2026-12-20',9)],[ms('2026-12-22',21),ms('2026-12-22',23)]];
  const grunn={days:DAGER,apps:APPS,skjulte:['Hemmelig'],pc:PC,pcti:'2026-12-17',ledig:{'2026-11-30':{'C:':300,'D:':900},'2026-12-10':{'C:':80.5,'D:':900},'2026-12-22':{'C:':120.2,'D:':880}},
    vekst:{'Steam:892970':['Valheim',['2026-11-02',1.5],['2026-12-05',2]],'Steam:1145350':['Hades II',['2026-11-02',12]],'Steam:9':['Fjernet',['2026-11-02',70],['2026-12-01',0]],'Steam:10':['Hemmelig',['2026-11-02',300]]},
    foer:{Valheim:3e3},boss:{hist:[{u:'2026-12-07',id:'bug',dager:3,slag:['Valheim',ms('2026-12-09',20)],sjelden:true},{u:'2026-12-14',id:'bug',dager:3,slag:['Hemmelig',ms('2026-12-16',20)],sjelden:false}]},
    league:{uke:'2026-12-21',lag:['Valheim','Hades II','Discord'],ut:{},hist:[{u:'2026-12-07',L:['Valheim','Hades II'],m:'Valheim',h:'tid'},{u:'2026-12-14',L:['Valheim','Hades II'],m:'Valheim',h:'tid'}]},
    market:[[ms('2026-12-19',22),'Valheim',2,20]]};
  const S=(p,omr='pc',uten)=>p.evaluate(([o,uten])=>{const G=STATOMR[o].regn('');return G.map(g=>({...g,rader:g.rader.map(r=>({...r,f:typeof r.f==='function'?r.f(r.v):r.f,fv:undefined,mnd:!uten&&r.mnd?r.mnd():undefined}))}))},[omr,uten]);
  const rader=G=>Object.fromEntries(G.flatMap(g=>g.rader.map(r=>[r.id,r]))),lik=(t,a,b)=>ok(t,JSON.stringify(a)===JSON.stringify(b),JSON.stringify(a)+' ventet '+JSON.stringify(b)),m=(r,k)=>r.mnd.find(x=>x[0]===k);

  {const p=await apne(grunn),R=rader(await S(p)),G=await p.evaluate(()=>STATOMR.pc.regn('').find(g=>g.id==='programs').soyler);lik('programmene du har brukt mest, uten spill, skjulte og det som er satt til ikke å telle',G.map(x=>[x.n,Math.round(x.v)]),[['Notepad',90],['Discord',75]]);await p.evaluate(()=>{location.hash='stats/pc'});await p.waitForTimeout(600);await p.evaluate(()=>document.querySelector('[data-do=alshel][aria-expanded=false]')?.click());await p.waitForTimeout(200);await p.evaluate(()=>document.querySelector('[data-alsg=programs]')?.scrollIntoView());ok('raden går til siden for programmet',/#pc-tid\/Notepad/.test(await p.evaluate(()=>document.querySelector('[data-alsg=programs]')?.innerHTML||'')));await p.context().close()}
  {const p=await apne(grunn),G=await S(p),R=rader(G);lik('gruppene på The PC',G.map(g=>g.id),['time','habits','breaks','programs','load','mouse','storage']);
    lik('timene, uten det som er skjult',[R.timer.v,R.timer.uke,R.timer.siden,R.timer.pluss],[705.4,135.4,'2026-10-30',true]);
    lik('en måned uten målte dager er ikke 0',[m(R.timer,'2026-10')[1],m(R.timer,'2026-11')[1],m(R.timer,'2026-12')[1]],[30,null,675.4]);
    lik('dager',[R.dager.v,R.dager.uke],[7,3]);lik('snitt av hele dager',[R.snitt.v,R.snitt.uke].map(Math.round),[115,60]);
    lik('travleste dag',[R.mest.v,R.mest.naar,R.mest.uke],[360,{k:'2026-12-19'},90.4]);lik('roligste dag er ikke i dag',[R.minst.v,R.minst.naar.k,R.minst.best],[30,'2026-12-23','min']);
    ok('helgen',Math.abs(R.helg.v-495/705.4*100)<1e-9&&Math.abs(R.helg.uke-15/135.4*100)<1e-9,R.helg.v+' '+R.helg.uke);
    lik('dager på rad, og når det tok slutt',[R.rekke.v,R.rekke.naar],[3,{k:'2026-12-20',slutt:true}]);lik('dagen og timen',[R.ukedag.v,R.ukedag.uke,R.time.v,R.time.uke],['Saturday','Tuesday','19:00','21:00']);
    lik('tidligst og senest',[R.tidligst.f,R.tidligst.naar.k,R.senest.f,R.senest.naar.k],['06:30','2026-12-20','02:30','2026-12-19']);lik('netter og morgener',[R.natt.v,R.natt.uke,R.morgen.v,R.morgen.uke],[1,0,1,0]);
    lik('pauser: ti minutter til tre timer',[R.pauser.v,R.pause.v,R.strekk.v,R.strekk.naar.k],[1,20,510,'2026-12-19']);
    lik('programmer',[R.ulike.v,R.ulike.uke,R.nye.v,R.aapnet.v,R.aapnet.uke,R.oftest.v],[4,2,3,12,3,'Discord']);lik('åpnet mest i desember',m(R.oftest,'2026-12'),['2026-12',6,{n:'Discord'}]);
    lik('høyest i et spill, aldri et skjult',[R.cpu.v,R.cpu.naar,R.gpu.v,R.gpu.naar.n,R.tyngst.v],[71,{k:'2026-12-20',n:'Valheim'},99,'Hades II','Hades II']);
    lik('musa',[R.mus.f,R.musdag.f,R.musdag.naar.k,R.maraton.f],['44.8 km','42.2 km','2026-12-22','1.1']);lik('meter per time, bare dager med musa',R.mustime.f,(L=>L)(((44795/(630/60))/1e3).toFixed(1)+' km'));
    lik('ledig plass',[R.ledigC.v,R.lavestC.v,R.lavestC.naar.k,m(R.ledigC,'2026-11')[1],R.ledigD.v],[212,80.5,'2026-12-10',300,1240]);
    lik('spillene på disken',[R.spillgb.v,R.storst.v,R.storst.naar.n],[38,24,'Rocket League']);ok('spill som har vokst',Math.abs(R.vokst.v-.5)<1e-9&&R.vokst.naar.n==='Valheim',JSON.stringify(R.vokst));lik('størrelsen måned for måned',R.spillgb.mnd,[['2026-11',83.5],['2026-12',38]]);
    ok('ingen skjulte navn noe sted',!/Hemmelig|Borte/.test(JSON.stringify(G)));ok('ingen rad om tiden et spill bare er åpent',!/open but|left open/i.test(JSON.stringify(G)));
    ok('hver rad har id, navn og dag',G.flatMap(g=>g.rader).every(r=>r.id&&r.navn&&!/\.$/.test(r.navn)&&/^\d{4}-\d\d-\d\d$/.test(r.siden))&&new Set(G.flatMap(g=>g.rader).map(r=>r.id)).size===G.flatMap(g=>g.rader).length,JSON.stringify(G.flatMap(g=>g.rader).filter(r=>!r.siden).map(r=>r.id)));
    const F=await p.evaluate(()=>STATOMR.pc.forside());lik('bildet på All',[F.v,F.under,F.timer[19],F.timer.length],[705.4,'Busiest at 19:00',320,24]);
    // De samme tallene som på sidene fra før.
    const X=await p.evaluate(()=>{const a=Math.max(0,age());return{pc:span(a,0,''),kort:samling().filter(x=>rang(x.m)!==TOM).length,rammer:mmTall().find(x=>x[0]==='rammer')?.[4]??mmTall().find(x=>x.id==='rammer')?.v,liga:mmTall().find(x=>x.id==='liga')?.v,coins:verdi(kurser()),km:verdenKm(verdenReise().m),nar:kvLop('Valheim').nar,natt:pcKlokke(-until('2026-12-19'))}}),M=rader(await S(p,'maya'));
    lik('timene er som på PC time',R.timer.v,X.pc);ok('når du ga deg er som på PC time',X.natt.endsWith(R.senest.f),X.natt);lik('kortene og rammene er som på Cards',[M.kort.v,M.rammer.v],[X.kort,X.rammer]);lik('ukene er som i Milestones',M.liga.v,X.liga);lik('coins er som i Game Market',M.coins.v,X.coins);ok('World er som på World',Math.abs(M.verden.v-X.km)<1e-6,M.verden.v+' '+X.km);
    // Valheim hadde 50 timer fra før, så bronse og sølv har ingen dato. 57 timer er ikke nok til gull.
    lik('kort fra før MAYA er med, uten dato',[M.kort.v,M.rammer.v,M.rammer.uke,m(M.rammer,'2026-12')[1],M.hoyest.v],[1,2,0,0,'Silver']);
    lik('bosser',[M.boss.v,M.boss.uke,M.boss.naar.k,M.sjelden.v],[2,0,'2026-12-16',1]);lik('League',[M.liga.v,M.liga.uke,M.mester.v,M.mester.naar],[2,undefined,2,{k:'2026-12-14',n:'Valheim'}].map(x=>x===undefined?null:x));lik('handler',[M.handler.v,M.handler.uke],[1,0]);
    const A=await p.evaluate(()=>STATOMR.maya.forside());ok('tallene på All',A.tall.length<=5&&A.tall[0].join(' ')==='1 card'&&A.tall.some(x=>x.join(' ')==='2 bosses beaten')&&A.tall.some(x=>x.join(' ')==='2 weeks in League'),JSON.stringify(A));
    // Sletting, skjuling og sammenslåing
    await p.evaluate(()=>{const b=document.createElement('button');b.dataset.do='slettnoe';document.body.append(b);b.click();b.remove();document.querySelector('#slf input[value="Hades II"]').click();document.querySelector('#slk').click()});await p.clock.runFor(1500);
    let T=rader(await S(p));lik('et slettet spill er borte fra alt',[T.timer.v,T.dager.v,T.gpu.naar.n,T.tyngst.v,T.storst.naar.n,T.aapnet.v],[585,5,'Valheim','Valheim','Rocket League',10]);await p.click('#slu');await p.clock.runFor(1500);
    T=rader(await S(p));lik('og Undo gir det tilbake',[T.timer.v,T.gpu.naar.n],[705.4,'Hades II']);
    await p.evaluate(()=>{store.apps.Valheim.c=HIDE});T=rader(await S(p));ok('et program som skjules, går ut',Math.round(T.timer.v)===285&&!/Valheim/.test(JSON.stringify(T)),JSON.stringify(T.timer.v));
    await p.evaluate(()=>{store.apps.Valheim.c='Spill';flyttSpill(store,'Hades II','Valheim')});T=rader(await S(p));lik('to spill som blir ett',[T.timer.v,T.gpu.naar.n,T.ulike.v],[705.4,'Valheim',3]);await p.close()}

  {// Windows, nettet, mikrofonen, kameraet og MAYA selv
    const px=(k,x)=>({...DAGER[k],...x}),A={...grunn,installert:[['Gammel',''],['Ny','2026-11-20'],['Kort','2026-12-22','2026-12-24'],['Borte','2026-12-22']],days:{...DAGER,
      '2026-11-20':dag({Notepad:60},{12:60},{px:{b:900,w:9,c:100,g:40,m:61,o:1,u:30,d:2048,s:512,r:['Valheim',8192]},my:{a:3,q:1,s:{oversikt:5,spill:4,'spill-ett':4}}}),
      '2026-12-19':px('2026-12-19',{px:{w:12,c:80,g:99,m:70,u:100,d:51200,s:100,t:45.5,r:['Hemmelig',20480]},mic:{Discord:90,Valheim:30,Hemmelig:300},cam:{Discord:12}}),
      '2026-12-22':px('2026-12-22',{px:{w:7,c:80,g:99,m:70,o:2,u:5,s:20,t:10,r:['Hades II',10240]},mic:{Discord:40.5},my:{a:2,n:4,k:6}}),[idag]:px(idag,{px:{w:3,u:9,d:512}})}};
    const p=await apne(A),G=await S(p),R=rader(G),M=rader(await S(p,'maya'));
    lik('omstarter, fra første målte dag',[R.omstart.v,R.omstart.uke,R.omstart.siden,m(R.omstart,'2026-12')[1]],[3,2,'2026-11-20',2]);lik('lengst uten omstart',[R.oppe.f,R.oppe.naar.k],['4 days','2026-12-19']);
    lik('hele PC-en',[R.vinduer.v,R.pccpu.v,R.pccpu.naar.k,R.pcgpu.v,R.pcgpu.naar.k,R.gpufull.v,R.pcminne.v],[12,100,'2026-11-20',99,'2026-12-22',55.5,70]);lik('mest minne, aldri et skjult spill',[R.mestminne.v,R.mestminne.naar.n],[10,'Hades II']);
    lik('nettet',[R.ned.v,R.ned.uke,R.ned.f,R.neddag.v,R.neddag.naar.k,R.opp.f,R.oppdag.v],[52.5,.5,'52.5 GB',50,'2026-12-19','632 MB',.5]);
    lik('mikrofonen per program',[R['mic:Discord'].v,R['mic:Discord'].uke,R['mic:Discord'].navn,R['mic:Discord'].siden,m(R['mic:Discord'],'2026-11')[1],R['mic:Valheim'].v,R.micdag.v,R.micdag.naar.n],[130.5,40.5,'Microphone in Discord','2026-11-20',0,30,90,'Discord']);lik('kameraet',[R['cam:Discord'].v,R.camdag.naar.k],[12,'2026-12-19']);
    lik('installert og fjernet',[R.installert.v,R.installert.uke,R.fjernet.v],[2,1,1]);ok('byttene er for lave og vises ikke',!/switch/i.test(JSON.stringify(G)));ok('ingen skjulte navn her heller',!/Hemmelig|Borte/.test(JSON.stringify(G)));
    // Prøven åpner MAYA selv én gang i dag, og det telles også.
    lik('bruken av MAYA',[M.aapnetmaya.v,M.aapnetmaya.uke,M.sok.v,M.snarveier.v,M.spiltav.v,M.side.v],[6,3,1,4,6,'Games']);
    await p.evaluate(()=>flyttSpill(store,'Valheim','Discord'));const T=rader(await S(p));lik('to som blir ett, også ved mikrofonen',[T['mic:Discord'].v,T['mic:Valheim']],[160.5,null].map(x=>x??undefined));
    await p.evaluate(()=>{const b=document.createElement('button');b.dataset.do='slettnoe';document.body.append(b);b.click();b.remove();document.querySelector('#slf input[value="Hades II"]').click();document.querySelector('#slk').click()});await p.clock.runFor(1500);const U=rader(await S(p));ok('slettet: minnet følger med',U.mestminne?.naar.n!=='Hades II',JSON.stringify(U.mestminne));await p.close()}
  {// Lite data: det som ikke er målt, vises ikke
    const p=await apne({days:{},apps:{},pc:undefined,pcti:undefined}),R=rader(await S(p));ok('første gang: ingen fane og ingen bilder',!R.timer&&await p.evaluate(()=>STATOMR.pc.forside())===null&&await p.evaluate(()=>STATOMR.maya.forside())===null,JSON.stringify(Object.keys(R)));
    const M=await S(p,'maya');ok('MAYA er tom',!M.some(g=>['cards','clips'].includes(g.id)),JSON.stringify(M.map(g=>[g.id,g.rader.map(r=>r.id)])));await p.close()}
  {const p=await apne({days:{'2026-12-25':dag({Notepad:20},{12:20})},apps:APPS}),G=await S(p),R=rader(G);lik('én dag: bare det som er målt',Object.keys(R),['timer','dager','snitt','mest','minst','helg','rekke','ulike'].concat(Object.keys(R).filter(k=>/^(ledig|lavest|spillgb|storst)/.test(k))));lik('målt null er 0',[R.helg.v,R.helg.uke],[0,0]);ok('rekka går fortsatt',R.rekke.v===1&&!R.rekke.naar);ok('ingen tall som ikke er tall',!/NaN|Infinity/.test(JSON.stringify(G)));await p.close()}
  {// En ødelagt gruppe tar ikke med seg de andre
    const p=await apne(grunn);await p.evaluate(()=>{store.ledig={'2026-12-20':null}});ok('en feil i én gruppe',(await S(p)).some(g=>g.id==='time'));await p.close()}
  {// Fem år
    const {data,klipp}=fart(5,new Date(idag+'T10:00:00+01:00')),D=Object.keys(data.days).sort();data.pcti='2021-12-01';data.pc=D.flatMap((k,j)=>[[ms(k,9),ms(k,12)],[ms(k,12,20+j%60),ms(k,17)],[ms(k,17,30),ms(k,23)]]);data.mynt={d:'2026-06-30',u:{}};D.forEach((k,j)=>{const d=data.days[k];d.o={};d.px={w:9,c:90,g:80,m:60,u:j%200,o:j%3?0:1,d:900,s:80,t:3,r:['Valheim',9e3]};d.mic={Discord:40,Valheim:20};d.my={a:3,q:2};d.l={Valheim:[9,90,9,500,300,60,90]};for(const n in d.a)d.o[n]={12:1+j%4}});data.ledig=Object.fromEntries(D.map((k,j)=>[k,{'C:':200+j%50,'D:':900}]));
    data.boss={hist:[]};const p=await apne({...data,links:[]},{'opptakliste:':JSON.stringify({l:klipp,ledig:1e11,mappe:''})});await p.clock.runFor(3e3);
    // Tidssonen er treg å spørre om. Den spørres det om én gang per gjennomgang, og på nytt i den neste, så en reise merkes.
    const sone=()=>p.evaluate(()=>{const Ekte=Intl.DateTimeFormat;let n=0;Intl.DateTimeFormat=new Proxy(Ekte,{construct:(F,a)=>{if(!a.length)n++;return new F(...a)}});try{for(let k=0;k<400;k++)pcKlokke(k)}finally{Intl.DateTimeFormat=Ekte}return n});
    lik('tidssonen leses én gang per gjennomgang',[await sone(),await sone()],[1,1]);
    // Klokka på siden står, så tiden tas utenfra. Maskinene til GitHub kan være flere ganger tregere enn en vanlig PC. En fast regneoppgave som tar 25 ms på en vanlig PC, sier hvor mye, og grensen følger den.
    let fast=1/0;for(let j=0;j<6;j++){const s=performance.now();await p.evaluate(()=>{const o={};let x=7,s=0;for(let i=0;i<2e5;i++){x=x*1103515245+12345&0x7fffffff;const k='k'+x%5e4;o[k]=(o[k]||0)+1}for(const k of Object.keys(o).sort())s+=o[k];return s});fast=Math.min(fast,performance.now()-s)}
    const GR=200*Math.max(1,Math.min(5,fast/25));
    const tid=async(f,a)=>{const s=performance.now();await p.evaluate(f,a);return Math.round(performance.now()-s)},t={};
    for(const o of['pc','maya']){t[o]=[];await require('./testhjelp.js').raskt(async()=>{const v=await tid(o=>{bibGlemTid();medBuf(()=>STATOMR[o].regn(''))},o);t[o].push(v);return v},v=>v<GR&&t[o].length>4,{ganger:15,pause:300});t[o+' forside']=await tid(o=>{STATOMR[o].forside()},o);let verst=['',0];for(const id of await p.evaluate(o=>STATOMR[o].regn('').flatMap(g=>g.rader).filter(r=>r.mnd).map(r=>r.id),o)){await p.evaluate(([o,id])=>{window.__r=STATOMR[o].regn('').flatMap(g=>g.rader).find(r=>r.id===id).mnd},[o,id]);const m=await tid(()=>{__r()});if(m>verst[1])verst=[id,m]}t[o+' måneder']=verst}
    console.log('fem år, ms:',JSON.stringify(t),'fast oppgave',Math.round(fast),'grense',Math.round(GR));// Andre programmer på maskinen kan bare gjøre det tregere, så den raskeste gangen teller.
    ok('fem år på under 200 ms per område',Math.min(...t.pc)<GR&&Math.min(...t.maya)<GR,JSON.stringify(t));
    const M=rader(await S(p,'maya',true));lik('klippene',[M.klipp.v,M.klippgb.f],[klipp.length,'gb']);await p.close()}
  ok('ingen feil på siden',!errs.length,errs.join('\n'));
}).toString()+`)(apne,ok,errs,dg,require(${JSON.stringify(__dirname+'/../program/ytelse-data.js')}));console.log(pass,'ok',fail,'feil');await b.close();process.exit(fail?1:0)`;
// Siden er en modul, så funksjonene nås ikke utenfra. Prøven bruker en kopi av siden der de er lagt ut på vinduet. Er området ikke bygget inn ennå, legges det inn her.
const les=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),ROT=fs.mkdtempSync(require('os').tmpdir()+'/statpc-'),MAPPE=ROT+'/side';let SIDE=les('index.html');const js=les('statpc.js'),slutt='</script></body>';
if(!SIDE.includes('STATOMR.pc=')){const s=SIDE.lastIndexOf(les('start.js').slice(0,200));if(s<0)throw Error('fant ikke start.js i siden');SIDE=SIDE.slice(0,s)+'const STATOMR={};\n'+js+SIDE.slice(s)}
const ende=SIDE.lastIndexOf(slutt);fs.mkdirSync(MAPPE);fs.cpSync(__dirname+'/../program/src/web',ROT+'/program/src/web',{recursive:true});fs.copyFileSync(__dirname+'/feil.js',MAPPE+'/feil.js');
fs.writeFileSync(MAPPE+'/index.html',SIDE.slice(0,ende)+';Object.assign(window,{STATOMR,samling,rang,TOM,mmTall,verdi,kurser,verdenReise,verdenKm,kvLop,span,age,pcKlokke,until,flyttSpill,HIDE,bibGlemTid,medBuf});Object.defineProperty(window,"store",{get:()=>store});'+SIDE.slice(ende));process.on('exit',()=>fs.rmSync(ROT,{recursive:true,force:true}));
new AsyncF('require','__dirname','process',kode)(require,MAPPE,process).catch(e=>{console.error(e);process.exit(1)});
