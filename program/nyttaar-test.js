// Hele MAYA over nyttår på ekte Windows: spill, musikk, økter i Claude Code og Codex, og PC-bruk over midnatt, omstart like etter, en natt der MAYA er lukket, og uke 53.
// Klokken i Windows stilles, så både MAYA, måleskriptet og Windows selv ser den samme tiden. Kjøres bare på GitHub, for klokken til PC-en flyttes: node nyttaar-test.js natt|mandag|lukket|dvale. Delene er uavhengige, og kjøres side om side.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{spawn,execFileSync}=require('child_process'),{byggSrc,ps,byggExe,musOgForan}=require('./winhjelp.js');
if(process.platform!=='win32'||!process.env.GITHUB_ACTIONS){console.log('Prøven stiller klokken i Windows, og kjøres bare på GitHub.');process.exit(1)}
const DEL=process.argv[2]||'';let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log(`::${c?'notice':'error'}::${c?'ok':'FEIL'} ${n} ${String(typeof x==='string'?x:JSON.stringify(x)).replace(/\s+/g,' ').slice(0,900)}`)};
const vent=ms=>new Promise(r=>setTimeout(r,ms)),J=f=>JSON.parse(fs.readFileSync(f,'utf8')),kl=(t=Date.now())=>new Date(t).toLocaleString('sv-SE'),nær=(a,b,e)=>Number.isFinite(a)&&Math.abs(a-b)<=e,rund=x=>Math.round(x*100)/100,sum=L=>L.reduce((a,b)=>a+b,0);
const M0=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'nyttaar-'));
let a=null,p=null;const start0=Date.now(),opp0=process.hrtime.bigint();
// Node og Chromium regner klokken videre selv, og ser på den i Windows igjen innen ett minutt. Derfor ventes det til begge har fått med seg den nye.
const still=async t=>{const T=+new Date(t);ps(`Set-Date -Date '${t}' | Out-Null`);for(let i=0;i<180&&!(Date.now()>=T-1e3&&(!p||await p.evaluate(()=>Date.now())>=T-1e3));i++)await vent(500);console.log('--- klokken er',kl());if(Date.now()<T-1e3)throw Error('klokken ble ikke stilt')};
const til=async t=>{const T=+new Date(t);while(Date.now()<T)await vent(Math.min(1000,Math.max(50,T-Date.now())))};
// ---------- Programmene: et spill, et vanlig program, og noe som rører musa og holder det som brukes foran, slik du gjør når du trykker på det ----------
const bygg=n=>byggExe(M0,n);
const EXE={cs2:bygg('cs2'),code:bygg('code')},P={};
const apneP=n=>{P[n]=spawn(EXE[n],[],{stdio:'ignore'});fs.writeFileSync(path.join(M0,'foran.txt'),String(P[n].pid));console.log(kl(),'startet',n)},lukkP=n=>{try{execFileSync('taskkill',['/F','/PID',String(P[n].pid)],{stdio:'ignore'})}catch{}delete P[n];console.log(kl(),'lukket',n)};
const mus=musOgForan(M0);
// ---------- Et program som heter Spotify og melder sangene til Windows. Det samme som i musikk-test.js ----------
const mt=fs.readFileSync(path.join(__dirname,'musikk-test.js'),'utf8'),SP=eval(/const SPILLER=(`[\s\S]*?`);\n\/\//.exec(mt.replace(/\r/g,''))[1]);
fs.mkdirSync(path.join(M0,'sp'));fs.writeFileSync(path.join(M0,'sp','s.csproj'),'<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><AssemblyName>Spotify</AssemblyName><TargetFramework>net8.0-windows10.0.19041.0</TargetFramework></PropertyGroup></Project>');fs.writeFileSync(path.join(M0,'sp','p.cs'),SP);
execFileSync('dotnet',['build','-c','Release','-o',path.join(M0,'ut')],{cwd:path.join(M0,'sp'),stdio:['ignore','ignore','inherit']});
fs.writeFileSync(path.join(M0,'b.png'),Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64'));
let sp=null;const SANG=[];const spill=async()=>{sp=spawn(path.join(M0,'ut','Spotify.exe'),[path.join(M0,'b.png'),'Østre']);let l='';sp.stdout.on('data',d=>l+=d);for(let i=0;i<40&&!l.includes('klar');i++)await vent(250);sp.n=1;SANG.push([kl(),'Blåbær 1',Date.now()])},bytt=()=>{sp.stdin.write('bytt\n');sp.n++;SANG.push([kl(),'Blåbær '+sp.n,Date.now()])},stopp=()=>{sp?.kill();sp=null;SANG.push([kl(),'stopp',Date.now()])};
// ---------- Én økt i Claude Code og én i Codex, som skriver en linje hvert tjuende sekund ----------
let H='';const id=i=>`0b7e6f1a-1111-4222-8333-aaaaaaaaaa0${i}`,LINJER=[];let ai=null,mnr=0,cx=0;
const cfil=i=>path.join(H,'.claude','projects','C--prove-Fyrverkeri',id(i)+'.jsonl'),xfil=(i,d)=>path.join(H,'.codex','sessions',...d.split('-'),`rollout-${d}T23-50-00-${id(i)}.jsonl`);
const legg=(f,o)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.appendFileSync(f,JSON.stringify(o)+'\n')};
const claude=(i,t=Date.now())=>{legg(cfil(i),{type:'assistant',cwd:'C:\\prove\\Fyrverkeri',sessionId:id(i),timestamp:new Date(t).toISOString(),message:{role:'assistant',id:'m'+ ++mnr,model:'claude-opus-5',usage:{input_tokens:3,output_tokens:10,cache_creation_input_tokens:0,cache_read_input_tokens:100},content:[{type:'tool_use',id:'t'+mnr,name:'Read',input:{file_path:'C:\\prove\\a.js'}}]}});LINJER.push(['c'+id(i).slice(-12),t,10])};
const codex=(i,d,t=Date.now())=>{const f=xfil(i,d);if(!fs.existsSync(f)){cx=0;legg(f,{timestamp:new Date(t).toISOString(),type:'session_meta',payload:{id:id(i),cwd:'C:\\prove\\Rakett',source:'cli'}})}cx+=7;legg(f,{timestamp:new Date(t).toISOString(),type:'event_msg',payload:{type:'token_count',info:{total_token_usage:{input_tokens:cx*3,cached_input_tokens:cx*2,output_tokens:cx}}}});LINJER.push(['x'+id(i).slice(-12),t,7])};
const jobb=(c,x,d)=>{const g=()=>{claude(c);codex(x,d)};g();ai=setInterval(g,2e4)},jobbSlutt=()=>{clearInterval(ai);ai=null};
// ---------- MAYA, med en liten åpning inn i siden så prøven kan se det den husker ----------
byggSrc('src-nyttaar','hak:(n,k)=>gqHak(n,k),energi:(n,v)=>gqEndre(n,x=>{x.e={v,t:Date.now()};laEnergi(x,v,x.e.t)},""),svar:(q,ja)=>laSvar(q,ja),kopiert:()=>kopiert,foran:()=>cur?.n||""');
const srv=http.createServer((q,r)=>{r.statusCode=404;r.end()}).listen(8125);
const FEILE=[];
const apne=async()=>{const t=Date.now();a=await _electron.launch({executablePath:path.join(__dirname,'node_modules','electron','dist','electron.exe'),args:['--no-sandbox','src-nyttaar/main.js'],cwd:__dirname,env:{...process.env,ALTMULIG_HOME:H,ALTMULIG_MUS:path.join(DATA(),'mus.txt'),CLAUDE_CONFIG_DIR:path.join(H,'.claude'),CODEX_HOME:path.join(H,'.codex'),OneDriveConsumer:path.join(H,'OneDrive'),OneDrive:'',ALTMULIG_NETT:'http://127.0.0.1:8125',ALTMULIG_URL:'http://127.0.0.1:8125/x',ALTMULIG_STEAMAPI:'http://127.0.0.1:8125',ALTMULIG_TORNAPI:'http://127.0.0.1:8125'}});p=await a.firstWindow();p.on('pageerror',e=>{FEILE.push(e.message);console.log('sidefeil',e.message)});p.on('console',m=>['error','warning'].includes(m.type())&&console.log('konsoll',m.text().slice(0,200)));await p.waitForSelector('h1',{timeout:6e4});for(let i=0;i<120&&!await p.evaluate(()=>!!window.__p?.store()?.days&&!!window.__p.kopiert());i++)await vent(250);console.log(kl(),'MAYA er oppe etter',Math.round((Date.now()-t)/1e3),'s')};
const lukk=async()=>{await a.close();a=p=null;console.log(kl(),'MAYA er lukket')},drep=()=>{execFileSync('taskkill',['/F','/T','/PID',String(a.process().pid)],{stdio:'ignore'});a=p=null;console.log(kl(),'MAYA er drept')};
const foran=async n=>{for(let i=0;i<60;i++){if(await p.evaluate(()=>window.__p.foran())===n)return Date.now();await vent(500)}console.log('::warning::'+n+' kom aldri foran, men',await p.evaluate(()=>window.__p.foran()));return Date.now()};
const DATA=()=>path.join(H,'AppData','Local','AltMulig','app'),data=()=>J(path.join(DATA(),'data.json')),les=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__p.store())));
const hjem=(n,mer={})=>{H=path.join(M0,n);fs.mkdirSync(DATA(),{recursive:true});fs.mkdirSync(path.join(H,'OneDrive'));const days={},sess=[];for(let d=14;d<31;d++){const k=`2026-12-${d}`,s=+new Date(2026,11,d,18);days[k]={a:{Valheim:60},h:Array.from({length:24},(_,i)=>i===18?60:0),t:{Valheim:{18:60}},ai:[]};sess.push({n:'Valheim',s,e:s+36e5,m:60})}
  fs.writeFileSync(path.join(DATA(),'data.json'),JSON.stringify({v:1,imported:true,days,sess,apps:{Valheim:{c:'Spill'},'Genshin Impact':{c:'Spill'}},gacha:[{n:'Genshin Impact'}],diskkopi:path.join(H,'OneDrive','MAYA backup'),market:[[+new Date(2026,11,28,12),'Valheim',2,30]],hvile:'2026-12-14',nykurs:{d:'2026-12-14',f:'prove',m:'2026-12-15'},mynt:{d:'2026-12-28',u:{}},ailogg2:1,ailogg3:1,ailogg4:1,ailogg5:1,ailogg6:1,ailogg7:1,ailoggT:+new Date(2026,11,20),ailest:+new Date(2026,11,20),...mer}))};
