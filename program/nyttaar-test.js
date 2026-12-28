// Hele MAYA over nyttår på ekte Windows: spill, musikk, økter i Claude Code og Codex, og PC-bruk over midnatt, omstart like etter, en natt der MAYA er lukket, og uke 53.
// Klokken i Windows stilles, så både MAYA, måleskriptet og Windows selv ser den samme tiden. Kjøres bare på GitHub, for klokken til PC-en flyttes: node nyttaar-test.js natt|mandag|lukket. De tre delene er uavhengige, og kjøres side om side.
const{_electron}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),{spawn,execFileSync}=require('child_process');
if(process.platform!=='win32'||!process.env.GITHUB_ACTIONS){console.log('Prøven stiller klokken i Windows, og kjøres bare på GitHub.');process.exit(1)}
const DEL=process.argv[2]||'';let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log(`::${c?'notice':'error'}::${c?'ok':'FEIL'} ${n} ${String(typeof x==='string'?x:JSON.stringify(x)).replace(/\s+/g,' ').slice(0,900)}`)};
const vent=ms=>new Promise(r=>setTimeout(r,ms)),J=f=>JSON.parse(fs.readFileSync(f,'utf8')),kl=(t=Date.now())=>new Date(t).toLocaleString('sv-SE'),nær=(a,b,e)=>Number.isFinite(a)&&Math.abs(a-b)<=e,rund=x=>Math.round(x*100)/100,sum=L=>L.reduce((a,b)=>a+b,0);
const M0=fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()),'nyttaar-')),ps=(k,o={})=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',k],{encoding:'utf8',...o});
let a=null,p=null;const start0=Date.now(),opp0=process.hrtime.bigint();
// Node og Chromium regner klokken videre selv, og ser på den i Windows igjen innen ett minutt. Derfor ventes det til begge har fått med seg den nye.
const still=async t=>{const T=+new Date(t);ps(`Set-Date -Date '${t}' | Out-Null`);for(let i=0;i<180&&!(Date.now()>=T-1e3&&(!p||await p.evaluate(()=>Date.now())>=T-1e3));i++)await vent(500);console.log('--- klokken er',kl());if(Date.now()<T-1e3)throw Error('klokken ble ikke stilt')};
const til=async t=>{const T=+new Date(t);while(Date.now()<T)await vent(Math.min(1000,Math.max(50,T-Date.now())))};
// ---------- Programmene: et spill, et vanlig program, og noe som rører musa og holder det som brukes foran, slik du gjør når du trykker på det ----------
const bygg=navn=>{const f=path.join(M0,navn+'.exe');ps(`Add-Type -OutputAssembly '${f}' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="${navn}"; f.TopMost=true; f.Shown+=delegate{ f.Activate(); }; Application.Run(f); } }'`);return f};
const EXE={cs2:bygg('cs2'),code:bygg('code')},P={};
const apneP=n=>{P[n]=spawn(EXE[n],[],{stdio:'ignore'});fs.writeFileSync(path.join(M0,'foran.txt'),String(P[n].pid));console.log(kl(),'startet',n)},lukkP=n=>{try{execFileSync('taskkill',['/F','/PID',String(P[n].pid)],{stdio:'ignore'})}catch{}delete P[n];console.log(kl(),'lukket',n)};
fs.writeFileSync(path.join(M0,'mus.ps1'),`Add-Type -Namespace R -Name M -MemberDefinition '[DllImport("user32.dll")] public static extern void mouse_event(int f,int x,int y,int d,int e); [DllImport("user32.dll")] public static extern void keybd_event(byte k,byte s,int f,int e); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();'; $i=0; while($true){ $i++; [R.M]::mouse_event(1,$(if($i%2){40}else{-40}),0,0,0); try{ $n=[IO.File]::ReadAllText('${path.join(M0,'foran.txt')}'); if($n){ $h=(Get-Process -Id $n -ErrorAction Stop).MainWindowHandle; if($h -ne 0 -and [R.M]::GetForegroundWindow() -ne $h){ [R.M]::keybd_event(18,0,0,0); [void][R.M]::SetForegroundWindow($h); [R.M]::keybd_event(18,0,2,0) } } }catch{}; Start-Sleep -Milliseconds 1000 }`);
const mus=spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(M0,'mus.ps1')],{stdio:'ignore'});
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
const SRC=path.join(__dirname,'src-nyttaar');fs.rmSync(SRC,{recursive:true,force:true});fs.cpSync(path.join(__dirname,'src'),SRC,{recursive:true});{const b=J(path.join(SRC,'bundle.json')),h=b.files['index.html'];if(!h.includes('let myEndret=0;'))throw Error('fant ikke stedet i siden');
  b.files['index.html']=h.replace('let myEndret=0;',()=>'window.__p={store:()=>store,hak:(n,k)=>gqHak(n,k),energi:(n,v)=>gqEndre(n,x=>{x.e={v,t:Date.now()};laEnergi(x,v,x.e.t)},""),svar:(q,ja)=>laSvar(q,ja),kopiert:()=>kopiert,foran:()=>cur?.n||"",lagre:()=>save(),opp:()=>until("2027-01-04")};let myEndret=0;');fs.writeFileSync(path.join(SRC,'bundle.json'),JSON.stringify(b));console.log('MAYA',b.v)}
