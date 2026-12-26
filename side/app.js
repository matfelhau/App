const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=n=>`<svg class="i"><use href="#${n}"/></svg>`,p2=x=>String(x).padStart(2,'0'),has=Object.hasOwn;
const nf=(x,d=0)=>x.toLocaleString('nb-NO',{maximumFractionDigits:d}),fmt=(t,o)=>new Date(t).toLocaleDateString('nb-NO',o),SH={day:'numeric',month:'short'},add=a=>a.reduce((x,y)=>x+y,0),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dur=m=>{m=Math.round(m);const h=Math.floor(m/60),q=m%60;return h?`${nf(h)} t${q?` ${q} min`:''}`:`${q} min`},hrs=m=>nf(m/60,m<600?1:0);
const dayAt=k=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()-k)},key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},from=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)},until=s=>Math.round((from(s)-dayAt(0))/864e5);
const PER=[[7,'7 dager'],[30,'30 dager'],[90,'90 dager'],[365,'1 år']],WD=['man','tir','ons','tor','fre','lør','søn'],CATS=['Spill','Video','Nett','AI','Prat','Musikk','Lage','Annet'],HIDE='Ikke mål';
const PAGES=[['hjem','Hjem','grid','Statistikk'],['spill','Spill','pad'],['tidsbruk','Tidsbruk','bars'],['pc','PC-en','pc'],['ai','AI','ai'],['snarveier','Snarveier','go','Verktøy']];
const BLOCKS=[['now','Akkurat nå'],['kpi','Nøkkeltall'],['graph','Grafen og fordelingen'],['links','Snarveier']];

/* ---------- Data. days[dato] = {a:{program: minutter}, h:[minutter per time], ai:[økt-id]} ---------- */
const fresh=()=>({v:1,days:{},sess:[],apps:{},todos:[],note:'',timers:[],dates:[],links:[],hide:[],off:false,imported:false});
function sample(){
  let q=11;const r=()=>(q=q*16807%2147483647)/2147483647,s=fresh(),A=[['Minecraft','Spill',62],['Counter-Strike 2','Spill',48],['Valheim','Spill',30],['YouTube','Video',46],['Google Chrome','Nett',42],['Claude','AI',28],['ChatGPT','AI',19],['Discord','Prat',24],['Spotify','Musikk',8],['Visual Studio Code','Lage',17]];
  for(const[n,c]of A)s.apps[n]={c};
  for(let k=399;k>=0;k--){const d=dayAt(k),w=[0,5,6].includes(d.getDay())?1.35:.85,x={a:{},h:Array(24).fill(0),ai:[]};
    A.forEach(([n,,m],i)=>{if(r()<.3)return;const v=Math.round(m*w*(.35+1.3*r())*(1.05+.5*Math.sin(k/29+i*1.7)));x.a[n]=v;let h=k?12+Math.floor(r()*10):Math.max(0,new Date().getHours()-1);for(let z=v;z>0;z-=45)x.h[h++%24]+=Math.min(45,z)});
    for(let i=0;i<r()*7;i++)x.ai.push((r()<.65?'c':'x')+k+i);s.days[key(d)]=x}
  for(let k=60;k>=0;k--){const x=s.days[key(dayAt(k))];let h=+dayAt(k)+15.4*36e5;for(const n in x.a)if(s.apps[n].c==='Spill'){const m=x.a[n];if(h+m*6e4<Date.now()||k)s.sess.push({n,s:h,e:h+m*6e4,m});h+=(m+25)*6e4}}
  s.links=[['Steam','app:steam','Spillkveld'],['Discord','app:discord','Spillkveld'],['Spotify','app:spotify','Spillkveld'],['YouTube','https://www.youtube.com/',''],['Claude','https://claude.ai/','AI'],['ChatGPT','https://chatgpt.com/','AI']].map(([n,u,g])=>({id:uid(),n,u,g}));
  return s;
}
let own=null,newV='';
let store=sample(),demo=true,desk=null,inst=null,child=null,starting=false,loaded=false,note='';
let page='hjem',per=7,flt='',tab=false,undone=null,shown=10;
let cur=null,last=0,perf=null,hist=[],info=null,start=[],ais=[],aiSeen=false;
function demoLive(){cur={n:'Minecraft',s:Date.now()-47*6e4};perf={c:34,g:71,r:58,top:[['Minecraft',6200],['Google Chrome',2900],['Discord',610],['Claude',540],['Spotify',320]]};hist=Array.from({length:40},(_,i)=>({c:Math.round(30+14*Math.sin(i/4)+i%5*2),g:Math.round(64+15*Math.sin(i/6)),r:Math.round(52+i/7)}));
  info={cpu:'Eksempel-prosessor',gpu:'Eksempel-skjermkort',ram:32,up:26,disks:[['C:',212,931],['D:',1240,1863]]};ais=[{a:'c',id:'1',t:Date.now()-2e4,w:'Mitt spill'},{a:'x',id:'2',t:Date.now()-26e5,w:'Nettside'},{a:'c',id:'3',t:Date.now()-9e6,w:'Mitt spill'}]}
demoLive();
try{const p=+localStorage.getItem('altmulig-periode');if(PER.some(x=>x[0]===p))per=p}catch{}

