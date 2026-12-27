// Prøver når en pause deler en spilløkt: under 10 minutter er samme økt, og pausen telles aldri som spilletid.
// Kjør: python3 side/build.py && node side/okt-grense-test.js [en annen index.html]
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path');let feil=0;const ok=(n,c,x)=>{if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x))};
const mock=fs.readFileSync(__dirname+'/test.js','utf8').match(/const mock=(\(seed\)=>\{[\s\S]*?\n fs:[\s\S]*?\}\}\}\}\}\});/)[1],FIL='~/AppData/Local/AltMulig/data.json',SIDE=path.resolve(process.argv[2]||__dirname+'/index.html');
(async()=>{const b=await chromium.launch(),c=await b.newContext({locale:'nb-NO',timezoneId:'Europe/Oslo'}),p=await c.newPage(),sf=[];p.on('pageerror',e=>e.name!=='NetworkError'&&sf.push(e.message));
await p.addInitScript(`(${mock})(${JSON.stringify({[FIL]:JSON.stringify({v:1,imported:true,links:[],days:{},sess:[],apps:{}})})})`);// Siden er lukket inne i en funksjon, så prøven får en egen inngang i en kopi. Skriften følger ikke med dit (NetworkError)
const html=fs.readFileSync(SIDE,'utf8');if(!html.includes('const GAP='))throw Error('fant ikke GAP i siden');const kopi=path.join(fs.mkdtempSync(path.join(require('os').tmpdir(),'maya-')),'index.html');fs.writeFileSync(kopi,html.replace('const GAP=','window.__inn=s=>eval(s);const GAP='));await p.goto('file://'+kopi);await p.waitForTimeout(400);
// plan: [hva som er foran, minutter]. «dvale» = PC-en sover, «omstart» = MAYA er lukket så lenge og leser dataene fra fil igjen. Måles hvert 5. sekund.
const prov=(fra,plan)=>p.evaluate(([f,fra,plan])=>window.__inn('('+f+')')([fra,plan]),[(([fra,plan])=>{
  store=fresh();cur=null;last=0;forrige=null;let t=+new Date(fra),vaken=1000;
  const V={A:{n:'alfa',p:'D:\\SteamLibrary\\steamapps\\common\\Alfa\\alfa.exe'},B:{n:'beta',p:'D:\\SteamLibrary\\steamapps\\common\\Beta\\beta.exe'},web:{n:'chrome',p:'C:\\c\\chrome.exe',d:'Google Chrome'},steam:{n:'steamwebhelper',p:'C:\\Program Files (x86)\\Steam\\bin\\cef\\cef.win7x64\\steamwebhelper.exe'},hjelp:{n:'AlfaLauncher',p:'D:\\SteamLibrary\\steamapps\\common\\Alfa\\AlfaLauncher.exe'},epic:{n:'EpicGamesLauncher',p:'C:\\Program Files (x86)\\Epic Games\\Launcher\\Portal\\Binaries\\Win64\\EpicGamesLauncher.exe'}};
  for(const[hva,min]of plan){
    if(hva==='dvale'){t+=min*6e4;continue}
    if(hva==='omstart'){t+=min*6e4;store=JSON.parse(JSON.stringify(store));cur=null;last=0;forrige=null;continue}
    for(let i=0;i<min*12;i++){t+=5e3;vaken+=5;seen({k:'t',d:'',t:'',i:0,b:vaken,...V[hva]},t)}}
  return{S:store.sess.map(x=>({n:x.n,m:Math.round(x.m*10)/10,l:Math.round((x.e-x.s)/6e3)/10})),D:Object.fromEntries(Object.entries(store.days).map(([k,d])=>[k,Object.fromEntries(Object.entries(d.a).map(([n,m])=>[n,Math.round(m*10)/10]))]))}}).toString(),fra,plan]);
const K='2026-12-28T18:00:00',A=r=>r.S.filter(x=>x.n==='Alfa'),nær=(a,b)=>Math.abs(a-b)<=.3;
for(const[navn,fra,plan,antall,min]of[
  ['pause på 4 min er samme økt',K,[['A',30],['web',4],['A',30]],1,60],['pause på 6 min er samme økt',K,[['A',30],['web',6],['A',30]],1,60],['pause på 9,5 min er samme økt',K,[['A',30],['web',9.5],['A',30]],1,60],['pause på 11 min gir ny økt',K,[['A',30],['web',11],['A',30]],2,60],
  ['MAYA startes på nytt i 4 min',K,[['A',30],['omstart',4],['A',30]],1,60],['MAYA startes på nytt i 6 min',K,[['A',30],['omstart',6],['A',30]],1,60],['MAYA er lukket i 11 min',K,[['A',30],['omstart',11],['A',30]],2,60],
  ['startes igjen fra Steam',K,[['A',30],['steam',6],['A',30]],1,60],['startes igjen fra Epic',K,[['A',30],['epic',6],['A',30]],1,60],
  ['dvale i 6 min telles ikke',K,[['A',30],['dvale',6],['A',30]],1,60],['dvale i 8 timer gir ny økt',K,[['A',30],['dvale',480],['A',30]],2,60],
  ['pause på 6 min over midnatt','2026-12-28T23:25:00',[['A',30],['web',6],['A',30]],1,60],['pause på 11 min over midnatt','2026-12-28T23:25:00',[['A',30],['web',11],['A',30]],2,60],
  ['et annet spill i 6 min',K,[['A',30],['B',6],['A',30]],1,60],['et annet spill i 11 min',K,[['A',30],['B',11],['A',30]],2,60],
  ['mange korte pauser',K,Array.from({length:12},(_,i)=>[i%2?'web':'A',i%2?6:10]),1,60],
  ['natten klokka stilles tilbake','2026-10-25T02:40:00+02:00',[['A',15],['web',6],['A',15]],1,30],['natten klokka stilles fram','2027-03-28T01:40:00',[['A',15],['web',6],['A',15]],1,30],
]){const r=await prov(fra,plan),a=A(r),sum=a.reduce((x,s)=>x+s.m,0),dag=Object.values(r.D).reduce((x,d)=>x+(d.Alfa||0),0);ok(navn,a.length===antall&&nær(sum,min)&&nær(dag,min),r)}
{const r=await prov(K,[['A',8],['B',5],['A',8],['B',5],['A',8],['B',5]]),a=A(r),q=r.S.filter(x=>x.n==='Beta');ok('to spill om hverandre gir én økt hver, uten dobbel tid',a.length===1&&q.length===1&&nær(a[0].m,24)&&nær(q[0].m,15),r)}
{const r=await prov('2026-12-28T23:25:00',[['A',30],['web',6],['A',30]]);ok('tiden over midnatt legges på riktig dag',nær(r.D['2026-12-28']?.Alfa,30)&&nær(r.D['2026-12-29']?.Alfa,30),r.D)}
{const r=await prov(K,[['A',30],['hjelp',4]]);ok('spillets egen starter blir ikke et eget spill',r.S.length===1,r);console.log('     merk: 4 min i spillets egen starter telles som',Math.round((A(r)[0]?.m-30)*10)/10,'min spilletid')}
ok('ingen feil på siden',!sf.length,sf);await b.close();console.log(feil?feil+' feil':'alt ok');process.exit(feil?1:0)})();
