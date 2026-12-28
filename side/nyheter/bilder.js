// Lager bildene i What's new av den ferdige siden, med prøvetall og tegnede ikoner. Aldri ekte spillbilder, for lageret er offentlig.
// Bruk: node side/build.py først, så node side/nyheter/bilder.js. Etterpå: bygg siden på nytt, så bildene blir med.
// liste.json: t er teksten til nyheten, akkurat som den gis til pakk.js. b er navnet på bildet, side er siden, ved er det bildet tas av, flytt og bredde er utsnittet, vindu er bredden på vinduet (1100). Ta bort gamle nyheter før en ny utgave.
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),S=__dirname+'/../',L=JSON.parse(fs.readFileSync(__dirname+'/liste.json','utf8')),FORHOLD=2.26,NU=+new Date('2026-12-26T21:20:00+01:00');
const mock=fs.readFileSync(S+'test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/app/data.json',l=(id,n,u)=>({id,n,g:'Game night',u});
const DATA={v:1,imported:true,nykurs:{d:'2026-11-01',f:'maya'},hide:[],off:false,sess:[],gratissett:[],links:[l('1','Discord','app:discord'),l('2','Spotify','app:spotify'),l('3','Valheim','spill:Valheim')],spilldag:{'2026-12-28':['Valheim'],'2026-12-30':['Hades II'],'2027-01-01':['Stardew Valley'],'2027-01-02':['Valheim','Hades II']},spilltid:{'2026-12-28':{valheim:120},'2026-12-30':{hadesii:90},'2027-01-01':{stardewvalley:120},'2027-01-02':{valheim:180}},apps:{'Hades II':{c:'Spill'},'Stardew Valley':{c:'Spill'},Valheim:{c:'Spill'},Discord:{c:'Prat'}},days:{'2026-12-26':{a:{Valheim:75,Discord:20},h:Array(24).fill(0),ai:[]}}};
// Tre spill som begynte hver sin dag, så Hours from day one har noe å vise.
for(let i=110;i>0;i--){const D=new Date(NU-i*864e5).toISOString().slice(0,10),A={Discord:20};if(i>108)A.Valheim=60;if(i<=88&&i%3)A['Stardew Valley']=35+i%4*20;if(i<=70&&i%2)A.Terraria=50+i%5*15;if(i<=38&&i%4)A['Hades II']=70+i%5*18;DATA.days[D]={a:A,h:Array(24).fill(0),ai:[]}}DATA.apps.Terraria={c:'Spill'};
// Hele dagen i dag, med klokkeslett: f er sekunder etter midnatt, t er minutter per time.
{const D={a:{},t:{},f:{},h:Array(24).fill(0),ai:[]};for(const[n,a,b]of[['Discord',16,16.5],['Valheim',16.7,18.5],['Hades II',18.5,19.6],['Discord',19.75,20.1],['Stardew Valley',20.1,21.33]]){(D.f[n]||=[]).push(a*3600,b*3600);D.a[n]=(D.a[n]||0)+Math.round((b-a)*60);for(let i=16;i<22;i++){const m=Math.max(0,Math.min(b,i+1)-Math.max(a,i))*60;if(m){(D.t[n]||={})[i]=(D.t[n]?.[i]||0)+m;D.h[i]+=m}}}DATA.days['2026-12-26']=D}
// Dagens økter, så det siste spillet står bak datoen.
for(const[n,a,b]of[['Valheim',16.7,18.5],['Hades II',18.5,19.6],['Stardew Valley',20.1,21.33]]){const t0=+new Date('2026-12-26T00:00:00+01:00');DATA.sess.push({n,s:t0+a*36e5,e:t0+b*36e5,m:Math.round((b-a)*60)})}
// Øktene de siste ukene, hvert spill på sin tid av døgnet, så Time of day har noe å vise.
{const T={'Stardew Valley':10,Terraria:14,'Hades II':19},L=[];for(let i=60;i>0;i--){const d=new Date(NU-i*864e5).toISOString().slice(0,10);for(const n in T){const m=DATA.days[d]?.a[n];if(!m)continue;const s=+new Date(d+'T00:00:00+01:00')+(T[n]+i%3*.5)*36e5;L.push({n,s,e:s+m*6e4,m})}}DATA.sess.unshift(...L)}
const GRATIS=['Ember Crown','Little Harbour'].map((n,i)=>({id:String(i),n:n+' (Epic Games) Giveaway',u:'https://www.gamerpower.com/open/x',p:'PC, Epic Games Store',e:'2026-12-31 23:59:00',t:'Game'}));
const GJOR={
  skriv:async(p,v,t)=>{await p.click(v);await p.fill(v,t)},trykk:(p,v)=>p.click(v),trekk:async(p,v,a,b)=>{const L=p.locator(v).first();await L.scrollIntoViewIfNeeded();const r=await L.boundingBox(),y=r.y+r.height*.7;await p.mouse.move(r.x+r.width*a,y);await p.mouse.down();await p.mouse.move(r.x+r.width*(a+b)/2,y);await p.mouse.move(r.x+r.width*b,y);await p.mouse.up()},valg:(p,v,x)=>p.selectOption(v,x),
  dra:(p,a,b)=>p.evaluate(([a,b])=>{const f=document.querySelector(`#nav a[data-nk="${a}"]`),t=document.querySelector(`#nav a[data-nk="${b}"]`),r=t.getBoundingClientRect(),o={bubbles:true,cancelable:true,dataTransfer:new DataTransfer,clientX:r.x+20,clientY:r.y+2};f.dispatchEvent(new DragEvent('dragstart',o));t.dispatchEvent(new DragEvent('dragover',o))},[a,b])};
// Prøvetallene har Counter-Strike 2, som ikke er i bruk lenger. Bildene bruker et annet navn.
const SIDE=S+'bilder-side.html';fs.writeFileSync(SIDE,fs.readFileSync(S+'index.html','utf8').replaceAll('Counter-Strike 2','Stardew Valley'));process.on('exit',()=>fs.rmSync(SIDE,{force:true}));
(async()=>{const b=await chromium.launch();for(const x of L.filter(x=>x.ved))for(const m of['light','dark']){
  const p=await(await b.newContext({viewport:{width:x.vindu||1100,height:900},deviceScaleFactor:2,locale:'en-GB',timezoneId:'Europe/Oslo',colorScheme:m})).newPage();p.setDefaultTimeout(6000);
  if(x.data)await p.addInitScript(`(${mock})(${JSON.stringify({__own:1,[FIL]:JSON.stringify(DATA),'gratis:':JSON.stringify(GRATIS)})})`);
  await p.clock.install({time:NU});await p.goto('file://'+SIDE+'#'+x.side);await p.clock.runFor(1200);
  if(x.data){await p.evaluate(s=>{document.getElementById('tb')?.click();location.hash=s},x.side);await p.evaluate(()=>window.__send({k:'b',l:[{b:'Steam',n:'Valheim',d:'D:\\v',id:'892970',gb:1,s:'ok'}]})).catch(()=>{});await p.clock.runFor(6e5+500);await new Promise(r=>setTimeout(r,60));await p.clock.runFor(300)}
  for(const[g,...a]of x.gjor||[]){await GJOR[g](p,...a).catch(e=>{throw Error(x.b+": "+a.join(" ")+" "+e.message.slice(0,80))});await p.clock.runFor(400)}
  if(x.gjor)await p.mouse.move(2,2);
  await new Promise(r=>setTimeout(r,700)); // søyler og felter som glir, skal være framme
  await p.locator(x.ved).first().scrollIntoViewIfNeeded();const r=await p.locator(x.ved).first().boundingBox(),w=x.bredde,h=w/FORHOLD,bilde=await p.screenshot({clip:{x:Math.max(0,r.x+x.flytt[0]),y:Math.max(0,r.y+x.flytt[1]),width:w,height:h}});
  const u=await p.evaluate(async([d,F])=>{const i=new Image;i.src=d;await i.decode();const c=document.createElement('canvas');c.width=344;c.height=Math.round(344/F);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/webp',.82)},['data:image/png;base64,'+bilde.toString('base64'),FORHOLD]);
  const n=__dirname+'/'+x.b+(m==='dark'?'-m':'')+'.webp';fs.writeFileSync(n,Buffer.from(u.split(',')[1],'base64'));console.log(x.b,m,fs.statSync(n).size);await p.context().close()}
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)});
