const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=n=>`<svg class="i"><use href="#${n}"/></svg>`,p2=x=>String(x).padStart(2,'0'),has=Object.hasOwn;
const nf=(x,d=0)=>x.toLocaleString('nb-NO',{maximumFractionDigits:d}),fmt=(t,o)=>new Date(t).toLocaleDateString('nb-NO',o),SH={day:'numeric',month:'short'},add=a=>a.reduce((x,y)=>x+y,0),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dur=m=>{m=Math.round(m);const h=Math.floor(m/60),q=m%60;return h?`${nf(h)} t${q&&h<100?` ${q} min`:''}`:`${q} min`};
const dayAt=k=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()-k)},key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},from=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)},until=s=>Math.round((from(s)-dayAt(0))/864e5);
const PER=[[7,'Uke','Siste 7 dager'],[30,'Måned','Siste 30 dager'],[365,'År','Siste år'],[0,'Totalt','Totalt']],WD=['man','tir','ons','tor','fre','lør','søn'],CATS=['Spill','Video','Nett','AI','Prat','Musikk','Lage','Annet'],HIDE='Ikke mål';
const PAGES=[['spill','Spill','pad'],['pc-tid','PC-tid','bars'],['snarveier','Snarveier','go']],GAMLE={hjem:'spill',tidsbruk:'pc-tid',pc:'pc-tid',ai:'pc-tid'};

/* ---------- Data. days[dato] = {a:{program: minutter}, h:[minutter per time], ai:[økt-id]} ---------- */
const fresh=()=>({v:1,days:{},sess:[],apps:{},links:[],hide:[],off:false,imported:false});
function sample(){
  let q=11;const r=()=>(q=q*16807%2147483647)/2147483647,s=fresh(),A=[['Minecraft','Spill',62],['Counter-Strike 2','Spill',48],['Valheim','Spill',30],['YouTube','Video',46],['Google Chrome','Nett',42],['Claude','AI',28],['ChatGPT','AI',19],['Discord','Prat',24],['Spotify','Musikk',8],['Visual Studio Code','Lage',17]];
  for(const[n,c]of A)s.apps[n]={c};
  for(let k=399;k>=0;k--){const d=dayAt(k),w=[0,5,6].includes(d.getDay())?1.35:.85,x={a:{},h:Array(24).fill(0),ai:[]};
    A.forEach(([n,,m],i)=>{if(r()<.3)return;const v=Math.round(m*w*(.35+1.3*r())*(1.05+.5*Math.sin(k/29+i*1.7)));x.a[n]=v;let h=k?12+Math.floor(r()*10):Math.max(0,new Date().getHours()-1);for(let z=v;z>0;z-=45)x.h[h++%24]+=Math.min(45,z)});
    for(let i=0;i<r()*7;i++)x.ai.push((r()<.65?'c':'x')+k+i);s.days[key(d)]=x}
  for(let k=399;k>=0;k--){const x=s.days[key(dayAt(k))];let h=+dayAt(k)+(9+r()*10)*36e5;for(const n in x.a)if(s.apps[n].c==='Spill'){const m=x.a[n];if(h+m*6e4<Date.now()||k)s.sess.push({n,s:h,e:h+m*6e4,m});h+=(m+25)*6e4}}
  s.links=[['Steam','app:steam','Spillkveld'],['Discord','app:discord','Spillkveld'],['Spotify','app:spotify','Spillkveld'],['YouTube','https://www.youtube.com/',''],['Claude','https://claude.ai/','AI'],['ChatGPT','https://chatgpt.com/','AI']].map(([n,u,g])=>({id:uid(),n,u,g}));
  return s;
}
let own=null,newV='';
let store=sample(),demo=true,desk=null,inst=null,child=null,starting=false,loaded=false,note='';
let page='spill',per=7,all=false,undone=null;
let cur=null,last=0,perf=null,hist=[],info=null,start=[],ais=[];
function demoLive(){cur={n:'Minecraft',s:Date.now()-47*6e4};perf={c:34,g:71,r:58,top:[['Minecraft',6200],['Google Chrome',2900],['Discord',610],['Claude',540],['Spotify',320]]};hist=Array.from({length:40},(_,i)=>({c:Math.round(30+14*Math.sin(i/4)+i%5*2),g:Math.round(64+15*Math.sin(i/6)),r:Math.round(52+i/7)}));
  info={cpu:'Eksempel-prosessor',gpu:'Eksempel-skjermkort',ram:32,up:26,disks:[['C:',212,931],['D:',1240,1863]]};ais=[{a:'c',id:'1',t:Date.now()-2e4,w:'Mitt spill'},{a:'x',id:'2',t:Date.now()-26e5,w:'Nettside'},{a:'c',id:'3',t:Date.now()-9e6,w:'Mitt spill'}]}