/* ---------- Hvilket program er dette? ---------- */
const GAMES={'fortniteclient-win64-shipping':'Fortnite',cs2:'Counter-Strike 2',rocketleague:'Rocket League','valorant-win64-shipping':'VALORANT','league of legends':'League of Legends','minecraft.windows':'Minecraft',robloxplayerbeta:'Roblox',gta5:'Grand Theft Auto V',gta5_enhanced:'Grand Theft Auto V',r5apex:'Apex Legends',r5apex_dx12:'Apex Legends',overwatch:'Overwatch 2',wow:'World of Warcraft',cod:'Call of Duty',dota2:'Dota 2',genshinimpact:'Genshin Impact','osu!':'osu!'};
const KIND={Nett:/^(chrome|msedge|firefox|brave|opera|opera_gx|vivaldi|arc|zen)$/,Prat:/^(discord|teams|ms-teams|slack|telegram|whatsapp.*|signal|zoom|skype|ts3client.*|teamspeak)$/,Musikk:/^(spotify|applemusic|tidal|itunes)$/,AI:/^(claude|chatgpt.*|codex|ollama.*|lm studio|cursor)$/,Video:/^(vlc|mpc-hc.*|netflix|plex.*|mpv)$/,Lage:/^(code|devenv|rider.*|idea64|blender|unity|unrealeditor|photoshop|gimp.*|figma|obs64|openshot.*|godot.*|windowsterminal|powershell|pwsh|audacity|resolve|winword|excel|powerpnt|notepad.*)$/};
const TAGS={YouTube:'Video',Twitch:'Video',Netflix:'Video',ChatGPT:'AI',Claude:'AI',Gemini:'AI',Reddit:'Nett',Minecraft:'Spill'};
const NOT=/^(launcher|directxredist|epic online services|riot client|steamworks shared|steamvr|wallpaper_engine|unrealengine|ue_[\d.]+)$/i,FOLD=/\\(?:steamapps\\common|epic games|xboxgames|riot games|gog galaxy\\games|gog games|ubisoft game launcher\\games|ea games|origin games)\\([^\\]+)\\/i;
const SKIP=/^(|idle|lockapp|logonui|searchhost|startmenuexperiencehost|shellexperiencehost|textinputhost|screenclippinghost)$/;
function who(m){
  const k=(m.n||'').toLowerCase();if(SKIP.test(k))return null;
  if(m.t)return[m.t,TAGS[m.t]||'Annet'];if(has(GAMES,k))return[GAMES[k],'Spill'];
  const f=FOLD.exec(m.p||'');if(f&&!NOT.test(f[1]))return[f[1],'Spill'];
  if(k==='explorer')return['Filutforsker','Annet'];if(k==='applicationframehost')return['Windows-app','Annet'];
  const c=Object.keys(KIND).find(c=>KIND[c].test(k))||'Annet',d=(m.d||'').trim();return[(d&&d.length<50?d:m.n),c];
}
const catOf=n=>has(store.apps,n)?store.apps[n].c:'Annet';
const day=(t=Date.now())=>store.days[key(t)]||={a:{},h:Array(24).fill(0),ai:[]};
const GAP=6e5; // er du borte fra spillet lenger enn dette, blir det en ny økt
const AWAY=300; // så mange sekunder uten mus og tastatur før vi regner deg som borte
function seen(m,now=Date.now()){
  const dt=last?Math.min(now-last,12e3)/6e4:0;last=now;const w=who(m);if(!w){cur=null;return}
  const[n,c]=w;if(!has(store.apps,n))store.apps[n]={c};const k=catOf(n);if(k===HIDE){cur=null;return}
  if(m.i>=(k==='Spill'?1e9:k==='Video'?7200:AWAY)){cur=null;return}
  if(cur?.n!==n)cur={n,s:now};if(!dt)return;const d=day(now);d.a[n]=(has(d.a,n)?d.a[n]:0)+dt;d.h[new Date(now).getHours()]+=dt;dirty=true;
  if(k==='Spill'){const o=store.sess.findLast(x=>x.n===n);if(o&&now-o.e<GAP){o.e=now;o.m+=dt}else store.sess.push({n,s:now-dt*6e4,e:now,m:dt})}
}

/* ---------- Lagring på PC-en ---------- */
const OLD='~/AppData/Local/AltMulig/data.json';let DIR='~/AppData/Local/AltMulig',FILE=OLD;let saving=Promise.resolve(),lastSave=0,dirty=false;
const gone=e=>e.message.startsWith('ENOENT');
async function load(){
  let t=null;try{t=await desk.fs.readFile(FILE,'utf8')}catch(e){if(!gone(e))throw e}
  if(t===null&&own)try{t=await desk.fs.readFile(OLD,'utf8');await desk.fs.writeFile(FILE,t,'utf8');say('Tok med alt som var målt fra før.')}catch(e){if(!gone(e))throw e} // første gang: ta med data fra utgaven i Claude
  let s=fresh();
  if(t!==null){try{const d=JSON.parse(t);if(!d||typeof d.days!=='object'||!d.days)throw 0;s={...s,...d};await desk.fs.copyFile(FILE,DIR+'/data-kopi.json').catch(()=>{})}
    catch{await desk.fs.copyFile(FILE,DIR+`/data-skadet-${Date.now()}.json`);say('Den lagrede filen var skadet. Den er tatt vare på, og appen startet på nytt.')}}
  store=s;loaded=true;demo=false;cur=null;perf=null;hist=[];info=null;ais=[];last=0;
  if(!store.imported)try{ // henter gamle spilløkter fra Spilldagbok én gang, uten å endre filen der
    const o=JSON.parse(await desk.fs.readFile('~/AppData/Local/Spilldagbok/okter.json','utf8'));let c=0;
    for(const x of o.sessions||[]){if(!x.n||!(x.m>0)||!x.s)continue;c++;store.sess.push({n:x.n,s:x.s,e:x.s+x.m*6e4,m:x.m});const d=day(x.s);d.a[x.n]=(has(d.a,x.n)?d.a[x.n]:0)+x.m;if(!has(store.apps,x.n))store.apps[x.n]={c:'Spill'};for(let q=0;q<x.m;q+=10)d.h[new Date(x.s+q*6e4).getHours()]+=Math.min(10,x.m-q)}
    store.sess.sort((a,b)=>a.s-b.s);store.imported=true;if(c)say(`Hentet ${c} ${c===1?'økt':'økter'} fra Spilldagbok.`)}catch(e){if(gone(e))store.imported=true;else console.warn(e)}
  save();
}
function save(){if(!loaded)return saving;dirty=false;lastSave=Date.now();return saving=saving.then(async()=>{await desk.fs.mkdir(DIR,{recursive:true});await desk.fs.writeFile(FILE+'.tmp',JSON.stringify(store,(k,v)=>typeof v==='number'?Math.round(v*100)/100:v),'utf8');await desk.fs.rename(FILE+'.tmp',FILE)}).catch(e=>say('Klarte ikke å lagre: '+e.message))}

