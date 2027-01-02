// Mens MAYA er lukket til skuffen, hentes ikke det du bare trenger når du ser på siden. Åpnes vinduet, hentes det med en gang. Alt er oppdiktet. document.hidden er false hele tiden i appen, så her svarer skallet. Kjør etter build.py: node side/bortero-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{SIDE,FILER,LS,mock}=require('./bevegelse-test.js');
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x).slice(0,400))};
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1400,height:940},reducedMotion:'reduce'})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(`(${mock})(${JSON.stringify({...FILER,'synlig:':'2'})});for(const[k,v]of Object.entries(${JSON.stringify(LS)}))localStorage.setItem(k,v);window.__fok=true;document.hasFocus=()=>window.__fok`);
await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.waitForFunction(()=>window.__e&&__e('loaded'));await p.waitForTimeout(1500);
const e=f=>p.evaluate(f=>__e(f),f),vent=ms=>p.waitForTimeout(ms),sett=async(v,fok)=>{await p.evaluate(([v,fok])=>{window.__F['synlig:']=v;window.__fok=fok;dispatchEvent(new Event(fok?'focus':'blur'))},[v,fok]);await vent(700)};
// Alt siden spør programmet om, og hvor ofte siden tegnes.
await e("window.__L=[];{const g=desk;desk={...g,fs:{...g.fs,readFile:(f,...a)=>{__L.push(f);return g.fs.readFile(f,...a)},writeFile:(f,...a)=>{__L.push(f);return g.fs.writeFile(f,...a)}}}}");
const spurt=async(f,re)=>{await e('__L.length=0');await e(f);await vent(150);return(await e('__L')).filter(x=>re.test(x))},NAA='Date.now()';
// [navn, det som setter opp siden, runden, det som da hentes]
const P=[
 ['Torn, mer enn ett minutt gamle tall',`tnHar=true;tnHenter=false;tnNeste=0;tnFeil='';tnD={t:${NAA}-9e4,b:{}};tnGml=false;tnSist=${NAA}-9e4;page='torn'`,'tnTikk()',/^torn:$/],
 ['sakene fra GitHub',"page='ai';aiFane='aisak';aiValgt='';SKR=[['app','made/up']];skHenter.clear();skFeil.clear();SKD.clear()",'skHent()',/^aisaker:made\/up/],
 ['mappene til prosjektene',"ideMapG=false;ideMapT=0;store.days[key(Date.now())]={a:{},h:Array(24).fill(0),ai:['caaaaaaaaaaaa'],ak:{caaaaaaaaaaaa:['c','Made up',Date.now()-6e5,Date.now()-3e5]}};page='ai';aiFane='aipro'",'ideMapSe()',/^idemapper:/],
 ['idéene til MAYA',"MI=null;miSkriver=0;miHentT=Date.now();page='ai';aiFane='aipro';aiValgt=APRMAYA;pjsF();pjsFane='ideer';miVis=true;0",'miTikk()',/^minliste:$/],
 ['spørsmålene og samtalene fra chattene',"page='ai';aiFane='ainaa';aiValgt='';acHenter=false;acSist=0",'acHent()',/^aispor:$/],
 ['tallene fra teamene',"page='ai';aiFane='ainaa';atHenter=false;atT=0;atFeil='';store.skyteam=true",'atHent()',/^aiteam:$/],
];
for(const[n,opp,runde,re]of P){
 await sett('2',true);await e(opp);let L=await spurt(runde,re);ok('framme hentes '+n,L.length>0,[L,await e('__L')]);
 await sett('0',false);await e(opp);L=await spurt(runde,re);ok('lukket til skuffen hentes ikke '+n,!L.length,L);
 await e('__L.length=0');await sett('2',true);L=(await e('__L')).filter(x=>re.test(x));ok('åpnet igjen hentes med en gang '+n,L.length>0,await e('__L'));
}
// Torn skal fortsatt spørres hvert femte minutt når vinduet er borte, ellers kommer ikke beskjedene.
await sett('0',false);await e(P[0][1].replaceAll('9e4','31e4'));ok('lukket: Torn spørres fortsatt hvert femte minutt, så beskjedene kommer',(await spurt('tnTikk()',/^torn:$/)).length===1,await e('__L'));
// Er tallene ferske, skal siden heller ikke tegnes på nytt hvert tiende sekund mens ingen ser den.
await e("tnHenter=false;tnNeste=0;tnSist=Date.now();tnD={t:Date.now(),b:{}};page='torn';window.__tg=0;{const g=V.torn;V.torn=(...a)=>{window.__tg++;return g(...a)}}0");await e('tnTikk()');await vent(150);ok('lukket: siden for Torn tegnes ikke på nytt',await e('__tg')===0,await e('__tg'));await sett('2',true);ok('åpnet igjen tegnes den',await e('__tg')>0);await sett('0',false);
// Streamers: hvert andre minutt når listen er åpen, ellers hvert femte.
await e("page='spill';sideNavn='';koVis='live';sfane='ko'");
if(await e("(()=>{try{return spillFane()==='ko'&&koVis==='live'&&!sideNavn}catch{return false}})()")){ok('lukket: listen over streamere regnes ikke som åpen',await e('stAapen()')===false);await sett('2',true);ok('framme: den er åpen',await e('stAapen()')===true)}else ok('kunne åpne listen over streamere',false);
// Et spill som dekker hele MAYA: siden tegnes ikke. Ser du en del av den, tegnes den som før, høyst én gang i minuttet.
await e("page='oversikt';sideNavn='';draw()");const maal=()=>p.evaluate(()=>__send({k:'t',n:'valheim',p:'',d:'Valheim',t:'',i:0})),tegnet=async()=>{await e('window.__n=0;{const g=window.__rt||=V.oversikt;V.oversikt=(...a)=>{window.__n++;return g(...a)}}');await e('roT=Date.now()-61e3;0');await maal();await vent(400);return e('__n')};
await maal();await sett('1',false);const synes=await tegnet();ok('spill foran, MAYA synes: tegnes',synes>0,synes);
await sett('3',false);const dekket=await tegnet();ok('spill foran som dekker MAYA: tegnes ikke',dekket===0,dekket);
await p.evaluate(()=>{window.__F['synlig:']='1'});ok('spillet dekker ikke lenger: tegnes ved neste måling',await tegnet()>0);
await sett('3',false);await tegnet();await e('window.__n=0');await sett('2',true);ok('går du til MAYA, tegnes den med en gang',await e('__n')>0);
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(feil?feil+' feil':'alt ok');process.exit(feil?1:0)})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