demoLive();
try{const v=localStorage.getItem('altmulig-periode'),p=+v;if(v!==null&&PER.some(x=>x[0]===p))per=p}catch{}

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
  else if(m.k==='a'){ais=L(m.l).sort((a,b)=>b.t-a.t);for(const x of ais){const d=day(x.t),id=x.a+x.id;if(!d.ai.includes(id)){d.ai.push(id);dirty=true}}}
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
const len=()=>{if(per)return per;const f=Object.keys(store.days).sort()[0];return f?Math.max(7,1-until(f)):7};
function buckets(){
  const N=len();if(N<=30)return Array.from({length:N},(_,i)=>{const k=N-1-i,d=dayAt(k);return{a:k,b:k,l:N===7?WD[(d.getDay()+6)%7]:fmt(d,SH),full:fmt(d,{weekday:'long',day:'numeric',month:'long'})}});
  if(N<=92){const w=Math.ceil(N/7);return Array.from({length:w},(_,i)=>{const b=(w-1-i)*7,a=Math.min(b+6,N-1);return{a,b,l:fmt(dayAt(a),SH),full:`${fmt(dayAt(a),SH)} til ${fmt(dayAt(b),SH)}`}})}
  const o=[];for(let k=N-1;k>=0;){const d=dayAt(k),e=new Date(d.getFullYear(),d.getMonth()+1,0),b=Math.max(0,Math.round((dayAt(0)-e)/864e5));o.push({a:k,b,l:fmt(d,{month:'short'}),full:fmt(d,{month:'long',year:'numeric'})});k=b-1}return o;
}
const unit=()=>{const N=len();return N<=30?'dag':N<=92?'uke':'måned'},ptxt=()=>!per?'totalt':per===365?'det siste året':`de siste ${per} dagene`;

// Forrige periode vises bare når det finnes målinger for hele den perioden.
const age=()=>{const f=Object.keys(store.days).sort()[0];return f?-until(f):-1},prev=(n=per)=>n>0&&age()>=2*n-1;
const plab=()=>PER.find(p=>p[0]===per)[2],games=()=>Object.keys(store.apps).filter(n=>catOf(n)==='Spill');
const cat14=n=>Array.from({length:14},(_,i)=>mins(13-i,'a:'+n));
// Fargen følger spillet eller typen, ikke plasseringen på lista.
const HUE=['gr','or','bl','li','tu','ro'],CHUE={Spill:'gr',Video:'or',Nett:'bl',AI:'li',Prat:'tu',Musikk:'ro'};
const hueG=n=>HUE[games().indexOf(n)]||'ga',hueC=c=>CHUE[c]||'ga';
const DEL=[['Formiddag',6,12,'bl'],['Ettermiddag',12,17,'or'],['Kveld',17,22,'gr'],['Natt',22,30,'li']];
function parts(){ // når på døgnet det spilles, regnet ut fra øktene i perioden
  const o=DEL.map(()=>0),lim=+dayAt(len()-1);
  for(const x of store.sess){if(x.e<lim||catOf(x.n)!=='Spill'||!(x.e>x.s))continue;const w=x.m/(x.e-x.s);
    for(let t=Math.max(x.s,lim);t<x.e;){const d=new Date(t),n=Math.min(x.e,+new Date(d.getFullYear(),d.getMonth(),d.getDate(),d.getHours()+1)),h=d.getHours();o[h<6||h>=22?3:h<12?0:h<17?1:2]+=(n-t)*w;t=n}}
  return DEL.map(([n,,,c],i)=>[n,o[i],c]);
}
const streak=()=>{let k=mins(0,'c:Spill')>=1?0:1,n=0;while(mins(k,'c:Spill')>=1){n++;k++}let r=0,best=0;for(let i=age();i>=0;i--){r=mins(i,'c:Spill')>=1?r+1:0;best=Math.max(best,r)}return[n,best]};