/* ---------- Leser fra Windows. Skriptet bare leser, åpner ikke andre programmer og endrer ingenting. ---------- */
const PS=String.raw`$ErrorActionPreference='SilentlyContinue'; $u=New-Object Text.UTF8Encoding $false; try{ (Get-Process -Id $PID).PriorityClass='BelowNormal' }catch{};
function Send($o){ [Console]::Out.WriteLine([Convert]::ToBase64String($u.GetBytes((ConvertTo-Json -Compress -Depth 5 -InputObject $o)))); [Console]::Out.Flush() }
$def='[DllImport(~user32.dll~)] static extern IntPtr GetForegroundWindow(); [DllImport(~user32.dll~)] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); [DllImport(~user32.dll~, CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n); [StructLayout(LayoutKind.Sequential)] struct LII { public uint cb; public uint t; } [DllImport(~user32.dll~)] static extern bool GetLastInputInfo(ref LII i); public static int Front(){ uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return (int)p; } public static string Title(){ StringBuilder s=new StringBuilder(512); GetWindowText(GetForegroundWindow(), s, 512); return s.ToString(); } public static int Idle(){ LII i=new LII(); i.cb=8; if(!GetLastInputInfo(ref i)) return 0; return (int)(unchecked((uint)Environment.TickCount-i.t)/1000); }'.Replace('~',[string][char]34);
try{ Add-Type -Namespace AltMulig -Name Win -UsingNamespace System.Text -MemberDefinition $def -ErrorAction Stop }catch{ Send @{k='e';m=[string]$_.Exception.Message} };
$names=@{}; $dirs=@{}; $i=-1;
while($true){ $i++;
 $id=0; $idle=0; try{ $id=[AltMulig.Win]::Front(); $idle=[AltMulig.Win]::Idle() }catch{}; $n=''; $x=$null; $tag='';
 if($id -gt 0){ $n=[string](Get-Process -Id $id).ProcessName; $key=[string]$id+$n; $x=$names[$key];
  if(-not $x){ $path=[string](Get-CimInstance Win32_Process -Filter ('ProcessId='+$id) -Property ProcessId,ExecutablePath).ExecutablePath; $d=''; if($path){ $d=[string][Diagnostics.FileVersionInfo]::GetVersionInfo($path).FileDescription }; $x=@{p=$path;d=$d}; $names[$key]=$x };
  if($n -match '^javaw?$'){ if([AltMulig.Win]::Title() -match 'Minecraft'){$tag='Minecraft'} }
  elseif($n -match '^(chrome|msedge|firefox|brave|opera|vivaldi|arc|zen)$'){ if([AltMulig.Win]::Title() -match '(YouTube|Twitch|Netflix|ChatGPT|Claude|Gemini|Reddit)(?=( [-\u2013\u2014] [^-\u2013\u2014]*){1,2}$| (og|and) \d+|$)'){$tag=$Matches[1]} } };
 Send @{k='t';n=$n;p=[string]$x.p;d=[string]$x.d;t=$tag;i=$idle};
 if($i % 3 -eq 0){ $o=Get-CimInstance Win32_OperatingSystem; $c=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter 'Name=''_Total''').PercentProcessorTime; $g=$null; $gs=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -Filter 'Name like ''%engtype_3D'''); if($gs.Count){ $g=[int][Math]::Min(100,($gs | Measure-Object UtilizationPercentage -Sum).Sum) };
  $top=@(Get-Process | Group-Object ProcessName | ForEach-Object { @{n=$_.Name;m=[int](($_.Group | Measure-Object WorkingSet64 -Sum).Sum/1MB)} } | Sort-Object { $_.m } -Descending | Select-Object -First 6);
  if($o){ Send @{k='f';c=[int]$c;g=$g;r=[int](100-100*$o.FreePhysicalMemory/$o.TotalVisibleMemorySize);top=$top} } };
 if($i % 24 -eq 0){ $o=Get-CimInstance Win32_OperatingSystem; if(-not $cpu){ $cpu=[string](Get-CimInstance Win32_Processor | Select-Object -First 1).Name; $gpu=[string]((Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name }) -join ', ') };
  $ds=@(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Where-Object { $_.Size } | ForEach-Object { @{n=$_.DeviceID;f=[int]($_.FreeSpace/1GB);s=[int]($_.Size/1GB)} });
  if($o){ Send @{k='i';cpu=$cpu;gpu=$gpu;ram=[int]($o.TotalVisibleMemorySize/1MB);up=[int]((Get-Date)-$o.LastBootUpTime).TotalHours;disks=$ds} } };
 if($i % 6 -eq 0){ $h=$env:USERPROFILE; if(-not $h){$h=$env:HOME}; $cc=$env:CLAUDE_CONFIG_DIR; if(-not $cc){$cc=Join-Path $h '.claude'}; $cx=$env:CODEX_HOME; if(-not $cx){$cx=Join-Path $h '.codex'}; $lim=(Get-Date).AddDays(-14);
  $fs=@(Get-ChildItem (Join-Path $cc 'projects/*/*.jsonl') -File | ForEach-Object { @{a='c';f=$_} }) + @(Get-ChildItem (Join-Path $cx 'sessions') -Recurse -Filter 'rollout-*.jsonl' -File | ForEach-Object { @{a='x';f=$_} });
  $l=@($fs | Where-Object { $_.f.LastWriteTime -gt $lim } | ForEach-Object { $f=$_.f; $w=$dirs[$f.FullName]; if($w -eq $null){ $w=''; try{ $s=New-Object IO.FileStream($f.FullName,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]7); $b=New-Object byte[] 65536; $r=$s.Read($b,0,65536); $s.Close(); if($u.GetString($b,0,$r) -match '\x22cwd\x22:\x22((?:[^\x22\\]|\\.)*)\x22'){ $w=($Matches[1] -split '[\\/]+' | Where-Object { $_ } | Select-Object -Last 1) } }catch{}; if($w -or $f.Length -gt 65536){ $dirs[$f.FullName]=[string]$w } }; @{a=$_.a;id=$f.BaseName.Substring([Math]::Max(0,$f.BaseName.Length-12));t=[long]($f.LastWriteTimeUtc-[datetime]'1970-01-01').TotalMilliseconds;w=[string]$w} });
  Send @{k='a';l=$l} };
 if($i -eq 0){ Send @{k='s';l=@(Get-StartApps | ForEach-Object { @{n=$_.Name;id=$_.AppID} })} };
 Start-Sleep -Seconds 5 }`.replace(/\n/g,' ');