const srv=http.createServer((q,r)=>{r.statusCode=404;r.end()}).listen(8125);
const FEILE=[];
const apne=async()=>{const t=Date.now();a=await _electron.launch({executablePath:path.join(__dirname,'node_modules','electron','dist','electron.exe'),args:['--no-sandbox','src-nyttaar/main.js'],cwd:__dirname,env:{...process.env,ALTMULIG_HOME:H,CLAUDE_CONFIG_DIR:path.join(H,'.claude'),CODEX_HOME:path.join(H,'.codex'),OneDriveConsumer:path.join(H,'OneDrive'),OneDrive:'',ALTMULIG_NETT:'http://127.0.0.1:8125',ALTMULIG_URL:'http://127.0.0.1:8125/x',ALTMULIG_STEAMAPI:'http://127.0.0.1:8125',ALTMULIG_TORNAPI:'http://127.0.0.1:8125'}});p=await a.firstWindow();p.on('pageerror',e=>{FEILE.push(e.message);console.log('sidefeil',e.message)});p.on('console',m=>['error','warning'].includes(m.type())&&console.log('konsoll',m.text().slice(0,200)));await p.waitForSelector('h1',{timeout:6e4});for(let i=0;i<120&&!await p.evaluate(()=>!!window.__p?.store()?.days&&!!window.__p.kopiert());i++)await vent(250);console.log(kl(),'MAYA er oppe etter',Math.round((Date.now()-t)/1e3),'s')};
const lukk=async()=>{await a.close();a=p=null;console.log(kl(),'MAYA er lukket')},drep=()=>{execFileSync('taskkill',['/F','/T','/PID',String(a.process().pid)],{stdio:'ignore'});a=p=null;console.log(kl(),'MAYA er drept')};
const foran=async n=>{for(let i=0;i<60;i++){if(await p.evaluate(()=>window.__p.foran())===n)return Date.now();await vent(500)}console.log('::warning::'+n+' kom aldri foran, men',await p.evaluate(()=>window.__p.foran()));return Date.now()};
const DATA=()=>path.join(H,'AppData','Local','AltMulig','app'),data=()=>J(path.join(DATA(),'data.json')),les=()=>p.evaluate(()=>JSON.parse(JSON.stringify(window.__p.store())));
const hjem=(n,mer={})=>{H=path.join(M0,n);fs.mkdirSync(DATA(),{recursive:true});fs.mkdirSync(path.join(H,'OneDrive'));const days={},sess=[];for(let d=14;d<31;d++){const k=`2026-12-${d}`,s=+new Date(2026,11,d,18);days[k]={a:{Valheim:60},h:Array.from({length:24},(_,i)=>i===18?60:0),t:{Valheim:{18:60}},ai:[]};sess.push({n:'Valheim',s,e:s+36e5,m:60})}
  fs.writeFileSync(path.join(DATA(),'data.json'),JSON.stringify({v:1,imported:true,days,sess,apps:{Valheim:{c:'Spill'},'Genshin Impact':{c:'Spill'}},gacha:[{n:'Genshin Impact'}],diskkopi:path.join(H,'OneDrive','MAYA backup'),market:[[+new Date(2026,11,28,12),'Valheim',2,30]],hvile:'2026-12-14',nykurs:{d:'2026-12-14',f:'prove',m:'2026-12-15'},mynt:{d:'2026-12-28',u:{}},...mer}))};