// Klokken stilt i UTC, for timen som kommer to ganger har samme klokkeslett begge ganger.
const stilMs=async T=>{ps(`Add-Type -Namespace T -Name S -MemberDefinition '[StructLayout(LayoutKind.Sequential)] public struct ST { public ushort y,m,u,d,h,i,s,ms; } [DllImport("kernel32.dll",SetLastError=true)] public static extern bool SetSystemTime(ref ST t);'; $d=[DateTimeOffset]::FromUnixTimeMilliseconds(${T}).UtcDateTime; $t=New-Object T.S+ST; $t.y=$d.Year; $t.m=$d.Month; $t.d=$d.Day; $t.h=$d.Hour; $t.i=$d.Minute; $t.s=$d.Second; $t.ms=$d.Millisecond; if(-not [T.S]::SetSystemTime([ref]$t)){ throw 'klokken' }`);for(let i=0;i<180&&!(Math.abs(Date.now()-T)<1e5&&(!p||Math.abs(await p.evaluate(()=>Date.now())-T)<1e5));i++)await vent(500);console.log('--- klokken er',new Date(Date.now()).toISOString(),kl());if(Math.abs(Date.now()-T)>1.5e5)throw Error('klokken ble ikke stilt')},tilMs=async T=>{while(Date.now()<T)await vent(Math.min(1000,Math.max(50,T-Date.now())))};
// Et hjem med to uker spill før dagen k, der mandagen i uken etter gir utbytte.
const hjemFor=(n,k)=>{const D=j=>{const[y,m,d]=k.split('-').map(Number),x=new Date(y,m-1,d+j,18),q=v=>String(v).padStart(2,'0');return[`${x.getFullYear()}-${q(x.getMonth()+1)}-${q(x.getDate())}`,+x]},days={},sess=[];for(let j=-14;j<0;j++){const[i,s]=D(j);days[i]={a:{Valheim:60},h:Array.from({length:24},(_,h)=>h===18?60:0),t:{Valheim:{18:60}},ai:[]};sess.push({n:'Valheim',s,e:s+36e5,m:60})}hjem(n,{days,sess,market:[[D(-10)[1],'Valheim',2,30]],hvile:D(-14)[0],nykurs:{d:D(-14)[0],f:'prove',m:D(-13)[0]},mynt:{d:D(-14)[0],u:{},ut:D(-6)[0]},ailoggT:D(-20)[1],ailest:D(-20)[1]});LINJER.length=SANG.length=0;return D};
// Summen av stykkene, og om to av dem ligger oppå hverandre.
const lengde=L=>(L||[]).reduce((q,v,j)=>q+(j%2?v:-v),0),oppaa=L=>{const P=[];for(let i=0;i<(L||[]).length;i+=2)P.push([L[i],L[i+1]]);P.sort((a,b)=>a[0]-b[0]);return P.some((x,i)=>i&&x[0]<P[i-1][1]-1)};
const vis=(d,...K)=>{for(const k of K)console.log('DAG',k,JSON.stringify(d.days[k]))},min=(d,k,n)=>d.days[k]?.a?.[n]||0,CS='Counter-Strike 2';
// Det samme i alle dagene som i data.json, felt for felt.
// Rekkefølgen på feltene betyr ingenting: appen kan skrive dem i en annen rekkefølge etter omstart. Alle verdiene må være like.
const flat=x=>JSON.stringify(x,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([p],[q])=>p<q?-1:p>q?1:0)):v);
const ulike=(a,b,K)=>{const U=[];for(const k of K)for(const f of new Set([...Object.keys(a.days[k]||{}),...Object.keys(b.days[k]||{})]))if(flat(a.days[k]?.[f])!==flat(b.days[k]?.[f]))U.push(k+'.'+f);for(const f of['sess','lytt','gacha','market','mynt','pc'])if(flat(a[f])!==flat(b[f]))U.push(f);return U};
const helt=(d,navn)=>{for(const k in d.days){const x=d.days[k],A=sum(Object.values(x.a)),h=sum(x.h);if(!nær(A,h,.02))ok(`${navn}: ${k} har like mye i timene som i programmene`,false,[A,h]);for(const n in x.f||{}){const L=x.f[n];if(L.some((v,i)=>v<0||v>9e4||i&&v<L[i-1]))ok(`${navn}: ${k} har stykker i rekkefølge for ${n}`,false,L)}const S=Object.values(x.f||{}).reduce((s,L)=>s+L.reduce((q,v,i)=>q+(i%2?v:-v),0),0)/60;if(x.f&&S>A+1.2*Object.keys(x.f).length)ok(`${navn}: ${k} har ikke mer foran enn målt`,false,[S,A])}};
const spilt=(d,k)=>{const L=d.days[k]?.ly||[],R=[];for(let i=0;i<L.length;i+=3)R.push([d.lytt[L[i]][0],L[i+1],L[i+2]]);return R};
// Kopien: den nyeste i OneDrive har alt, og en ny PC som får den, sitter igjen med det samme.
const kopien=async(D,senere=[])=>{if(a)await lukk();const B=path.join(H,'OneDrive','MAYA backup'),L=fs.readdirSync(B).sort(),K=J(path.join(B,L.at(-1))),d=data(),siste=D.at(-1);ok('en kopi for hver dag MAYA var åpen',D.every(k=>L.some(f=>f.includes(k))),L);const før=Object.keys(K.days).filter(k=>k<siste),U=ulike(K,d,før).filter(u=>/^20/.test(u)&&!senere.includes(u));ok('kopien har hver dag felt for felt',!U.length,U);
  H=path.join(M0,'ny-pc-'+siste);fs.mkdirSync(DATA(),{recursive:true});fs.mkdirSync(path.join(H,'OneDrive'));fs.copyFileSync(path.join(B,L.at(-1)),path.join(DATA(),'data.json'));for(const n in P)lukkP(n);await apne();const ny=await les(),V=ulike(K,ny,før);ok('en ny PC med kopien har hver dag felt for felt',!V.length,V);await lukk()};