function take(line){
  const m=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(line.replace(/[^A-Za-z0-9+/=]/g,'')),c=>c.charCodeAt()))),L=x=>Array.isArray(x)?x:x?[x]:[];
  if(m.k==='t')seen(m);
  else if(m.k==='f'){perf={c:+m.c,g:m.g===null?null:+m.g,r:+m.r,top:L(m.top).map(x=>[String(x.n),+x.m])};hist.push(perf);hist=hist.slice(-40)}
  else if(m.k==='i')info={cpu:m.cpu,gpu:m.gpu,ram:+m.ram,up:+m.up,disks:L(m.disks).map(d=>[d.n,+d.f,+d.s])};
  else if(m.k==='s')start=L(m.l).filter(x=>x.n&&x.id);
  else if(m.k==='a'){ais=L(m.l).sort((a,b)=>b.t-a.t);aiSeen=true;for(const x of ais){const d=day(x.t),id=x.a+x.id;if(!d.ai.includes(id)){d.ai.push(id);dirty=true}}}
  else if(m.k==='e')say('Tidsbruk kan ikke måles på denne PC-en: '+m.m);
  if(dirty&&Date.now()-lastSave>55e3)save();if(!document.hidden)soft();
}
async function run(){
  if(child||starting)return;starting=true;
  try{
    if(await desk.os.platform()!=='win32')throw Error('Appen virker foreløpig bare på Windows.');
    if(!loaded)await load();
    if(!store.off){
      const c=child=desk.childProcess.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',PS]);let buf='',err='';last=0;
      c.stdout.on('data',d=>{buf+=d;const L=buf.split('\n');buf=L.pop();for(const l of L)if(l.trim())try{take(l)}catch(e){say('Uventet svar fra Windows: '+e.message)}});
      c.stderr.on('data',d=>err=(err+d).slice(-300));
      const end=t=>{if(child!==c)return;child=null;cur=null;save();soft();if(own&&!store.off)setTimeout(run,1e4);else say('Målingen stoppet. '+t)};c.on('error',e=>end(e.message));c.on('exit',()=>end(err));
    }
    desk.tray.set({icon:icon(),iconIsTemplate:false,toolTip:store.off?'Målingen er av':'Måler tidsbruk',click:()=>desk.window.show()}).catch(()=>{});
  }catch(e){child=null;say(e.message.startsWith('EPERM')?'Appen trenger tilgang for å lese tidsbruk og lagre på PC-en.':'Fikk ikke startet: '+e.message)}
  starting=false;draw();
}
function halt(){const c=child;child=null;cur=null;c?.kill().catch(()=>{});store.off=true;save();draw()}
function icon(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#1c1e21';x.beginPath();x.roundRect(8,8,240,240,56);x.fill();[[62,62,'#fff'],[136,62,'#9b9fa5'],[62,136,'#9b9fa5'],[136,136,'#fff']].forEach(([a,b,f])=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,58,58,14);x.fill()});return c.toDataURL('image/png')}

/* ---------- Regning ---------- */
const mins=(k,f='')=>{const d=store.days[key(dayAt(k))];if(!d)return 0;let s=0;for(const n in d.a){const c=catOf(n);if(c!==HIDE&&(!f||f==='c:'+c||f==='a:'+n))s+=d.a[n]}return s};
const span=(a,b,f)=>{let s=0;for(let k=a;k>=b;k--)s+=mins(k,f);return s};
function group(a,b,f,by){const o=new Map;for(let k=a;k>=b;k--){const d=store.days[key(dayAt(k))];if(d)for(const n in d.a){const c=catOf(n);if(c===HIDE||f&&f!=='c:'+c&&f!=='a:'+n)continue;const g=by==='c'?c:n;o.set(g,(o.get(g)||0)+d.a[n])}}return o}
const rank=m=>[...m].sort((a,b)=>b[1]-a[1]);
function buckets(){
  if(per<=30)return Array.from({length:per},(_,i)=>{const k=per-1-i,d=dayAt(k);return{a:k,b:k,l:per===7?WD[(d.getDay()+6)%7]:fmt(d,SH),full:fmt(d,{weekday:'long',day:'numeric',month:'long'})}});
  if(per===90)return Array.from({length:13},(_,i)=>{const b=(12-i)*7,a=Math.min(b+6,89);return{a,b,l:fmt(dayAt(a),SH),full:`${fmt(dayAt(a),SH)} til ${fmt(dayAt(b),SH)}`}});
  const o=[];for(let k=364;k>=0;){const d=dayAt(k),e=new Date(d.getFullYear(),d.getMonth()+1,0),b=Math.max(0,Math.round((dayAt(0)-e)/864e5));o.push({a:k,b,l:fmt(d,{month:'short'}),full:fmt(d,{month:'long',year:'numeric'})});k=b-1}return o;
}
const unit=()=>per<=30?'dag':per===90?'uke':'måned',ptxt=()=>per===365?'det siste året':`de siste ${per} dagene`;

/* ---------- Byggeklosser ---------- */
const empty=(t,b='')=>`<p class="m" style="padding:18px 0">${t}</p>${b}`;
function chart(f,title){
  const B=buckets().map(b=>({...b,m:span(b.a,b.b,f)})),mx=Math.max(...B.map(b=>b.m)),tot=add(B.map(b=>b.m)),was=span(per*2-1,per,f),top=Math.max(1,mx/60),st=[.25,.5,1,2,5,10,20,50,100].find(s=>top/s<=4)||200,Y=Math.ceil(top/st)*st;
  const w=($('main').clientWidth||700)-120,ev=Math.max(1,Math.ceil(B.length/((innerWidth>1150?w*.6:w)/62))),hi=B.findIndex(b=>b.m===mx),avg=tot/B.length;
  return`<div class="card"><div class="ch"><h2>${title}</h2>${was?`<span class="tag">${Math.abs(Math.round((tot/was-1)*100))} % ${tot>=was?'mer':'mindre'} enn før</span>`:''}</div>
  <div id="plot">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${nf(i*st,2)}</em></div>`).join('')}<div id="cols">${B.map((b,i)=>`<div class="col ${i===hi&&mx?'hi':''}" tabindex="0" role="img" data-tip="${esc(b.full+'\n'+dur(b.m))}"><u class="${b.m?'':'no'}" style="height:${b.m/60/Y*100}%"></u>${(B.length-1-i)%ev?'':`<s>${b.l}</s>`}</div>`).join('')}</div>${tot?`<svg id="line" preserveAspectRatio="none" viewBox="0 0 100 100"><path d="M0 ${100-avg/60/Y*100}H100" stroke="var(--dark)" stroke-width="2" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/></svg>`:''}</div>
  <div class="leg"><span><i></i>Timer</span><span><i class="l"></i>Snitt per ${unit()}: ${dur(avg)}</span></div><details id="tab" ${tab?'open':''}><summary>Vis tallene som tabell</summary><div class="scroll"><table><thead><tr><th class="n">Periode</th><th>Tid</th></tr></thead><tbody>${B.map(b=>`<tr><td class="n">${b.full}</td><td>${dur(b.m)}</td></tr>`).join('')}</tbody></table></div></details></div>`;
}
function gauge(title,f,by){
  const R=rank(group(per-1,0,f,by)),P=group(2*per-1,per,f,by),tot=add(R.map(r=>r[1])),t=R[0]||['Ingen data ennå',0],sh=tot?Math.round(t[1]/tot*100):0,nm=t[0].length>24?t[0].slice(0,23)+'…':t[0];
  return`<div class="card"><h2>${title}</h2><svg id="g" viewBox="0 0 340 190" role="img" aria-label="${esc(nm)}: ${sh} prosent">${Array.from({length:50},(_,i)=>{const a=Math.PI*(1-i/49),c=Math.cos(a),s=Math.sin(a),y=i<sh/2;return`<line x1="${170+c*112}" y1="${168-s*112}" x2="${170+c*156}" y2="${168-s*156}" stroke="${y?`color-mix(in srgb,var(--dark) ${45+55*i/Math.max(1,sh/2)}%,var(--bar2))`:'var(--bar2)'}" stroke-width="5" stroke-linecap="round"/>`}).join('')}<text x="170" y="142" font-size="46" font-weight="500">${sh} %</text><text x="170" y="168" font-size="15">${esc(nm)}</text></svg>
  ${R.length?`<div class="well" style="padding:3px;background:var(--main)">${R.slice(0,6).map(([n,m])=>{const d=m-(P.get(n)||0);return`<div class="row" style="background:var(--card);border-radius:12px"><span class="el" title="${esc(n)}">${esc(n)}</span><span class="ticks">${Array.from({length:20},(_,i)=>`<i class="${i<Math.round(m/t[1]*20)?'y':''}"></i>`).join('')}</span><span>${m<60?dur(m):hrs(m)+' t'}${P.size?` <span class="m">${d<0?'−':'+'}${hrs(Math.abs(d))}</span>`:''}</span></div>`}).join('')}</div>`:''}</div>`;
}
function heat(){
  const H=WD.map(()=>Array(12).fill(0));for(let k=per-1;k>=0;k--){const t=dayAt(k),d=store.days[key(t)];if(d)d.h.forEach((m,h)=>H[(t.getDay()+6)%7][h>>1]+=m)}const x=Math.max(1,...H.flat());
  return`<div class="card"><h2>Når du bruker PC-en</h2><p class="m s">Mørkere felt betyr mer tid.</p><div id="heat">${H.map((r,d)=>`<span>${WD[d]}</span>`+r.map((v,h)=>`<i tabindex="0" role="img" data-tip="${WD[d]} kl. ${p2(h*2)}–${p2(h*2+2)}\n${dur(v)}" style="background:color-mix(in oklab,var(--dark) ${Math.round(90*v/x)}%,var(--soft))"></i>`).join('')).join('')}<span></span>${[0,6,12,18].map(h=>`<span style="grid-column:span 3">kl. ${p2(h)}</span>`).join('')}</div></div>`;
}
const klok=t=>{const d=new Date(t);return p2(d.getHours())+'.'+p2(d.getMinutes())};
const link=(l,rm)=>`<div class="wrap"><button class="app" data-do="open" data-id="${l.id}"><b>${esc([...l.n][0]?.toUpperCase())}</b><span>${esc(l.n)}</span></button>${rm?`<button class="rm" data-do="dellink" data-id="${l.id}" aria-label="Fjern ${esc(l.n)}">✕</button>`:''}</div>`;
const working=()=>ais.filter(a=>Date.now()-a.t<12e4);
const since=t=>{const m=(Date.now()-t)/6e4;return m<1?'nå':m<1440?dur(m)+' siden':fmt(t,SH)};
const seg=()=>`<div class="seg" role="group" aria-label="Periode">${PER.map(([v,l])=>`<button data-do="per" data-id="${v}" aria-pressed="${v===per}">${l}</button>`).join('')}</div>`;
const mini=(v,c='')=>{const x=Math.max(1,...v);return`<div class="mini">${v.map((m,i)=>`<div class="t" style="flex:1;border-radius:3px"><i class="${i===v.length-1?'z':''}" style="height:${m/x*100}%"></i></div>`).join('')}</div>`};
const kpi=a=>`<div class="card four kpi">${a.map(([i,l,v,x,c])=>`<div><div class="kh"><span class="ic">${ic(i)}</span><div><p class="m s">${l}</p><b>${v}</b> <span class="m s">${x}</span></div></div>${c}</div>`).join('')}</div>`;

/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
hjem(){
  const h=new Date().getHours(),hi=h<5?'God natt':h<10?'God morgen':h<17?'Hei':'God kveld',on=b=>!store.hide.includes(b),W=working(),L=store.sess.findLast(x=>catOf(x.n)==='Spill'&&x.m>=1),T=rank(group(6,0,'c:Spill','a'))[0],today=mins(0),wk=Array.from({length:7},(_,i)=>mins(6-i)),gm=Array.from({length:14},(_,i)=>mins(13-i,'c:Spill'));
  const pts=wk.map((m,i)=>`${i/6*100},${94-m/Math.max(1,...wk)*86}`).join(' ');
  let H='';
  if(on('now'))H+=`<div class="well"><h2>Akkurat nå</h2><div class="four">${[['tidsbruk','pc',cur?cur.n:child||demo?'Ingen program i bruk':'Målingen er av',cur?`På skjermen i ${dur((Date.now()-cur.s)/6e4)}.`:'Programmet du bruker, vises her.'],['spill','pad',L?.n||'Ingen spill ennå',L?`Sist spilt ${since(L.e)}, i ${dur(L.m)}.`:'Det siste spillet ditt vises her.'],['spill','bars',T?.[0]||'Ingen favoritt ennå',T?`Mest spilt siste 7 dager, ${dur(T[1])}.`:'Favoritten siste 7 dager vises her.'],['ai','ai',W.length?`${W.length} AI jobber`:'Ingen AI jobber',W.length?`Holder på med ${[...new Set(W.map(a=>a.w||'noe'))].join(' og ')}.`:ais[0]?`Sist aktiv ${since(ais[0].t)}.`:'Claude Code og Codex vises her.']].map(([p,i,a,b])=>`<a class="tip4" href="#${p}"><span class="r"><span class="ic" style="color:var(--ink)">${ic(i)}</span><span aria-hidden="true">›</span></span><h3 class="cl">${esc(a)}</h3><p class="m s cl">${esc(b)}</p></a>`).join('')}</div></div>`;
  if(on('kpi'))H+=kpi([['pad','Spilt i dag',dur(gm[13]),`/ ${dur(gm[12])} i går`,mini(gm)],['clk','PC-tid i dag',dur(today),`/ ${dur(mins(1))} i går`,`<div class="mini"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polygon points="0,100 ${pts} 100,100" fill="var(--bar2)"/><polyline points="${pts}" fill="none" stroke="var(--dark)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg></div>`],
    ['bars','Spilt, 7 dager',dur(add(gm.slice(7))),`/ ${dur(add(gm.slice(0,7)))} før`,mini(gm.slice(7))],
    ['pc','Prosessor nå',perf?perf.c+' %':'–',perf?`/ ${perf.r} % minne`:'',`<div class="mini st">${hist.slice(-20).map(p=>`<i style="height:${Math.max(4,p.c)}%"></i>`).join('')}</div>`]]);
  if(on('graph'))H+=`<div class="two">${chart('c:Spill',`Spilletimer per ${unit()}`)}${gauge('Mest spilt','c:Spill','a')}</div>`;
  if(on('links'))H+=`<div class="card"><div class="ch"><h2>Snarveier</h2><button class="lnk" data-do="newlink">Legg til</button></div>${store.links.length?`<div class="apps">${store.links.slice(0,8).map(l=>link(l)).join('')}</div>`:empty('Legg til programmene og sidene du bruker mest.')}</div>`;
  return[hi,`${gm[13]>=1?`Du har spilt i ${dur(gm[13])} i dag`:'Du har ikke spilt ennå i dag'}.`,`<button class="pill" data-do="tune">Tilpass</button>${seg()}`,H||empty('Du har skjult alt her. Trykk på «Tilpass» for å hente det tilbake.')];
},
tidsbruk(){
  const all=rank(group(per-1,0,'','a')),L=[...new Set([...all.map(x=>x[0]),...Object.keys(store.apps).filter(n=>catOf(n)===HIDE)])],m=new Map(all);if(flt&&!CATS.some(c=>flt==='c:'+c))flt='';
  return['Tidsbruk',`Du brukte PC-en i ${dur(span(per-1,0))} ${ptxt()}.`,`<select id="flt" aria-label="Type">${['',...CATS.map(c=>'c:'+c)].map(v=>`<option value="${v}" ${v===flt?'selected':''}>${v?v.slice(2):'Alt'}</option>`).join('')}</select>${seg()}`,
  `<div class="two">${chart(flt,`Timer per ${unit()}${flt?', '+flt.slice(2):''}`)}${gauge(flt?'Mest brukt':'Hva tiden går til',flt,flt?'a':'c')}</div>${heat()}
  <div class="card"><h2>Programmer og sider</h2><p class="m s">Havnet noe på feil plass? Velg riktig type, så rettes all statistikk. «${HIDE}» skjuler det og slutter å telle.</p><div class="scroll"><table><thead><tr><th class="n">Navn</th><th>Tid</th><th>Type</th></tr></thead><tbody>${L.filter(n=>!flt||flt==='c:'+catOf(n)).map(n=>`<tr><td class="n">${esc(n)}</td><td>${m.has(n)?dur(m.get(n)):'–'}</td><td><select data-app="${esc(n)}" aria-label="Type for ${esc(n)}">${[...CATS,HIDE].map(c=>`<option ${c===catOf(n)?'selected':''}>${c}</option>`).join('')}</select></td></tr>`).join('')||'<tr><td class="n" colspan="3">Ingen programmer ennå.</td></tr>'}</tbody></table></div></div>
  <div class="card"><h2>Slik måles tiden</h2><p class="m" style="max-width:70ch">Hvert femte sekund ser appen hvilket vindu du bruker. Er du borte i fem minutter, stopper klokka, bortsett fra i spill og video. YouTube, Twitch, ChatGPT og noen flere kjennes igjen på vindustittelen, men titlene lagres aldri. ${own?'Lukker du vinduet, fortsetter målingen fra ikonet ved klokka.':'Appen må være åpen eller minimert for å telle.'} Den leser ikke spillenes minne og endrer ingen spillfiler. Alt blir på denne PC-en.</p>${desk?.fs?'<button class="lnk" style="padding-left:0" data-do="dir">Åpne mappen med dataene</button>':''}</div>`];
},
spill(){
  const R=rank(group(per-1,0,'c:Spill','a')),tot=add(R.map(r=>r[1])),D=[];for(let k=per-1;k>=0;k--)D.push(mins(k,'c:Spill'));let r=0,best=0;for(const m of D){r=m>=1?r+1:0;best=Math.max(best,r)}const W14=Array.from({length:14},(_,i)=>mins(13-i,'c:Spill')),tm={},ls={};for(const k in store.days)for(const n in store.days[k].a)if(catOf(n)==='Spill'){tm[n]=(tm[n]||0)+store.days[k].a[n];if(!(ls[n]>k))ls[n]=k}const ALL=rank(Object.entries(tm)),sum=add(ALL.map(x=>x[1])),pm=new Map(R),S=store.sess.filter(x=>catOf(x.n)==='Spill'&&x.m>=1).reverse();
  return['Spill',tot?`Du spilte i ${dur(tot)} ${ptxt()}.`:`Ingen spilling ${ptxt()}.`,seg(),
  kpi([['pad','I dag',dur(mins(0,'c:Spill')),`/ ${dur(mins(1,'c:Spill'))} i går`,mini(W14)],['bars','Siste 7 dager',dur(add(W14.slice(7))),`/ ${dur(add(W14.slice(0,7)))} før`,mini(W14.slice(7))],['clk','Totalt',nf(sum/60,sum<600?1:0)+' t',`${ALL.length} spill`,mini(ALL.slice(0,10).map(x=>x[1]).reverse())],['list','Dager på rad',best,`/ ${D.filter(m=>m>=1).length} med spilling`,`<div class="mini dots">${D.slice(-28).map(m=>`<i class="${m>=1?'y':''}"></i>`).join('')}</div>`]])+
  `<div class="two">${chart('c:Spill',`Spilletimer per ${unit()}`)}${gauge('Mest spilt','c:Spill','a')}</div><div class="card"><h2>Alle spill</h2><p class="m s">Et spill som mangler, kan legges inn under <a href="#tidsbruk" style="color:inherit">Tidsbruk</a>: sett typen til «Spill».</p><div class="scroll"><table><thead><tr><th class="n">Spill</th><th>${PER.find(p=>p[0]===per)[1]}</th><th>Totalt</th><th>Økter</th><th>Sist spilt</th></tr></thead><tbody>${ALL.map(([n,m])=>`<tr><td class="n">${esc(n)}</td><td>${pm.has(n)?dur(pm.get(n)):'–'}</td><td>${dur(m)}</td><td>${S.filter(x=>x.n===n).length||'–'}</td><td>${fmt(from(ls[n]),SH)}</td></tr>`).join('')||'<tr><td class="n" colspan="5">Spill fra Steam, Epic, Xbox og Riot dukker opp her av seg selv.</td></tr>'}</tbody></table></div></div>
  <div class="card"><h2>Spilløkter</h2><ul class="ls">${S.slice(0,shown).map(x=>`<li><span>${esc(x.n)}</span><span class="m">${fmt(x.s,{weekday:'short',...SH})} kl. ${klok(x.s)}–${klok(x.e)}</span><span>${dur(x.m)}${cur?.n===x.n&&x===store.sess.at(-1)&&child?', pågår':''}</span></li>`).join('')||'<li><span class="m">Økter på minst ett minutt vises her.</span></li>'}</ul>${S.length>shown?'<button class="lnk" data-do="more">Vis flere økter</button>':''}</div>`];
},
pc(){
  if(!perf)return['PC-en','Slik har PC-en det akkurat nå.','',`<div class="card">${empty(child?'Venter på de første tallene fra Windows …':'Slå på målingen for å se hvordan PC-en har det.')}</div>`];
  const g=(t,k,s)=>`<div class="card"><h2>${t}</h2><p class="big">${perf[k]===null?'–':perf[k]+' %'}</p><p class="m s el" title="${esc(s)}">${esc(s)}</p><div class="hist" role="img" aria-label="${t}, siste ti minutter">${hist.map(p=>`<i style="height:${p[k]||0}%"></i>`).join('')}</div></div>`,T=perf.top[0]?.[1]||1;
  return['PC-en',`${perf.c>85||perf.g>95||perf.r>88?'PC-en jobber hardt akkurat nå':'PC-en har det fint akkurat nå'}${info?`, og har stått på i ${info.up<48?info.up+' timer':Math.round(info.up/24)+' dager'}`:''}.`,'',
  `<div class="four" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))">${g('Prosessor','c',info?.cpu||'')}${g('Skjermkort','g',info?.gpu||'')}${g('Minne','r',info?info.ram+' GB totalt':'')}</div>
  <div class="half"><div class="card"><h2>Bruker mest minne</h2><ul class="ls">${perf.top.map(([n,m])=>`<li><span>${esc(n)}</span><span class="meter"><i style="width:${m/T*100}%"></i></span><span>${m>=1024?nf(m/1024,1)+' GB':m+' MB'}</span></li>`).join('')}</ul></div>
  <div class="card"><h2>Lagringsplass</h2><ul class="ls">${(info?.disks||[]).map(([n,f,s])=>`<li><span>${esc(n)} ${f/s<.1?'er nesten full':''}</span><span class="meter"><i style="width:${(1-f/s)*100}%"></i></span><span>${nf(f)} GB ledig</span></li>`).join('')||'<li><span class="m">Leser diskene …</span></li>'}</ul></div></div>`];
},
ai(){
  const D=Array.from({length:14},(_,i)=>{const t=dayAt(13-i),a=store.days[key(t)]?.ai||[];return{t,c:a.filter(x=>x[0]==='c').length,x:a.filter(x=>x[0]==='x').length}}),mx=Math.max(1,...D.map(d=>d.c+d.x)),W=working(),wk=add(D.slice(7).map(d=>d.c+d.x)),tid=span(6,0,'c:AI');
  return['AI',`${W.length?`${W.length} ${W.length===1?'økt':'økter'} jobber nå`:'Ingen økter jobber nå'}. Du har hatt ${wk} aktive økter de siste 7 dagene.`,'',
  `<div class="half"><div class="card"><div class="ch"><h2>Aktive økter per dag</h2><div class="leg"><span><i style="background:var(--dark)"></i>Claude Code</span><span><i></i>Codex</span></div></div><div style="display:flex;gap:4px;height:200px;margin-top:20px">${D.map(d=>`<div tabindex="0" role="img" data-tip="${esc(fmt(d.t,{weekday:'long',...SH}))}\nClaude Code: ${d.c}\nCodex: ${d.x}" style="flex:1;display:flex;flex-direction:column;justify-content:end;gap:2px"><i style="height:${d.x/mx*82}%;background:var(--bar);border-radius:4px"></i><i style="height:${d.c/mx*82}%;background:var(--dark);border-radius:4px"></i><span class="m" style="font-size:13px;text-align:center">${d.t.getDate()}</span></div>`).join('')}</div></div>
  <div class="card"><h2>Tid med AI på skjermen</h2><p class="big" style="margin-top:12px">${dur(tid)}</p><p class="m">de siste 7 dagene</p><ul class="ls" style="margin-top:8px">${rank(group(6,0,'c:AI','a')).slice(0,4).map(([n,m])=>`<li><span>${esc(n)}</span><span>${dur(m)}</span></li>`).join('')||'<li><span class="m">Claude og ChatGPT telles når de er på skjermen.</span></li>'}</ul></div></div>
  <div class="card"><h2>Siste økter</h2><p class="m s">Leses fra Claude Code og Codex på denne PC-en. Det bruker ingen AI og koster ingenting.</p><ul class="ls">${ais.slice(0,12).map(a=>`<li><span>${esc(a.w||'Uten mappe')}</span><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><span>${Date.now()-a.t<12e4?'Jobber nå':since(a.t)}</span></li>`).join('')||`<li><span class="m">${aiSeen||!child?'Fant ingen økter fra de siste 14 dagene.':'Leter etter økter …'}</span></li>`}</ul></div>`];
},
snarveier(){
  const G=[...new Set(store.links.map(l=>l.g))].sort((a,b)=>!a-!b||a.localeCompare(b,'nb'));
  return['Snarveier','Åpne ett program, eller en hel gruppe med ett trykk.','<button class="go" data-do="newlink">Ny snarvei</button>',G.map(g=>{const L=store.links.filter(l=>l.g===g);return`<div class="card"><div class="ch"><h2>${esc(g||'Uten gruppe')}</h2>${g&&L.length>1?`<button class="pill" data-do="group" data-id="${esc(g)}">Åpne alle ${L.length}</button>`:''}</div><div class="apps">${L.map(l=>link(l,1)).join('')}</div></div>`}).join('')||`<div class="card">${empty('Lag for eksempel gruppen «Spillkveld» med Steam, Discord og Spotify, så åpner du alt på én gang.')}</div>`];
}};

