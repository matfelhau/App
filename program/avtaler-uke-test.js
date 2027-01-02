// Kalenderen en hel uke i hele MAYA: vaktfil som byttes, Google uten nett, en avtale over midnatt og natten klokka stilles. Med «Every Wednesday» og Your week. Alt er oppdiktet.
// Kjør i program: node avtaler-uke-test.js vaar|host. På GitHub stilles klokken i Windows, så MAYA og Windows ser det samme. Andre steder (xvfb-run -a) flyttes bare klokken MAYA leser.
process.env.TZ='Europe/Oslo';
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{_electron}=require(process.env.PLAYWRIGHT||'playwright'),{byggSrc,ps,win32,J}=require('./winhjelp.js');
const DEL=process.argv[2]||'vaar',EKTE=win32&&!!process.env.GITHUB_ACTIONS,MAN=DEL==='host'?[2027,9,25]:[2027,2,22];if(win32&&!EKTE){console.log('På Windows kjøres prøven bare på GitHub, for klokken flyttes.');process.exit(1)}
// GitHub får ikke svaret hvis klokken står feil når prøven er ferdig (sertifikatet er «ikke gyldig ennå»), så den stilles tilbake uansett.
const start0=Date.now(),opp0=process.hrtime.bigint(),slutt=k=>{if(EKTE)try{ps(`Set-Date -Date ([DateTimeOffset]::FromUnixTimeMilliseconds(${start0+Number((process.hrtime.bigint()-opp0)/1000000n)}).LocalDateTime) | Out-Null`);console.log('klokken er tilbake',new Date().toISOString())}catch(e){console.log('klokken ble ikke stilt tilbake',e.message)}process.exit(k)};
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;const t=String(typeof x==='string'?x:JSON.stringify(x)).replace(/\s+/g,' ').slice(0,900);console.log((EKTE?`::${c?'notice':'error'}::`:'')+(c?'ok   ':'FAIL ')+n+(c&&!EKTE?'':' '+t))};
const vent=ms=>new Promise(r=>setTimeout(r,ms)),p2=n=>String(n).padStart(2,'0'),T=(i,kl='00:00')=>+new Date(MAN[0],MAN[1],MAN[2]+i,...kl.split(':').map(Number)),K=i=>{const d=new Date(T(i,'12:00'));return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},z=t=>new Date(t).toISOString().replace(/[-:]|\.\d+/g,''),lok=(i,kl)=>K(i).replace(/-/g,'')+'T'+kl.replace(':','')+'00';
/* ---------- Mapper, vaktfiler og en liksom-Google ---------- */
const H=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'avtuke-')),D=path.join(H,'AppData','Local','AltMulig'),NED=path.join(H,'Downloads');fs.mkdirSync(path.join(D,'app'),{recursive:true});fs.mkdirSync(NED);fs.writeFileSync(path.join(H,'pwsh.sh'),'#!/bin/sh\nsleep 600\n',{mode:0o755});
const kal=(prod,E)=>['BEGIN:VCALENDAR','PRODID:'+prod,'X-WR-CALNAME:Private things',...E.flatMap(e=>['BEGIN:VEVENT',...e,'END:VEVENT']),'END:VCALENDAR',''].join('\r\n'),OSLO=';TZID=Europe/Oslo:';
const V=(u,i,a,j,b,t='A1')=>['UID:GatiCal-'+u,'SUMMARY:'+t,'DTSTART:'+z(T(i,a)),'DTEND:'+z(T(j,b)),'DESCRIPTION:Avdeling: 111111 Hemmelig\\nStatus: Normalvakt'],FRI=(u,i)=>['UID:GatiCal-'+u,'SUMMARY:F1: Ukefridag','DTSTART;VALUE=DATE:'+K(i).replace(/-/g,''),'DTEND;VALUE=DATE:'+K(i+1).replace(/-/g,''),'DESCRIPTION:Status: Fri'];
const vaktfil=(navn,E,t)=>{const f=path.join(NED,navn);fs.writeFileSync(f,kal('-//gatsoft.no//iCal 6.3//NO',E));fs.utimesSync(f,new Date(t),new Date(t));return f};
const G=(u,t,i,a,j,b,...x)=>['UID:'+u,'SUMMARY:'+t,'DTSTART'+OSLO+lok(i,a),'DTEND'+OSLO+lok(j,b),...x];
let nett=true,spurt=0,google=[G('trening','Gym',0,'18:00',0,'19:00','RRULE:FREQ=WEEKLY;BYDAY=MO,WE'),G('fest','Party',4,'22:00',5,'02:00'),G('tog','Night train',5,'20:30',6,'04:30'),['UID:tur','SUMMARY:Trip','DTSTART;VALUE=DATE:'+K(8).replace(/-/g,''),'DTEND;VALUE=DATE:'+K(10).replace(/-/g,'')]];
const srv=http.createServer((q,r)=>{spurt++;if(!nett)return q.socket.destroy();r.end(kal('-//Google Inc//EN',google))}).listen(8133);
/* ---------- MAYA ---------- */
const SRC=path.resolve(__dirname,byggSrc('src-avtuke','AV:()=>AV,avPaa:k=>avPaa(k),avLedig:k=>avLedig(k),tikk:()=>avTikk(),glem:()=>{avNedT=0;avProvd=0},inn:()=>loaded&&avLest&&!avHenter,key:t=>key(t),kalgaa:k=>{kalDag=k;draw()}'));
const HOPP=path.join(H,'hopp.txt');let hopp=0;
if(!EKTE){
  fs.copyFileSync(path.join(__dirname,'laas-falsk.js'),path.join(SRC,'laas-falsk.js'));
  const KL=`(()=>{const D=Date;class M extends D{constructor(...a){a.length?super(...a):super(D.now()+(globalThis.__hopp||0))}static now(){return D.now()+(globalThis.__hopp||0)}}globalThis.Date=new Proxy(M,{apply:()=>new M().toString()})})();`;
  const m=path.join(SRC,'main.js');fs.writeFileSync(m,`globalThis.__hopp=+require('fs').readFileSync(${JSON.stringify(HOPP)},'utf8');${KL}require('./laas-falsk')(require('electron'));`+fs.readFileSync(m,'utf8'));
  const B=path.join(SRC,'bundle.json'),b=J(B);b.files['index.html']=b.files['index.html'].replace(/<script/,()=>`<script>globalThis.__hopp=/*HOPP*/0;${KL}</script>\n<script`);fs.writeFileSync(B,JSON.stringify(b));
}
let a=null,p=null,errs=[];
const settHopp=()=>{fs.writeFileSync(HOPP,String(hopp));const B=path.join(SRC,'bundle.json'),t=fs.readFileSync(B,'utf8');fs.writeFileSync(B,t.replace(/\/\*HOPP\*\/-?\d+/,'/*HOPP*/'+hopp))};
// Klokken stilles, og det ventes til MAYA har sett den.
const klokke=async(i,kl)=>{const t=T(i,kl);if(EKTE){ps(`Set-Date -Date '${new Date(t).toLocaleString('sv-SE')}' | Out-Null`);for(let n=0;n<180&&Math.abs(Date.now()-t)>6e4;n++)await vent(500);if(p)for(let n=0;n<180&&Math.abs(await p.evaluate(()=>Date.now())-Date.now())>2e3;n++)await vent(500)}
  else{hopp=Math.round(t-Date.now());settHopp();if(a){await a.evaluate((_,h)=>{globalThis.__hopp=h},hopp);await p.evaluate(h=>{globalThis.__hopp=h},hopp)}}
  console.log('---',K(i),kl)};
