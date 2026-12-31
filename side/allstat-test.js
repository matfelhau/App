// All stats: rammen, oversikten, radene, boksen måned for måned og søket. Tallene i hvert område har egne prøver. Kjør etter build.py: node side/allstat-test.js [mappe for bilder]
// Verktøyene er de samme som i veiene-test.js: MAYA i programmets egen utforming, med oppdiktede data.
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+`
// Et oppdiktet område med alt formatet har. Månedene går fra januar 2025, og august er ikke målt.
const FYLL="(()=>{const sv='<svg viewBox=\\"0 0 9 9\\"><rect width=\\"9\\" height=\\"9\\"/></svg>',MN=[];for(let m='2025-01';m<='2026-12';m=mndFlytt(m,1))MN.push(m);window.__regnet=0;for(const k in STATOMR)delete STATOMR[k];"+
"STATOMR.music={forside:()=>({v:8214,f:'tall',enhet:'songs',under:'406 h',topp:[{navn:'<b>Lantern</b>',under:'Radio',bilde:sv,v:'96 plays'}]}),regn:()=>{window.__regnet++;return[{id:'l',navn:'Listening',rader:["+
"{id:'a',navn:'Songs played',v:8214,uke:203,pluss:true,siden:'2025-01-05',mnd:()=>MN.map((m,i)=>[m,m==='2026-08'?null:i===20?999:i===3?0:i*10])},"+
"{id:'n',navn:'Not there',v:null},{id:'z',navn:'Songs after midnight',v:0,uke:0,pluss:true,siden:'2025-01-05'},"+
"{id:'r',navn:'Longest streak',v:61,f:'dager',siden:'2026-12-04',naar:{k:'2026-08-14',slutt:true},mnd:()=>[['2026-12',61]]},"+
"{id:'s',navn:'Longest song',v:14,f:'tid',siden:'2026-10-04'},{id:'h',navn:'Secret one',v:3,naar:{n:'Hades II',k:'2026-12-02'}}]},"+
"{id:'tom',navn:'Nothing here',rader:[]},{id:'song',navn:'Songs',liste:Array.from({length:30},(_,i)=>({navn:'Tune <'+i+'>',v:90-i,ikon:sv}))}]}};"+
"STATOMR.ai={forside:()=>null,regn:()=>[]};STATOMR.pc={forside(){throw Error('med vilje')},regn(){throw Error('med vilje')}};alsM.t=0;console.error=()=>{}})();draw();0";
b=await chromium.launch();const rent=p=>p.locator('#view').innerText().then(t=>t.replace(/\\s+/g,' ')),bilde=async(p,n)=>{if(process.argv[2])await p.screenshot({path:process.argv[2]+'/allstat-'+n+'.png'})};
const taster=async(p,s,t)=>{await p.fill('#alsok',t);await p.vent(s||50)};
await Promise.all([
require('./testhjelp.js').itur([
async()=>{ // Et filter i listen skal ikke skjule det du velger i søket øverst
  const p=await apne(data(),{hash:'stats/music'});await p.e(FYLL);await p.vent(200);await p.locator('[data-alsg=song] button',{hasText:'Show all'}).click();await p.vent(200);await p.fill('#alsf-song','Tune <1>');await p.vent(200);const n=await p.locator('[data-alsg=song] [data-alsn]').count();
  await p.fill('#alsok','Tune <25>');await p.vent(300);await p.keyboard.press('Enter');await p.vent(500);ok('raden du valgte i søket, vises selv om listen var filtrert',n===1&&await p.locator('[data-alsn="Tune <25>"]').count()===1&&!await p.inputValue('#alsf-song'),[n,await p.inputValue('#alsf-song').catch(()=>'')]);await p.context().close()},
async()=>{ // Music i menyen følger musikken, også når du ikke er på Stats
  const p=await apne(data(),{hash:'oversikt'}),har=()=>p.e("alsSider().includes('music')&&undSok().some(x=>x[0]==='Music'&&x[2]==='Stats')");await p.e("store.lytt=[];store.sanger=[];location.hash='stats';0");await p.vent(300);await p.e("location.hash='innstillinger';0");await p.vent(300);const a=await har();
  await p.e("lySett({s:'spiller',t:'Northern Drive',a:'Velvet Harbour',p:0,d:200,nr:1},Date.now()-24e4);lySett({s:'spiller',t:'Northern Drive',a:'Velvet Harbour',p:120,d:200,nr:1},Date.now()-12e4);0");const b=await har();await p.e("LYDO.lyslett();0");const c=await har();ok('Music kommer og går i menyen',!a&&b&&!c,[a,b,c]);await p.context().close()},
async()=>{ // Med ekte tall for Games
  const p=await apne(data(),{hash:'stats'});await p.e('VIST.clear();draw();0');const F=await p.e("({t:dur(alsForside('games').v),n:document.querySelectorAll('.alst a').length})");ok('oversikten viser Games',await p.locator('.als-games .alsn').count()===1&&F.n>0,F);ok('bildene av spillene kan fylles inn',await p.e("alsForside('games').topp.every(x=>VIST.has(medNavn(x.n).id))"));await bilde(p,'alle');
  await p.locator('.als-games .alsh').click();await p.vent(200);ok('overskriften går til området',await p.e('location.hash')==='#stats/games'&&await p.locator('#nav button[aria-current=page]').innerText()==='Games');
  await p.locator('.alsj',{hasText:'Valheim'}).click();await p.vent(200);ok('ett spill har egne tall',await p.e('location.hash')==='#stats/games/Valheim'&&await p.locator('.stthe h2').innerText()==='Valheim');await bilde(p,'spill');
  // Resten av denne delen prøver den vanlige rammen (som AI bruker), så siden for ett spill er tatt bort her. Den har sin egen prøve, statside-test.
  await p.e("(()=>{const g=STATOMR.games;g.liste=g.side=g.sted=null;const h=g.hver;g.hver=()=>({...h(),alle:'All games'});g.tomme={tid:'None yet',okter:'None yet',vaner:'None yet',prest:'None found'}})();alsM.t=0;draw();0");await p.vent(200);
  // Veien tilbake: gruppene for alle spill blir stående, og ett trykk går dit. En gruppe uten tall sier det.
  const M=()=>p.evaluate(()=>[...document.querySelectorAll('.alsv>:is(h6,button)')].map(e=>e.textContent).join());const valgt=await M();ok('stien står foran navnet',(await p.locator('.alstv').innerText()).replace(/\\s+/g,'')==='Stats/Games/');await p.evaluate(()=>{const m=document.getElementById('main'),s=document.createElement('div');s.id='luft';s.style.height='2000px';m.append(s);m.dispatchEvent(new WheelEvent('wheel',{bubbles:true}));m.scrollTop=150});await p.vent(200);ok('siden er rullet',await p.evaluate(()=>document.getElementById('main').scrollTop)===150);ok('ingen gruppe er merket når et spill er valgt',!await p.locator('.alsv button[aria-current]').count());await p.evaluate(()=>document.getElementById('luft').remove());
  ok('alle gruppene står på siden, eller sier at de er tomme',await p.evaluate(()=>[...document.querySelectorAll('.alsv button')].filter(b=>b.dataset.id!=='ko').every(b=>[...document.querySelectorAll('.alsR h2')].some(h=>h.textContent===b.textContent))));
  await p.locator('.alsv button',{hasText:'Sessions'}).click();await p.vent(900);ok('gruppen går tilbake til alle spill',await p.e('location.hash')==='#stats/games'&&!await p.locator('.alsvn').count()&&await p.locator('.alsv [aria-current]').innerText()==='Sessions',await p.e('location.hash'));ok('menyen er den samme med og uten et valgt spill',valgt===await M()&&/^All games,Time,Sessions/.test(valgt),[valgt,await M()]);
  await p.e("location.hash='stats/games/Valheim';0");await p.vent(200);await p.locator('.alstv a',{hasText:'Games'}).click();await p.vent(200);ok('stien går tilbake',await p.e('location.hash')==='#stats/games');await p.e("location.hash='stats/games/Valheim';0");await p.vent(200);
  await p.e("store.skjulte=['Valheim'];draw();0");await p.vent(100);ok('et skjult spill nevnes ikke',!/Valheim/.test(await p.locator('#main').innerText()),await rent(p));
  await p.e("location.hash='stats';0");await p.vent(200);ok('heller ikke i oversikten',!/Valheim/.test(await p.locator('#main').innerHTML()));
  ok('beløp står ikke her',!(await p.e("JSON.stringify(alsHver('games').L.map(x=>alsRegn('games',x.id)))")).includes('Money'));ok('ingen feil',!p.feil.length,p.feil);
},
async()=>{ // Hele boksen på oversikten er en knapp, det inni beholder sine egne trykk
  const p=await apne(data(),{hash:'stats'});await p.vent(1500);
  const b=await p.locator('[data-alsb]').evaluateAll(l=>l.map(x=>({o:x.dataset.alsb,c:getComputedStyle(x).cursor})));ok('boksene viser at de kan trykkes',b.some(x=>x.o==='games')&&b.every(x=>x.c==='pointer'),b);
  for(const {o} of b){await p.e("location.hash='stats';0");await p.vent(150);const h=p.locator('[data-alsb="'+o+'"]');await h.click({position:{x:4,y:4}});await p.vent(150);ok('trykk i kanten åpner '+o,await p.e('location.hash')==='#stats/'+o,await p.e('location.hash'));}
  await p.e("location.hash='stats';0");await p.vent(150);const g=p.locator('[data-alsb="games"] a[href*="games/"]').first();
  if(await g.count()){const m=await g.getAttribute('href');await g.click();await p.vent(150);ok('et spill i boksen åpner spillet',decodeURI(await p.e('location.hash'))===decodeURI(m),[m,await p.e('location.hash')]);}else ok('fant et spill i boksen',false,await p.locator('[data-alsb="games"]').innerHTML());
  ok('ingen feil',!p.feil.length,p.feil);
},
async()=>{ // Pekeren på en boks: streken over lenken blir ikke blå, og de tomme rutene synes like godt som før (Mathias, 31.12.2026)
  const p=await apne(data(),{hash:'stats'});await p.e("STATOMR.coding={forside:()=>({v:14,f:'tall',enhet:'days in a row',under:'63 h 52 min coding',dager:Array.from({length:84},(_,i)=>i<65?0:60+i*7%240)}),regn:()=>[]};alsM.t=0;VIST.clear();draw();0");await p.vent(300);
  const maal=o=>p.evaluate(o=>{const b=document.querySelector('[data-alsb="'+o+'"]'),c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),rgb=f=>{c.fillStyle='#fff';c.fillRect(0,0,1,1);c.fillStyle=f;c.fillRect(0,0,1,1);return[...c.getImageData(0,0,1,1).data]},g=e=>getComputedStyle(e),bak=rgb(g(b).backgroundColor),d=f=>{const a=rgb(f);return Math.round(Math.abs((a[0]*3+a[1]*6+a[2])-(bak[0]*3+bak[1]*6+bak[2]))/10)},s=rgb(g(b.querySelector('.alsse')).borderTopColor),r=b.querySelector('.alsq [data-v="0"]');return{blaa:Math.max(...s.slice(0,3))-Math.min(...s.slice(0,3)),strek:d(g(b.querySelector('.alsse')).borderTopColor),rute:r?d(g(r).backgroundColor):null,bak}},o);
  for(const m of['light','dark']){await p.emulateMedia({colorScheme:m});await p.e("document.documentElement.style.colorScheme='"+m+"';0");
    for(const o of await p.locator('[data-alsb]').evaluateAll(l=>l.map(x=>x.dataset.alsb))){await p.mouse.move(1,1);await p.locator('[data-alsb="'+o+'"]').hover({position:{x:6,y:6}});await p.vent(400);const M=await maal(o);ok(m+': streken i '+o+' er rolig under pekeren',M.blaa<40&&M.strek>=6,M);if(o==='coding'){ok(m+': tomme ruter synes under pekeren',M.rute>=8,M);await bilde(p,'peker-'+m)}}}
  ok('ingen feil',!p.feil.length,p.feil);await p.context().close()},
async()=>{ // Rader, lister og måneder
  const p=await apne(data(),{hash:'stats/music'});await p.e(FYLL);await p.e("store.skjulte=['Hades II'];alsM.t=0;draw();0");await p.vent(100);const t=await rent(p);
  ok('fanene er de med innhold',(await p.locator('#nav [data-do=alsfane]').allInnerTexts()).join()==='Music',await p.locator('#nav [data-do=alsfane]').allInnerTexts());ok('ikke målt vises ikke',!t.includes('Not there'));ok('en tom gruppe vises ikke',!t.includes('Nothing here'));ok('et skjult spill tar raden med seg',!t.includes('Secret'));
  ok('overskriften sier In all, og ingen rad sier når MAYA begynte å telle',/Listening In all This week/.test(t)&&/Longest song/.test(t)&&!/Since \\d/.test(t),t.slice(0,400));ok('uka får pluss bare når det kom noe',/8,214 \\+203/.test(t)&&/midnight 0 0/.test(t),t.slice(0,400));ok('rekorden har dagen sin',/Ended 14 August 61 days/.test(t),t);
  const kan=await p.locator('button.alsd').allInnerTexts();ok('bare en rad med flere måneder kan åpnes',kan.length===1&&/Songs played/.test(kan[0]),kan);
  await p.locator('button.alsd').click();await p.vent(100);const M=await p.locator('.alss>div').evaluateAll(E=>E.map(e=>[e.className.trim(),e.dataset.tip,e.querySelector('u').offsetHeight]));
  ok('tolv måneder, og toppen er merket',M.length===12&&M.filter(m=>m[0]==='topp').length===1&&/September 2026\\t999/.test(M[8][1])&&M[8][0]==='topp',M);ok('en måned uten måling er ikke null',/Not measured/.test(M[7][1])&&M[7][2]===0&&M[7][0]==='uten',M[7]);await bilde(p,'maaned');
  await p.locator('[data-do=alsbla][data-id="1"]').click();await p.vent(100);ok('du kan gå tilbake',/January 2025 to December 2025/.test(await rent(p))&&await p.locator('[data-do=alsbla][data-id="1"]').isDisabled());ok('et målt null er null',/April 2025\\t0/.test(await p.locator('.alss>div').nth(3).getAttribute('data-tip')));
  await p.locator('button.alsd').click();await p.vent(100);ok('et trykk til lukker',await p.locator('.alsa').count()===0);
  ok('listen er kort først',await p.locator('.alsli>*').count()===10);await p.locator('[data-do=alsalle]').click();await p.vent(100);ok('og viser alt etter et trykk',await p.locator('.alsli>*').count()===30);ok('og kan kortes igjen',/Show fewer/.test(await rent(p)));ok('navn er tekst',/Tune <0>/.test(await rent(p)));
  await p.locator('[data-do=alsgr][data-id=song]').click();await p.vent(900);await p.e('alsRull();0');ok('gruppen du går til, er merket',await p.locator('.alsv [aria-current=true]').innerText()==='Songs');
  await p.e("location.hash='stats';0");await p.vent(200);ok('et område som feiler, tar ikke med seg resten',/8,214 songs/.test(await rent(p))&&/<b>Lantern<\\/b>/.test(await rent(p)),await rent(p));ok('ingen feil',!p.feil.length,p.feil);
},
async()=>{ // Søket
  const p=await apne(data(),{hash:'stats'});await p.e(FYLL);const f0=await p.e('__regnet');await taster(p,0,'longest');const L=await p.locator('#alssk button').allInnerTexts();ok('søket finner radene',L.length===2&&/Longest streak/.test(L[0])&&/61 days/.test(L[0]),L);ok('ordet er merket',await p.locator('#alssk mark').first().innerText()==='Longest');
  await taster(p,0,'longest son');ok('flere ord',await p.locator('#alssk button').count()===1);await taster(p,0,'qqq');ok('ingen treff sier det',/No matches/.test(await p.locator('#alssk').innerText()));ok('regnes ikke på nytt for hver bokstav',await p.e('__regnet')-f0<=1,await p.e('__regnet'));
  await taster(p,0,'long');await p.keyboard.press('ArrowDown');await p.vent(20);ok('piltasten flytter',await p.locator('#alssk [aria-selected=true]').innerText().then(t=>/Longest song/.test(t)));await p.keyboard.press('ArrowUp');await p.keyboard.press('Enter');await p.vent(300);
  ok('Enter går til raden',await p.e('location.hash')==='#stats/music'&&await p.locator('.alsd.lys').count()===1&&!await p.locator('#alssk').count());
  await taster(p,0,'tune <27');await p.locator('#alssk button').first().click();await p.vent(300);const y=await p.locator('[data-alsn="Tune <27>"]').boundingBox();ok('et treff langt nede i en liste blir synlig',y&&y.y>0&&y.y<900,y);
  await taster(p,0,'song');await p.keyboard.press('Escape');ok('Esc tømmer',await p.inputValue('#alsok')===''&&!await p.locator('#alssk').count());ok('ingen feil',!p.feil.length,p.feil);
},
async()=>{ // Søket finner tallene for ett spill, litt etter litt
  const p=await apne(data(),{hash:'stats'});await taster(p,300,'valheim');for(let i=0;i<60&&!await p.locator('#alssk button',{hasText:'Hours played'}).count();i++)await p.vent(100);const L=await p.locator('#alssk button').allInnerTexts();ok('spillet står først',/^Valheim/.test(L[0])&&L.length>3,L);await p.locator('#alssk button').nth(L.findIndex(t=>/Hours played/.test(t))).click();await p.vent(300);ok('raden hos spillet åpnes',await p.e('location.hash')==='#stats/games/Valheim'&&await p.locator('.alsd.lys').count()===1,await p.e('location.hash'));ok('ingen feil',!p.feil.length,p.feil);
},
async()=>{ // Ingen data, og små vinduer
  const p=await apne(data({days:{},sess:[],foer:{},ko:[],fullfort:[],serier:{}}),{hash:'stats'});ok('en tom side sier det',/No numbers yet/.test(await rent(p)),await rent(p));ok('uten søk når det ikke er noe å finne',!await p.locator('#alsok').count());await p.context().close();
  const d=await apne(data({days:{[dag(0)]:{a:{Valheim:60},h:Array(24).fill(0),ai:[]}},sess:[{n:'Valheim',s:kl(0,'12:00'),e:kl(0,'13:00'),m:60}]}),{hash:'stats'}),br=await d.evaluate(()=>{const r=document.querySelector('.alsdd i').getBoundingClientRect();return{width:r.width}});ok('én dag er ikke én stor kloss',br.width<=64,br);await d.context().close();
  const q=await apne(data(),{hash:'stats/games'});for(const w of[1440,1000,700,420]){await q.setViewportSize({width:w,height:900});await q.vent(100);for(const h of['stats','stats/games']){await q.e("location.hash='"+h+"';0");await q.vent(200);const K=await q.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,...[...document.querySelectorAll('.alsd>.el,.alsn,.alshd h2,.alsd b,.alsu')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)]);ok(h+' ved '+w+': ingenting er kuttet',!K[0]&&K.length===1,K);await bilde(q,h.replace('/','-')+w)}}ok('ingen feil',!q.feil.length,q.feil);
},
async()=>{ // Fem år med data
  const days={},sess=[];for(let k=0;k<1825;k++){const a={Code:30};for(let i=0;i<3;i++){const n='Spill '+((k*7+i*13)%40),m=30+(k*i)%90,s=kl(k,(12+i*3)+':00');a[n]=m;sess.push({n,s,e:s+m*6e4,m})}days[dag(k)]={a,h:Array(24).fill(5),ai:[]}}sess.sort((a,b)=>a.s-b.s);const apps={Code:{c:'Koding'}};for(let i=0;i<40;i++)apps['Spill '+i]={c:'Spill'};
  const p=await apne(data({days,sess,apps}),{hash:'oversikt'});const ms=await p.evaluate(()=>0).then(()=>p.e("(()=>{const f=window.__ekteTid||performance.now.bind(performance),t=f();alsM.t=0;location.hash='stats/games';page='stats';draw();return f()-t})()"));ok('siden åpnes fort med fem år ('+Math.round(ms)+' ms)',ms<1500,ms);ok('ingen feil',!p.feil.length,p.feil);
},
].map(f=>()=>f().catch(e=>ok('prøven kjørte ferdig',false,e.stack))))]);await b.close();fs.unlinkSync(HTML);`;
new AsyncF('require','__dirname','process',kode+"\nconsole.log(pass+' ok '+feil+' feil');process.exit(feil?1:0)")(require,__dirname,process);