/* ---------- Tegning ---------- */
let timer;function say(t,undo){const m=$('msg');clearTimeout(timer);m.hidden=!t;m.firstElementChild.textContent=t;$('undo').hidden=!undo;if(undo)timer=setTimeout(()=>{undone=null;m.hidden=true},12e3)}
function status(){
  const on=!!child,s=$('stat'),t=demo?'Eksempeldata':on?(cur?cur.n:'Måler'):'Måling av';if(s.textContent!==t)s.textContent=t;s.classList.toggle('on',on);
  const b=$('tb');b.hidden=false;
  if(desk?.fs){$('th').textContent=demo?'Ta appen i bruk':on?'Målingen er på':'Målingen er av';$('tp').textContent=demo?'Alt du ser nå, er eksempler.':on?own?'Den fortsetter når du lukker vinduet.':'La appen stå åpen eller minimert.':'Verktøyene virker likevel.';b.textContent=demo?'Kom i gang':on?'Stopp måling':'Start måling'}
  else{$('th').textContent=inst==='installed'?'Appen er installert':'Få appen på PC-en';$('tp').textContent=inst==='available'?'Alt du ser nå, er eksempler.':inst==='installed'?'Åpne den for å se dine egne tall.':'Åpne siden i Claude-appen på PC-en, og velg «Install as app» i menyen.';b.textContent=inst==='installed'?'Åpne appen':'Installer appen';b.hidden=!(inst==='available'||inst==='installed')}
}
async function ownPanel(){
  $('ver').innerHTML=`<label class="s" style="background:none;padding:0;margin:0;min-height:44px"><input type="checkbox" id="login" style="width:20px;height:20px;accent-color:var(--dark)"> Start med Windows</label><button class="lnk" style="padding:0" data-do="news">Versjon ${esc(own.version)}</button>`;$('login').checked=await own.login();
}
function fresher(v){newV=v;let b=$('up');if(!b){b=document.createElement('button');b.id='up';b.className='pill';b.dataset.do='update';$('stat').before(b);b.style.marginLeft='auto';$('stat').style.marginLeft=0}b.textContent=`Oppdater til ${v}`}
function draw(){
  status();const[t,s,c,h]=V[page](),a=document.activeElement,f=a?.dataset?.do&&$('main').contains(a)?`[data-do="${a.dataset.do}"][data-id="${CSS.escape(a.dataset.id||'')}"]`:a?.id&&$('view').contains(a)?'#'+a.id:'';
  $('head').innerHTML=`<div><h1>${esc(t)}</h1><p class="m">${esc(s)}</p></div><div class="ctl">${c}</div>`;$('view').innerHTML=h;
  if(!$('nav').children.length)$('nav').innerHTML=PAGES.map(([p,n,i,g])=>`${g?`<p class="nh">${g}</p>`:''}<a href="#${p}">${ic(i)}${n}</a>`).join('');
  document.querySelectorAll('#nav a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.querySelectorAll('[data-tip]').forEach(e=>e.setAttribute('aria-label',e.dataset.tip));if(f)document.querySelector('#main '+f)?.focus({preventScroll:true});
}
// Tegner på nytt når nye tall kommer, men aldri mens du skriver eller velger noe.
function soft(){status();if($('dlg').open||document.activeElement?.matches('#main :is(input,textarea,select)')||[...document.querySelectorAll('#view form input')].some(i=>i.value)||getSelection()?.toString())return;$('tip').hidden=true;draw()}

/* ---------- Snarveier ---------- */
const okUrl=u=>/^https?:\/\/[^\s"]+$/i.test(u)||/^[a-z]:\\[^"<>|?*]*$/i.test(u)||/^app:[^"\s][^"]*$/.test(u);
function launch(l){
  if(demo)return say(`I appen på PC-en åpnes ${l.n} nå.`);if(!okUrl(l.u))return say(`${l.n} har en adresse som ikke kan åpnes.`);
  const[c,a]=/^http/i.test(l.u)?['rundll32.exe',['url.dll,FileProtocolHandler',l.u]]:['explorer.exe',[l.u.startsWith('app:')?'shell:AppsFolder\\'+l.u.slice(4):l.u]];
  desk.childProcess.spawn(c,a).on('error',e=>say(`Fikk ikke åpnet ${l.n}: ${e.message}`));
}
function linkForm(){
  const G=[...new Set(store.links.map(l=>l.g).filter(Boolean))];
  $('dlg').innerHTML=`<form id="lf"><h2>Ny snarvei</h2><label>Program, nettadresse eller mappe<input class="in" id="lu" list="sa" required placeholder="${start.length?'Skriv for eksempel Steam':'https:// eller C:\\Spill'}"><datalist id="sa">${start.map(a=>`<option value="${esc(a.n)}">`).join('')}</datalist></label><label>Navn, valgfritt<input class="in" id="ln" maxlength="40"></label><label>Gruppe, valgfritt<input class="in" id="lg" maxlength="30" list="gr" placeholder="For eksempel Spillkveld"><datalist id="gr">${G.map(g=>`<option value="${esc(g)}">`).join('')}</datalist></label><p id="le" class="s" role="alert" hidden></p><div class="end"><button type="button" class="pill" data-do="close">Avbryt</button><button class="go">Lagre</button></div></form>`;$('dlg').showModal();
  $('lf').onsubmit=e=>{e.preventDefault();let u=$('lu').value.trim(),n=$('ln').value.trim();const a=start.find(x=>x.n.toLowerCase()===u.toLowerCase());
    if(a){n||=a.n;u='app:'+a.id}else if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;
    if(!okUrl(u)||u.startsWith('app:')&&!a){$('le').hidden=false;$('le').textContent='Fant ikke det programmet. Velg fra lista, eller skriv en nettadresse eller en mappe som C:\\Spill.';return}
    n||=/^http/i.test(u)?new URL(u).hostname.replace(/^www\./,''):u.split('\\').filter(Boolean).pop();store.links.push({id:uid(),n,u,g:$('lg').value.trim()});save();$('dlg').close();draw()};
}
function tune(){$('dlg').innerHTML=`<div class="f"><h2>Hva vil du se på Hjem?</h2>${BLOCKS.map(([k,n])=>`<label class="c"><input type="checkbox" data-block="${k}" ${store.hide.includes(k)?'':'checked'}>${n}</label>`).join('')}<div class="end"><button class="go" data-do="close">Ferdig</button></div></div>`;$('dlg').showModal()}

/* ---------- Søk ---------- */
let hits=[];
function find(){
  const q=$('q').value.trim().toLowerCase(),m=n=>n.toLowerCase().includes(q),o=[];if(q){
    PAGES.filter(p=>m(p[1])).forEach(p=>o.push([p[1],'Side',()=>location.hash=p[0]]));
    store.links.filter(l=>m(l.n)).forEach(l=>o.push([l.n,'Åpne',()=>launch(l)]));[...new Set(store.links.map(l=>l.g).filter(g=>g&&m(g)))].forEach(g=>o.push([g,'Åpne alle',()=>openAll(g)]));
    start.filter(a=>m(a.n)).slice(0,5).forEach(a=>o.push([a.n,'Åpne',()=>launch({n:a.n,u:'app:'+a.id})]));
  }
  hits=o.filter((x,i)=>o.findIndex(y=>y[0]===x[0]&&y[1]===x[1])===i).slice(0,8);$('hits').hidden=!q;$('hits').innerHTML=hits.map(([a,b],i)=>`<button type="button" data-hit="${i}"><span class="el">${esc(a)}</span><span class="m s">${b}</span></button>`).join('');
}
const pick=i=>{hits[i]?.[2]();$('q').value='';find();$('q').blur()};
$('q').oninput=find;$('sf').onsubmit=e=>{e.preventDefault();pick(0)};$('hits').onclick=e=>{const b=e.target.closest('[data-hit]');if(b)pick(+b.dataset.hit)};
addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!document.activeElement?.matches('input,textarea,select')&&!$('dlg').open){e.preventDefault();$('q').focus()}if(e.key==='Escape'&&document.activeElement===$('q')){$('q').value='';find()}});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#sf'))$('hits').hidden=true});

