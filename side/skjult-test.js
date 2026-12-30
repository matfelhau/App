// Et spill som er skjult, nevnes ikke med navn, ikon eller bilde noe annet sted enn i listen over skjulte. Kjør etter build.py: node side/skjult-test.js
const {chromium}=require('playwright'),fs=require('fs');
const mock=eval(fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1]),FIL='~/AppData/Local/AltMulig/app/data.json';
const HTML=fs.readFileSync(__dirname+'/index.html','utf8'),SL=HTML.lastIndexOf('</script>'),UTE=__dirname+'/skjult-side.html';
fs.writeFileSync(UTE,HTML.slice(0,SL)+'\n;globalThis.INNE=s=>eval(s);\n'+HTML.slice(SL));
let feil=0,antall=0;const ok=(n,v,mer)=>{antall++;if(!v)feil++;console.log((v?'ok   ':'FEIL ')+n+(v||mer===undefined?'':' '+JSON.stringify(mer).slice(0,700)))};
// Navnene er funnet på. «Zyqwer Two» er kalt om fra «zyq2».
const NU=+new Date('2026-12-26T21:20:00+01:00'),dag=k=>new Date(NU-k*864e5).toISOString().slice(0,10),T=(k,h)=>+new Date(dag(k)+'T00:00:00+01:00')+h*36e5,N='Zyqwer',D={},S=[];
for(let k=0;k<120;k++){
  const a={Alfa:40+k%5*10,[N]:120+k%4*20,zyq2:25,Koder:90},t={Alfa:{16:a.Alfa},[N]:{18:60,19:a[N]-60},zyq2:{14:25},Koder:{10:60,11:30}},f={Koder:[36000,41400],zyq2:[50400,51900],Alfa:[57600,57600+a.Alfa*60],[N]:[64800,64800+a[N]*60]};
  D[dag(k)]={a,h:Array.from({length:24},(_,i)=>Object.values(t).reduce((s,x)=>s+(x[i]||0),0)),ai:[],f,t};for(const[n,h]of[['zyq2',14],['Alfa',16],[N,18]])S.push({n,s:T(k,h),e:T(k,h)+a[n]*6e4,m:a[n],b:[]});
}
S.sort((a,b)=>a.s-b.s);
const v=(id,T,x={})=>({id,t:'kort',T,s:'',at:NU-36e5,l:false,a:1,...x}),DATA={v:1,imported:true,oktfra:1,links:[],hide:[],apps:{Alfa:{c:'Spill',p:'C:\\s\\Alfa.exe'},[N]:{c:'Spill',p:'C:\\s\\Z.exe'},zyq2:{c:'Spill',navn:'Zyqwer Two'},Koder:{c:'Lage'}},days:D,sess:S,ko:['Alfa',N,'zyq2'],
  market:[[NU-9e8,N,5,20,null],[NU-8e8,'Alfa',1,20,null]],varsler:[v('a','Zyqwer reached gold in 2026',{n:N}),v('b','Your longest session ever',{s:'3 h of Zyqwer Two'}),v('c','Zyqwerty is free'),v('d','Alfa reached gold in 2026',{n:'Alfa'})]};
