// Aksjene som alltid er på børsen: kjente spill, strømming og AI. node katalog-test.js
const{chromium}=require('playwright'),fs=require('fs'),D=__dirname+'/';let ok=0,feil=0;const t=(n,x,s='')=>{x?ok++:feil++;console.log((x?'ok   ':'FAIL ')+n+(s===''?'':' '+s))};
const mock=fs.readFileSync(D+'test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json';
const SIDE=fs.readFileSync(D+'index.html','utf8').replace('let myEndret=0;',()=>'window.__e=f=>eval(f);let myEndret=0;');
const T=(k,t='12:00')=>+new Date(`${k}T${t}:00+01:00`),pl=(k,n)=>new Date(T(k)+n*864e5).toISOString().slice(0,10),D0='2027-01-01',SP={'Genshin Impact':60,Rust:120,'Elden Ring':30,Overwatch:40,'Oppdiktet spill':25};
const data=(til,o={})=>{const days={},sess=[];let i=0;for(let k=pl(D0,-60);k<=til;k=pl(k,1)){i++;const a={YouTube:20,Claude:15,Discord:30};let s=T(k,'10:00');Object.entries(SP).forEach(([g,m],j)=>{const x=m*((i*7+j*5)%4)/2;if(!x)return;a[g]=x;sess.push({n:g,s,e:s+x*6e4,m:x});s+=x*6e4+3e5});days[k]={a,h:Array(24).fill(0),ai:[]}}
 return{v:1,imported:true,hide:[],off:false,links:[],apps:{YouTube:{c:'Video'},Claude:{c:'AI'},Discord:{c:'Prat'},'Palworld':{c:'Ikke mål'},...Object.fromEntries(Object.keys(SP).map(g=>[g,{c:'Spill'}]))},days,sess,hvile:pl(D0,-60),nykurs:{d:pl(D0,-40),f:'prove',m:pl(D0,-39),o:pl(D0,-38)},mynt:{d:pl(D0,-30),l:pl(D0,-20),u:{},ut:'2027-01-04',sett:{u:'2099-01-01',n:7}},market:[[T('2027-01-02'),'Genshin Impact',4,30],[T('2027-01-03'),'Rust',5,25],[T('2027-01-05'),'ind:gacha',.5,300]],skjulte:['valheim'],...o}};
(async()=>{const b=await chromium.launch();let feilL=[];
const apne=async(d,nu,w=1440)=>{const p=await(await b.newContext({viewport:{width:w,height:940},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>feilL.push(e.message));await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify(d)})})`);await p.clock.install({time:nu});await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+D+'index.html');await p.clock.runFor(300);await p.evaluate(()=>document.getElementById('tb')?.click());await p.clock.runFor(300);p.e=f=>p.evaluate(f=>__e(f),f);await p.e("fane='market';mvis='t';location.hash='challenges';1");await p.clock.runFor(500);return p};
const nu=T('2027-01-15','20:00'),p=await apne(data('2027-01-15'),nu);await p.clock.pauseAt(nu+5000);
const bilde=()=>p.e("(()=>{const K=kurser();return JSON.stringify({h:store.market,u:ubrukt(),f:[...K].filter(x=>x[0]!=='ind:ent').map(([g,P])=>[g,P.slice(0,-1)]),nå:[...new Set(store.market.map(h=>h[1]))].map(g=>[g,eier(g),naa(K,g)]),v:verdi(K),l:ldrAlleSp(K).map(o=>[o.id,o.N,o.c])})})()");
await p.e("delete store.notert;store.indeks=store.indeks||[];indeksSjekk(Date.now()+1e6);inSist=0;1");const før=JSON.parse(await bilde());
await p.e("ktSett='';ktSjekk();1");const nå=JSON.parse(await bilde()),N=JSON.parse(await p.e("JSON.stringify(store.notert)")),n=Object.keys(N);
t('det du har og alle handlene er like',JSON.stringify([før.h,før.u,før.nå,før.v])===JSON.stringify([nå.h,nå.u,nå.nå,nå.v]));t('de andre på Leaderboard har gjort det samme',JSON.stringify(før.l)===JSON.stringify(nå.l));
const M=new Map(nå.f);t('gamle dager er like for alt som var der',før.f.every(([g,P])=>JSON.stringify(M.get(g))===JSON.stringify(P)),før.f.length);
t('alt får dagen i dag',n.length>70&&n.every(g=>N[g]==='2027-01-15'),n.length);t('det du bruker, kommer ikke en gang til',!['Genshin Impact','Rust','ELDEN RING','Overwatch 2','YouTube','Claude'].some(g=>g in N));
t('skjulte spill kommer ikke på børsen',!('Valheim'in N)&&!('Palworld'in N));
const type=await p.e("['Netflix','Disney+','Grok','Fortnite'].map(catOf).join()");t('strømming er Video, AI er AI, og spill er spill',type==='Video,Video,AI,Spill',type);
await p.e("ktSett='';ktSjekk();1");t('en gang til gir ingenting nytt',await p.e("JSON.stringify(store.notert)")===JSON.stringify(N));
// Fondene: nye kommer med, og prisen hopper aldri.
const fp=()=>p.e("(()=>{const K=kurser();return JSON.stringify(inAlle().map(r=>[r.id,naa(K,'ind:'+r.id),K.get('ind:'+r.id).slice(0,-1)]))})()"),f0=await fp();await p.e("inSist=0;indeksSjekk();1");const f1=await fp();
t('prisen på fondene er den samme før og etter',JSON.parse(f0).filter(r=>!['ent','ki'].includes(r[0])).every(r=>JSON.stringify(JSON.parse(f1).find(x=>x[0]===r[0]))===JSON.stringify(r)),f1.length);
const m=JSON.parse(await p.e("JSON.stringify(Object.fromEntries(inAlle().map(r=>[r.id,inMed(r)])))"));
t('Entertainment har Netflix og Disney+',m.ent?.includes('Netflix')&&m.ent.includes('Disney+')&&m.ent.includes('YouTube'),m.ent?.length);t('AI har Gemini og ChatGPT',m.ki?.includes('Gemini')&&m.ki.includes('ChatGPT')&&m.ki.includes('Claude'),m.ki?.length);
t('Gacha, Action og Survival har fått flere',m.gacha.includes('Wuthering Waves')&&m.action.includes('VALORANT')&&m.survival.includes('Terraria'),[m.gacha.length,m.action.length,m.survival.length].join());t('skjulte spill er ikke i noe fond',!JSON.stringify(m).match(/Valheim|Palworld/));
const h0=await p.e("naa(kurser(),'ind:gacha')");await p.clock.pauseAt(T('2027-01-16','00:01'));const h1=await p.e("naa(kurser(),'ind:gacha')");t('heller ikke over midnatt',Math.abs(h1/h0-1)<.06,`${h0} ${h1}`);
const rek=await p.e("JSON.stringify(['Netflix','Fortnite'].map(g=>[kurser().fra.get(g),kurser().get(g).length,naa(kurser(),g)]))");t('en ny aksje begynner rundt 20',JSON.parse(rek).every(r=>r[2]>10&&r[2]<40),rek);
// Listen
await p.e("draw();1");await p.clock.runFor(300);const rader=()=>p.locator('.gmsi .gmsr').evaluateAll(E=>E.map(e=>e.dataset.id));let R=await rader();
t('spillene dine står først',R.slice(0,5).every(g=>g in SP),R.slice(0,6).join());t('noen få til vises, og en knapp for resten',R.length===11&&/^Show all \d+$/.test(await p.locator('.ktb').innerText()),R.length);
await p.click('.ktb');await p.clock.runFor(300);R=await rader();t('alle vises når du ber om det',R.length>50,R.length);t('og kan legges sammen igjen',await p.locator('.ktb').innerText()==='Show fewer');
await p.fill('#gmsq','disney');await p.clock.runFor(200);t('søket finner Disney+ fra listen med spill',(await rader()).join()==='Disney+');await p.click('.gmsr[data-id="Disney+"]');await p.clock.runFor(400);t('og siden for den åpnes',/Disney\+/.test(await p.locator('.gmsh').innerText()));
await p.fill('#gmsq','');await p.e("DO.mvis('p');1");await p.clock.runFor(300);const H=await p.locator('.gmsi .kth').allInnerTexts();t('programmene er delt i grupper',H.join()==='Entertainment,AI,Other programs',H.join());
t('alle strømmetjenester og AI har sitt eget merke',await p.e("[...KTPROG.keys()].filter(n=>!merkeBilde(n)).join()")==='' );
// Kjøp, og første gang noe brukes
const u0=await p.e('ubrukt()');await p.e("handle('Netflix',2);1");t('kan kjøpes',await p.e("eier('Netflix')")===2&&await p.e('ubrukt()')<u0);
await p.e("(()=>{const k=key(Date.now()),d=store.days[k]||={a:{},h:Array(24).fill(0),ai:[]};store.apps.Netflix={c:'Video'};d.a.Netflix=30;return 1})()");t('andelene står når du begynner å bruke det',await p.e("eier('Netflix')")===2&&await p.e("ntSpilt(kurser())('Netflix')"));
await p.e("handle('Fortnite',3);store.apps.fortnite={c:'Spill'};store.days[key(Date.now())].a.fortnite=20;ktSett='';ktSjekk();1");t('et spill med litt annet navn blir aldri to aksjer',await p.e("[...kurser().keys()].filter(g=>likt(g)==='fortnite').length")===1||await p.e("ryddMarked(kurser());[...kurser().keys()].filter(g=>likt(g)==='fortnite').length")===1);
// Nettstedene telles for seg selv
const w=await p.e("JSON.stringify([who({n:'chrome',t:'Disney+'}),who({n:'chrome',t:'Grok'}),who({n:'chrome',t:'',d:'Google Chrome'})])");t('Disney+ og Grok i nettleseren får sin egen tid',w.startsWith('[["Disney+","Video"],["Grok","AI"],["Google Chrome"'),w);
t('ord som kan bety noe annet, telles ikke av seg selv',await p.e("!ktNett.some(n=>['Kick','Cursor','Suno','Kimi','Mistral','Plex'].includes(n))"));
// Spill som har vært på børsen en stund før du spiller dem første gang: handlene til de andre står
const f=await apne(data('2027-01-15',{notert:Object.fromEntries(['Fortnite','VALORANT','Minecraft','Roblox','Dota 2','Terraria'].map(g=>[g,'2027-01-04'])),ldr:{t:'2026-12-20',p:1,m:'2027-01',r:T('2027-01-02')}}),nu);await f.clock.pauseAt(nu+5000);
const hl=()=>f.e("JSON.stringify(ldrAlleSp(kurser()).map(o=>[o.id,o.N]))"),l0=await hl();
await f.e("(()=>{const nå=Date.now(),d=store.days[key(nå)];for(const g of ['Fortnite','VALORANT','Minecraft','Roblox','Dota 2','Terraria']){store.apps[g]={c:'Spill'};d.a[g]=10;store.sess.push({n:g,s:nå-6e5,e:nå-1e3,m:10})}cur=null;return 1})()");
const l1=await hl();t('spilles et nytt spill første gang, står alle handlene på Leaderboard',JSON.parse(l0).some(o=>o[1].length>5)&&l0===l1,JSON.parse(l0).map(o=>o[1].length).join());
await f.clock.pauseAt(T('2027-01-18','20:00'));const l2=JSON.parse(await hl());t('dagen etter kan de kjøpe det',l2.some(o=>o[1].some(x=>['Fortnite','VALORANT','Minecraft','Roblox','Dota 2','Terraria'].includes(x[1]))));
// Uten spill, og smalt
const q=await apne({v:1,imported:true,hide:[],off:false,links:[],apps:{},days:{},sess:[]},nu,420);await q.e('ktSjekk();draw();1');await q.clock.runFor(300);t('en ny PC har også et marked',await q.locator('.gmsi .gmsr').count()>=5||await q.e('Object.keys(store.notert||{}).length')>70);t('ingenting stikker ut på 420',await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
// Halvbrede vinduer: ingen fane kuttes, og ingenting ligger bak kjøpsknappen
const h=await apne(data('2027-01-15'),nu,1500),kutt=[];for(let w=1500;w>=620;w-=40){await h.setViewportSize({width:w,height:900});await h.clock.runFor(200);const m=await h.evaluate(()=>{const f=document.querySelector('.gmsu2 .fnr,#head .fnr'),o=document.querySelector('.gmso'),k=document.querySelector('.kjs').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(o);const q=r.getBoundingClientRect();return[f.scrollWidth>f.clientWidth+1&&'faner',q.right>k.left+1&&q.bottom>k.top&&q.top<k.bottom&&'andeler'].filter(Boolean).join('+')});if(m)kutt.push(w+' '+m)}
t('alle fanene og andelene vises i alle bredder',!kutt.length,kutt.join(', '));
t('ingen feil på siden',!feilL.length,feilL[0]||'');console.log(`${ok} ok ${feil} feil`);await b.close();process.exit(feil?1:0)})()