const vis=(d,...K)=>{for(const k of K)console.log('DAG',k,JSON.stringify(d.days[k]))},min=(d,k,n)=>d.days[k]?.a?.[n]||0,CS='Counter-Strike 2';
// Det samme i alle dagene som i data.json, felt for felt.
const ulike=(a,b,K)=>{const U=[];for(const k of K)for(const f of new Set([...Object.keys(a.days[k]||{}),...Object.keys(b.days[k]||{})]))if(JSON.stringify(a.days[k]?.[f])!==JSON.stringify(b.days[k]?.[f]))U.push(k+'.'+f);for(const f of['sess','lytt','gacha','market','mynt','pc'])if(JSON.stringify(a[f])!==JSON.stringify(b[f]))U.push(f);return U};
const helt=(d,navn)=>{for(const k in d.days){const x=d.days[k],A=sum(Object.values(x.a)),h=sum(x.h);if(!nær(A,h,.02))ok(`${navn}: ${k} har like mye i timene som i programmene`,false,[A,h]);for(const n in x.f||{}){const L=x.f[n];if(L.some((v,i)=>v<0||v>86400||i&&v<L[i-1]))ok(`${navn}: ${k} har stykker i rekkefølge for ${n}`,false,L)}const S=Object.values(x.f||{}).reduce((s,L)=>s+L.reduce((q,v,i)=>q+(i%2?v:-v),0),0)/60;if(x.f&&S>A+1.2*Object.keys(x.f).length)ok(`${navn}: ${k} har ikke mer foran enn målt`,false,[S,A])}};
const spilt=(d,k)=>{const L=d.days[k]?.ly||[],R=[];for(let i=0;i<L.length;i+=3)R.push([d.lytt[L[i]][0],L[i+1],L[i+2]]);return R};
// Kopien: den nyeste i OneDrive har alt, og en ny PC som får den, sitter igjen med det samme.
const kopien=async D=>{if(a)await lukk();const B=path.join(H,'OneDrive','MAYA backup'),L=fs.readdirSync(B).sort(),K=J(path.join(B,L.at(-1))),d=data(),siste=D.at(-1);ok('en kopi for hver dag MAYA var åpen',D.every(k=>L.some(f=>f.includes(k))),L);const før=Object.keys(K.days).filter(k=>k<siste),U=ulike(K,d,før).filter(u=>/^20/.test(u));ok('kopien har hver dag felt for felt',!U.length,U);
  H=path.join(M0,'ny-pc-'+siste);fs.mkdirSync(DATA(),{recursive:true});fs.mkdirSync(path.join(H,'OneDrive'));fs.copyFileSync(path.join(B,L.at(-1)),path.join(DATA(),'data.json'));for(const n in P)lukkP(n);await apne();const ny=await les(),V=ulike(K,ny,før);ok('en ny PC med kopien har hver dag felt for felt',!V.length,V);await lukk()};