const LIB=[{b:'Steam',n:'Alfa',d:'D:\\a',id:'11',gb:2,s:'ok'},{b:'Steam',n:N,d:'D:\\z',id:'22',gb:99,s:'ok'}],skjult=[N,'Zyqwer Two'];
const SIDER=['oversikt','okter','uka','spill','spill/bib','spill/ko','spill/'+N,'challenges','samlekort','spending','utenom','jakten','milepaeler','pc-tid','musikk','snarveier','neste'];
// All tekst, og det skjermlesere og boksene som vises når du peker, får.
const LES=()=>{const U=[];for(const r of document.body.querySelectorAll('*')){if(r.closest('script,style,template'))continue;for(const k in r.dataset)if(k!=='tip'&&k!=='h'&&r.dataset[k].includes('Hidden game'))U.push('knappen har ikke det ekte navnet zyq: data-'+k);for(const c of r.childNodes)if(c.nodeType===3&&/zyq/i.test(c.data))U.push(r.className+': '+c.data);for(const a of['aria-label','title','data-tip','placeholder','alt'])if(/zyq/i.test(r.getAttribute(a)||''))U.push(a+': '+r.getAttribute(a))}return[...new Set(U)].map(t=>t.slice(0,120)).filter(t=>!/Zyqwerty/.test(t))};
(async()=>{const b=await chromium.launch();
const apne=async(x={})=>{const c=await b.newContext({viewport:{width:1400,height:950},locale:'nb-NO',timezoneId:'Europe/Oslo'}),p=await c.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>ok('ingen feil på siden',false,e.message));
  await p.addInitScript(mock,{__own:1,'hjemdisk:':'C:','auto:':'1','synlig:':'1',[FIL]:JSON.stringify({...DATA,skjulte:skjult,...x})});await p.clock.install({time:NU});await p.goto('file://'+UTE);await p.clock.runFor(1500);
  p.i=(f,a)=>p.evaluate(([s,a])=>INNE('('+s+')')(a),[f.toString(),a]);p.til=async h=>{await p.evaluate(h=>location.hash=h,h);await p.clock.runFor(400)};await p.evaluate(l=>__send({k:'b',l}),LIB);await p.clock.runFor(300);return p};
// Går gjennom sidene, og trykker på fanene og valgene på hver av dem.
const gaa=async(p,sider)=>{const F={};for(const h of sider){await p.til(h);const L=new Set(await p.evaluate(LES)),sett=[];
  for(let i=0;i<14;i++){const k=await p.evaluate(S=>{for(const b of document.querySelectorAll('#head button:not([disabled]),main .ss button,main [aria-pressed]:not([disabled])')){const k=(b.dataset.do||'')+'|'+(b.dataset.id||'');if(S.includes(k)||!b.dataset.do||/slett|wipe|open|bvis|hent|krsteg|inn?st|innst/i.test(k))continue;b.click();return k}return''},sett);if(!k)break;sett.push(k);await p.clock.runFor(250);for(const t of await p.evaluate(LES))L.add(k+' '+t);await p.evaluate(()=>{document.querySelector('dialog[open]')?.close();document.getElementById('smeny')?.remove()});if(await p.evaluate(h=>location.hash!=='#'+encodeURI(h),h))await p.til(h)}
  F[h]=[...L]}return F};
await Promise.all([
async()=>{ // Sidene
  const p=await apne(),F=await gaa(p,SIDER);for(const h of SIDER)ok('ikke navnet på '+h.replace(N,'siden til spillet'),!F[h].length,F[h].slice(0,5));
  await p.til('uka');ok('det står Hidden game der tiden er med',await p.evaluate(()=>/Hidden game/.test(document.body.innerText)));await p.context().close()},
async()=>{ // Uten noe skjult skal navnet stå der. Ellers prøver ikke testen noe.
  const p=await apne({skjulte:[]}),A=['oversikt','okter','uka','spill/bib','samlekort','jakten','milepaeler','pc-tid','spill/'+N],F=await gaa(p,A);for(const h of A)ok('navnet står på '+h.replace(N,'siden til spillet')+' når spillet ikke er skjult',F[h].length>0);
  const m=await p.i(()=>mins(0,'c:Spill'));await p.context().close();const q=await apne();ok('tiden telles som før',m===185&&await q.i(()=>mins(0,'c:Spill'))===m,m);await q.context().close()},
async()=>{ // Ikon og bilde, og listen over skjulte
  const p=await apne(),I=await p.i(()=>['Zyqwer','zyq2','Alfa'].map(n=>/#eye-off/.test(ico(n))));ok('øye i stedet for ikonet, også for et spill med nytt navn',I.join()==='true,true,false',I);ok('ikke noe bilde av spillet',await p.i(()=>spillBilde(medNavn('Zyqwer'))===null));
  await p.til('spill');await p.i(()=>{bvalg='skjult';draw()});await p.clock.runFor(300);const L=await p.evaluate(LES);ok('listen over skjulte har navnet',L.some(t=>/: Zyqwer$/.test(t))&&L.some(t=>/: Zyqwer Two$/.test(t)),L);
  await p.i(()=>{bvalg='';draw()});await p.clock.runFor(200);ok('og bare den',!(await p.evaluate(LES)).length);await p.context().close()},
async()=>{ // Year, Hour by hour, Time of day og Compare: tiden er med, og navnet er Hidden game
  const p=await apne(),L=new Set,F=[],les=async h=>{await p.clock.runFor(300);for(const t of await p.evaluate(LES))F.push(h+': '+t);const t=await p.evaluate(()=>document.getElementById('view').innerText);if(/Hidden game/.test(t))L.add(h);return t},sett=(h,s)=>p.evaluate(s=>{INNE(s+';draw()')},s).then(()=>les(h));
  await p.til('spill');const alt=await p.i(()=>Math.floor(Object.keys(store.days).filter(k=>k.startsWith('2026')).reduce((s,k)=>s+['Alfa','Zyqwer','zyq2'].reduce((a,n)=>a+(store.days[k].a[n]||0),0),0)/60)),t=await sett('Year',"sfane='tid';haAar='2026'");
  ok('Year: All games har de skjulte med',t.includes(alt+' h'),[alt,t.slice(0,900)]);ok('Year: og de skjulte er egne rader',(t.slice(t.indexOf('Month by month'),t.indexOf('All games')).match(/Hidden game/g)||[]).length===2,t.slice(0,900));
  await sett('måneden',"haV={mnd:'2026-11'}");const ett=await sett('et skjult spill i Year',"haV={spill:'Zyqwer'}");ok('øktene telles når du velger det',/in \d+ sessions/.test(ett),ett.slice(0,300));await sett('ingen treff',"haV={spill:'Zyqwer',time:3}");
  await sett('Year igjen',"haV=null");for(const r of await p.evaluate(()=>[...document.querySelectorAll('[data-do=harekv]')].map(b=>b.dataset.id)))await sett('rekorden '+r,`haRek='${r}'`);
  ok('ikke noe bilde av det i Year',!await p.evaluate(()=>[...document.querySelectorAll('.habb img,.haob img,.habb [style*="url("]')].length));
  await p.click('[data-do=havelg][data-id="spill|Zyqwer"]');await p.click('[data-do=haokter]');await les('Sessions fra Year');await p.til('spill');
  for(const d of['spill','bolger','idag'])await sett('Time of day, '+d,`haAar='';haV=null;trPaa=false;dhVis='${d}'`);for(const r of['uke','mnd'])await sett('Hour by hour, '+r,`trPaa=true;trRad='${r}'`);
  await p.til('okter');for(const v of['vaner','lengst',''])await sett('Sessions, '+v,`oktV='${v}';valgteS=[]`);
  await p.i(()=>{Object.keys(store.days).sort().forEach((k,i)=>{if(i%3===0)delete store.days[k].a.Alfa});toS=['Alfa','Koder'];cmVis='spill';CMV.mer='medog'});await p.til('to');await les('Compare');const med0=await p.evaluate(()=>document.querySelector('.cmo2')?.innerText||'');ok('With and without har dem med',/Hidden game/.test(med0),med0);
  ok('navnet står ingen av stedene',!F.length,F.slice(0,8));for(const h of['Year','måneden','et skjult spill i Year','Time of day, spill','Time of day, bolger','Time of day, idag','Hour by hour, uke','Hour by hour, mnd'])ok('Hidden game står på '+h,L.has(h)||h==='Time of day, idag',[...L]);await p.context().close()},
async()=>{ // Søket
  const p=await apne();await p.til('oversikt');for(const q of['zyq','zyqwer two','longest session','most played']){await p.keyboard.press('/');await p.keyboard.type(q);await p.clock.runFor(400);const L=(await p.evaluate(LES)).filter(t=>!t.endsWith(': '+q)&&!t.includes(`“${q}”`));ok('søk på '+q,!L.length,L);await p.keyboard.press('Escape');await p.keyboard.press('Escape');await p.clock.runFor(100)}await p.context().close()},
async()=>{ // Varslene fra før
  const p=await apne(),les=()=>p.i(()=>synVarsler().map(v=>v.id).filter(i=>'abcd'.includes(i)).join(''));ok('varsler som nevner spillet, er borte. Et navn som bare begynner likt, blir',await les()==='cd',await les());
  await p.i(()=>{store.skjulte=[];draw()});ok('de er tilbake når spillet vises igjen',await les()==='abcd');
  const bare=(L,v)=>p.i(([L,v])=>{store.skjulte=L;store.varsler=v;draw();return synVarsler().map(x=>x.id).join('')},[L,[...v,{id:'x',t:'kort',T:'Alfa, 1 h',s:'',at:NU,l:false,a:1}]]),w=(id,T,x={})=>({id,t:'kort',T,s:'',at:NU,l:false,a:1,...x});
  ok('skjult med det gamle navnet: det nye nevnes ikke',await bare(['zyq2'],[w('n','Zyqwer Two, 1 h'),w('m','Zyqwer Two won the week')])==='x');
  ok('skjult med det nye navnet: det gamle nevnes ikke',await bare(['Zyqwer Two'],[w('n','zyq2, 1 h'),w('m','Your record',{s:'3 h of zyq2'})])==='x');
  ok('et varsel som hører til spillet, vises ikke selv om teksten ikke har navnet',await bare(['zyq2'],[w('n','A new record',{n:'zyq2'})])==='x');await p.context().close()},
async()=>{ // Det som lagres, har det ekte navnet
  const p=await apne({ko:['Alfa']});ok('i køen',await p.i(()=>{leggIKo('Zyqwer');return store.ko.includes('Zyqwer')&&!store.ko.includes('Hidden game')}),await p.i(()=>store.ko));
  ok('når du planlegger en dag',await p.i(()=>{planPutt('2026-12-28','zyq2');const L=store.spilldag['2026-12-28'];return L.length===1&&L[0]==='Zyqwer Two'}));ok('biblioteket',await p.i(()=>['Zyqwer','Zyqwer Two'].every(n=>bibliotek().some(x=>x.n===n))));
  ok('ingenting lagret heter Hidden game',!await p.i(()=>JSON.stringify(store).includes('Hidden game')));await p.context().close()},
].map(f=>f().catch(e=>ok('prøven gikk',false,e.message))));
await b.close();fs.unlinkSync(UTE);console.log(feil?`${feil} FEIL av ${antall}`:`Alt ok (${antall})`);process.exit(feil?1:0)})();