/* ---------- Byggeklosser ---------- */
const empty=(t,b='')=>`<p class="m" style="padding:14px 0">${t}</p>${b}`;
const delta=(a,b)=>{if(!(b>0))return'';const p=Math.round((a/b-1)*100);return`<span class="d ${p>0?'up':''}">${p>0?'+':p<0?'−':''}${nf(Math.abs(p))} %</span>`};
const curve=p=>p.map(([x,y],i)=>{if(!i)return`M${x} ${y}`;const[a,b]=p[i-1],m=(x-a)*.42;return`C${a+m} ${b} ${x-m} ${y} ${x} ${y}`}).join('');
const ini=(n,h)=>`<span class="ini ${h}" aria-hidden="true">${esc([...n][0]?.toUpperCase())}</span>`,tag=(t,h)=>`<span class="st ${h}">${t}</span>`;
const bar=(p,h='bl')=>`<span class="bar ${h}"><i style="width:${Math.min(100,p)}%"></i></span>`;
const line=(n,v,p)=>`<div class="pr"><div><b>${esc(n)}</b><span class="m">${esc(v)}</span></div>${bar(p)}</div>`;
const spark=(d,h)=>{const x=Math.max(...d,1);return`<svg class="spark ${h}" viewBox="0 0 126 36" aria-hidden="true"><path d="${curve(d.map((m,i)=>[2+i*9.38,32-m/x*28]))}"/></svg>`};
const kpi=a=>`<div class="kp">${a.map(([i,h,n,v,d,f])=>`<div><h3><i class="${h}">${ic(i)}</i>${n}</h3><div class="v"><b>${v}</b>${d}</div><p class="m el">${f}</p></div>`).join('')}</div>`;
function chart(f,title){
  const pv=prev(),B=buckets().map(b=>({...b,m:span(b.a,b.b,f),p:pv?span(b.a+per,b.b+per,f):0})),n=B.length,top=Math.max(1,...B.map(b=>b.m/60),...B.map(b=>b.p/60)),st=[.25,.5,1,2,5,10,20,50,100,200].find(s=>top/s<=4)||500,Y=Math.ceil(top/st)*st;
  const x=i=>n>1?i/(n-1)*100:100,y=m=>100-m/60/Y*100,P=B.map((b,i)=>[x(i),y(b.m)]),Q=B.map((b,i)=>[x(i),y(b.p)]),z=B[n-1],w=$('main').clientWidth||900,ev=Math.max(1,Math.ceil(n/((w>980?w-450:w-110)/76)));
  return`<div class="t"><h2>${title}</h2><div class="leg"><span><i></i>${plab()}</span>${pv?`<span><i class="p"></i>Perioden før</span>`:''}</div></div>
  <div id="plot">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${nf(i*st,2)} t</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--bl)" stop-opacity=".28"/><stop offset="1" stop-color="var(--bl)" stop-opacity="0"/></linearGradient></defs>${n>1?`<path d="${curve(P)}L100 100L0 100Z" fill="url(#fade)"/>`:''}${pv?`<path class="p" d="${curve(Q)}"/>`:''}<path class="c" d="${curve(P)}"/></svg>
  ${B.map((b,i)=>`<div class="col ${i===n-1?'z':''}" tabindex="0" role="img" style="left:${x(i)}%;width:${100/Math.max(1,n-1)}%" data-tip="${esc(b.full+'\n'+dur(b.m)+(pv?'\nPerioden før: '+dur(b.p):''))}"><u style="top:${y(b.m)}%"></u>${(n-1-i)%ev?'':`<s>${i===n-1&&b.a===b.b?'i dag':b.l}</s>`}</div>`).join('')}
  <b class="end" style="top:${y(z.m)}%;transform:translateY(${z.m/60/Y<.2?'-34px':'13px'})">${dur(z.m)}</b></div>`;
}
function donut(P){
  const tot=add(P.map(p=>p[1])),R=[...P].sort((a,b)=>b[1]-a[1]);if(!tot)return empty('Vises når du har spilt litt.');let o=0;const pc=m=>Math.round(m/tot*100);
  return`<div class="dn"><svg viewBox="0 0 120 120" role="img" aria-label="${R.map(([n,m])=>`${n} ${pc(m)} prosent`).join(', ')}">${R.filter(p=>p[1]>0).map(([,m,h])=>{const p=m/tot*100,x=`<circle class="${h}" cx="60" cy="60" r="46" pathLength="100" stroke-dasharray="${p>99?100:Math.max(.5,p-1.5)} 100" stroke-dashoffset="${-o}" transform="rotate(-90 60 60)"/>`;o+=p;return x}).join('')}<text x="60" y="60" class="a">${pc(R[0][1])} %</text><text x="60" y="77">${R[0][0].toLowerCase()}</text></svg><div>${R.map(([n,m,h])=>`<p><span><i class="${h}"></i>${n}</span><span class="m">${pc(m)} %</span></p>`).join('')}</div></div>`;
}
const klok=t=>{const d=new Date(t);return p2(d.getHours())+'.'+p2(d.getMinutes())};
const link=(l,rm)=>`<div class="wrap"><button class="app" data-do="open" data-id="${l.id}">${ini(l.n,'ga')}<span>${esc(l.n)}</span></button>${rm?`<button class="rm" data-do="dellink" data-id="${l.id}" aria-label="Fjern ${esc(l.n)}">✕</button>`:''}</div>`;
const since=t=>{const m=(Date.now()-t)/6e4;return m<1?'nå':m<1440?dur(m)+' siden':fmt(t,SH)};
const near=k=>k===0?'I dag':k===1?'I går':fmt(dayAt(k),SH);
const seg=()=>`<div class="seg" role="group" aria-label="Periode">${PER.map(([v,l])=>`<button data-do="per" data-id="${v}" aria-pressed="${v===per}">${l}</button>`).join('')}</div>`;
const playing=()=>cur&&catOf(cur.n)==='Spill'?cur:null;
const nowMin=()=>{const o=store.sess.findLast(x=>x.n===cur.n);return!demo&&o&&Date.now()-o.e<GAP?o.m:(Date.now()-cur.s)/6e4};
const night=()=>[...new Set(store.links.map(l=>l.g))].find(g=>/spill/i.test(g));
const aiBox=()=>{const a=ais[0];return a?`<button class="now" data-do="ais">${ini(a.a==='c'?'C':'X','li')}<span class="el"><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><b class="el">${esc(a.w||'Uten mappe')}</b></span>${Date.now()-a.t<12e4?tag('Jobber nå','gr'):`<span class="m">${since(a.t)}</span>`}</button>`:`<div class="now"><span class="m">Økter i Claude Code og Codex vises her.</span></div>`};
const sesList=S=>`<ul class="ls">${S.map(x=>`<li><span>${esc(x.n)}</span><span class="m">${fmt(x.s,{weekday:'short',...SH})} kl. ${klok(x.s)}–${klok(x.e)}</span><span>${dur(x.m)}</span></li>`).join('')||'<li><span class="m">Økter på minst ett minutt vises her.</span></li>'}</ul>`;
const box=(t,h)=>{$('dlg').innerHTML=`<div class="f"><h2>${t}</h2><div class="sc" tabindex="0">${h}</div><div class="end"><button class="go" data-do="close">Lukk</button></div></div>`;$('dlg').showModal()};

