// Artister og sanger i Game Market. Kjør etter build.py: node side/musikkbors-test.js. Alle navn er funnet på.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs');
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(__dirname+'/index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,700))},errs=[];
const T=(k,t='12:00')=>+new Date(`${k}T${t}:00+01:00`),pl=(k,n)=>new Date(T(k)+n*864e5).toISOString().slice(0,10),nær=(a,b,e=.02)=>Math.abs(a-b)<=e;
const D0='2026-12-31',SP={Alfa:60,Beta:120,Gamma:90};
// Sangene: [navn, artist, lengde, album]. Nummeret er plassen i lytt.
const S=[['Lost Letters','Velvet Harbor',200,'One'],['Lost Letters (feat. Other)','Velvet Harbor',200,'One'],['Slow Neon','Velvet Harbor',200,'Two'],['Night Seat','Nora Lune',180,'Three'],['Paper Sky','Nora Lune',180,''],['No Artist','',180,''],['Long Talk','Talk Show',3600,''],['Short','Skip Me',200,''],['Two Days','Milo Frost',200,''],['Old One','Early Bird',200,''],['Nine','Kid Aurora',200,'']];
// hva(k) gir [sang, sekunder] for dagen.
function data(til,hva,o={}){
  const days={},sess=[];for(let k=pl(D0,-50);k<=til;k=pl(k,1)){const a={YouTube:20};let t=T(k,'10:00');for(const[g,m]of Object.entries(SP)){const x=m/7*(1+Math.sin(T(k)/3e8+g.length));if(!(x>=1))continue;a[g]=x;sess.push({n:g,s:t,e:t+x*6e4,m:x});t+=x*6e4+6e5}const ly=[];let s=14*3600;for(const[i,m]of hva(k)){ly.push(i,s,m);s+=m+5}days[k]={a,h:Array(24).fill(0),ai:[],...(ly.length?{ly}:{})}}
  return{v:1,imported:true,hide:[],off:false,links:[],apps:{YouTube:{c:'Video'},Spotify:{c:'Musikk'},...Object.fromEntries(Object.keys(SP).map(g=>[g,{c:'Spill'}]))},days,sess,lytt:S.map(x=>[...x]),hvile:pl(D0,-50),nykurs:{d:pl(D0,-40),f:'prove',o:pl(D0,-30),m:pl(D0,-39),kd:pl(D0,-20),t:pl(D0,-20)},mynt:{d:pl(D0,-9),u:{}},market:[],ldr:{r:T('2026-12-29'),t:'2026-12-28',p:3,m:'2027-01'},...o};
}
(async()=>{const b=await chromium.launch();
const apne=async(d,nu,w=1400)=>{const p=await(await b.newContext({viewport:{width:w,height:940},locale:'en-GB',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify(d)})})`);require('./testhjelp.js').rolig(p);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb').click());await p.clock.runFor(300);p.e=f=>p.evaluate(f=>__e(f),f);p.tikk=()=>p.e('utbSist=0;selgSist=0;mxSist=0;inSist=0;cnSist=0;selgSjekk();indeksSjekk();utbSjekk();soft();1').then(()=>p.clock.runFor(200));return p};
const til=async(p,t)=>{await p.clock.setFixedTime(t);await p.clock.runFor(100);await p.tikk()},marked=async(p,v)=>{await p.evaluate(()=>location.hash='challenges');await new Promise(r=>setTimeout(r,60));await p.clock.runFor(300);await p.e(`fane='market';mvis='${v}';draw();1`);await p.clock.runFor(300)},trykk=async(p,s)=>{await p.evaluate(s=>document.querySelector(s).click(),s);await p.clock.runFor(200)},t=(p,s)=>p.textContent(s);
const VH='art:velvet harbor',LL='sang:velvet harbor¦lostletters',NL='art:nora lune';
// Fire dager fra 2. januar. Sang 0 og 1 er den samme. Sang 9 er bare hørt før 2. januar.
const start=k=>k<'2027-01-02'?Array(4).fill([9,200]):k<='2027-01-05'?[[0,200],[1,200],[0,180],[3,180],[4,180],[4,90],[5,180],[5,180],[5,180],[6,3000],[6,3000],[6,3000],[7,20],[7,20],[7,25],...(k<='2027-01-04'?[[10,200],[10,200],[10,200]]:[]),...(k<='2027-01-03'?Array(6).fill([8,200]):[])]:[];
{const N='2027-01-05',d=data(N,start),p=await apne(d,T(N,'20:00'));await p.tikk();
 const n=JSON.parse(await p.e('JSON.stringify(store.musbors.n)'));
 ok('to skrivemåter er én sang',n[LL]?.[1]==='Lost Letters'||n[LL]?.[1]==='Lost Letters (feat. Other)',n);ok('bare det som er hørt ti ganger på tre dager',JSON.stringify(Object.keys(n).sort())===JSON.stringify([NL,VH,LL].sort()),Object.keys(n));
 ok('pris fra midnatt etter',Object.values(n).every(x=>x[0]==='2027-01-06'),n);ok('ingen pris før det',!(await p.e('[...kurser().keys()].some(mxEr)')));
 await marked(p,'m');ok('tomt før noe er på børsen',/No prices yet[^]*ten plays on at least three days/.test(await t(p,'#main'))&&await p.locator('.tms a[href="#musikk"]').count()===1);
 await til(p,T('2027-01-06','00:00')+1000);const P=JSON.parse(await p.e(`JSON.stringify([naa(kurser(),'${VH}'),naa(kurser(),'${LL}')])`));ok('en artist starter på 10 og en sang på 5',nær(P[0],10,.1)&&nær(P[1],5,.05),P);
 ok('dagens endring måles mot startprisen',await p.e(`Math.abs(knIgår(kurser().get('${VH}'))-10)<.01`));await p.context().close()}
// Et halvt år: to artister du hører hver dag, og en du slutter med i mars og begynner på igjen i juni.
const SLUTT='2027-06-25',hver=k=>k<'2027-01-02'?[]:[[0,200],[2,200],[2,200],[10,200],...(k<'2027-03-01'||k>='2027-06-01'?[[3,180],[3,180]]:[])],full=data(SLUTT,hver);
const fram=`(()=>{const ekte=Date.now;for(const k of Object.keys(store.days).filter(k=>k>'2027-01-01').sort()){const t=+from(k)+8e7;Date.now=()=>t;mxSist=0;mxSjekk(t)}Date.now=ekte;return JSON.stringify(store.musbors)})()`;
{const p=await apne(full,T(SLUTT,'21:00'));const spill=`JSON.stringify([[...kurser()].filter(x=>catOf(x[0])==='Spill'),ldrAlleSp(kurser()).map(o=>[o.c,o.N,[...o.E]]),Object.entries(store.mynt.u)])`;
 await p.e("store.musbors={d:'2027-01-02',n:{}};1");await p.clock.setFixedTime(T(SLUTT,'21:00'));const uten=await p.e(spill);await p.e(fram);const med=await p.e(spill),U=JSON.parse(uten),M=JSON.parse(med);ok('priser på spill, Leaderboard og lønn er helt like med musikk',med===uten,[0,1,2].map(i=>{const a=JSON.stringify(U[i]),b=JSON.stringify(M[i]);let j=0;while(j<a.length&&a[j]===b[j])j++;return a===b?'likt':[j,a.slice(j-80,j+80),b.slice(j-80,j+80)]}));
 ok('de andre spillerne handler aldri musikk',!(await p.e('ldrAlleSp(kurser()).some(o=>o.N.some(h=>mxEr(h[1]))||[...o.E.keys()].some(mxEr))')));
 const J=await p.e('JSON.stringify(store)'),K=JSON.parse(await p.e("JSON.stringify(Object.fromEntries([...kurser()].filter(x=>mxEr(x[0]))))")),KON=JSON.parse(await p.e("JSON.stringify([...kurser().kon].filter(x=>mxEr(x[0])))"));
 ok('en du slutter å høre på, går konkurs og kommer tilbake',KON.some(([g,L])=>g===NL&&L[0][1]),KON);const n=K[NL].length,tilb=KON.find(x=>x[0]===NL)?.[1][0][1];ok('tilbake på startprisen, etter ti nye avspillinger',nær(K[NL][tilb-1],0)&&nær(K[NL][tilb],10,1.5)&&n-1-tilb>=18&&n-1-tilb<=20,[tilb,n,K[NL].slice(tilb-2,tilb+2)]);
 ok('prisene er over null og i rimelig størrelse',K[VH].slice(-100).every(v=>v>1&&v<300),K[VH].slice(-5));
 // Gamle priser står når dagen går videre.
 const ug=JSON.parse(J);for(const k of Object.keys(ug.days))if(k>'2027-06-10')delete ug.days[k];ug.sess=ug.sess.filter(x=>x.e<T('2027-06-10','23:59'));const q=await apne(ug,T('2027-06-10','23:00')),G=JSON.parse(await q.e("JSON.stringify(Object.fromEntries([...kurser()].filter(x=>mxEr(x[0]))))"));
 ok('gamle priser røres aldri',Object.entries(G).every(([g,P])=>P.slice(0,-1).every((v,i)=>Math.abs(v-K[g][i])<1e-9)),Object.keys(G));await q.context().close();
 // Midnatt: ingen hopp, og banen ender på prisen.
 ok('ingen hopp ved midnatt',JSON.parse(await p.e(`JSON.stringify([1,2,3,20].map(d=>{const K=kurser(),g='${VH}',k=key(dayAt(d)),e=prisBane(K,g,k)(+dayAt(d-1));return Math.abs(e-K.get(g).at(-1-d))}))`)).every(v=>v<.01));
 // Handel, utbytte og fond.
 await p.tikk();await p.e(`handle('${VH}',200/naa(kurser(),'${VH}'));handle('${LL}',50/naa(kurser(),'${LL}'));1`);ok('kjøp av begge',await p.e(`eier('${VH}')>0&&eier('${LL}')>0`));
 const V=await p.e('verdi(kurser())');await p.e(`handle('${LL}',-eier('${LL}'));1`);ok('et salg endrer ikke det du har',nær(await p.e('verdi(kurser())'),V,.02),V);
 const F=JSON.parse(await p.e("JSON.stringify(inAlle().find(r=>r.id==='musikk'))"));ok('fondet Music har artistene, ingen sanger',F.M.length>=2&&F.M.every(m=>m[0].startsWith('art:')),F);ok('All games har ingen musikk',!(await p.e("inAlle().find(r=>r.id==='alle').M.some(m=>mxEr(m[0]))")));
 const sats=JSON.parse(await p.e(`JSON.stringify([utbSats(kurser(),'${VH}','2027-06-14'),utbSats(kurser(),'${NL}','2027-05-03')])`));ok('fullt utbytte når du hører som vanlig, minste når du ikke gjør det',nær(sats[0],.01,.0005)&&nær(sats[1],.0025,1e-9),sats);
 await marked(p,'m');const navn=()=>p.$$eval('#gmsi .gmsr',L=>L.map(e=>e.querySelector('b').textContent));
 ok('artistene står i listen, med sangene under den som er valgt',(await navn()).includes('Velvet Harbor')&&await p.locator('.mxs').count()===1,await navn());
 await p.e(`aksje='${NL}';mxApen.clear();draw();1`);await p.clock.runFor(200);await trykk(p,`.gmsr[data-id="${VH}"]`);await p.clock.runFor(400);ok('et trykk velger artisten og viser sangene',await p.e(`aksje==='${VH}'`)&&await p.locator(`[data-mxs="${VH}"] .gmsr`).count()===2);
 ok('andelene står under navnet',/shares/.test(await t(p,`.gmsr[data-id="${VH}"]`)));await trykk(p,`.gmsr[data-id="${VH}"]`);await new Promise(r=>setTimeout(r,500));await p.clock.runFor(600);ok('et nytt trykk lukker dem',await p.locator(`[data-mxs="${VH}"]`).count()===0);
 ok('ingen liste over eiere',await p.locator('.lveier').count()===0);await trykk(p,`.gmsr[data-id="${VH}"]`);await trykk(p,`.gmsr[data-id="${LL}"]`);ok('artisten står under sangen over grafen',/Lost Letters.*Velvet Harbor/.test(await t(p,'.gmsh h2')));
 await p.selectOption('#gmssort','opp');await p.clock.runFor(200);ok('Biggest rise er én liste, med artisten under sangen',await p.locator('.mxs').count()===0&&(await p.$$eval('#gmsi .gmsr small',L=>L.map(e=>e.textContent))).includes('Velvet Harbor'));await p.selectOption('#gmssort','pris');
 ok('artisten står under sangen også når du eier den',await p.e(`handle('${LL}',1)`)&&await p.e(`gmsRad(kurser(),'${LL}',true)`).then(x=>/Velvet Harbor/.test(x)&&!/share/.test(x)));await p.e(`handle('${LL}',-eier('${LL}'));1`);
 await p.fill('#gmsq','nora');ok('søket finner sanger på artistens navn',JSON.stringify((await navn()).sort())===JSON.stringify(['Night Seat','Nora Lune']),await navn());await p.fill('#gmsq','');
 for(const v of['x','d','w','m','a']){await p.e(`bsV='${v}';draw();1`);await p.clock.runFor(1200);ok('grafen tegnes: '+v,await p.locator('#bsfelt svg path').count()>0)}
 for(const w of[1400,900,420]){await p.setViewportSize({width:w,height:900});await p.clock.runFor(300);const q=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);ok(`uten sideveis rulling: ${w}`,q<=0,q)}await p.setViewportSize({width:1400,height:940});
 await p.e("mvis='x';draw();1");await p.clock.runFor(200);ok('Music står under Funds',/Music\s*\d+ artists/.test(await t(p,'#main')),(await t(p,'#main')).slice(0,400));await p.e('IXDO.inny();1');await p.clock.runFor(200);ok('musikk kan være med i egne fond',await p.locator('#ing3 .inr').count()>=3);await p.e('IXDO.inavbryt();1');
 await p.e("mvis='c';cnDel='s';draw();1");await p.clock.runFor(200);ok('andelene i Your coins',/1 artist/.test(await t(p,'#main'))&&/Velvet Harbor/.test(await t(p,'#main')));
 // Automatic: «While I play» teller det du hører, og «When I finish» er bare for spill.
 await p.e(`mvis='m';aksje='${VH}';draw();KRDO.auapne();KRDO.krny('spill');1`);await p.clock.runFor(300);ok('When I finish er stengt for musikk',await p.evaluate(()=>{const e=document.querySelector('[data-id="naar|ferdig"]');return!!e&&/Only for games/.test(e.outerHTML)}));
 ok('While I play teller minuttene du har hørt',await p.e(`Math.abs(krBrukt(0,'${VH}')-mxTid(key(Date.now()),'${VH}'))<1e-9&&krBrukt(0,'${VH}')>9`));await p.keyboard.press('Escape');await p.clock.runFor(300);
 // Mandag: utbyttet kommer én gang.
 await til(p,T('2027-06-28','09:00'));await p.tikk();await p.tikk();ok('utbyttet kommer én gang',await p.e(`handler().filter(h=>h[1]==='${VH}'&&utbRad(h)).length`)===1);
 // Sletting av musikken: navnene er borte, saldoen er ikke under null, og Undo gir alt tilbake.
 const før=await p.e('JSON.stringify([store.musbors.n,store.market])');await p.e('LYDO.lyslett();1');await p.clock.runFor(200);ok('navnene går når musikken slettes',!/Velvet|Nora/.test(await p.e('JSON.stringify([store.musbors,store.market,store.indeks])'))&&await p.e('ubrukt()')>=-.01);
 await p.e('undone();1');await p.clock.runFor(200);ok('Undo gir alt tilbake',await p.e('JSON.stringify([store.musbors.n,store.market])')===før);await p.context().close()}
// Over midnatt: det som er hørt etter at dagen var over, hører til den neste dagen, også når avspillingen blir lengre senere.
{const d=data('2027-02-10',k=>k>='2027-01-02'?[[0,200],[0,200],[0,200],[3,180]]:[]);d.days['2027-02-10'].ly.push(2,86340,58,3,86390,9);d.musbors={d:'2027-01-02',n:{[VH]:['2027-01-06','Velvet Harbor'],[NL]:['2027-01-14','Nora Lune']}};
 const p=await apne(d,T('2027-02-11','00:00')+2e4);await p.tikk();const les=()=>p.e(`JSON.stringify([kurser().get('${VH}').slice(0,-1),kurser().get('${NL}').slice(0,-1),mxTid('2027-02-10','${VH}')*60,mxTid('2027-02-10','${NL}')*60])`),a=await les();
 await p.e("(()=>{const L=store.days['2027-02-10'].ly;L[L.length-4]=200;L[L.length-1]=170;store.days['2027-02-11']={a:{},h:Array(24).fill(0),ai:[]};lyNr++;dirty=true})();1");ok('gårsdagens pris og tid står når sangen varer over midnatt',await les()===a,[a.slice(-80),(await les()).slice(-80)]);
 const n=JSON.parse(await p.e(`JSON.stringify([mxDag(store,'2027-02-11').T.get('${VH}').slice(0,2),mxDag(store,'2027-02-11').T.get('${NL}').slice(0,2)])`));ok('resten hører til den neste dagen, og hver avspilling teller én gang',JSON.stringify(n)==='[[142,0],[170,1]]',n);
 await p.e("store.days['2027-02-11'].ly=[0,40000,200];lyNr++;1");await til(p,T('2027-02-12','10:00'));await p.tikk();const l=JSON.parse(await p.e('JSON.stringify(store.musbors.l)'));ok('bare det som ble lengre, huskes videre',JSON.stringify(l['2027-02-10'])===JSON.stringify({86340:58,86390:9}),l);
 const J=await p.e('JSON.stringify(store.musbors)');ok('det huskes etter omstart',await p.e(`(()=>{const s=structuredClone(store);mxRensk(s);return JSON.stringify(s.musbors)})()`)===J);await p.context().close()}
// Musikk på mobilen ses ikke, og loggen kan være av: dager uten musikk gir ikke konkurs. Ny musikk vokser ikke dobbelt.
{const d=data('2027-05-20',k=>k>='2027-01-02'&&k<'2027-02-20'?[[0,200],[0,200],[2,200],[3,180]]:[],{musbors:{d:'2027-01-02',n:{[VH]:['2027-01-06','Velvet Harbor'],[NL]:['2027-01-14','Nora Lune']}}});
 const p=await apne(d,T('2027-05-20','20:00'));ok('tre måneder uten musikk gir ikke konkurs',!(await p.e(`[...kurser().kon.keys()].some(mxEr)`))&&await p.e(`naa(kurser(),'${VH}')>.5`));
 ok('ingen dobbel vekst de første ukene',await p.e(`kurser().st.get('${VH}').filter(Boolean).every(s=>s.mm)&&kurser().st.get('Alfa').filter(Boolean).every(s=>!s.mm)`));await p.context().close()}
{const p=await apne(data('2027-01-05',()=>[],{musbors:{d:'2027-01-02',n:{[VH]:['2027-01-03','Velvet Harbor'],'art:x':['feil','X'],Alfa:['2027-01-03','Alfa'],[LL]:['2027-01-03','Lost Letters',7]}}}),T('2027-01-05','20:00'));
 ok('ødelagte rader kastes',await p.e('JSON.stringify(store.musbors.n)')===JSON.stringify({[VH]:['2027-01-03','Velvet Harbor'],[LL]:['2027-01-03','Lost Letters','','']}),await p.e('JSON.stringify(store.musbors.n)'));await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);console.log(pass,'ok',feil,'feil');await b.close();process.exit(feil?1:0)})().catch(e=>{console.error(e);process.exit(1)});