const slutt=async k=>{try{if(a)drep()}catch{}try{mus.kill();stopp();for(const n in P)lukkP(n)}catch{}const nå=new Date(start0+Number((process.hrtime.bigint()-opp0)/1000000n));ps(`Set-Date -Date ([DateTimeOffset]::FromUnixTimeMilliseconds(${+nå}).LocalDateTime) | Out-Null`);console.log('klokken er tilbake',kl());process.exit(k)};
process.on('unhandledRejection',e=>{ok('prøven gikk til ende',false,e?.stack||e);slutt(1)});
const E='2026-12-31',N='2027-01-01',mn=+new Date(2027,0,1);
(async()=>{
 ok('tidssonen er norsk',new Date(2027,0,1).getTimezoneOffset()===-60,new Date(2027,0,1).getTimezoneOffset());
 if(!DEL||DEL==='natt'){
 // ===== 1. Alt på en gang over midnatt, omstart like etter, så mandagen i uke 1 =====
 hjem('en');await still('2026-12-31T23:55:20');await spill();jobb(1,2,'2026-12-31');await apne();apneP('cs2');const g0=await foran(CS);
 await til('2026-12-31T23:57:40');await p.evaluate(()=>{const P=window.__p;P.hak('Genshin Impact','d');P.hak('Genshin Impact','w');P.energi('Genshin Impact',120);P.svar({id:'caaaaaaaaaa01',mappe:'C:\\prove\\Fyrverkeri',t:Date.now()-3e4},true)});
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
 helt(D1,'natten');const F=fs.readdirSync(DATA()).filter(f=>/^data-/.test(f)).sort();console.log('KOPIER',F.join(' '),fs.readdirSync(path.join(H,'OneDrive','MAYA backup')));
 ok('kopiene for torsdag og fredag, for desember og januar',['data-kopi-4.json','data-kopi-5.json','data-kopi-m0.json','data-kopi-m11.json'].every(f=>F.includes(f)),F);ok('kopien for desember har ikke dager fra januar',!J(path.join(DATA(),'data-kopi-m11.json')).days[N]);
 await kopien([E,N]);
 }
 if(!DEL||DEL==='mandag'){
 // ===== 2. Fra fredag til søndag kveld, over midnatt til mandagen i uke 1 =====
 hjem('mandag');LINJER.length=0;await still('2027-01-01T12:00:00');await apne();apneP('code');await foran('code');await p.evaluate(()=>{window.__p.hak('Genshin Impact','d');window.__p.hak('Genshin Impact','w')});await vent(4e4);const D1=await les();
 // PC-en sover fra fredag til søndag kveld: ingenting av den tiden skal telles.
 await still('2027-01-03T23:56:20');const hopp=Date.now();await spill();jobb(3,4,'2027-01-03');await til('2027-01-03T23:58:20');await p.evaluate(()=>{window.__p.hak('Genshin Impact','d');window.__p.hak('Genshin Impact','w')});await til('2027-01-04T00:01:30');bytt();await til('2027-01-04T00:02:30');jobbSlutt();stopp();await vent(3e4);const D2=await les(),S='2027-01-03',MA='2027-01-04',m2=+new Date(2027,0,4),nu=Date.now();vis(D2,'2027-01-02',S,MA);console.log('GACHA',JSON.stringify(D2.gacha),'PC',JSON.stringify(D2.pc),'SPILT',JSON.stringify([spilt(D2,S),spilt(D2,MA)]));
 ok('søvnen er ikke talt',!D2.days['2027-01-02']&&nær(min(D2,S,'code'),(m2-hopp)/6e4,.5),[min(D2,S,'code'),(m2-hopp)/6e4]);ok('PC-bruken over midnatt til mandag',nær(min(D2,MA,'code'),(nu-m2)/6e4,.3)&&D2.days[S].f.code.at(-1)===86400&&D2.days[MA].f.code[0]===0,[min(D2,MA,'code'),(nu-m2)/6e4]);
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
 lukkP('cs2');await vent(15e4);const R2=await les();vis(R2,E,N);const m1=+new Date(2027,0,1);for(const[i,n]of[[5,'som MAYA kjente'],[6,'som begynte etter at MAYA ble lukket']]){const I='c'+id(i).slice(-12);for(const k of[E,N]){const L=LINJER.filter(l=>l[0]===I&&(k===E?l[1]<m1:l[1]>=m1));ok(`økta ${n}, ${k}: tokens fra loggen`,(R2.days[k]?.ax?.[I]?.[0]||0)===sum(L.map(l=>l[2])),[R2.days[k]?.ax?.[I],sum(L.map(l=>l[2]))]);}}
 helt(R2,'lukket natt');await lukk();
 }
 ok('ingen feil i siden',!FEILE.length,FEILE);console.log(feil+' feil');await slutt(feil?1:0);
})();
