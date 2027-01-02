// Lagringen til Performance: snittet for hver femte minutt, omstart, natten klokka stilles, og tall som er ødelagt. Alt er oppdiktet. Kjør: node side/ytlogg-test.js
process.env.TZ='Europe/Oslo';const fs=require('fs'),a=require('node:assert/strict'),kode=fs.readFileSync(__dirname+'/ytlogg.js','utf8');let n=0;const ok=(t,x,y)=>{a.deepEqual(x,y,t);n++};
const ny=(days={},sist=0)=>{const S={days,lastSave:sist,dirty:false};const f=new Function('S',`let dirty=false,lastSave=S.lastSave;const store=S,key=x=>{const D=new Date(x);return[D.getFullYear(),String(D.getMonth()+1).padStart(2,0),String(D.getDate()).padStart(2,0)].join('-')},loggObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),day=t=>{const D=new Date(t),k=[D.getFullYear(),String(D.getMonth()+1).padStart(2,0),String(D.getDate()).padStart(2,0)].join('-');return S.days[k]||={a:{}}};${kode};return{logg:ytLogg,rens:ytRens,tynn:ytTynn,ok:ytOk,skitten:()=>dirty,lagret:t=>{dirty=false;lastSave=t}}`)(S);return{...f,days}};
const t=s=>+new Date(s),k='2026-12-28',m=(c,g,r)=>({c,g,r});
{ // #323. Et manglende skjermkorttall skal ikke telle som null ved omstart.
 const s=t(k+'T10:00:00'),L=ny();L.logg(m(20,null,30),s);L.logg(m(20,0,30),s+15000);
 const M=ny(JSON.parse(JSON.stringify(L.days)));for(const P of [L,M])P.logg(m(50,90,60),s+30000);
 ok('omstart med bare ett gyldig skjermkorttall',M.days[k].yt[120][2],45);
 ok('samme tall med og uten omstart',M.days,L.days);ok('to av tre målinger har skjermkort',M.days[k].yt[120],[3,30,45,40,2]);
 M.logg(m(70,90,40),s+3e5);
 const vis=fs.readFileSync(__dirname+'/ytelse.js','utf8').split('\n').filter(r=>/^const yt(Midnatt|Snitt)=/.test(r)).join('\n');
 const snitt=new Function('store','key','dayAt','add',kode+'\n'+vis+'\nconst P=ytTall(0);return [ytSnitt(P,"c"),ytSnitt(P,"g")]')({days:M.days},()=>k,()=>new Date(s),L=>L.reduce((a,b)=>a+b,0));
 ok('dagsnitt vekter fire prosessortall og tre skjermkorttall',snitt,[40,60])}
{ // #323. Bare tre av de seks målingene i timen har skjermkorttall.
 const d='2026-12-01',L=ny({[d]:{yt:{120:[3,10,0,20,1],121:[2,40,90,50],122:[1,70,-1,80]}}}),nå=t(k+'T12:00:00');for(let i=15;i<29;i++)L.days['2026-12-'+i]={a:{},yt:{0:[1,2,3,4]}};
 L.tynn({days:L.days},nå);
 ok('timebolken vekter skjermkortet for seg og beholder antallet',L.days[d].yt,{120:[6,30,60,40,3]});
 const M=ny(JSON.parse(JSON.stringify(L.days)));M.rens({days:M.days},nå);
 ok('skjermkorttallet i timebolken overlever innlasting',M.days,L.days)}
{const L=ny(),s=t(k+'T10:00:00');for(let i=0;i<20;i++)L.logg(m(10+i%2,40+i%4,50),s+i*15e3);L.logg(m(90,null,60),s+3e5);
 ok('snitt i hele prosent, og en ny bolk etter fem minutter',L.days[k].yt,{120:[20,11,42,50],121:[1,90,-1,60]})}
{ // Avrundingen skal ikke låse snittet: nitten lave og så høye
 const L=ny(),s=t(k+'T10:00:00');for(let i=0;i<20;i++)L.logg(m(i<10?0:100,i<10?0:100,50),s+i*15e3);ok('snittet er det ekte',L.days[k].yt[120],[20,50,50,50])}
{const s=t(k+'T10:00:00'),L=ny();for(let i=0;i<10;i++)L.logg(m(20,30,40),s+i*15e3);const M=ny(JSON.parse(JSON.stringify(L.days)));for(let i=10;i<20;i++)M.logg(m(40,50,60),s+i*15e3);ok('en omstart midt i bolken fortsetter',M.days[k].yt[120],[20,30,40,50])}
{const L=ny();L.logg(m(5,5,5),t(k+'T23:59:50'));L.logg(m(6,6,6),t('2026-12-29T00:00:05'));ok('over midnatt',[L.days[k].yt,L.days['2026-12-29'].yt],[{287:[1,5,5,5]},{0:[1,6,6,6]}])}
{const L=ny(),d='2026-10-25',s=t(d+'T00:00:00+02:00');for(let i=0;i<300;i++)L.logg(m(1,1,1),s+i*3e5);ok('25 timer når klokka stilles tilbake',Object.keys(L.days[d].yt).length,300);ok('alle er gyldige',Object.entries(L.days[d].yt).every(([k,v])=>L.ok(v,k)),true)}
{const L=ny();for(const f of[null,m(NaN,1,1),m(1,1,undefined)])L.logg(f,t(k+'T10:00:00'));ok('uten tall lagres ingenting',L.days,{});L.logg(m(140,-3,50),t(k+'T10:00:00'));ok('holdes mellom 0 og 100',L.days[k].yt[120],[1,100,0,50])}
{const s=t(k+'T03:00:00'),L=ny({},s);let g=0;for(let i=1;i<=240;i++){L.logg(m(3,1,40),s+i*15e3);if(L.skitten()){g++;L.lagret(s+i*15e3)}}ok('en time uten noen ved PC-en skrives høyst fire ganger',g<=4,true)}
{const L=ny({[k]:{yt:{1:[1,2,3,4],2:[1,2,3],x:[1,2,3,4],300:[1,2,3,4],4:[1.5,2,3,4]}},b:{yt:'tull'},c:{yt:{5:0}},d:{}});L.rens({days:L.days},t(k+'T12:00:00'));ok('ødelagte tall går ut, resten står',L.days,{[k]:{yt:{1:[1,2,3,4]}},b:{},c:{},d:{}})}
{const L=ny(),s=t(k+'T08:00:00');for(let i=0;i<192;i++)L.logg(m(35,88,61),s+i*3e5);const b=JSON.stringify(L.days[k].yt).length;ok('en lang dag tar under 4 kB',b<4096,true);console.log('16 timer tar',b,'tegn')}
{ // Etter to uker blir en dag til én bolk i timen, med det samme snittet. Dagene siden viser, og de siste to ukene, står som de er.
 const Y=(g=40)=>Object.fromEntries(Array.from({length:168},(_,i)=>[i+108,[20,i%12*2,i%12<6?g:-1,50]])),dag=x=>({a:{},yt:x}),L=ny({'2026-12-13':dag(Y()),'2026-12-14':dag(Y()),'2026-12-01':dag({7:[3,10,-1,20],8:[1,50,-1,40],299:[2,5,6,7]}),[k]:dag(Y())}),nå=t(k+'T12:00:00');for(let i=15;i<28;i++)L.days['2026-12-'+i]=dag({5:[1,2,3,4]});
 L.tynn({days:L.days},nå);ok('snittet for timen, og skjermkortet bare der det er målt',[Object.keys(L.days['2026-12-13'].yt).length,L.days['2026-12-13'].yt[108]],[14,[240,11,40,50,120]]);ok('ulikt antall målinger teller riktig',L.days['2026-12-01'].yt,{0:[4,20,-1,25],288:[2,5,6,7]});
 ok('de siste to ukene er urørt',[L.days['2026-12-14'].yt,L.days[k].yt],[Y(),Y()]);const før=JSON.stringify(L.days);L.tynn({days:L.days},nå);ok('gjøres bare én gang',JSON.stringify(L.days),før);ok('fortsatt gyldige tall',Object.values(L.days).every(d=>Object.entries(d.yt).every(([i,v])=>L.ok(v,i))),true);
 L.logg(m(5,5,5),t('2026-12-29T08:00:00'));ok('skjer også ved en ny dag uten omstart',Object.keys(L.days['2026-12-14'].yt).length,14)}
{ // Klokka står to uker, og så et år, fram en time. De nyeste dagene det er målt på, slås ikke sammen.
 const Y={},L=ny(),dager=[];for(let i=108;i<276;i++)Y[i]=[20,30,40,50];for(let i=15;i<29;i++){const d='2026-12-'+i;dager.push(d);L.days[d]={a:{},yt:{...Y}}}
 for(const f of['2027-01-12','2027-12-28'])for(let i=0;i<240;i++)L.logg(m(5,5,5),t(f+'T12:00:00')+i*15e3);L.rens({days:L.days},t('2027-12-28T14:00:00'));
 ok('klokke som står fram: de tolv nyeste dagene er hele',dager.slice(2).every(d=>Object.keys(L.days[d].yt).length===168),true)}
{ // Kontrollen av kopiene i bakgrunnen har sin egen utgave av de samme reglene. Kjør etter build.py
 const h=fs.readFileSync(__dirname+'/index.html','utf8'),i=h.indexOf('id="kopiarbeid">')+16,del=h.slice(i,h.indexOf('// Bare hovedprogrammet',i)),hel=new Function(del+';return helFil')(),d=yt=>({v:1,fra:0,apps:{},sess:[],days:{[k]:{a:{},h:Array(24).fill(0),ai:[],...(yt?{yt}:{})}}});
 ok('en kopi godkjennes med og uten tallene, og ikke når de er ødelagt',[hel(d()),hel(d({120:[20,1,-1,3]})),hel(d({120:[20,1]}))],[true,true,false]);
 // Alt helFil kaller, må være med i listen kontroll i build.py. Ellers stopper sjekken av kopiene uten et ord den første dagen feltet finnes.
 const felt=new Function(del+';return[loggFelt,loggRader].map(Object.keys)')(),verdier=[1,'2026-01-01',[],[1],[1,1],[1,1,1],[1,1,1,1],[1,1,1,1,1],[1,1,1,1,1,1,1],[[1,2]],['c','a',1,1],{x:1},{1:1},{s:[1,1]}],mangler=[];
 for(const f of felt[0])for(const v of verdier)for(const n of['120','a','s','r','c|a'])try{const x=d();x.days[k][f]={[n]:v};hel(x)}catch(e){mangler.push(f+': '+e.message)}
 for(const f of felt[1])for(const v of verdier)try{hel({...d(),[f]:[v]})}catch(e){mangler.push(f+': '+e.message)}
 ok('kopikontrollen har alt den trenger, for hvert felt',[...new Set(mangler)],[]);ok('en kopi med tall fra det som ble lest i opptak',hel((x=>(x.days[k].lo={120:[60,3000,60,3000]},x))(d())),true);
 ok('kopikontrollen kjenner antall skjermkortmålinger',[3,0,-1,2.5,21].map(v=>hel(d({120:[20,1,5,3,v]}))),[true,false,false,false,false])}
console.log(n,'ok 0 feil');