/* ---------- Hendelser ---------- */
const openAll=g=>store.links.filter(l=>l.g===g).forEach((l,i)=>setTimeout(launch,i*500,l));
function drop(list,id,what){const i=store[list].findIndex(x=>x.id===id);if(i<0)return;const x=store[list].splice(i,1)[0];undone=()=>store[list].splice(i,0,x);save();draw();say(`Slettet ${what}.`,true)}
const DO={
  update:()=>own?.apply(),news:()=>{$('dlg').innerHTML=`<div class="f"><h2>Nytt i ${esc(own.version)}</h2><ul class="ls">${own.news.map(n=>`<li><span style="font-weight:400">${esc(n)}</span></li>`).join('')}</ul><p class="m s">Appen ser etter nye versjoner av seg selv.</p><div class="end"><button class="go" data-do="close">Lukk</button></div></div>`;$('dlg').showModal()},
  per:id=>{per=+id;try{localStorage.setItem('altmulig-periode',per)}catch{}draw()},more:()=>{shown+=20;draw()},
  dellink:id=>drop('links',id,'snarveien'),
  open:id=>launch(store.links.find(l=>l.id===id)),group:openAll,newlink:linkForm,tune,close:()=>$('dlg').close(),
  dir:async()=>{try{await desk.fs.mkdir(DIR,{recursive:true});await desk.shell.openPath(DIR)}catch(e){say('Fikk ikke åpnet mappen: '+e.message)}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='login')own.login(t.checked).then(v=>t.checked=v).catch(x=>say('Fikk ikke endret oppstart: '+x.message));if(t.id==='flt'){flt=t.value;draw()}if(t.dataset.app!==undefined){store.apps[t.dataset.app]={c:t.value};save();draw()}
  if(t.dataset.block){store.hide=store.hide.filter(x=>x!==t.dataset.block);if(!t.checked)store.hide.push(t.dataset.block);save();draw()}});