const slutt=async k=>{try{if(a)drep()}catch{}try{mus.kill();stopp();for(const n in P)lukkP(n)}catch{}const nå=new Date(start0+Number((process.hrtime.bigint()-opp0)/1000000n));try{execFileSync('tzutil',['/s','W. Europe Standard Time'])}catch{}ps(`Set-Date -Date ([DateTimeOffset]::FromUnixTimeMilliseconds(${+nå}).LocalDateTime) | Out-Null`);console.log('klokken er tilbake',kl());process.exit(k)};
process.on('unhandledRejection',e=>{ok('prøven gikk til ende',false,e?.stack||e);slutt(1)});
const E='2026-12-31',N='2027-01-01',mn=+new Date(2027,0,1);
(async()=>{
 ok('tidssonen er norsk',new Date(2027,0,1).getTimezoneOffset()===-60,new Date(2027,0,1).getTimezoneOffset());
 if(!DEL||DEL==='natt'){
 // ===== 1. Alt på en gang over midnatt, omstart like etter, så mandagen i uke 1 =====
 hjem('en');await still('2026-12-31T23:55:20');await spill();jobb(1,2,'2026-12-31');await apne();apneP('cs2');const g0=await foran(CS);
 await til('2026-12-31T23:57:40');await p.evaluate(()=>{const P=window.__p;P.hak('Genshin Impact','d');P.hak('Genshin Impact','u');P.energi('Genshin Impact',120);P.svar({id:'caaaaaaaaaa01',mappe:'C:\\prove\\Fyrverkeri',t:Date.now()-3e4},true)});
 await til('2026-12-31T23:58:30');bytt(); // sang 2 går over midnatt
 await til('2027-01-01T00:00:50');bytt(); // sang 2 ble hørt i 140 av 200 sekunder. Sang 3 hoppes over etter 30.
 await til('2027-01-01T00:01:25');bytt();
 await til('2027-01-01T00:02:00');const g1=Date.now();lukkP('cs2');apneP('code');const c0=await foran('code');
 await p.evaluate(()=>{const P=window.__p;P.energi('Genshin Impact',121);P.svar({id:'x'+'aaaaaaaaaa02',mappe:'C:\\prove\\Rakett',t:Date.now()-2e4},false)});
 await til('2027-01-01T00:03:20');const før=await les();await lukk();const l0=Date.now(),disk=data();ok('alt er lagret når MAYA lukkes',nær(min(disk,'2027-01-01',CS),min(før,'2027-01-01',CS),.01)&&min(disk,'2027-01-01','code')>=min(før,'2027-01-01','code')-.01,[min(før,'2027-01-01','code'),min(disk,'2027-01-01','code')]);
 await apne();await foran('code');const l1=Date.now();await til('2027-01-01T00:05:30');jobbSlutt();stopp();const c1=Date.now();await vent(65e3);const D1=await les();vis(D1,'2026-12-31','2027-01-01');console.log('SANGER',JSON.stringify(SANG),JSON.stringify(D1.lytt),'SESS',JSON.stringify(D1.sess.slice(-3)),'GACHA',JSON.stringify(D1.gacha),'PC',JSON.stringify(D1.pc));
 const x=D1.days[E],y=D1.days[N];
 ok('spillet før midnatt ligger på 31. desember',nær(min(D1,E,CS),(mn-g0)/6e4,.3),[min(D1,E,CS),(mn-g0)/6e4]);ok('og resten på 1. januar',nær(min(D1,N,CS),(g1-mn)/6e4,.3),[min(D1,N,CS),(g1-mn)/6e4]);
 ok('timene: 23 og 0',nær(x.t?.[CS]?.[23],min(D1,E,CS),.01)&&nær(y.t?.[CS]?.[0],min(D1,N,CS),.01)&&!y.h.slice(1).some(Boolean),[x.t,y.t]);
 const o=D1.sess.filter(s=>s.n===CS);ok('én økt over nyttår',o.length===1&&nær(o[0].m,(g1-g0)/6e4,.4)&&o[0].s<mn&&o[0].e>mn,o);
 ok('stykkene stopper og begynner ved midnatt',x.f?.[CS]?.at(-1)===86400&&y.f?.[CS]?.[0]===0,[x.f,y.f]);
 ok('PC-bruken etter midnatt, uten omstarten',nær(min(D1,N,'code'),(c1+65e3-c0-(l1-l0))/6e4,.6),[min(D1,N,'code'),(c1+65e3-c0)/6e4,(l1-l0)/6e4]);
 const S1=spilt(D1,E),S2=spilt(D1,N);console.log('SPILT',JSON.stringify([S1,S2]));
 ok('sangen over midnatt hører til gamle året, i hele sin lengde, én gang',S1.filter(s=>s[0]==='Blåbær 2').length===1&&!S2.some(s=>s[0]==='Blåbær 2')&&nær(S1.find(s=>s[0]==='Blåbær 2')?.[2],140,25),[S1,S2]);
 ok('sangene etter midnatt ligger på 1. januar, og omstarten ga ingen ny',S2.filter(s=>s[0]==='Blåbær 4').length===1&&S2.every(s=>s[1]<600),S2);ok('sangen som ble hoppet over, er talt den dagen den ble spilt',Object.values(y.hs||{}).join()==='1',[x.hs,y.hs]);
 const T1=k=>k===E?LINJER.filter(l=>l[1]<mn):LINJER.filter(l=>l[1]>=mn);for(const[i,n]of[['caaaaaaaaaa01','Claude'],['xaaaaaaaaaa02','Codex']])for(const k of[E,N]){const L=T1(k).filter(l=>l[0]===i),d=D1.days[k];ok(`${n} ${k}: tokens er riktige`,d.ax?.[i]?.[0]===sum(L.map(l=>l[2])),[d.ax?.[i],sum(L.map(l=>l[2]))]);const A=d.akt?.[i]||[],s=A.reduce((q,v,j)=>q+(j%2?v:-v),0),sant=k===E?(mn-L[0][1])/1e3:(L.at(-1)[1]-mn)/1e3;ok(`${n} ${k}: tiden den jobbet`,nær(s,sant,45)&&A.every(v=>v>=0&&v<=86400),[A,s,sant])}
 ok('svarene til Claude og Codex på hver sin dag',JSON.stringify(x.sv)==='{"c|Fyrverkeri":[1,0,30]}'&&JSON.stringify(y.sv)==='{"x|Rakett":[0,1,20]}',[x.sv,y.sv]);
 const G=D1.gacha.find(g=>g.n==='Genshin Impact');ok('Gacha: dagen, uken og energien',G.hd?.[E]===1&&G.hu?.['2026-12-28']===1&&G.he?.length===2&&G.he[0][0]<mn&&G.he[1][0]>mn&&G.he.map(h=>h[1]).join()==='120,121',G);
 ok('bytter mellom programmer og PC-en per time',Object.keys(x.lh||{}).join()==='23'&&Object.keys(y.lh||{}).join()==='0'&&Object.keys(x.bt||{}).every(h=>h==='23')&&Object.keys(y.bt||{}).join()==='0',[x.bt,y.bt,x.lh,y.lh]);
 ok('musa måles på begge sider av midnatt',D1.days[N].mt?.[0]>0,[x.mt,y.mt,x.px,y.px]);helt(D1,'natten');await til('2027-01-01T00:11:30');const F=fs.readdirSync(DATA()).filter(f=>/^data-/.test(f)).sort();console.log('KOPIER',F.join(' '),fs.readdirSync(path.join(H,'OneDrive','MAYA backup')));
 ok('kopiene for torsdag og fredag, for desember og januar',['data-kopi-4.json','data-kopi-5.json','data-kopi-m0.json','data-kopi-m11.json'].every(f=>F.includes(f)),F);ok('kopien for desember har ikke dager fra januar',!J(path.join(DATA(),'data-kopi-m11.json')).days[N]);
 await kopien([N]); // Kopien venter til 00:10, så tokens fra de siste minuttene i går er lest og med.
 }
 if(!DEL||DEL==='mandag'){
 // ===== 2. Fra fredag til søndag kveld, over midnatt til mandagen i uke 1 =====
 hjem('mandag');LINJER.length=0;await still('2027-01-01T12:00:00');await apne();apneP('code');await foran('code');await p.evaluate(()=>{window.__p.hak('Genshin Impact','d');window.__p.hak('Genshin Impact','u')});await vent(4e4);const D1=await les();
 // PC-en sover fra fredag til søndag kveld: ingenting av den tiden skal telles.
 await still('2027-01-03T23:56:20');const hopp=Date.now();await spill();jobb(3,4,'2027-01-03');await til('2027-01-03T23:58:20');await p.evaluate(()=>{window.__p.hak('Genshin Impact','d');window.__p.hak('Genshin Impact','u')});await til('2027-01-04T00:01:30');bytt();await til('2027-01-04T00:02:30');jobbSlutt();stopp();await vent(3e4);const D2=await les(),S='2027-01-03',MA='2027-01-04',m2=+new Date(2027,0,4),nu=Date.now();vis(D2,'2027-01-02',S,MA);console.log('GACHA',JSON.stringify(D2.gacha),'PC',JSON.stringify(D2.pc),'SPILT',JSON.stringify([spilt(D2,S),spilt(D2,MA)]));
 // Måleskriptet kan stå stille i opptil ett minutt når klokken stilles. Det minuttet var programmet foran, og telles.
 ok('søvnen er ikke talt',!D2.days['2027-01-02']&&min(D2,S,'code')>(m2-hopp)/6e4-.3&&min(D2,S,'code')<(m2-hopp)/6e4+1.2,[min(D2,S,'code'),(m2-hopp)/6e4]);ok('PC-bruken over midnatt til mandag',nær(min(D2,MA,'code'),(nu-m2)/6e4,.3)&&D2.days[S].f.code.at(-1)===86400&&D2.days[MA].f.code[0]===0,[min(D2,MA,'code'),(nu-m2)/6e4]);
 {const K=Object.keys(D1.days).filter(k=>k<N),U=ulike({days:D1.days},{days:D2.days},K);ok('dagene i 2026 er urørt',!U.length,U)}
 const G2=D2.gacha.find(g=>g.n==='Genshin Impact');console.log('HAKER',JSON.stringify(G2));ok('Gacha søndag: ny dag, og uke 53 er fortsatt uken fra 28. desember',G2.hd?.[S]===1&&Object.keys(G2.hu).join()==='2026-12-28'&&G2.hu['2026-12-28']===0,G2);
 // Utbyttet kommer mandag klokken seks, og bare én gang, også etter to omstarter.
 await still('2027-01-04T06:01:00');await vent(4e4);await lukk();await apne();await vent(25e3);await lukk();await apne();await vent(25e3);const D3=await les(),U=D3.market.filter(h=>typeof h[4]==='string'&&h[4][0]==='u');ok('utbyttet for uke 53 kom én gang',U.length===1&&U[0][4]==='u2027-01-04',D3.market);
 await kopien([N,S,MA]);
 }
 if(!DEL||DEL==='lukket'){
 // ===== 3. MAYA er lukket hele natten, mens spillet og Claude går videre =====
 hjem('to');LINJER.length=0;await still('2026-12-31T23:48:00');claude(5);await apne();apneP('cs2');const q0=await foran(CS);for(let i=0;i<5;i++){await vent(2e4);claude(5)}const q1=Date.now();await vent(6e4);const q2=Date.now();drep();
 for(let t=q2+6e4;t<+new Date(2027,0,1,0,20);t+=6e4){claude(5,t);claude(6,t)}await still('2027-01-01T00:20:10');claude(5);claude(6);await still('2027-01-01T09:00:00');await apne();const r0=await foran(CS);await vent(15e4);const r1=Date.now(),R=await les();vis(R,E,N);console.log('SESS',JSON.stringify(R.sess.slice(-3)));
 ok('bare det MAYA så før den ble lukket',min(R,E,CS)<=(q2-q0)/6e4+.2&&min(R,E,CS)>=(q2-q0)/6e4-1.2,[min(R,E,CS),(q2-q0)/6e4]);ok('og bare morgenen 1. januar',nær(min(R,N,CS),(r1-r0)/6e4,.4)&&!R.days[N].h.slice(0,9).some(Boolean),[min(R,N,CS),(r1-r0)/6e4,R.days[N].h]);
 const o2=R.sess.filter(s=>s.n===CS);ok('to økter, ikke én på ni timer',o2.length===2&&o2.every(s=>s.m<5),o2);
 lukkP('cs2');await vent(15e4);const R2=await les();vis(R2,E,N);const m1=+new Date(2027,0,1);for(const[i,n]of[[5,'som MAYA kjente'],[6,'som begynte etter at MAYA ble lukket']]){const I='c'+id(i).slice(-12);for(const k of[E,N]){const L=LINJER.filter(l=>l[0]===I&&(k===E?l[1]<m1:l[1]>=m1));ok(`økta ${n}, ${k}: tokens fra loggen`,(R2.days[k]?.ax?.[I]?.[0]||0)===sum(L.map(l=>l[2])),[R2.days[k]?.ax?.[I],sum(L.map(l=>l[2]))]);const A=R2.days[k]?.akt?.[I]||[],t=A.reduce((q,v,j)=>q+(j%2?v:-v),0),sant=(Math.min(k===E?m1:1/0,L.at(-1)[1]+(k===E?6e4:0))-Math.max(k===N?m1:0,L[0][1]))/1e3;ok(`økta ${n}, ${k}: tiden fra loggen`,nær(t,sant,70),[A,t,sant])}}
 helt(R2,'lukket natt');await lukk();
 }
 if(!DEL||DEL==='dvale'){
 // ===== 6. MAYA står åpen på Overview over midnatt, så sover PC-en til morgenen, og så starter MAYA for første gang 1. januar =====
 // Varslene som sendes til Windows, skrives ned, så det synes om noe kommer to ganger.
 const alle=['feil','utgave','kort','utfordring','slipp','onske','event','energi','daglig','oppd','disk','gratis','ai','aigrense','okt','lukk'],varsel=Object.fromEntries(alle.map(t=>[t,{m:true,w:true}]));
 const lytt=()=>a.evaluate(({Notification})=>{const L=global.__vis=[],s=Notification.prototype.show;Notification.prototype.show=function(){L.push([Date.now(),this.title,this.body]);return s.call(this)}}),sendt=()=>a.evaluate(()=>global.__vis),bjelle=async()=>((await les()).varsler||[]).map(v=>[v.id,v.T,v.s]);
 const tekst=()=>p.evaluate(()=>document.getElementById('view').innerText.replace(/\s+/g,' ')),bilde=n=>{fs.mkdirSync('bilder',{recursive:true});return p.screenshot({path:'bilder/'+n+'.png'}).catch(e=>console.log(n,e.message))},gaa=async h=>{await p.evaluate(h=>{location.hash=h},h);await vent(1500)};
 hjem('dvale',{varsel,torn:{av:{}},gacha:[{n:'Genshin Impact',e:{v:178,t:+new Date(2026,11,31,23,38)}}]});await still('2026-12-31T23:50:30');await apne();await lytt();await p.evaluate(()=>{document.hasFocus=()=>false});await gaa('oversikt');console.log('OVERVIEW FØR',(await tekst()).slice(0,900));await bilde('1-overview-for');
 apneP('cs2');const g0=await foran(CS);await til('2026-12-31T23:57:20');const underveis=await sendt();lukkP('cs2');const g1=Date.now();apneP('code');const c0=await foran('code');ok('ingen varsler mens spillet er i gang',!underveis.some(x=>x[0]>=g0),[g0,underveis]);
 await til('2027-01-01T00:02:30');const V1=await sendt(),B1=await bjelle(),D1=await les(),T1=await tekst();vis(D1,E,N);console.log('VARSLER',JSON.stringify(V1),'BJELLA',JSON.stringify(B1));console.log('OVERVIEW ETTER',T1.slice(0,900));await bilde('2-overview-etter');
 ok('spillet ligger bare på 31. desember',nær(min(D1,E,CS),(g1-g0)/6e4,.4)&&!min(D1,N,CS),[min(D1,E,CS),min(D1,N,CS),(g1-g0)/6e4]);ok('programmet foran går videre på 1. januar',nær(min(D1,N,'code'),2.5,.3)&&nær(min(D1,E,'code'),(mn-c0)/6e4,.4),[min(D1,E,'code'),min(D1,N,'code'),(mn-c0)/6e4]);
 ok('varselet om økten kom én gang',V1.filter(v=>v[1]==='MAYA'?/Counter/.test(v[2]):/Counter/.test(v[1])).length===1,V1);ok('ingen beskjed to ganger',new Set(V1.map(v=>v[1]+v[2])).size===V1.length&&new Set(B1.map(v=>v[0])).size===B1.length,[V1,B1]);
 // Dvale: klokken hopper til morgenen.
 await still('2027-01-01T07:30:00');await vent(12e4);const D2=await les(),V2=(await sendt()).slice(V1.length),B2=await bjelle();vis(D2,E,N);console.log('VARSLER ETTER DVALEN',JSON.stringify(V2),'BJELLA',JSON.stringify(B2),'MINNE',JSON.stringify(D2.varselMinne));await bilde('3-overview-morgen');
 ok('søvnen er ikke talt',min(D2,N,'code')<6.5&&min(D2,N,'code')>4,min(D2,N,'code'));ok('31. desember er urørt av natten',!ulike({days:{[E]:D1.days[E]}},{days:{[E]:D2.days[E]}},[E]).length,ulike({days:{[E]:D1.days[E]}},{days:{[E]:D2.days[E]}},[E]));ok('økten er ikke blitt lengre',D2.sess.filter(s=>s.n===CS).length===1&&nær(D2.sess.find(s=>s.n===CS).m,min(D2,E,CS),.1),D2.sess.filter(s=>s.n===CS));ok('ingenting er sagt to ganger etter dvalen',!V2.some(v=>V1.some(w=>w[1]+w[2]===v[1]+v[2])),V2);
 await lukk();await apne();await lytt();await p.evaluate(()=>{document.hasFocus=()=>false});await vent(9e4);const D3=await les(),V3=await sendt(),B3=await bjelle();console.log('FØRSTE START',JSON.stringify(V3),'BJELLA',JSON.stringify(B3));ok('første start 1. januar sier ingenting en gang til',!V3.some(v=>[...V1,...V2].some(w=>w[1]+w[2]===v[1]+v[2]))&&new Set(B3.map(v=>v[0])).size===B3.length&&JSON.stringify(B3.map(v=>v[0]))===JSON.stringify(B2.map(v=>v[0])),[V3,B3]);ok('årsoppsummeringen for 2026 nevnes ikke',!B3.some(v=>/Your 2026/.test(v[1]))&&!V3.some(v=>/Your 2026/.test(v.join())));
 // Tallene rundes av når fila lagres.
 const avr=o=>JSON.parse(JSON.stringify(o,(_,v)=>typeof v==='number'?Math.round(v*20)/20:v)),UR=ulike({days:avr(D2.days)},{days:avr(D3.days)},Object.keys(D2.days).filter(k=>k<N));ok('dagene i 2026 er urørt av starten',!UR.length,UR.map(e=>[e,D2.days[e.slice(0,10)][e.slice(11)],D3.days[e.slice(0,10)][e.slice(11)]]));
 // Alle sidene i menyen, og fanene på dem, med et nesten tomt år.
 const H0=await p.evaluate(()=>[...new Set([...document.querySelectorAll('a[href^="#"]')].map(e=>e.getAttribute('href').slice(1)).filter(Boolean))]),SIDER=[...new Set([...H0,'oversikt','statistikk','okter','pc-tid','musikk','ai','gacha','torn','challenges','spending','samlekort','spill','kalender'])];console.log('SIDER',SIDER.join(' '));const galt=[];
 for(const h of SIDER){await gaa(h);const t=await tekst();if(/NaN|undefined|Infinity|\[object|null\b/.test(t)||t.length<8)galt.push([h,t.slice(0,300)]);console.log('SIDE',h,'|',t.slice(0,420));await bilde('s-'+h.replace(/[^\w-]/g,'_'))}
 ok('ingen side viser noe som ikke er et tall',!galt.length,galt);ok('sidene endret ingenting i dagene',!ulike({days:D3.days},{days:(await les()).days},Object.keys(D3.days).filter(k=>k<N)).length);helt(await les(),'dvale');await kopien([E,N]);
 }
 // Høsten er den i 2026. Er klokken flyttet i mer enn omtrent ti minutter, mister maskinen hos GitHub kontakten, så natten og kvelden er hver sin del. 31. oktober 2027 prøves i side/klokkeskift-test.js.
 for(const[del,k,S,døgn]of[['vaar','2027-03-28',Date.UTC(2027,2,28,1),82800],['host','2026-10-25',Date.UTC(2026,9,25,1),90000]]){
 const natt=+new Date(...k.split('-').map((v,i)=>v-(i===1)));
 if(DEL===del){
 // ===== 4. Natten klokken stilles: alt på en gang, fra like før til like etter =====
 const D=hjemFor(del,k);console.log('MIDNATT',new Date(natt).toISOString(),'SKIFTET',new Date(S).toISOString());
 await stilMs(S-21e4);await spill();jobb(1,2,k);await apne();apneP('cs2');const g0=await foran(CS);await p.evaluate(()=>{const P=window.__p;P.hak('Genshin Impact','d');P.energi('Genshin Impact',120)});await tilMs(S-6e4);bytt();await tilMs(S+8e4);bytt();await p.evaluate(()=>window.__p.energi('Genshin Impact',121));await tilMs(S+15e4);jobbSlutt();stopp();const g1=Date.now();
 // Loggene leses ikke mens et spill er foran.
 lukkP('cs2');apneP('code');await vent(15e4);const R=await les(),x=R.days[k],sant=(g1-g0)/6e4;vis(R,k);console.log('SANGER',JSON.stringify(SANG),JSON.stringify(R.lytt),'SESS',JSON.stringify(R.sess.slice(-2)),'GACHA',JSON.stringify(R.gacha));
 ok('spillet: hele tiden, én gang',nær(min(R,k,CS),sant,.4),[min(R,k,CS),sant]);const t=x.t?.[CS]||{};ok('riktig time',del==='vaar'?!t[2]&&nær(t[1],(S-g0)/6e4,.3)&&nær(t[3],(g1-S)/6e4,.3):Object.keys(t).join()==='2'&&nær(t[2],min(R,k,CS),.05),t);
 const o=R.sess.filter(s=>s.n===CS);ok('én økt',o.length===1&&nær(o[0].m,min(R,k,CS),.05),o);const F=x.f?.[CS]||[];ok('stykkene er like lange, og ikke oppå hverandre',nær(lengde(F)/60,min(R,k,CS),.3)&&!oppaa(F)&&nær(F[0],(g0-natt)/1e3,20),[F,(g0-natt)/1e3]);
 for(const[i,n]of[['caaaaaaaaaa01','Claude'],['xaaaaaaaaaa02','Codex']]){const L=LINJER.filter(l=>l[0]===i),A=x.akt?.[i]||[],tok=sum(L.map(l=>l[2]));ok(`${n}: tokens én gang`,x.ax?.[i]?.[0]===tok,[x.ax?.[i],tok]);ok(`${n}: tiden den jobbet, én gang`,nær(lengde(A),(L.at(-1)[1]-L[0][1])/1e3,45)&&!oppaa(A)&&nær(A[0],(L[0][1]-natt)/1e3,45),[A,(L[0][1]-natt)/1e3,(L.at(-1)[1]-L[0][1])/1e3])}
 const P=spilt(R,k);ok('sangen over skiftet står én gang, i sin lengde',P.filter(s=>s[0]==='Blåbær 2').length===1&&nær(P.find(s=>s[0]==='Blåbær 2')[2],140,25),P);const G=R.gacha.find(g=>g.n==='Genshin Impact');
 // Dagen i Genshin begynner klokka 03 UTC, så dette er fortsatt gårsdagen der.
 ok('Gacha: dagen én gang, og energien i riktig rekkefølge',Object.values(G.hd||{}).join()==='1'&&G.hd[D(-1)[0]]===1&&G.he?.length===2&&G.he[0][0]<S&&G.he[1][0]>S,G);helt(R,del);await lukk();
 }
 if(DEL===del+'kveld'){
 // ===== Kvelden etter: døgnet er 23 eller 25 timer, og slutter likevel ved midnatt. Så mandagen med utbytte, og kopien =====
 const D=hjemFor(del,k),m1=natt+døgn*1e3,N=D(1)[0];await stilMs(m1-1e5);await apne();apneP('cs2');const q0=await foran(CS);await tilMs(m1+6e4);const Q=await les(),q1=Date.now();vis(Q,k,N);ok('kvelden slutter når døgnet er over',Q.days[k].f[CS].at(-1)===døgn&&Q.days[N]?.f?.[CS]?.[0]===0,[Q.days[k].f,Q.days[N]?.f]);ok('hvert minutt over midnatt på sin dag',nær(min(Q,N,CS),(q1-m1)/6e4,.3)&&nær(Q.days[k].t[CS][23],(m1-q0)/6e4,.3),[min(Q,N,CS),Q.days[k].t[CS],(m1-q0)/6e4]);helt(Q,del+'kveld');
 lukkP('cs2');await still(N+'T06:01:00');await vent(3e4);await lukk();await apne();await vent(2e4);const Z=await les(),U=Z.market.filter(h=>typeof h[4]==='string'&&h[4][0]==='u');ok('utbyttet for uken kom én gang',U.length===1&&U[0][4]==='u'+N,U);
 // Tallene rundes av når fila lagres.
 const rund=o=>JSON.parse(JSON.stringify(o,(_,v)=>typeof v==='number'?Math.round(v*20)/20:v)),E=ulike({days:rund(Q.days)},{days:rund(Z.days)},Object.keys(Q.days).filter(d=>d<=k));ok('dagen står som den var, også etter omstarten',!E.length,E.map(e=>[e,Q.days[k][e.split('.')[1]],Z.days[k][e.split('.')[1]]]));
 await kopien([N]);
 }}
 if(DEL==='reise'){
 // ===== 5. PC-en får en ny tidssone midt i en kveld, først vestover og så østover, mens alt går =====
 const k='2027-05-12',D=hjemFor('reise',k),T=+new Date(2027,4,12,20),SO=[['W. Europe Standard Time',-120],['Eastern Standard Time',240],['Tokyo Standard Time',-540]],sone=async i=>{execFileSync('tzutil',['/s',SO[i][0]]);let n=0;for(;n<120&&await p.evaluate(()=>new Date().getTimezoneOffset())!==SO[i][1];n++)await vent(500);console.log('--- tidssone',SO[i][0],'siden etter',n/2,'s, hovedprogrammet',await a.evaluate(()=>new Date().getTimezoneOffset()));return n<120};
 await stilMs(T);await spill();jobb(1,2,k);await apne();apneP('cs2');const g0=await foran(CS);const gå=async n=>{for(let i=0;i<n;i++){await vent(75e3);bytt()}};await gå(2);ok('siden følger tidssonen vestover',await sone(1));await gå(2);ok('og østover, der det er blitt neste dag',await sone(2));await gå(2);jobbSlutt();stopp();const g1=Date.now();
 // Loggene leses ikke mens et spill er foran.
 lukkP('cs2');apneP('code');await vent(2e5);
 // Hovedprogrammet blir stående i den gamle sonen, så siden husker når den ble byttet.
 {const Z=(await les()).soner;ok('hvert bytte av sone er lagret',Z?.length===3&&Z[0][0]===0&&Z[1][0]>g0&&Z[2][0]>Z[1][0],Z?.map(z=>z[0]-g0))}
 const R=await les(),sant=(g1-g0)/6e4,K=Object.keys(R.days).filter(d=>d>=k);vis(R,...K);console.log('SESS',JSON.stringify(R.sess.slice(-2)),'LINJER',LINJER.length);const alle=f=>K.map(d=>f(R.days[d]));
 ok('spillet: hele tiden, én gang',nær(sum(K.map(d=>min(R,d,CS))),sant,.7),[K.map(d=>min(R,d,CS)),sant]);const o=R.sess.filter(s=>s.n===CS);ok('én økt',o.length===1,o);ok('stykkene foran er like lange',nær(sum(alle(x=>lengde(x.f?.[CS])))/60,sum(K.map(d=>min(R,d,CS))),.3),alle(x=>x.f?.[CS]));
 for(const[i,n]of[['caaaaaaaaaa01','Claude'],['xaaaaaaaaaa02','Codex']]){const L=LINJER.filter(l=>l[0]===i);ok(`${n}: tokens én gang`,sum(alle(x=>x.ax?.[i]?.[0]||0))===sum(L.map(l=>l[2])),[alle(x=>x.ax?.[i]),sum(L.map(l=>l[2]))]);ok(`${n}: tiden den jobbet, én gang`,nær(sum(alle(x=>lengde(x.akt?.[i]))),(L.at(-1)[1]-L[0][1])/1e3,20),[alle(x=>x.akt?.[i]),(L.at(-1)[1]-L[0][1])/1e3])}
 ok('sangene, én gang',nær(sum(K.flatMap(d=>spilt(R,d).map(s=>s[2]))),(SANG.at(-1)[2]-SANG[0][2])/1e3,60),K.map(d=>spilt(R,d)));await sone(0);await vent(3e4);await lukk();await apne();const E=ulike({days:R.days},{days:(await les()).days},Object.keys(R.days).filter(d=>d<k));ok('dagene før reisen er urørt',!E.length,E);await lukk();
 }
 ok('ingen feil i siden',!FEILE.length,FEILE);console.log(feil+' feil');await slutt(feil?1:0);
})();