const start=async()=>{a=await _electron.launch({executablePath:path.resolve(__dirname,'node_modules/electron/dist/electron'+(win32?'.exe':'')),args:['--no-sandbox',path.join(SRC,'main.js')],env:{...process.env,ALTMULIG_HOME:H,...(win32?{}:{ALTMULIG_PS:path.join(H,'pwsh.sh')}),ALTMULIG_NETT:'http://127.0.0.1:1',ALTMULIG_URL:'http://127.0.0.1:1/x',ALTMULIG_KALENDER:'http://127.0.0.1:8133'}});p=await a.firstWindow();p.on('pageerror',e=>errs.push(e.message));if(process.env.LOGG){p.on('console',m=>console.log('side:',m.text().slice(0,300)));a.process().stderr.on('data',d=>console.log('skall:',String(d).slice(0,300)))}await p.waitForFunction(()=>window.__p?.inn(),null,{timeout:3e4});await vent(1500)};
const stopp=async()=>{await p.evaluate(()=>claude.use('desktop')).catch(()=>{});await vent(1200);await a.evaluate(({app})=>{app.quit()}).catch(()=>{});await a.close().catch(()=>{});a=p=null};
const gaa=async h=>{await p.evaluate(h=>{location.hash=h},h);await vent(500)},t=async s=>(await p.locator(s).first().innerText()).replace(/\s+/g,' ').trim(),inne=(f,x)=>p.evaluate(f,x),til=async(f,x,s=100)=>{for(let i=0;i<s;i++){if(await p.evaluate(f,x))return true;await vent(150)}return false};
// Det minuttklokken i MAYA gjør, uten å vente et helt minutt.
const tikk=async()=>{await inne(()=>{__p.glem();return __p.tikk()});await til(()=>__p.inn());await vent(900)};
const st=()=>inne(()=>JSON.parse(JSON.stringify(__p.store()))),plan=async(x,y)=>{const s=await st();return Object.entries(s.spilldag||{}).filter(([k,L])=>k>=x&&k<=y&&L.includes('Valheim')).map(([k])=>k).sort().join()};
const dag=i=>inne(k=>__p.avPaa(k).map(x=>`${x.s||x.t} ${x.d?x.a:new Date(x.a).toTimeString().slice(0,5)+'-'+new Date(x.b).toTimeString().slice(0,5)}`).join('|'),K(i)),ledig=i=>inne(k=>__p.avLedig(k),K(i));
const kalender=async i=>{await gaa('spill');await inne(()=>document.querySelector('[data-do=sfane][data-id=ko]').click());await vent(200);if(await p.locator('[data-do=kovis][data-id=kal]').count())await p.click('[data-do=kovis][data-id=kal]');await vent(300);await inne(k=>__p.kalgaa(k),K(i));await vent(300)},uke=async()=>{if(!await p.locator('.kuxk').count()){await p.click('[data-do=kaluke][data-id="1"]');await vent(400)}};
const boks=i=>p.$$eval(`[data-kuxd="${K(i)}"] .kuxb`,L=>L.map(e=>{const s=e.style;return`${e.dataset.tip.replace(/\s+/g,' ')} ${Math.round(parseFloat(s.top)/34*4)/4}+${Math.round(parseFloat(s.height)/34*4)/4}`}));
const bilde=n=>process.env.BILDE?p.screenshot({path:path.join(process.env.BILDE,`${DEL}-${n}.png`)}):0;
/* ---------- Uka ---------- */
(async()=>{
  await klokke(0,'12:00');
  const days={},sess=[];for(let i=-40;i<0;i++){days[K(i)]={a:i%2?{Valheim:60}:{Chrome:30},h:Array(24).fill(0),ai:[]};if(i%2)sess.push({n:'Valheim',s:T(i,'19:00'),e:T(i,'20:00'),m:60})}
  const FIL=path.join(D,'app','data.json');fs.writeFileSync(FIL,JSON.stringify({v:1,version:1,imported:true,hide:[],off:true,links:[],apps:{Valheim:{c:'Spill'}},days,sess,spilldag:{[K(2)]:['Valheim']}}));
  const A=[V(1,1,'15:00',1,'23:00'),V(2,2,'15:00',2,'23:00'),V(3,3,'08:00',3,'15:00','D3'),FRI(4,4),V(5,9,'15:00',9,'23:00'),V(6,12,'08:00',12,'15:00','D3')];
  vaktfil('ShiftCalendar.ics',A,T(0,'11:55'));fs.writeFileSync(path.join(NED,'ferie.ics'),kal('-//Annet//NO',[G('x','Not mine',1,'10:00',1,'11:00')]));
  await start();await til(()=>__p.AV().E.length>0);ok('mandag: vaktfilen er funnet av seg selv',await dag(1)==='jobb 15:00-23:00'&&await dag(4)==='fri '+K(4),[await dag(1),await dag(4)]);
  await inne(()=>claude.use('desktop').then(d=>d.fs.writeFile('avtny:','http://127.0.0.1:8133/kalender','utf8')));await inne(()=>claude.use('desktop').then(d=>d.fs.readFile('avtaler:','utf8')));await stopp();await start();
  ok('Google-kalenderen er der etter en omstart, og ukedagene stemmer',await dag(0)==='Gym 18:00-19:00'&&await dag(2)==='jobb 15:00-23:00|Gym 18:00-19:00'&&await dag(7)==='Gym 18:00-19:00',[await dag(0),await dag(2),await dag(7)]);ok('andre kalenderfiler i Nedlastinger er i fred',!/Not mine/.test(await inne(()=>JSON.stringify(__p.AV()))));
  ok('planen du satte på en kveld med jobb, står',await plan(K(0),K(20))===K(2));await kalender(2);await p.click('.ukefast');await vent(600);
  ok('Every Wednesday: kvelden du satte selv, blir stående, og neste onsdag med jobb går til torsdag',await plan(K(0),K(17))===[K(2),K(10),K(16)].join(),await plan(K(0),K(17)));
  await klokke(1,'09:00');await tikk();
  // Tirsdag: en ny fil. Onsdag blir dagvakt, torsdag kveldsvakt, natt til søndag jobb, og neste onsdag er fri.
  const B=[V(1,1,'15:00',1,'23:00'),V(2,2,'08:00',2,'15:00','D3'),V(3,3,'15:00',3,'23:00'),FRI(4,4),V(7,5,'22:00',6,'06:30','N1'),FRI(5,9),V(6,12,'08:00',12,'15:00','D3')];
  const f2=vaktfil('ShiftCalendar (1).ics',B,T(1,'08:58'));await tikk();
  ok('tirsdag: den nye filen er lest',await dag(2)==='jobb 08:00-15:00|Gym 18:00-19:00'&&await dag(3)==='jobb 15:00-23:00'&&/^jobb 22:00-06:30/.test(await dag(5)),[await dag(2),await dag(3),await dag(5)]);ok('beskjeden sier hva som skjedde',/shifts are updated/.test(await t('#msg')),await t('#msg'));
  await tikk();// Planen ser de nye vaktene innen ett minutt.
  ok('neste onsdag er fri igjen, så spillet er tilbake der',await plan(K(3),K(17))===[K(9),K(16)].join(),await plan(K(3),K(17)));
  await kalender(2);await uke();const N=await inne(()=>Object.keys(__p.AV().N));ok('dagene som ble endret, er merket',[K(2),K(3)].every(k=>N.includes(k))&&await p.locator('.kuxk .avgl').count()>=2,N);await bilde('tirsdag');
  ok('begge filene ligger urørt i Nedlastinger',fs.existsSync(f2)&&fs.readdirSync(NED).length===3);
  ok('uka time for time: vakten om natten går ut av lørdag og inn i søndag',(await boks(5)).some(x=>/^Work 22:00–06:30/.test(x))&&(await boks(6)).some(x=>/^Work 22:00–06:30/.test(x)),[await boks(5),await boks(6)]);
  // Onsdag til torsdag: Google svarer ikke.
  /* Nettet går før klokken stilles, for på Windows kan MAYA hente av seg selv med en gang den ser den nye tiden. */nett=false;google.push(G('ny','Cinema',4,'17:00',4,'19:00'));const s0=spurt;await klokke(2,'10:00');await tikk();let x=await inne(()=>__p.AV().K.find(k=>k.id!=='jobb'));
  ok('onsdag uten nett: avtalene står, og det er prøvd',x.f==='nett'&&spurt>s0&&await dag(2)==='jobb 08:00-15:00|Gym 18:00-19:00',[x,spurt-s0,await dag(2)]);ok('ingen beskjed om det',!await p.locator('#msg').isVisible()||!/Google/.test(await t('#msg')));
  await gaa('uka');ok('Your week viser avtalene fra sist',/Gym/.test(await t('#view'))&&/Work/.test(await t('#view')));await stopp();await klokke(3,'09:00');await start();
  ok('torsdag, startet uten nett: alt står der med en gang',await dag(3)==='jobb 15:00-23:00'&&/Party/.test(await dag(4)),[await dag(3),await dag(4)]);await tikk();await gaa('innstillinger');
  const s1=spurt;nett=true;await inne(()=>{dispatchEvent(new Event('online'))});await til(()=>__p.AV().E.some(e=>e.t==='Cinema'));ok('nettet er tilbake: det nye kommer av seg selv, og feilen er borte',/Cinema 17:00-19:00/.test(await dag(4))&&!await inne(()=>__p.AV().K.some(k=>k.f))&&spurt>s1,[await dag(4),await inne(()=>__p.AV().K)]);
  const s=await st();ok('onsdagen som ikke ble noe av, er borte uten et ord',!s.spilldag?.[K(2)]&&!s.spilldag?.[K(3)]&&!s.spilldag?.[K(4)]&&!await p.locator('#msg').isVisible(),s.spilldag);
  // Fredag kveld til lørdag, med MAYA åpen over midnatt.
  await klokke(4,'23:59');await kalender(4);await uke();ok('fredag: festen går over midnatt',/Party 22:00-02:00/.test(await dag(4))&&(await boks(4)).some(b=>/^Party 22:00–02:00/.test(b))&&(await boks(5)).some(b=>/^Party 22:00–02:00 0\+2$/.test(b)),[await boks(4),await boks(5)]);
  await klokke(5,'00:01');await tikk();await til(k=>document.querySelector('.kuxd.idag')?.dataset.kuxd===k,K(5),450);ok('over midnatt: i dag er lørdag, og festen står fortsatt',await p.locator('.kuxd.idag').getAttribute('data-kuxd')===K(5)&&(await boks(5)).some(b=>/^Party/.test(b)),await p.locator('.kuxd.idag').getAttribute('data-kuxd'));
  ok('ledig lørdag regnes etter festen, og før toget',await ledig(5)==='Free until 20:30',await ledig(5));
  // Natten klokka stilles: 22:00 til 06:30 er 7,5 timer om våren og 9,5 om høsten. Toget går til 04:30 på den nye klokka.
  await klokke(5,'23:50');await tikk();const ti=await inne(k=>__p.avPaa(k).map(x=>[x.t,(x.b-x.a)/36e5]),K(5)),varer=DEL==='host'?[9,9.5]:[7,7.5];ok('lengden på natten der klokka stilles',ti.find(x=>x[0]==='Night train')?.[1]===varer[0]&&ti.some(x=>x[1]===varer[1]),ti);
  await klokke(6,'00:58');await tikk();await klokke(6,'07:00');await tikk();await kalender(6);await uke();await bilde('sondag');
  ok('søndag: det som begynte i går, slutter på riktig klokkeslett',(await boks(6)).some(b=>/^Work 22:00–06:30 0\+6\.5$/.test(b))&&(await boks(6)).some(b=>/^Night train 20:30–04:30 0\+4\.5$/.test(b)),await boks(6));
  ok('dagene i uka er sju ulike, mandag til søndag',(await p.$$eval('.kuxd',L=>L.map(e=>e.dataset.kuxd))).join()===[0,1,2,3,4,5,6].map(K).join());ok('ledig søndag',await ledig(6)==='Free all day',await ledig(6));ok('søndag er ikke dagen etter to ganger',await inne(()=>__p.key(Date.now()))===K(6));
  // Your week med økter du har spilt, også en gjennom natten.
  await stopp();const d=J(FIL),L=[['Valheim',0,'20:00',0,'20:30'],['Valheim',2,'19:00',2,'21:00'],['Valheim',5,'16:00',5,'17:00'],['Valheim',5,'23:00',6,'04:00']];for(const[n,i,q,j,r]of L){const e=T(j,r),b=T(i,q);d.sess.push({n,s:b,e,m:(e-b)/6e4});for(let k=i;k<=j;k++){const m=(Math.min(e,T(k+1))-Math.max(b,T(k)))/6e4;if(m>0){(d.days[K(k)]||={a:{},h:Array(24).fill(0),ai:[]}).a||={};d.days[K(k)].a.Valheim=(d.days[K(k)].a.Valheim||0)+m}}}fs.writeFileSync(FIL,JSON.stringify(d));await start();
  await gaa('uka');const S=await p.$$eval('.ukod .ukc',L=>L.map(c=>({t:c.querySelector('.ukk>b,.ukmb>b')?.textContent.replace(/\s+/g,' ')||'',d:[...c.querySelectorAll('.ukodl')].map(e=>e.textContent.trim()),h:[...c.querySelectorAll('.ukodl')].reduce((a,e)=>a+e.getBoundingClientRect().height+4,-4)}))),natt=DEL==='host'?5:3;await bilde('uka');
  ok('Your week: øktene på riktig dag, og natten på begge',S[0].d.join()==='20:00'&&S[2].d.join()==='19:00'&&S[5].d.join()==='23:00,16:00'&&S[6].d.join()==='00:00'&&S[6].t===natt+' h'&&S[5].t==='2 h',S);ok('høyden følger tiden, også når klokka er stilt',Math.abs(S[6].h/S[2].h-natt/2)<.05,S.map(x=>x.h));
  ok('resten av siden står',/Work/.test(await t('#view'))&&!/NaN|undefined|Invalid/.test(await t('#view')));await p.locator('.ukod .ukc:nth-child(7) .ukodl').click();await vent(500);ok('et trykk åpner økta gjennom natten',/^#okt\//.test(await inne(()=>location.hash))&&/23:00/.test(await t('#main')),await inne(()=>location.hash));
  // Mandag, ny uke.
  await klokke(7,'08:00');await tikk();await gaa('uka');ok('mandag: en ny uke er tom, og den forrige står ved siden av',await p.locator('.ukodl').count()===0&&await p.locator('.ukforr').count()>=4,[await p.locator('.ukodl').count(),await p.locator('.ukforr').count()]);ok('onsdagen som kommer, står i planen',await plan(K(7),K(17))===[K(9),K(16)].join(),await plan(K(7),K(17)));
  const raa=fs.readFileSync(path.join(D,'kalender.bin'));ok('ingenting om avtalene ligger åpent på disken',!/Gym|Hemmelig|111111|8133/.test(raa.toString('latin1'))&&!/Gym|Party|A1|jobb|8133/.test(fs.readFileSync(FIL,'utf8')));ok('ingen feil på siden',!errs.length,errs);
  await stopp();srv.close();console.log(feil?feil+' feil':'alt ok');if(!process.env.BEHOLD)fs.rmSync(SRC,{recursive:true,force:true});slutt(feil?1:0);
})().catch(async e=>{ok('prøven kjørte ferdig',false,[e.stack,errs]);if(p)await bilde('feil').catch(()=>{});await a?.close().catch(()=>{});slutt(1)});