document.addEventListener('toggle',e=>{if(e.target.id==='tab')tab=e.target.open},true);
$('undo').onclick=()=>{undone?.();undone=null;save();say('');draw()};
$('tb').onclick=async()=>{if(desk?.fs){if(child)return halt();if(loaded)store.off=false;if(loaded)save();return run()}
  try{const r=await desk.install[inst==='installed'?'open':'request']();if(r==='installed')inst=r;if(r==='failed')say('Installeringen lyktes ikke. Prøv igjen.')}catch(e){say('Det gikk ikke: '+e.message)}status()};
const route=()=>{const h=location.hash.slice(1);page=has(V,h)?h:'hjem';draw();scrollTo(0,0);$('main').scrollTo(0,0)};addEventListener('hashchange',route);
const tip=$('tip'),show=(t,x,y)=>{tip.textContent=t.dataset.tip;tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=(y-h-14<8?y+18:y-h-14)+'px'};
document.addEventListener('pointermove',e=>{const t=e.target.closest?.('[data-tip]');t?show(t,e.clientX,e.clientY):tip.hidden=true});
document.addEventListener('focusin',e=>{const t=e.target.closest('[data-tip]');if(t){const r=t.getBoundingClientRect();show(t,r.x+r.width/2,r.y)}else tip.hidden=true});
document.addEventListener('scroll',()=>tip.hidden=true,true);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty)save()}else soft()});
let W=innerWidth;addEventListener('resize',()=>{if(W!==innerWidth){W=innerWidth;soft()}});
route();
/* ---------- Skrivebordsappen ---------- */
(async()=>{
  desk=await window.claude?.use?.('desktop')??null;if(!desk)return;
  if(!desk.fs){inst=await desk.install?.state();return status()}
  if(desk.own){own=desk.own;document.body.classList.add('own');DIR+='/app';FILE=DIR+'/data.json';own.onUpdate(fresher);own.onQuit(async()=>{if(loaded)await save()});ownPanel().catch(console.warn)}
  desk.app.dock.setIcon(icon()).catch(()=>{});desk.window.setOptions({width:1400,height:940,minWidth:420,minHeight:560}).catch(()=>{});status();
  if(await desk.permissions.state('full-access')==='granted')await run();own?.ready(); // ellers venter vi på «Kom i gang»
})().catch(e=>say('Appdelen lastet ikke: '+e.message));