/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
spill(){
  const S=store.sess.filter(x=>catOf(x.n)==='Spill'&&x.m>=1),N=len(),g=group(N-1,0,'c:Spill','a'),tot=span(N-1,0,'c:Spill'),pv=prev(),was=pv?span(2*per-1,per,'c:Spill'):0,today=mins(0,'c:Spill');
  const long=(a,b)=>S.filter(x=>x.s>=+dayAt(a)&&(b<0||x.s<+dayAt(b))).reduce((m,x)=>!m||x.m>m.m?x:m,null),L=long(N-1,-1),LP=pv?long(2*per-1,per-1):null;let bk=0,bm=0;for(let k=N-1;k>=0;k--){const m=mins(k,'c:Spill');if(m>=bm){bm=m;bk=k}}
  const[st,best]=streak(),ls={},tm={};for(const k in store.days)for(const n in store.days[k].a)if(catOf(n)==='Spill'){tm[n]=(tm[n]||0)+store.days[k].a[n];if(!(ls[n]>k))ls[n]=k}
  const ALL=Object.keys(tm).sort((a,b)=>(g.get(b)||0)-(g.get(a)||0)||tm[b]-tm[a]),G=playing(),p14=prev(7),last=S.at(-1),q=night();
  return['Spill',today>=1?`Du har spilt ${dur(today)} i dag`:'Du har ikke spilt i dag',`${seg()}${q?`<button class="go" data-do="group" data-id="${esc(q)}">${ic('go')}Start ${esc(q.toLowerCase())}</button>`:`<button class="go" data-do="newlink" data-id="Spillkveld">${ic('go')}Sett opp spillkveld</button>`}`,
  kpi([['pad','gr',per?`Spilt ${plab().toLowerCase()}`:'Spilt totalt',dur(tot),delta(tot,was),was?`${dur(was)} perioden før`:`${ALL.length} spill`],['bars','li','Snitt per dag',dur(tot/N),delta(tot,was),bm>=1?`Mest ${near(bk).toLowerCase()}, ${dur(bm)}`:'Ingen spilling ennå'],['clk','or','Lengste økt',L?dur(L.m):'–',L&&LP?delta(L.m,LP.m):'',L?`${esc(L.n)}, ${near(Math.max(0,-until(key(L.s)))).toLowerCase()}`:'Ingen økter ennå'],['fire','bl','Dager på rad',st,st>1&&st===best?'<span class="d up">Rekord</span>':'',best?`Rekorden er ${best} ${best===1?'dag':'dager'}`:'Spill i dag for å starte']])+
  `<div class="r"><section>${chart('c:Spill',`Spilletid per ${unit()}`)}</section><section><h2>Når du spiller</h2>${donut(parts())}<div class="now">${G?`${ini(G.n,hueG(G.n))}<span class="el"><span class="m">Spiller nå</span><b class="el">${esc(G.n)}</b></span><span>${dur(nowMin())}</span>`:last?`${ini(last.n,hueG(last.n))}<span class="el"><span class="m">Sist spilt</span><b class="el">${esc(last.n)}</b></span><span class="m">${since(last.e)}</span>`:'<span class="m">Spillet du spiller, vises her.</span>'}</div></section></div>
  <section class="tb"><div class="t"><h2>Spillene dine</h2><button class="pill" data-do="sessions">Vis alle økter</button></div><div class="scroll"><table><thead><tr><th>Spill</th><th>${plab()}</th><th>Siste 14 dager</th><th>Sist spilt</th><th>Status</th></tr></thead><tbody>${ALL.map(n=>{const m=g.get(n)||0,h=hueG(n),d=cat14(n),k=-until(ls[n]),w=add(d.slice(7)),on=G?.n===n;return`<tr><td><div class="n">${ini(n,h)}<span class="el">${esc(n)}</span></div></td><td><div class="dt"><span class="tm">${m?dur(m):'–'}</span>${bar(tot?m/tot*100:0,h)}<span class="m">${tot?Math.round(m/tot*100):0} %</span></div></td><td><div class="dt">${spark(d,h)}${p14&&w?delta(w,add(d.slice(0,7))):''}</div></td><td class="m">${on?'Nå':near(k)}</td><td>${on?tag('Spiller nå','gr'):k<7?tag('Aktiv','bl'):tag('Pause','ga')}</td></tr>`}).join('')||'<tr><td colspan="5" class="m">Spill fra Steam, Epic, Xbox og Riot dukker opp her av seg selv.</td></tr>'}</tbody></table></div><p class="m s nb">Mangler et spill? Sett typen til «Spill» under <a href="#pc-tid">PC-tid</a>.</p></section>`];
},
'pc-tid'(){
  const N=len(),pv=prev(),tot=span(N-1,0),A=group(N-1,0,'','a'),L=rank(A).map(x=>x[0]),H=Object.keys(store.apps).filter(n=>catOf(n)===HIDE),p14=prev(7),show=all?[...L,...H]:L.slice(0,6),D=info?.disks?.[0];
  const card=(i,h,n,c)=>{const f=c?'c:'+c:'',m=c?span(N-1,0,f):tot,was=pv?span(2*per-1,per,f):0,b=c?rank(group(N-1,0,f,'a'))[0]:null;return[i,h,n,dur(m),delta(m,was),c?b?`${tot?Math.round(m/tot*100):0} % av tiden, mest ${esc(b[0])}`:'Ingenting ennå':was?`${dur(was)} perioden før`:`Snitt ${dur(tot/N)} per dag`]};
  return['PC-tid',`Du har brukt PC-en i ${dur(mins(0))} i dag`,seg(),
  kpi([card('pc','bl','På PC-en',''),card('pad','gr','Spill','Spill'),card('play','or','Video','Video'),card('ai','li','AI','AI')])+
  `<div class="r"><section>${chart('',`PC-tid per ${unit()}`)}</section><section><div class="t"><h2>PC-en nå</h2>${perf?'<button class="lnk" data-do="pcmore">Mer</button>':''}</div>${perf?line('Prosessor',perf.c+' %',perf.c)+line('Skjermkort',perf.g===null?'–':perf.g+' %',perf.g||0)+line('Minne',perf.r+' %'+(info?` av ${info.ram} GB`:''),perf.r)+(D?line('Disk '+D[0],nf(D[1])+' GB ledig',(1-D[1]/D[2])*100):''):empty(child?'Venter på de første tallene fra Windows …':'Slå på målingen for å se hvordan PC-en har det.')}${aiBox()}</section></div>
  <section class="tb"><div class="t"><h2>${all?'Alle programmer':'Mest brukt'}</h2><div class="ctl"><button class="lnk" data-do="how">Slik måles tiden</button>${all||L.length+H.length>6?`<button class="pill" data-do="all">${all?'Vis færre':'Vis alle programmer'}</button>`:''}</div></div><div class="scroll"><table><thead><tr><th>Program</th><th>${plab()}</th><th>Siste 14 dager</th><th>Type</th></tr></thead><tbody>${show.map(n=>{const m=A.get(n)||0,c=catOf(n),h=hueC(c),d=cat14(n),w=add(d.slice(7));return`<tr><td><div class="n">${ini(n,h)}<span class="el">${esc(n)}</span></div></td><td><div class="dt"><span class="tm">${m?dur(m):'–'}</span>${bar(tot?m/tot*100:0,h)}<span class="m">${tot?Math.round(m/tot*100):0} %</span></div></td><td><div class="dt">${spark(d,h)}${p14&&w?delta(w,add(d.slice(0,7))):''}</div></td><td><select class="st ${h}" data-app="${esc(n)}" aria-label="Type for ${esc(n)}">${[...CATS,HIDE].map(x=>`<option ${x===c?'selected':''}>${x}</option>`).join('')}</select></td></tr>`}).join('')||'<tr><td colspan="4" class="m">Ingen programmer ennå.</td></tr>'}</tbody></table></div><p class="m s nb">Feil type? Velg riktig, så rettes all statistikk. «${HIDE}» skjuler programmet og slutter å telle.</p></section>`];
},
snarveier(){
  const G=[...new Set(store.links.map(l=>l.g))].sort((a,b)=>!a-!b||a.localeCompare(b,'nb'));
  return['Snarveier','Åpne ett program, eller en hel gruppe med ett trykk','<button class="go" data-do="newlink">Ny snarvei</button>',G.map(g=>{const L=store.links.filter(l=>l.g===g);return`<section><div class="t"><h2>${esc(g||'Uten gruppe')}</h2>${g&&L.length>1?`<button class="pill" data-do="group" data-id="${esc(g)}">Åpne alle ${L.length}</button>`:''}</div><div class="apps">${L.map(l=>link(l,1)).join('')}</div></section>`}).join('')||`<section>${empty('Lag for eksempel gruppen «Spillkveld» med Steam, Discord og Spotify, så åpner du alt på én gang.')}</section>`];
}};

