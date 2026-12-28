// Boksen når du peker på et spill: musa kan flyttes inn på den, og et trykk åpner spillet. Kjør etter build.py: node side/pekeboks-test.js
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{let feil=0;const ok=(n,v,s='')=>{console.log(v?'ok  ':'FAIL',n,v?'':typeof s==='string'?s:JSON.stringify(s));if(!v)feil++};
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('</script></body>',()=>';window.__e=s=>eval(s);</script></body>');
const b=await chromium.launch(),p=await b.newPage({timezoneId:'Europe/Oslo',viewport:{width:1300,height:1000}}),F=[];p.on('pageerror',e=>F.push(e.message));
await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));await p.clock.install({time:new Date('2026-12-28T15:00:00+01:00')});await p.goto('file://'+path.join(__dirname,'index.html'));
const e=s=>p.evaluate(s=>window.__e(s),s),gaa=async h=>{await p.mouse.move(2,2);await e(`location.hash='${h}';0`);await p.waitForTimeout(100);await p.clock.runFor(600);await e('draw();0')},hash=()=>e('decodeURIComponent(location.hash)'),synlig=async(id='tip')=>await p.locator('#'+id).count()>0&&await p.locator('#'+id).isVisible(),boks=async(id='tip')=>p.locator('#'+id).boundingBox();
await e(`cur=null;demo=false;store=fresh();loaded=false;for(const[n,k,h,m]of[['Genshin Impact','2026-12-27',19,60],['Honkai: Star Rail','2026-12-27',21,45],['Genshin Impact','2026-12-27',22,50],['Valheim','2026-12-26',20,100],['Hades II','2026-12-23',20,130],['Notepad','2026-12-27',12,0]]){store.apps[n]={c:n==='Notepad'?'Annet':'Spill'};if(!m)continue;const s=+from(k)+h*36e5;(store.days[k]||={a:{},h:Array(24).fill(0),ai:[]}).a[n]=(store.days[k].a[n]||0)+m;store.sess.push({n,s,e:s+m*6e4,m})}store.sess.sort((a,b)=>a.s-b.s);0`);
// Fra et punkt til et annet i små steg, slik en hånd gjør.
const flytt=async(x,y,n=12)=>{await p.mouse.move(x,y,{steps:n})},midt=r=>[r.x+r.width/2,r.y+r.height/2];
/* ---------- Kvelden: et felt på tidslinjen ---------- */
await gaa('#kveld/2026-12-27');const felt=p.locator('.afg .blokk').first(),r=await felt.boundingBox();
await p.mouse.move(r.x+r.width-6,r.y+r.height/2);ok('hele feltet viser kortet, ikke bare ikonet',await synlig()&&/Genshin Impact/.test(await p.textContent('#tip')));
let t=await boks();const over=t.y<r.y;await flytt(r.x+r.width-6,over?t.y+t.height-30:t.y+30);ok('musa kan flyttes inn på kortet',await synlig()&&await p.evaluate(()=>document.getElementById('tip').matches('.inne:hover')));
await p.clock.runFor(3000);ok('og det blir stående',await synlig());ok('det ser ut som noe å trykke på',await p.evaluate(()=>getComputedStyle(document.querySelector('#tip .pekb')).cursor)==='pointer');
await flytt(5,5);ok('musa ut igjen lukker det',!await synlig());
await p.mouse.move(...midt(r));await flytt(r.x+r.width/2,over?r.y+r.height+60:r.y-60);ok('bort fra kortet lukker det med en gang',!await synlig());
await p.mouse.move(r.x+r.width/2,over?r.y+2:r.y+r.height-2);await p.mouse.move(r.x+r.width/2,over?r.y-4:r.y+r.height+4);ok('stopper musa på veien, står det litt',await synlig());await p.clock.runFor(700);ok('og går så bort',!await synlig());
await p.mouse.move(...midt(r));t=await boks();await flytt(r.x+r.width/2,over?t.y+t.height-40:t.y+40);await p.mouse.down();await p.mouse.up();await p.clock.runFor(100);ok('trykk på kortet åpner spillet',await hash()==='#spill/Genshin Impact',await hash());ok('og kortet er borte',!await synlig());
await gaa('#kveld/2026-12-27');await p.locator('.afg .blokk').nth(1).click();await p.clock.runFor(100);ok('trykk på feltet åpner økta, som før',/^#okt\//.test(await hash()),await hash());
/* ---------- Kortet stenger ikke for det som er under ---------- */
await gaa('#kveld/2026-12-27');const A=await felt.boundingBox(),B=await p.locator('.afg .blokk').nth(1).boundingBox();await p.mouse.move(...midt(A));await flytt(...midt(B));ok('bortover til neste felt byttes kortet',/Honkai/.test(await p.textContent('#tip'))&&await synlig());
/* ---------- Et ikon som ikke gjør noe annet ---------- */
await gaa('#samlekort');const ik=p.locator('.vei .app[data-spill]').first();if(await ik.count()){const n=await ik.getAttribute('data-spill');await ik.hover();ok('ikonet viser at det kan trykkes',await ik.evaluate(x=>getComputedStyle(x).cursor)==='pointer');await ik.click();await p.clock.runFor(100);ok('trykk på ikonet åpner spillet',await hash()==='#spill/'+n,await hash())}else ok('fant et ikon på Cards',false);
/* ---------- Spillets egen side ---------- */
{const i=p.locator('#view .app[data-spill]');for(let k=0;k<await i.count();k++)if(await i.nth(k).isVisible()){await i.nth(k).hover({force:true});break}ok('på spillets egen side fører kortet ingen steder',!await p.locator('#tip.inne').count()&&!await p.locator('.app.apner').count())}
/* ---------- Most used på Overview ---------- */
await e(`store.days['2026-12-28']={a:{'Genshin Impact':60,'Honkai: Star Rail':30,Notepad:20},h:Array(24).fill(0),ai:[]};0`);await gaa('#oversikt');const M=p.locator('.dgr .mu>div[data-mest]');if(await M.count()>1){
 await M.nth(0).hover();await p.clock.runFor(400);ok('raden viser kortet',/Genshin/.test(await p.textContent('#titt')));const q=await M.nth(0).boundingBox(),w=await M.nth(1).boundingBox();await flytt(q.x+q.width/2,w.y+w.height/2);await p.clock.runFor(400);ok('nedover til neste rad kommer den raden, kortet stenger ikke',/Honkai/.test(await p.textContent('#titt')));
 const z=await M.last().boundingBox();await p.mouse.move(z.x+40,z.y+z.height/2);await p.clock.runFor(400);ok('et program som ikke er et spill, har ikke noe å åpne',!await p.locator('#titt [data-pek]').count())}else ok('fant Most used',false);
ok('ingen feil på siden',!F.length,F);await b.close();process.exit(feil?1:0)})();