/* ---------- Tegning ---------- */
let timer;function say(t,undo){const m=$('msg');clearTimeout(timer);m.hidden=!t;m.firstElementChild.textContent=t;$('undo').hidden=!undo;if(undo)timer=setTimeout(()=>{undone=null;m.hidden=true},12e3)}
function status(){
  const on=!!child,s=$('stat'),t=demo?'Eksempeldata':on?(cur?cur.n:'Måler'):'Måling av';if(s.textContent!==t)s.textContent=t;s.classList.toggle('on',on);s.hidden=!demo&&!cur;
  const b=$('tb');b.hidden=false;
  if(desk?.fs){$('th').textContent=demo?'Ta appen i bruk':on?'Målingen er på':'Målingen er av';$('tp').textContent=demo?'Alt du ser nå, er eksempler.':on?own?'':'La appen stå åpen eller minimert.':'Verktøyene virker likevel.';b.textContent=demo?'Kom i gang':on?'Stopp måling':'Start måling'}
  else{$('th').textContent=inst==='installed'?'Appen er installert':'Få appen på PC-en';$('tp').textContent=inst==='available'?'Alt du ser nå, er eksempler.':inst==='installed'?'Åpne den for å se dine egne tall.':'Åpne siden i Claude-appen på PC-en, og velg «Install as app» i menyen.';b.textContent=inst==='installed'?'Åpne appen':'Installer appen';b.hidden=!(inst==='available'||inst==='installed')}
}
async function ownPanel(){
  $('ver').innerHTML=`<label class="s" style="background:none;padding:0;margin:0;min-height:44px"><input type="checkbox" id="login" style="width:20px;height:20px;accent-color:var(--dark)"> Start med Windows</label><button class="lnk" style="padding:0" data-do="news">Versjon ${esc(own.version)}</button>`;$('login').checked=await own.login();
}
function fresher(v){newV=v;let b=$('up');if(!b){b=document.createElement('button');b.id='up';b.className='go';b.dataset.do='update';$('top').append(b)}b.textContent=`Oppdater til ${v}`}
function draw(){
  status();const[t,s,c,h]=V[page](),a=document.activeElement,f=a?.dataset?.do&&$('main').contains(a)?`[data-do="${a.dataset.do}"][data-id="${CSS.escape(a.dataset.id||'')}"]`:a?.id&&$('view').contains(a)?'#'+a.id:'';
  $('head').innerHTML=`<div><h1>${esc(t)}</h1><p class="m">${esc(s)}</p></div><div class="ctl">${c}</div>`;$('view').innerHTML=h;
  if(!$('nav').children.length)$('nav').innerHTML=PAGES.map(([p,n,i])=>`<a href="#${p}">${ic(i)}${n}</a>`).join('');
  const q=night(),Q=q?store.links.filter(l=>l.g===q).slice(0,6):[],qh=Q.length?`<h3>${esc(q)}</h3>${Q.map(l=>`<button data-do="open" data-id="${l.id}">${esc(l.n)}</button>`).join('')}`:'';if($('quick').dataset.h!==qh){$('quick').dataset.h=qh;$('quick').innerHTML=qh}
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
function linkForm(g=''){
  const G=[...new Set(store.links.map(l=>l.g).filter(Boolean))];
  $('dlg').innerHTML=`<form id="lf"><h2>Ny snarvei</h2><label>Program, nettadresse eller mappe<input class="in" id="lu" list="sa" required placeholder="${start.length?'Skriv for eksempel Steam':'https:// eller C:\\Spill'}"><datalist id="sa">${start.map(a=>`<option value="${esc(a.n)}">`).join('')}</datalist></label><label>Navn, valgfritt<input class="in" id="ln" maxlength="40"></label><label>Gruppe, valgfritt<input class="in" id="lg" maxlength="30" value="${esc(g)}" list="gr" placeholder="For eksempel Spillkveld"><datalist id="gr">${G.map(g=>`<option value="${esc(g)}">`).join('')}</datalist></label><p id="le" class="s" role="alert" hidden></p><div class="end"><button type="button" class="pill" data-do="close">Avbryt</button><button class="go">Lagre</button></div></form>`;$('dlg').showModal();
  $('lf').onsubmit=e=>{e.preventDefault();let u=$('lu').value.trim(),n=$('ln').value.trim();const a=start.find(x=>x.n.toLowerCase()===u.toLowerCase());
    if(a){n||=a.n;u='app:'+a.id}else if(/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(u))u='https://'+u;
    if(!okUrl(u)||u.startsWith('app:')&&!a){$('le').hidden=false;$('le').textContent='Fant ikke det programmet. Velg fra lista, eller skriv en nettadresse eller en mappe som C:\\Spill.';return}
    n||=/^http/i.test(u)?new URL(u).hostname.replace(/^www\./,''):u.split('\\').filter(Boolean).pop();store.links.push({id:uid(),n,u,g:$('lg').value.trim()});save();$('dlg').close();draw()};
}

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
  per:id=>{per=+id;try{localStorage.setItem('altmulig-periode',per)}catch{}draw()},all:()=>{all=!all;draw()},
  sessions:()=>box('Spilløkter',sesList(store.sess.filter(x=>catOf(x.n)==='Spill'&&x.m>=1).reverse().slice(0,200))),
  pcmore:()=>box('PC-en nå',`${info?`<p class="m s">${esc(info.cpu)}. ${esc(info.gpu)}. På i ${info.up<48?info.up+' timer':Math.round(info.up/24)+' dager'}.</p>`:''}<h3>Bruker mest minne</h3>${perf.top.map(([n,m])=>line(n,m>=1024?nf(m/1024,1)+' GB':m+' MB',m/(perf.top[0][1]||1)*100)).join('')}<h3>Lagringsplass</h3>${(info?.disks||[]).map(([n,f,s])=>line(n+(f/s<.1?' er nesten full':''),nf(f)+' GB ledig',(1-f/s)*100)).join('')||empty('Leser diskene …')}`),
  ais:()=>box('AI-økter',`<p class="m s">Leses fra Claude Code og Codex på denne PC-en. Det bruker ingen AI og koster ingenting.</p><ul class="ls">${ais.slice(0,30).map(a=>`<li><span>${esc(a.w||'Uten mappe')}</span><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><span>${Date.now()-a.t<12e4?'Jobber nå':since(a.t)}</span></li>`).join('')}</ul>`),
  how:()=>box('Slik måles tiden',`<p class="m">Hvert femte sekund ser appen hvilket vindu du bruker. Er du borte i fem minutter, stopper klokka, bortsett fra i spill og video. YouTube, Twitch, ChatGPT og noen flere kjennes igjen på vindustittelen, men titlene lagres aldri. ${own?'Lukker du vinduet, fortsetter målingen fra ikonet ved klokka.':'Appen må være åpen eller minimert for å telle.'} Den leser ikke spillenes minne og endrer ingen spillfiler. Alt blir på denne PC-en.</p>${desk?.fs?'<button class="lnk" data-do="dir">Åpne mappen med dataene</button>':''}`),
  dellink:id=>drop('links',id,'snarveien'),
  open:id=>launch(store.links.find(l=>l.id===id)),group:openAll,newlink:id=>linkForm(id||''),close:()=>$('dlg').close(),
  dir:async()=>{try{await desk.fs.mkdir(DIR,{recursive:true});await desk.shell.openPath(DIR)}catch(e){say('Fikk ikke åpnet mappen: '+e.message)}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='login')own.login(t.checked).then(v=>t.checked=v).catch(x=>say('Fikk ikke endret oppstart: '+x.message));if(t.dataset.app!==undefined){store.apps[t.dataset.app]={c:t.value};save();draw()}});
$('undo').onclick=()=>{undone?.();undone=null;save();say('');draw()};
$('tb').onclick=async()=>{if(desk?.fs){if(child)return halt();if(loaded)store.off=false;if(loaded)save();return run()}
  try{const r=await desk.install[inst==='installed'?'open':'request']();if(r==='installed')inst=r;if(r==='failed')say('Installeringen lyktes ikke. Prøv igjen.')}catch(e){say('Det gikk ikke: '+e.message)}status()};
const route=()=>{const h=location.hash.slice(1),p=has(GAMLE,h)?GAMLE[h]:h;page=has(V,p)?p:'spill';draw();scrollTo(0,0);$('main').scrollTo(0,0)};addEventListener('hashchange',route);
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
