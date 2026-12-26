const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),ic=n=>`<svg class="i"><use href="#${n}"/></svg>`,p2=x=>String(x).padStart(2,'0'),has=Object.hasOwn;
const nf=(x,d=0)=>x.toLocaleString('nb-NO',{maximumFractionDigits:d}),fmt=(t,o)=>new Date(t).toLocaleDateString('nb-NO',o),SH={day:'numeric',month:'short'},add=a=>a.reduce((x,y)=>x+y,0),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const dur=m=>{m=Math.round(m);const h=Math.floor(m/60),q=m%60;return h?`${nf(h)} t${q&&h<100?` ${q} min`:''}`:`${q} min`};
const dayAt=k=>{const n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate()-k)},key=t=>{const d=new Date(t);return`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`},from=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)},until=s=>Math.round((from(s)-dayAt(0))/864e5);
const PER=[[7,'Siste 7 dager'],[30,'Siste 30 dager'],[365,'Siste år'],[0,'Totalt']],WD=['man','tir','ons','tor','fre','lør','søn'],CATS=['Spill','Video','Nett','AI','Prat','Musikk','Lage','Annet'],HIDE='Ikke mål';
const PAGES=[['oversikt','Oversikt','layout-grid'],['spill','Spill','gamepad-2'],['pc-tid','PC-tid','monitor'],['okter','Økter','history'],['samlekort','Samlekort','layers'],['snarveier','Snarveier','zap'],['innstillinger','Innstillinger','settings']],GAMLE={hjem:'oversikt',tidsbruk:'pc-tid',pc:'oversikt',ai:'oversikt'};

/* ---------- Data. days[dato] = {a:{program: minutter}, h:[minutter per time], ai:[økt-id]} ---------- */
const fresh=()=>({v:1,days:{},sess:[],apps:{},links:[],hide:[],off:false,imported:false});
function sample(){
  let q=11;const r=()=>(q=q*16807%2147483647)/2147483647,s=fresh(),A=[['Minecraft','Spill',62],['Counter-Strike 2','Spill',48],['Valheim','Spill',30],['YouTube','Video',46],['Google Chrome','Nett',42],['Claude','AI',28],['ChatGPT','AI',19],['Discord','Prat',24],['Spotify','Musikk',8],['Visual Studio Code','Lage',17]];
  for(const[n,c]of A)s.apps[n]={c};
  for(let k=399;k>=0;k--){const d=dayAt(k),w=[0,5,6].includes(d.getDay())?1.35:.85,x={a:{},h:Array(24).fill(0),ai:[]};
    A.forEach(([n,,m],i)=>{if(r()<.3)return;const v=Math.round(m*w*(.35+1.3*r())*(1.05+.5*Math.sin(k/29+i*1.7)));x.a[n]=v;let h=k?12+Math.floor(r()*10):new Date().getHours();for(let z=v,c=0;z>0&&c<24;c++){const q=Math.max(0,Math.min(z,58-x.h[h]));x.h[h]+=q;z-=q;h=k?(h+1)%24:h&&h-1}});
    for(let i=0;i<r()*7;i++)x.ai.push((r()<.65?'c':'x')+k+i);s.days[key(d)]=x}
  for(let k=399;k>=0;k--){const x=s.days[key(dayAt(k))];let h=+dayAt(k)+(9+r()*10)*36e5;for(const n in x.a)if(s.apps[n].c==='Spill'){const m=x.a[n];if(h+m*6e4<Date.now()||k)s.sess.push({n,s:h,e:h+m*6e4,m});h+=(m+25)*6e4}}
  s.links=[['Steam','app:steam','Spillkveld'],['Discord','app:discord','Spillkveld'],['Spotify','app:spotify','Spillkveld'],['YouTube','https://www.youtube.com/',''],['Claude','https://claude.ai/','AI'],['ChatGPT','https://chatgpt.com/','AI']].map(([n,u,g])=>({id:uid(),n,u,g}));
  return s;
}
let own=null,newV='';
let store=sample(),demo=true,desk=null,inst=null,child=null,starting=false,loaded=false,note='';
let page='oversikt',per=7,grain='',game='',shown=30,all=false,auto=false,undone=null;
let cur=null,last=0,perf=null,info=null,start=[],ais=[];
function demoLive(){cur={n:'Minecraft',s:Date.now()-47*6e4};perf={c:34,g:71,r:58,top:[['Minecraft',6200],['Google Chrome',2900],['Discord',610],['Claude',540],['Spotify',320]]};
  info={cpu:'Eksempel-prosessor',gpu:'Eksempel-skjermkort',ram:32,up:26,disks:[['C:',212,931],['D:',1240,1863]]};ais=[{a:'c',id:'1',t:Date.now()-2e4,w:'Mitt spill'},{a:'x',id:'2',t:Date.now()-26e5,w:'Nettside'},{a:'c',id:'3',t:Date.now()-9e6,w:'Mitt spill'}]}
if(location.protocol==='app:'){store=fresh();demo=false}else{demoLive();store.sess.push({n:'Minecraft',s:Date.now()-47*6e4,e:Date.now(),m:47})}
try{const v=localStorage.getItem('altmulig-periode'),p=+v;if(v!==null&&PER.some(x=>x[0]===p))per=p}catch{}

/* ---------- Hvilket program er dette? ---------- */
const GAMES={'fortniteclient-win64-shipping':'Fortnite',cs2:'Counter-Strike 2',rocketleague:'Rocket League','valorant-win64-shipping':'VALORANT','league of legends':'League of Legends','minecraft.windows':'Minecraft',robloxplayerbeta:'Roblox',gta5:'Grand Theft Auto V',gta5_enhanced:'Grand Theft Auto V',r5apex:'Apex Legends',r5apex_dx12:'Apex Legends',overwatch:'Overwatch 2',wow:'World of Warcraft',cod:'Call of Duty',dota2:'Dota 2',genshinimpact:'Genshin Impact','osu!':'osu!',starrail:'Honkai: Star Rail',zenlesszonezero:'Zenless Zone Zero',bh3:'Honkai Impact 3rd',yuanshen:'Genshin Impact','diablo iv':'Diablo IV',hearthstone:'Hearthstone',sc2:'StarCraft II',sc2_x64:'StarCraft II',wowclassic:'World of Warcraft',escapefromtarkov:'Escape from Tarkov',rdr2:'Red Dead Redemption 2','wuthering waves':'Wuthering Waves'};
const NAVN={'Star Rail Games':'Honkai: Star Rail','ZenlessZoneZero Game':'Zenless Zone Zero'}; // navn eldre utgaver brukte
const KIND={Nett:/^(chrome|msedge|firefox|brave|opera|opera_gx|vivaldi|arc|zen)$/,Prat:/^(discord|teams|ms-teams|slack|telegram|whatsapp.*|signal|zoom|skype|ts3client.*|teamspeak)$/,Musikk:/^(spotify|applemusic|tidal|itunes)$/,AI:/^(claude|chatgpt.*|codex|ollama.*|lm studio|cursor)$/,Video:/^(vlc|mpc-hc.*|netflix|plex.*|mpv)$/,Lage:/^(code|devenv|rider.*|idea64|blender|unity|unrealeditor|photoshop|gimp.*|figma|obs64|openshot.*|godot.*|windowsterminal|powershell|pwsh|audacity|resolve|winword|excel|powerpnt|notepad.*)$/};
const TAGS={YouTube:'Video',Twitch:'Video',Netflix:'Video',ChatGPT:'AI',Claude:'AI',Gemini:'AI',Reddit:'Nett',Minecraft:'Spill'};
const NOT=/^(launcher|directxredist|epic online services|riot client|steamworks shared|steamvr|wallpaper_engine|aseprite|soundpad|blender|obs studio|krita|voicemod|lossless scaling|3dmark.*|rpg maker.*|godot engine|unrealengine|ue_[\d.]+)$/i,FOLD=/\\(?:steamapps\\common|epic games|xboxgames|riot games|gog galaxy\\games|gog games|ubisoft game launcher\\games|ea games|origin games|hoyoplay\\games|amazon games\\library|battlestategames|wegame\\apps)\\([^\\]+)\\/i;
const SKIP=/^(|idle|lockapp|logonui|searchhost|startmenuexperiencehost|shellexperiencehost|textinputhost|screenclippinghost)$/;
const HJELP=/easyanticheat|battleye|beservice|crash(report|pad|handler|sender|dump)|unins|setup|redist|^vc_|dxsetup/; // hjelpeprogrammer som ligger i spillmappene
const KJENT=new Set; // programfiler som Windows selv har registrert som spill
function who(m){
  const k=(m.n||'').toLowerCase();if(SKIP.test(k))return null;
  if(m.t)return[m.t,TAGS[m.t]||'Annet'];if(has(GAMES,k))return[GAMES[k],'Spill'];
  const kj=Object.keys(KIND).find(c=>KIND[c].test(k)),p=m.p||'',f=FOLD.exec(p);if(f&&!kj&&!NOT.test(f[1])&&!HJELP.test(k))return[f[1],'Spill'];
  const i=/\\itch\\apps\\([^\\]+)\\/i.exec(p);if(i&&!HJELP.test(k))return[i[1].replace(/-/g,' ').replace(/(^| )\S/g,x=>x.toUpperCase()),'Spill'];
  const u=/\\([^\\]+?)(?: games?)?\\[^\\]+\\binaries\\win(?:64|gdk)\\[^\\]+-shipping\.exe$/i.exec(p);if(u&&!kj)return[u[1],'Spill']; // spill laget med Unreal
  if(k==='explorer')return['Filutforsker','Annet'];if(k==='applicationframehost')return['Windows-app','Annet'];
  const c=kj||(KJENT.has((m.p||'').toLowerCase())?'Spill':'Annet'),d=(m.d||'').trim();return[(d&&d.length<50?d:m.n),c];
}
const catOf=n=>has(store.apps,n)?store.apps[n].c:'Annet';
const day=(t=Date.now())=>store.days[key(t)]||={a:{},h:Array(24).fill(0),ai:[]};
const GAP=6e5; // er du borte fra spillet lenger enn dette, blir det en ny økt
const AWAY=()=>(store.away||5)*60; // så mange sekunder uten mus og tastatur før vi regner deg som borte
// Et program som tar hele prosessoren, kan holde målingen tilbake i minutter. Er det samme foran før og etter, telles hele tiden PC-en var våken (m.b, sekunder uten dvale), ellers høyst 12 sekunder.
const HULL=300;let forrige=null;
function seen(m,now=Date.now()){
  const f=last?forrige:null,vent=last?now-last:0;last=now;forrige=null;const w=who(m);if(!w){cur=null;return}
  const[n,c]=w;if(!has(store.apps,n))store.apps[n]={c};else if(c==='Spill'&&store.apps[n].c==='Annet'&&!store.apps[n].u){store.apps[n].c=c;dirty=true}if(m.p&&!m.t&&store.apps[n].p!==m.p)store.apps[n].p=m.p;const k=catOf(n);if(k===HIDE){cur=null;return}
  if(m.i>=(k==='Spill'?1e9:k==='Video'?7200:AWAY())){cur=null;return}
  forrige={n,b:+m.b||0};const v=f?.n===n&&f.b&&forrige.b>f.b?forrige.b-f.b:0,dt=(v>0&&v<=HULL?v*1e3:Math.min(vent,12e3))/6e4;
  if(cur?.n!==n)cur={n,s:now};if(!dt)return;
  for(let t=now,igjen=dt;igjen>1e-9;){const h=new Date(t).setMinutes(0,0,0),del=Math.min(igjen,(t-h)/6e4||60),d=day(t-1);d.a[n]=(has(d.a,n)?d.a[n]:0)+del;const i=new Date(t-1).getHours(),e=(d.t||={})[n]||={};d.h[i]+=del;e[i]=(e[i]||0)+del;igjen-=del;t-=del*6e4}dirty=true;
  if(k==='Spill'){const o=store.sess.findLast(x=>x.n===n);if(o&&now-o.e<GAP){o.e=now;o.m+=dt}else store.sess.push({n,s:now-dt*6e4,e:now,m:dt})}
}

/* ---------- Lagring på PC-en ---------- */
const OLD='~/AppData/Local/AltMulig/data.json';let DIR='~/AppData/Local/AltMulig',FILE=OLD;let saving=Promise.resolve(),lastSave=0,dirty=false;
const gone=e=>e.message.startsWith('ENOENT');
// Sikkerhetskopier: data-kopi.json ved hver oppstart, og én for hver ukedag. En kopi byttes aldri ut med noe som har mindre målt tid.
const tolk=t=>{try{const d=JSON.parse(t);return d&&d.days&&typeof d.days==='object'&&!Array.isArray(d.days)?d:null}catch{return null}},lesFil=async f=>{try{return tolk(await desk.fs.readFile(f,'utf8'))}catch{return null}};
const tyngde=d=>add(Object.values(d.days).flatMap(x=>Object.values(x?.a||{})).filter(Number.isFinite)),KOPIER=['data-kopi',...Array.from({length:7},(_,i)=>'data-kopi-'+i)].map(n=>`/${n}.json`);
let kopiert='';
async function kopier(d){kopiert=key(Date.now());for(const f of[KOPIER[0],KOPIER[1+new Date().getDay()]]){const g=await lesFil(DIR+f);if(g&&tyngde(g)>tyngde(d)+1)continue;await desk.fs.copyFile(FILE,DIR+f).catch(console.warn)}}
async function finnKopi(){ // den kopien som går lengst fram i tid, og så den med mest målt
  const F=[...KOPIER];if(own){const[a,b]=own.version.split('.').map(Number);for(let m=b;m>=0;m--)for(let p=0;p<16;p++)F.push(`/data-for-${a}.${m}.${p}.json`)}
  const L=(await Promise.all(F.map(f=>lesFil(DIR+f)))).filter(d=>d&&tyngde(d)>0).map(d=>({d,dag:Object.keys(d.days).sort().at(-1),m:tyngde(d)}));return L.sort((a,b)=>b.dag.localeCompare(a.dag)||b.m-a.m)[0];
}
async function load(){
  let t=null;try{t=await desk.fs.readFile(FILE,'utf8')}catch(e){if(!gone(e))throw e} // låst eller uten tilgang: run() prøver igjen
  let d=t===null?null:tolk(t),k=null;
  if(d)await kopier(d);
  else{
    if(t!==null)await desk.fs.copyFile(FILE,DIR+`/data-skadet-${Date.now()}.json`);
    k=await finnKopi();if(k){d=k.d;say(`Filen med dataene var ${t===null?'borte':'skadet'}. Hentet kopien fra ${fmt(from(k.dag),{day:'numeric',month:'long'})}.`)}
    else if(t!==null)say('Den lagrede filen var skadet. Den er tatt vare på, og appen startet på nytt.');
    else if(own)try{t=await desk.fs.readFile(OLD,'utf8');d=tolk(t);if(d)say('Tok med alt som var målt fra før.')}catch(e){if(!gone(e))throw e} // første gang: ta med data fra utgaven i Claude
  }
  const s={...fresh(),...d};for(const x of['sess','links','hide'])if(!Array.isArray(s[x]))s[x]=[];if(!s.apps||typeof s.apps!=='object')s.apps={};
  for(const g in NAVN){const n=NAVN[g];for(const k in s.days){const a=s.days[k]?.a;if(a&&has(a,g)){a[n]=(has(a,n)?a[n]:0)+a[g];delete a[g]}const t=s.days[k]?.t;if(t&&has(t,g)){const u=t[n]||={};for(const h in t[g])u[h]=(u[h]||0)+t[g][h];delete t[g]}}for(const x of s.sess)if(x?.n===g)x.n=n;if(has(s.apps,g)){s.apps[n]||=s.apps[g];delete s.apps[g]}}
  store=s;loaded=true;demo=false;look();cur=null;perf=null;info=null;ais=[];last=0;
  if(!store.imported)try{ // henter gamle spilløkter fra Spilldagbok én gang, uten å endre filen der
    const o=JSON.parse(await desk.fs.readFile('~/AppData/Local/Spilldagbok/okter.json','utf8'));let c=0;
    for(const x of o.sessions||[]){if(!x.n||!(x.m>0)||!x.s)continue;c++;store.sess.push({n:x.n,s:x.s,e:x.s+x.m*6e4,m:x.m});const d=day(x.s);d.a[x.n]=(has(d.a,x.n)?d.a[x.n]:0)+x.m;if(!has(store.apps,x.n))store.apps[x.n]={c:'Spill'};for(let q=0;q<x.m;q+=10)d.h[new Date(x.s+q*6e4).getHours()]+=Math.min(10,x.m-q)}
    store.sess.sort((a,b)=>a.s-b.s);store.imported=true;if(c)say(`Hentet ${c} ${c===1?'økt':'økter'} fra Spilldagbok.`)}catch(e){if(gone(e))store.imported=true;else console.warn(e)}
  save();
}
function save(){if(!loaded)return saving;dirty=false;lastSave=Date.now();return saving=saving.then(async()=>{await desk.fs.mkdir(DIR,{recursive:true});await desk.fs.writeFile(FILE+'.tmp',JSON.stringify(store,(k,v)=>typeof v==='number'?Math.round(v*100)/100:v),'utf8');await desk.fs.rename(FILE+'.tmp',FILE);if(kopiert!==key(Date.now()))await kopier(store)}).catch(e=>say('Klarte ikke å lagre: '+grunn(e)))}

/* ---------- Leser fra Windows. Skriptet bare leser, åpner ikke andre programmer og endrer ingenting. ---------- */
const PS=String.raw`$ErrorActionPreference='SilentlyContinue'; $u=New-Object Text.UTF8Encoding $false;
function Send($o){ [Console]::Out.WriteLine([Convert]::ToBase64String($u.GetBytes((ConvertTo-Json -Compress -Depth 5 -InputObject $o)))); [Console]::Out.Flush() }
$def='[DllImport(~user32.dll~)] static extern IntPtr GetForegroundWindow(); [DllImport(~user32.dll~)] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); [DllImport(~user32.dll~, CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n); [StructLayout(LayoutKind.Sequential)] struct LII { public uint cb; public uint t; } [DllImport(~user32.dll~)] static extern bool GetLastInputInfo(ref LII i); public static int Front(){ uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return (int)p; } public static string Title(){ StringBuilder s=new StringBuilder(512); GetWindowText(GetForegroundWindow(), s, 512); return s.ToString(); } [DllImport(~kernel32.dll~, CharSet=CharSet.Unicode)] static extern uint QueryDosDevice(string d, StringBuilder t, int n); [StructLayout(LayoutKind.Sequential)] struct PII { public IntPtr id; public ushort len; public ushort max; public IntPtr buf; } [DllImport(~ntdll.dll~)] static extern int NtQuerySystemInformation(int c, ref PII i, int n, IntPtr r); public static string PathOf(int id){ PII p=new PII(); p.id=(IntPtr)id; p.max=2080; p.buf=Marshal.AllocHGlobal(2080); try{ if(NtQuerySystemInformation(88, ref p, Marshal.SizeOf(p), IntPtr.Zero)!=0) return ~~; string s=Marshal.PtrToStringUni(p.buf, p.len/2); foreach(string d in Environment.GetLogicalDrives()){ string k=d.Substring(0,2); StringBuilder t=new StringBuilder(512); if(QueryDosDevice(k, t, 512)>0 && s.StartsWith(t.ToString()+~\\~, StringComparison.OrdinalIgnoreCase)) return k+s.Substring(t.Length); } return ~~; } finally { Marshal.FreeHGlobal(p.buf); } } [DllImport(~kernel32.dll~)] static extern bool QueryUnbiasedInterruptTime(out ulong t); public static double Awake(){ ulong t; return QueryUnbiasedInterruptTime(out t)?t/1e7:0; } public static int Idle(){ LII i=new LII(); i.cb=8; if(!GetLastInputInfo(ref i)) return 0; return (int)(unchecked((uint)Environment.TickCount-i.t)/1000); }'.Replace('~',[string][char]34);
try{ Add-Type -Namespace AltMulig -Name Win -UsingNamespace System.Text -MemberDefinition $def -ErrorAction Stop }catch{ Send @{k='e';m=[string]$_.Exception.Message} };
$names=@{}; $dirs=@{}; $i=-1;
while($true){ $i++;
 $id=0; $idle=0; $b=0; try{ $id=[AltMulig.Win]::Front(); $idle=[AltMulig.Win]::Idle(); $b=[Math]::Round([AltMulig.Win]::Awake(),1) }catch{}; $n=''; $x=$null; $tag='';
 if($id -gt 0){ $n=[string](Get-Process -Id $id).ProcessName; $key=[string]$id+$n; $x=$names[$key];
  if(-not $x){ $path=[string](Get-CimInstance Win32_Process -Filter ('ProcessId='+$id) -Property ProcessId,ExecutablePath).ExecutablePath; if(-not $path){ try{ $path=[AltMulig.Win]::PathOf($id) }catch{} }; $d=''; if($path){ $d=[string][Diagnostics.FileVersionInfo]::GetVersionInfo($path).FileDescription }; $x=@{p=$path;d=$d}; $names[$key]=$x };
  if($n -match '^javaw?$'){ if([AltMulig.Win]::Title() -match 'Minecraft'){$tag='Minecraft'} }
  elseif($n -match '^(chrome|msedge|firefox|brave|opera|vivaldi|arc|zen)$'){ if([AltMulig.Win]::Title() -match '(YouTube|Twitch|Netflix|ChatGPT|Claude|Gemini|Reddit)(?=( [-\u2013\u2014] [^-\u2013\u2014]*){1,2}$| (og|and) \d+|$)'){$tag=$Matches[1]} } };
 Send @{k='t';n=$n;p=[string]$x.p;d=[string]$x.d;t=$tag;i=$idle;b=$b};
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
 if($i -eq 0){ Send @{k='s';l=@(Get-StartApps | ForEach-Object { @{n=$_.Name;id=$_.AppID} })};
  $r='HKCU:\Software\Classes\Local Settings\Software\Microsoft\Windows\Shell\MuiCache'; $g=@(Get-ChildItem 'HKCU:\System\GameConfigStore\Children' | ForEach-Object { $_.GetValue('MatchedExeFullPath') } | Where-Object { $_ }); $q=$g + @((Get-Item $r).Property | ForEach-Object { $_ -replace '\.(FriendlyAppName|ApplicationCompany)$','' });
  $q+=@(Get-ChildItem 'HKCU:\Software\Cognosphere\HYP\*','HKCU:\Software\miHoYo\HYP\*' | ForEach-Object { $_.GetValue('GameInstallPath') } | Where-Object { $_ } | ForEach-Object { Get-ChildItem (Join-Path $_ '*.exe') } | ForEach-Object { $_.FullName });
  $q+=@(Get-ChildItem 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall' | ForEach-Object { [string]$_.GetValue('DisplayIcon') -replace ',-?\d+$','' -replace '\x22','' });
  Send @{k='p';g=$g;l=@($q | Where-Object { $_ -match '^[a-z]:\\.+\.exe$' } | Sort-Object -Unique | Where-Object { Test-Path -LiteralPath $_ })} };
 Start-Sleep -Seconds 5 }`.replace(/\n/g,' ');
function take(line){
  const m=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(line.replace(/[^A-Za-z0-9+/=]/g,'')),c=>c.charCodeAt()))),L=x=>Array.isArray(x)?x:x?[x]:[];
  if(m.k==='t')seen(m);
  else if(m.k==='f'){perf={c:+m.c,g:m.g===null?null:+m.g,r:+m.r,top:L(m.top).map(x=>[String(x.n),+x.m])};}
  else if(m.k==='i')info={cpu:m.cpu,gpu:m.gpu,ram:+m.ram,up:+m.up,disks:L(m.disks).map(d=>[d.n,+d.f,+d.s])};
  else if(m.k==='s')start=L(m.l).filter(x=>x.n&&x.id);
  else if(m.k==='a'){ais=L(m.l).sort((a,b)=>b.t-a.t);for(const x of ais){const d=day(x.t),id=x.a+x.id;if(!d.ai.includes(id)){d.ai.push(id);dirty=true}}}
  else if(m.k==='p'){L(m.g).forEach(p=>KJENT.add(String(p).toLowerCase()));for(const p of L(m.l)){ // spill som mangler ikon, fra Windows sine egne lister over installerte programmer
    const f=String(p).split('\\').pop().replace(/\.exe$/i,'');if(/unins|crash(report|pad|handler|sender|dump)|setup|install|launcher|helper|redist|report/i.test(f))continue;const w=who({n:f,p});if(w&&has(store.apps,w[0])&&!store.apps[w[0]].p){store.apps[w[0]].p=p;dirty=true}}}
  else if(m.k==='e')say('Tidsbruk kan ikke måles på denne PC-en: '+grunn(m.m));
  if(dirty&&Date.now()-lastSave>55e3)save();if(!document.hidden)soft();
}
async function run(){
  if(child||starting)return;starting=true;
  try{
    if(await desk.os.platform()!=='win32')throw Error('Appen virker foreløpig bare på Windows.');
    if(!loaded)await load();
    if(!store.off){
      const c=child=desk.childProcess.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',PS]);let buf='',err='';last=0;
      c.stdout.on('data',d=>{buf+=d;const L=buf.split('\n');buf=L.pop();for(const l of L)if(l.trim())try{take(l)}catch(e){say('Fikk ikke lest tallene fra Windows: '+grunn(e))}});
      c.stderr.on('data',d=>err=(err+d).slice(-300));
      const end=t=>{if(child!==c)return;child=null;cur=null;save();soft();if(own&&!store.off)setTimeout(run,1e4);else say('Målingen stoppet: '+grunn(t))};c.on('error',e=>end(e.message));c.on('exit',()=>end(err));
    }
    desk.tray.set({icon:icon(),iconIsTemplate:false,toolTip:store.off?'Målingen er av':'Måler tidsbruk',click:()=>desk.window.show()}).catch(()=>{});
  }catch(e){child=null;feilet=!loaded;say(e.message.startsWith('EPERM')?'Appen trenger tilgang for å lese tidsbruk og lagre på PC-en.':'Fikk ikke startet målingen, prøver igjen: '+grunn(e));if(!loaded&&own)setTimeout(run,1e4)}
  starting=false;draw();
}
function halt(){const c=child;child=null;cur=null;c?.kill().catch(()=>{});store.off=true;save();draw()}
function icon(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#1c1e21';x.beginPath();x.roundRect(8,8,240,240,56);x.fill();[[62,62,'#fff'],[136,62,'#9b9fa5'],[62,136,'#9b9fa5'],[136,136,'#fff']].forEach(([a,b,f])=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,58,58,14);x.fill()});return c.toDataURL('image/png')}

/* ---------- Regning ---------- */
const mins=(k,f='')=>{const d=store.days[key(dayAt(k))];if(!d)return 0;let s=0;for(const n in d.a){const c=catOf(n);if(c!==HIDE&&(!f||f==='c:'+c||f==='a:'+n))s+=d.a[n]}return s};
const span=(a,b,f)=>{let s=0;for(let k=a;k>=b;k--)s+=mins(k,f);return s};
function group(a,b,f,by){const o=new Map;for(let k=a;k>=b;k--){const d=store.days[key(dayAt(k))];if(d)for(const n in d.a){const c=catOf(n);if(c===HIDE||f&&f!=='c:'+c&&f!=='a:'+n)continue;const g=by==='c'?c:n;o.set(g,(o.get(g)||0)+d.a[n])}}return o}
const rank=m=>[...m].sort((a,b)=>b[1]-a[1]);
// Perioder og søyler
const len=()=>per||Math.max(7,age()+1),unitK=()=>age()<4?'t':age()<21?'d':'u';
const GRAIN={t:['Per time','time'],d:['Per dag','dag'],u:['Per uke','uke'],m:['Per måned','måned']};
const week=d=>{const t=new Date(d.getFullYear(),d.getMonth(),d.getDate()+3-(d.getDay()+6)%7),j=new Date(t.getFullYear(),0,4);return 1+Math.round(((t-j)/864e5-3+(j.getDay()+6)%7)/7)};
function buckets(g){
  const lim=(n,min,max)=>Math.max(min,Math.min(max,n)),now=dayAt(0),dow=(now.getDay()+6)%7;
  if(g==='d')return Array.from({length:lim(age()+1,7,14)},(_,i,n=lim(age()+1,7,14))=>{const k=n-1-i,d=dayAt(k);return{a:k,b:k,l:k?n>7?fmt(d,SH):WD[(d.getDay()+6)%7]:'i dag',full:k?fmt(d,{weekday:'long',day:'numeric',month:'long'}):'I dag'}});
  if(g==='u'){const n=lim(Math.ceil((age()+1)/7),5,12);return Array.from({length:n},(_,i)=>{const w=n-1-i,b=w?dow+1+(w-1)*7:0,a=dow+w*7,u=week(dayAt(b));return{a,b,l:'uke '+u,full:w?'Uke '+u:'Denne uka'}})}
  const n=lim(Math.ceil((age()+1)/30),5,12);return Array.from({length:n},(_,i)=>{const w=n-1-i,s=new Date(now.getFullYear(),now.getMonth()-w,1),e=w?new Date(now.getFullYear(),now.getMonth()-w+1,0):now,k=t=>Math.round((now-t)/864e5);return{a:k(s),b:k(e),l:fmt(s,{month:'short'}).replace('.',''),full:fmt(s,{month:'long',year:'numeric'})}});
}

// Forrige periode vises bare når det finnes målinger for hele den perioden.
const age=()=>{const f=Object.keys(store.days).sort()[0];return f?-until(f):-1},prev=(n=per)=>n>0&&age()>=2*n-1;
const plab=()=>PER.find(p=>p[0]===per)[1];
const CHUE={Spill:'gr',Video:'or',Nett:'bl',AI:'li',Prat:'tu',Musikk:'ro'},hueC=c=>CHUE[c]||'ga';
const streak=()=>{let k=mins(0,'c:Spill')>=1?0:1,n=0;while(mins(k,'c:Spill')>=1){n++;k++}let r=0,best=0;for(let i=age();i>=0;i--){r=mins(i,'c:Spill')>=1?r+1:0;best=Math.max(best,r)}return[n,best]};
const gameSess=()=>store.sess.filter(x=>catOf(x.n)==='Spill'&&x.m>=1);

/* ---------- Ikoner. Windows gir ikonet til programfilen, og det blir bare liggende i minnet. ---------- */
const ICO=new Map,GLYPH={Minecraft:['pickaxe','#4c9a3f'],'Counter-Strike 2':['crosshair','#e08a1e'],Valheim:['axe','#3f6fb5'],'Rocket League':['car-front','#2b7de0'],'Stardew Valley':['sprout','#7a5cc4'],'Hades II':['skull','#b8413a'],YouTube:['play','#d8392f'],Claude:['sparkles','#c96f4a'],ChatGPT:['sparkles','#2c9a7a'],Discord:['message-circle','#5865d8'],Spotify:['music','#2fa95a'],Steam:['gamepad-2','#34506e'],Filutforsker:['folder','#d99a2b']};
const TONE=['#4c7fd0','#8a63c8','#c7772c','#3f9a6c','#bd5277','#4d8f9d','#7d7d88'];
const farge=n=>TONE[[...n].reduce((a,x)=>(a*31+x.codePointAt())%9973,7)%TONE.length];
function ico(n,c=''){
  const p=has(store.apps,n)?store.apps[n].p:'';
  if(p&&own){if(!ICO.has(p)){ICO.set(p,'');desk.fs.readFile('ikon:'+p,'utf8').then(u=>{if(/^data:image\/png;base64,[\w+/=]+$/.test(u)){ICO.set(p,u);clearTimeout(ico.t);ico.t=setTimeout(soft,150)}}).catch(()=>{})}const u=ICO.get(p);if(u)return`<img class="app ${c}" src="${u}" alt="">`}
  const g=has(GLYPH,n)?GLYPH[n]:catOf(n)==='Spill'&&['gamepad-2','#59626f'],t=g?g[1]:farge(n);
  return`<i class="app ${c}" style="--t:${t}" aria-hidden="true">${g?ic(g[0]):esc([...n][0]?.toUpperCase())}</i>`;
}

/* ---------- Samlekort. Timene avgjør rammen, og samme tegning brukes på skjermen og i bildefilen. ---------- */
const RANG=[['Holo',250,'#6d5cf0',['#ffd1f0','#c9d6ff','#b8fff0','#fff6b8','#ffc6d9','#cdbdff']],['Gull',100,'#a8740c',['#fff0b8','#e2b23c','#fff3c4','#c98f1c']],['Sølv',50,'#5d6470',['#fff','#b4bbc6','#f6f8fa','#959ca8']],['Bronse',10,'#94542a',['#ffe0c8','#c07a48','#f6cdae','#9c5a2e']]];
const TOM=['På vei',0,'#85858e',['#e9e9ed','#d9d9df','#f1f1f4','#d3d3da']],rang=m=>RANG.find(r=>Math.round(m)>=r[1]*60)||TOM,over=m=>RANG.findLast(r=>Math.round(m)<r[1]*60);
function samling(){
  const T={};for(const k of Object.keys(store.days).sort())for(const n in store.days[k].a){const m=store.days[k].a[n];if(!(m>0)||catOf(n)!=='Spill')continue;const x=T[n]||={n,m:0,run:0,best:0,at:null,long:0},d=until(k);x.m+=m;if(m>=1){x.run=x.at===d-1?x.run+1:1;x.at=d;x.best=Math.max(x.best,x.run)}}
  for(const s of store.sess)if(has(T,s.n))T[s.n].long=Math.max(T[s.n].long,s.m);
  return Object.values(T).sort((a,b)=>b.m-a.m);
}
// Bilder lastes én gang og blir liggende i minnet. Siden tegnes på nytt når de er klare.
const BIL=new Map,bilde=(k,hent)=>{if(!BIL.has(k)){BIL.set(k,null);Promise.resolve(hent()).then(u=>{if(!/^data:image\/(png|x-icon|svg\+xml)[;,]/.test(u))return;const i=new Image;i.onload=()=>{BIL.set(k,i);clearTimeout(ico.t);ico.t=setTimeout(soft,150)};i.src=u}).catch(()=>{})}return BIL.get(k)};
const motiv=n=>{
  const p=own&&has(store.apps,n)?store.apps[n].p:'',i=p&&bilde('stor:'+p,()=>desk.fs.readFile('storikon:'+p));if(i)return[i,1];
  const l=p&&bilde('liten:'+p,()=>desk.fs.readFile('ikon:'+p));if(l)return[l,2];
  const g=has(GLYPH,n)?GLYPH[n][0]:'gamepad-2';if(g){const s=bilde('tegn:'+g,()=>`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${$(g).innerHTML}</svg>`)}`);return[s,0]}
  return[null,0]};
const kdur=m=>{m=Math.round(m);const h=Math.floor(m/60);return h?`${h} t ${p2(m%60)}`:`${m} min`},rund=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
function tegn(x,W){
  const H=Math.round(W*1.42),[r,,rc,F]=rang(x.m),e=document.createElement('canvas'),c=e.getContext('2d'),k=W/250,p=W*.04,iw=W-2*p,top=38*k,ay=p+top,[img,ekte]=motiv(x.n),vei=r==='På vei',tone=(has(GLYPH,x.n)&&GLYPH[x.n][1])||farge(x.n);
  const grad=(g,L)=>{L.forEach((q,i)=>g.addColorStop(i/(L.length-1),q));return g},mix=(a,b='#fff')=>`color-mix(in srgb,${vei?'#8b8b98':tone} ${a}%,${b})`,txt=(s,X,Y,size,col,w=600,al='left',max=1e4)=>{c.font=`${w} ${size*k}px Geist,"Segoe UI",sans-serif`;c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';if(c.measureText(s).width>max){while(s&&c.measureText(s+'…').width>max)s=s.slice(0,-1);s=s.trimEnd()+'…'}c.fillText(s,X,Y)};
  e.width=W;e.height=H;c.letterSpacing=`${-.2*k}px`;rund(c,0,0,W,H,W*.07);c.fillStyle=grad(c.createLinearGradient(0,0,W,H),F);c.fill();c.save();rund(c,p,p,iw,H-2*p,W*.045);c.clip();c.fillStyle='#fff';c.fillRect(p,p,iw,H);
  c.save();c.beginPath();c.rect(p,ay,iw,iw);c.clip();const X=p+iw/2,Y=ay+iw/2,g=c.createRadialGradient(X,ay+iw*.46,0,X,ay+iw*.46,iw*.8);g.addColorStop(0,mix(35));g.addColorStop(.5,mix(92));g.addColorStop(1,mix(48,'#0c0c18'));c.fillStyle=g;c.fillRect(p,ay,iw,iw);
  c.fillStyle='#ffffff21';for(let i=0;i<24;i++){const a=i*Math.PI/12,b=a+Math.PI/24;c.beginPath();c.moveTo(X,Y);c.lineTo(X+Math.cos(a)*W*1.5,Y+Math.sin(a)*W*1.5);c.lineTo(X+Math.cos(b)*W*1.5,Y+Math.sin(b)*W*1.5);c.fill()}
  if(r==='Holo'){c.globalAlpha=.62;c.globalCompositeOperation='color-dodge';c.fillStyle=grad(c.createLinearGradient(p,ay,p+iw,ay+iw),['#ff7ad9','#7a9bff','#6bffe0','#fff27a','#ff8ab0']);c.fillRect(p,ay,iw,iw);c.globalCompositeOperation='source-over';c.fillStyle='#fff';for(let i=0;i<26;i++){const q=p+(i*.618%1)*iw,t=ay+(i*.7549%1)*iw,z=(1.5+i%4)*k;c.globalAlpha=.35+i%3*.25;c.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,l=j%2?z*.7:z*2;c.lineTo(q+Math.cos(a)*l,t+Math.sin(a)*l)}c.fill()}c.globalAlpha=1}
  c.shadowColor='#00000055';c.shadowOffsetY=6*k;c.shadowBlur=ekte?14*k:0;if(img){const S=iw*[.62,.54,.34][ekte];c.globalAlpha=vei?.75:1;c.imageSmoothingQuality='high';c.drawImage(img,X-S/2,Y-S/2,S,S)}c.restore();
  const l=p+11*k,R=W-l;c.font=`600 ${11.5*k}px Geist,"Segoe UI",sans-serif`;const rw=c.measureText(r).width;txt(r,R,p+top/2+k,11.5,rc,600,'right');txt(x.n,l,p+top/2+k,14.5,'#1b1b1f',600,'left',R-l-rw-8*k);
  const fy=ay+iw,fh=H-p-fy,D=[[Math.round(x.m)<60?`${Math.round(x.m)} min`:`${nf(Math.floor(Math.round(x.m)/60))} t`,'spilt'],[String(x.best),x.best===1?'dag på rad':'dager på rad'],[x.long?kdur(x.long):'–','lengste økt']];
  const w=D.map(([a,b])=>{c.font=`600 ${17*k}px Geist,"Segoe UI",sans-serif`;const q=c.measureText(a).width;c.font=`400 ${11*k}px Geist,"Segoe UI",sans-serif`;return Math.max(q,c.measureText(b).width)}),gap=(R-l-add(w))/2;let q=l;D.forEach(([a,b],i)=>{txt(a,q,fy+fh/2-7*k,17,'#1b1b1f');txt(b,q,fy+fh/2+11*k,11,'#74747d',400);q+=w[i]+gap});c.restore();
  e.setAttribute('role','img');e.setAttribute('aria-label',vei?`${x.n}, på vei til bronse, ${dur(600-Math.round(x.m))} igjen`:`${x.n}, ${r}, ${nf(Math.floor(Math.round(x.m)/60))} timer spilt, ${x.best} ${x.best===1?'dag':'dager'} på rad, lengste økt ${x.long?dur(x.long):'ukjent'}`);return e;
}
// Et kort tegnes bare på nytt når noe på det er endret. Kortene ligger ferdige i KORT og settes inn etter hver tegning av siden.
const KORT=new Map;let skrift=false,valgt='';
const kort=(x,stor,v='')=>{const id=(stor?'S':'L')+v+x.n,[i]=motiv(x.n),s=[Math.floor(x.m),x.best,Math.round(x.long),i?.src.length,skrift].join();if(KORT.get(id)?.s!==s)KORT.set(id,{s,e:tegn(x,stor?966:480)});return`<span class="kort" data-kort="${esc(id)}"></span>`};
const settInn=()=>document.querySelectorAll('[data-kort]').forEach(e=>e.append(KORT.get(e.dataset.kort).e));

/* ---------- Byggeklosser ---------- */
const empty=t=>`<p class="m empty">${t}</p>`;
const delta=(a,b)=>{if(!(b>0))return'';const p=Math.round((a/b-1)*100);return`<span class="d ${p>0?'up':''}">${p>0?'+':p<0?'−':''}${nf(Math.abs(p))} %</span>`};
const curve=p=>p.map(([x,y],i)=>{if(!i)return`M${x} ${y}`;const[a,b]=p[i-1],m=(x-a)*.42;return`C${a+m} ${b} ${x-m} ${y} ${x} ${y}`}).join('');
const tag=(t,h)=>`<span class="st ${h}">${t}</span>`,bar=p=>`<u class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></u>`;
const line=(n,v,p,s=null)=>`<div class="pr"><div><b class="el">${esc(n)}</b><b>${esc(v)}</b></div>${s?`<div class="m"><span class="el">${esc(s[0])}</span><span>${esc(s[1])}</span></div>`:''}${bar(p)}</div>`;
const kpi=a=>`<div class="kp">${a.map(([i,h,n,v,d,f])=>`<div><h3><i class="${h}">${ic(i)}</i>${n}</h3><div class="v"><b>${v}</b>${d}</div><p class="el">${f}</p></div>`).join('')}</div>`;
const sel=(id,v,o,l,i='')=>`<span class="bt sel">${i&&ic(i)}<select id="${id}" aria-label="${l}">${o.map(([k,n])=>`<option value="${k}" ${String(k)===String(v)?'selected':''}>${n}</option>`).join('')}</select>${ic('chevron-down')}</span>`;
const two=(a,b)=>`<div class="r"><section>${a}</section><section>${b}</section></div>`;
const hdr=(t,s,x='')=>`<div class="t"><div><h2>${t}</h2>${s?`<p class="m">${s}</p>`:''}</div>${x}</div>`;
const table=(H,R,none)=>`<div class="scroll"><table><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${H.length}" class="m">${none}</td></tr>`}</tbody></table></div>`;
const name=n=>`<div class="n">${ico(n)}<b class="el">${esc(n)}</b></div>`;
// B er [{l,full,m,no}], der m er minutter og no betyr at målingen ikke hadde startet. was er navnet på punktet foran.
function plot(B,was,extra=''){
  const n=B.length,top=Math.max(20,...B.map(b=>b.m)),st=[10,20,30,60,120,180,300,600,1200,3000,6000].find(s=>top/s<=3.4)||12000,Y=Math.ceil(top/st)*st,x=i=>i/(n-1)*100,y=m=>100-m/Y*100,P=B.map((b,i)=>[x(i),y(b.m)]).filter((_,i)=>!B[i].no),w=$('main').clientWidth||900,ev=Math.max(1,Math.ceil(n/((w>940?w-460:w-110)/70))),hel=B.some(b=>b.l==='');
  return`<div id="plot">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${Y<=60?i*st+' min':nf(i*st/60,1)+' t'}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${curve(P)}L100 100L${P[0][0]} 100Z" fill="url(#fade)"/><path class="c" d="${curve(P)}"/></svg>
  ${B.map((b,i)=>`<div class="col ${b.no?'no':P.length<2?'one':''}" tabindex="0" role="img" style="left:${x(i)}%;width:${100/(n-1)}%" data-tip="${esc(b.full+(b.no?'\nIkke målt':'\nBrukt\t'+dur(b.m))+(i&&was&&!B[i-1].no?`\n${was}\t${dur(B[i-1].m)}`:''))}"><u style="top:${y(b.m)}%"></u>${b.l===''||!hel&&(n-1-i)%ev?'':`<s>${b.l}</s>`}</div>`).join('')}${extra}</div>`;
}
function chart(f,title){
  const ny=age()<4,g=grain==='t'&&!ny?unitK():grain||unitK(),velg=sel('grain',g,Object.entries(GRAIN).filter(([k])=>k!=='t'||ny).map(([k,v])=>[k,v[0]]),'Vis grafen');if(g==='t')return hdr(title,'Time for time de første dagene',velg)+timeplott(f);
  const first=Math.max(0,age()),B=buckets(g).map(b=>({...b,m:span(b.a,b.b,f),no:b.b>first})),u=GRAIN[g][1];
  return hdr(title,B[0].no?`Målt siden ${fmt(dayAt(first),SH)}`:`Per ${u}, siste ${B.length} ${{d:'dager',u:'uker',m:'måneder'}[g]}`,velg)+plot(B,{d:'Dagen før',u:'Uka før',m:'Måneden før'}[g]);
}
const klok=t=>{const d=new Date(t);return p2(d.getHours())+'.'+p2(d.getMinutes())};
const since=t=>{const m=(Date.now()-t)/6e4;return m<1?'nå':m<1440?dur(m)+' siden':fmt(t,SH)};
const near=k=>k<=0?'I dag':k===1?'I går':fmt(dayAt(k),SH),nearT=t=>near(-until(key(t)));
const playing=()=>cur&&catOf(cur.n)==='Spill'?cur:null;
const nowMin=()=>{const o=store.sess.findLast(x=>x.n===cur.n);return!demo&&o&&Date.now()-o.e<GAP?o.m:(Date.now()-cur.s)/6e4};
const night=()=>[...new Set(store.links.map(l=>l.g))].find(g=>/spill/i.test(g));
const period=()=>sel('per',per,PER,'Periode','calendar');
const nightBtn=()=>{const q=night();return q?`<button class="bt bk" data-do="group" data-id="${esc(q)}">${ic('play')}Start ${esc(q.toLowerCase())}</button>`:`<button class="bt bk" data-do="newlink" data-id="Spillkveld">${ic('play')}Sett opp spillkveld</button>`};
const nowBox=()=>{const G=playing(),l=gameSess().at(-1);return G?`<div class="now">${ico(G.n)}<div><span class="m">Spiller nå</span><b class="el">${esc(G.n)}</b></div><span class="m">${dur(nowMin())}</span></div>`:l?`<div class="now">${ico(l.n)}<div><span class="m">Sist spilt</span><b class="el">${esc(l.n)}</b></div><span class="m">${since(l.e)}</span></div>`:''};
const aiBox=()=>{const a=ais[0];return a?`<button class="now" data-do="ais">${ico(a.a==='c'?'Claude':'ChatGPT')}<div><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><b class="el">${esc(a.w||'Uten mappe')}</b></div>${Date.now()-a.t<12e4?tag('Jobber nå','gr'):`<span class="m">${since(a.t)}</span>`}</button>`:''};
const pcNow=()=>{const D=info?.disks?.[0];return hdr('PC-en nå',info?`På i ${info.up<48?info.up+' timer':Math.round(info.up/24)+' dager'}`:'',perf?'<button class="bt" data-do="pcmore">Mer</button>':'')+(perf?line('Prosessor',perf.c+' %',perf.c)+line('Skjermkort',perf.g===null?'–':perf.g+' %',perf.g||0)+line('Minne',perf.r+' %',perf.r)+(D?line('Disk '+D[0],nf(D[1])+' GB ledig',(1-D[1]/D[2])*100):''):empty(child?'Venter på de første tallene fra Windows …':'Vises når målingen er på.'))+aiBox()};
const sesRows=S=>{const G=playing();return S.map(x=>{const on=G?.n===x.n&&Date.now()-x.e<GAP&&x===S[0];return[name(x.n),nearT(x.s),`kl. ${klok(x.s)}${on?'':'–'+klok(x.e)}`,dur(x.m),on?tag('Spiller nå','gr'):tag('Ferdig','ga')]})},SH5=['Spill','Dag','Tidspunkt','Varighet','Status'],NOSES='Spill fra Steam, Epic, Xbox og Riot dukker opp her av seg selv.';
const typ=n=>{const c=catOf(n);return`<select class="st ${hueC(c)}" data-app="${esc(n)}" aria-label="Type for ${esc(n)}">${[...CATS,HIDE].map(x=>`<option ${x===c?'selected':''}>${x}</option>`).join('')}</select>`};
const box=(t,h)=>{$('dlg').innerHTML=`<div class="f"><h2>${t}</h2><div class="sc" tabindex="0">${h}</div><div class="end"><button class="bt bk" data-do="close">Lukk</button></div></div>`;if(!$('dlg').open)$('dlg').showModal()};
const share=(m,t)=>`<div class="dt">${bar(t?m/t*100:0)}<span class="m">${t?Math.round(m/t*100):0} %</span></div>`;

/* ---------- Sidene: [tittel, undertittel, knapper, innhold] ---------- */
const V={
oversikt(){
  const t=mins(0),y=mins(1),g=mins(0,'c:Spill'),a=mins(0,'c:AI'),[st,best]=streak(),h=new Date().getHours(),A=group(0,0,'','a'),yes=(m,b)=>age()<1?'Første dagen med måling':`${dur(b)} i går`;
  const H=hver(0),f=Math.max(0,Math.min(H.findIndex(x=>x>0),h-5)),B=Array.from({length:24},(_,i)=>({l:p2(i),full:`Kl. ${p2(i)}–${p2((i+1)%24)}`,m:H[i]})).slice(f,Math.max(h,f+5)+1),X=t=>Math.max(0,Math.min(100,((t-dayAt(0))/36e5-f)/(B.length-1)*100));
  const lane=gameSess().filter(x=>x.e>+dayAt(0)+f*36e5).map(x=>{const q=Math.min(97,X(x.s)),w=Math.max(3,X(x.e)-q);return`<div class="lane" style="left:${q}%;width:${w}%">${ico(x.n)}<span class="el">${esc(x.n)}</span></div>`}).join('');
  return['Oversikt',fmt(Date.now(),{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase()),nightBtn(),
  kpi([['monitor','bl','På PC-en i dag',dur(t),'',yes(t,y)],['gamepad-2','gr','Spilt i dag',dur(g),'',yes(g,mins(1,'c:Spill'))],['sparkles','li','AI i dag',dur(a),'',yes(a,mins(1,'c:AI'))],['flame','or','Dager på rad',st,st>1&&st===best?'<span class="d up">Rekord</span>':'',best?`Rekorden er ${best} ${best===1?'dag':'dager'}`:'Teller dager med spill']])+
  two(hdr('Dagen din',t>=1?`Du startet rundt kl. ${p2(Math.max(0,H.findIndex(x=>x>0)))}`:'Tid på PC-en, time for time')+plot(B,'',lane),pcNow())+
  `<section class="tb">${hdr('Mest brukt i dag','','<a class="bt" href="#pc-tid">Vis mer</a>')}${table(['Program','I dag','Andel','Type'],rank(A).slice(0,6).map(([n,m])=>[name(n),dur(m),share(m,t),tag(catOf(n),hueC(catOf(n)))]),'Programmene du bruker, vises her.')}</section>`];
},
spill(){
  const S=gameSess(),N=len(),g=group(N-1,0,'c:Spill','a'),tot=span(N-1,0,'c:Spill'),pv=prev(),was=pv?span(2*per-1,per,'c:Spill'):0,today=mins(0,'c:Spill'),G=playing();
  const inn=(a,b)=>S.filter(x=>x.s>=+dayAt(a)&&(b<0||x.s<+dayAt(b))),I=inn(N-1,-1),long=l=>l.reduce((m,x)=>!m||x.m>m.m?x:m,null),L=long(I),LP=pv?long(inn(2*per-1,per-1)):null;let bk=0,bm=0;for(let k=N-1;k>=0;k--){const m=mins(k,'c:Spill');if(m>=bm){bm=m;bk=k}}
  const[st,best]=streak(),ls={},tm={};for(const k in store.days)for(const n in store.days[k].a)if(catOf(n)==='Spill'){tm[n]=(tm[n]||0)+store.days[k].a[n];if(!(ls[n]>k))ls[n]=k}
  const ALL=Object.keys(tm).sort((a,b)=>(g.get(b)||0)-(g.get(a)||0)||tm[b]-tm[a]),top=rank(g).slice(0,3),days=Math.min(N,Math.max(1,age()+1)),R=[...S].reverse();
  return['Spill',G?`${G.n} er på skjermen nå, i ${dur(nowMin())}.`:today>=1?`Du har spilt ${dur(today)} i dag.`:'Du har ikke spilt i dag.',period()+nightBtn(),
  kpi([['clock','bl','Spilt',dur(tot),delta(tot,was),was?`${dur(was)} forrige periode`:`${g.size} spill`],['calendar','li','Snitt per dag',dur(tot/days),delta(tot,was),bm>=1?`Mest ${near(bk).toLowerCase()}, ${dur(bm)}`:'Ingen spilling ennå'],['timer','or','Lengste økt',L?dur(L.m):'–',L&&LP?delta(L.m,LP.m):'',L?`${esc(L.n)}, ${nearT(L.s).toLowerCase()}`:'Ingen økter ennå'],['flame','gr','Dager på rad',st,st>1&&st===best?'<span class="d up">Rekord</span>':'',best?`Rekorden er ${best} ${best===1?'dag':'dager'}`:'Spill i dag for å starte']])+
  two(chart('c:Spill','Spilletid over tid'),hdr('Mest spilt',`${g.size} spill, ${plab().toLowerCase()}`)+(top.map(([n,m])=>{const k=I.filter(x=>x.n===n).length;return line(n,dur(m),m/tot*100,[`${k} ${k===1?'økt':'økter'}`,`${Math.round(m/tot*100)} % av tiden`])}).join('')||empty('Spillene du spiller mest, vises her.'))+nowBox())+
  `<section class="tb">${hdr('Siste økter','','<a class="bt" href="#okter">Vis alle</a>')}${table(SH5,sesRows(R.slice(0,3)),NOSES)}</section>
  ${ALL.length?`<section class="tb">${hdr('Alle spill','','')}${table(['Spill',plab(),'Totalt','Sist spilt','Status'],ALL.map(n=>{const k=-until(ls[n]);return[name(n),g.get(n)?dur(g.get(n)):'–',dur(tm[n]),near(k),G?.n===n?tag('Spiller nå','gr'):k<7?tag('Aktiv','bl'):tag('Pause','ga')]}),'')}</section>`:''}`];
},
'pc-tid'(){
  const N=len(),pv=prev(),tot=span(N-1,0),A=group(N-1,0,'','a'),L=rank(A),C=rank(group(N-1,0,'','c')),days=Math.min(N,Math.max(1,age()+1));
  const card=(i,h,n,c)=>{const f=c?'c:'+c:'',m=c?span(N-1,0,f):tot,was=pv?span(2*per-1,per,f):0,b=c?rank(group(N-1,0,f,'a'))[0]:null;return[i,h,n,dur(m),delta(m,was),c?b?`Mest ${esc(b[0])}`:'Ingenting ennå':`Snitt ${dur(tot/days)} per dag`]};
  return['PC-tid',`Du har brukt PC-en i ${dur(mins(0))} i dag.`,period(),
  kpi([card('monitor','bl','På PC-en',''),card('gamepad-2','gr','Spill','Spill'),card('video','or','Video','Video'),card('sparkles','li','AI','AI')])+
  two(chart('','PC-tid over tid'),hdr('Hva tiden går til',plab())+(C.slice(0,5).map(([n,m])=>line(n,dur(m),m/tot*100)).join('')||empty('Typene vises når appen har målt litt.')))+
  `<section class="tb">${hdr(all?'Alle programmer':'Mest brukt','',L.length>8?`<button class="bt" data-do="all">${all?'Vis færre':'Vis alle'}</button>`:'')}${table(['Program',plab(),'Andel','Type'],(all?L:L.slice(0,8)).map(([n,m])=>[name(n),dur(m),share(m,tot),typ(n)]),'Programmene du bruker, vises her.')}</section>`];
},
okter(){
  const S=gameSess().reverse(),G=[...new Set(S.map(x=>x.n))];if(!G.includes(game))game='';const L=game?S.filter(x=>x.n===game):S;
  return['Økter',L.length?`${nf(L.length)} ${L.length===1?'økt':'økter'}, ${dur(add(L.map(x=>x.m)))} til sammen.`:'Hver gang du spiller, blir det en økt.',G.length>1?sel('game',game,[['','Alle spill'],...G.map(n=>[esc(n),esc(n)])],'Spill','gamepad-2'):'',
  dager(L)||`<section class="tb first">${table(SH5,[],NOSES)}</section>`];
},
samlekort(){
  const A=samling(),K=A.filter(x=>rang(x.m)!==TOM),P=A.filter(x=>rang(x.m)===TOM),B=K.find(x=>x.n===valgt)||K[0]||P[0],N=K.filter(x=>over(x.m)).sort((a,b)=>over(a.m)[1]*60-a.m-over(b.m)[1]*60+b.m)[0],igjen=x=>dur(over(x.m)[1]*60-Math.round(x.m));
  const regler=`<div class="rg"><h2>Slik blir kortene bedre</h2>${[...RANG].reverse().map(r=>`<div><i style="background:linear-gradient(135deg,${r[3]})"></i><b>${r[0]}</b><span class="m">${r[1]} timer</span></div>`).join('')}</div>`;
  const vei=P.slice(0,K.length?6:12).map(x=>`<div class="vei">${ico(x.n)}<div><div><b class="el">${esc(x.n)}</b><span class="m">${dur(x.m)} av 10 t</span></div>${bar(x.m/6)}</div></div>`).join('');
  const kan=!K.length&&B?`<div class="vs">${hdr(`${esc(B.n)} kan bli`,'Kortet blir finere jo mer du spiller')}<div class="vg">${[...RANG].reverse().map((r,i)=>`<div class="${i?'':'nx'}"><div aria-hidden="true">${kort({...B,m:r[1]*60},false,r[0]+':')}</div><b>${i?`${r[1]} timer`:`Om ${igjen(B)}`}</b><span class="m">${r[0]}</span></div>`).join('')}</div></div>`:'';
  const neste='<div class="ny">'+ic('lock')+'<b>Neste kort</b><span class="m">Spill et nytt spill<br>i 10 timer</span></div>';
  return['Samlekort',K.length?`${K.length} kort i samlingen. Hvert spill får sitt eget.`:'Hvert spill får sitt eget kort etter 10 timer.',own&&K.length?`<button class="bt bk" data-do="kortbilde">${ic('image')}Lagre som bilde</button>`:'',
  `<div class="sk ${B&&K.length?rang(B.m)[0]:''}"><section>${B?`<div class="big">${kort(B,true)}</div>${K.length?'':`<p class="ig"><b>${igjen(B)} igjen</b><span class="m">til ${esc(B.n)} blir et bronsekort</span></p>`}`:'<div class="big"><div class="ny">'+ic('layers')+'<b>Ditt første kort</b><span class="m">Spill ett spill i 10 timer til sammen,<br>så dukker det opp her.</span></div></div>'}${kan?'':regler}</section>
  <section>${kan}${K.length?hdr('Samlingen din','',N?`<span class="m">${esc(N.n)} er ${igjen(N)} unna ${over(N.m)[0].toLowerCase()}</span>`:'')+`<div class="kg">${K.filter(x=>x!==B).map(x=>`<button data-do="kort" data-id="${esc(x.n)}">${kort(x)}</button>`).join('')}${neste}</div>`:''}${vei?`<div class="vs">${hdr('På vei',K.length?'':'Tiden teller av seg selv mens du spiller')}${vei}</div>`:K.length?'':hdr('På vei')+empty('Spillene du spiller, vises her med hvor langt det er igjen.')}</section></div>`];
},
snarveier(){
  const F=forslag(),G=[...new Set(store.links.map(l=>l.g))].sort((a,b)=>!a-!b||a.localeCompare(b,'nb'));
  return['Snarveier','Åpne ett program, eller en hel gruppe med ett trykk.','<button class="bt bk" data-do="newlink">Ny snarvei</button>',G.map(g=>{const L=store.links.filter(l=>l.g===g);return`<section>${hdr(esc(g||'Uten gruppe'),'',g&&L.length>1?`<button class="bt" data-do="group" data-id="${esc(g)}">${ic('play')}Åpne alle ${L.length}</button>`:'')}<div class="apps">${L.map(l=>`<div class="wrap"><button class="lk" data-do="open" data-id="${l.id}">${ico(l.n)}<b class="el">${esc(l.n)}</b></button><button class="rm" data-do="dellink" data-id="${l.id}" aria-label="Fjern ${esc(l.n)}">✕</button></div>`).join('')}</div></section>`}).join('')+F||`<section>${empty('Lag for eksempel gruppen «Spillkveld» med Steam, Discord og Spotify, så åpner du alt på én gang.')}</section>`];
},
innstillinger(){
  const sw=(id,on)=>`<input type="checkbox" class="sw" role="switch" id="${id}" ${on?'checked':''}>`,row=(n,d,r,id='')=>`<div class="row"><div><label ${id?`for="${id}"`:''}>${n}</label>${d?`<p class="m">${d}</p>`:''}</div><div class="ctl">${r}</div></div>`,btn=(t,k,c='')=>`<button class="bt ${c}" data-do="${k}">${t}</button>`;
  const P=(h,d,R)=>`<section class="set"><div><h2>${h}</h2><p class="m">${d}</p></div><div class="bx">${R.join('')}</div></section>`;
  return['Innstillinger','Alt lagres bare på denne PC-en.','',
  P('Generelt','Slik appen oppfører seg',[own?row('Start med Windows','Appen starter stille ved klokka',sw('login',auto),'login'):'',row('Mål tiden min',own?'Fortsetter når du lukker vinduet':'La appen stå åpen eller minimert',sw('measure',!!child),'measure'),row('Utseende','',`<div class="ss" role="group" aria-label="Utseende">${[['system','Som Windows'],['light','Lyst'],['dark','Mørkt']].map(([k,n])=>`<button data-do="theme" data-id="${k}" aria-pressed="${(store.theme||'system')===k}">${n}</button>`).join('')}</div>`)])+
  P('Måling','Hva som telles, og hvordan',[row('Regn meg som borte etter','Gjelder ikke spill og video',sel('away',store.away||5,[[2,'2 minutter'],[5,'5 minutter'],[10,'10 minutter'],[20,'20 minutter']],'Borte etter'),'away'),row('Spill og programmer','Velg hva som er spill, og hva som skal skjules',btn('Endre','types')),row('Slik måles tiden','Hva appen ser, og hva den ikke ser',btn('Les','how'))])+
  P('Data','Du bestemmer over tallene dine',own?[row('Lagre en kopi','Alt som er målt, i én fil under Nedlastinger. Filen viser også hvor programmene ligger på PC-en',btn('Lagre','export')),row('Mappen med dataene','',btn('Åpne','dir')),row('Slett alt som er målt','Kan ikke angres. Snarveiene blir værende',btn('Slett','wipe','red'))]:[row('Lagre og slette','Finnes i programmet på PC-en','')])+
  (own?P('Om appen','Ser etter ny versjon hvert 5. minutt',[row(`Versjon ${esc(own.version)}`,newV?`${esc(newV)} er klar`:'',btn('Hva er nytt','news')+(newV?btn('Oppdater nå','update','bk'):btn('Se etter ny','check'))),LOGG.length?row('Feillogg',`${LOGG.length} feil er tatt vare på, så du kan sende dem`,btn('Vis','logg')):'']):'')];
}};

/* ---------- Tegning ---------- */
let timer;function say(t,undo){const m=$('msg');clearTimeout(timer);m.hidden=!t;m.firstElementChild.textContent=t;$('undo').hidden=!undo;if(t)timer=setTimeout(()=>{undone=null;m.hidden=true},12e3)}
let feilet=false;function status(){
  const on=!!child,s=$('stat'),t=demo?'Eksempeldata':own&&!loaded?'Venter på filen':on?(cur?cur.n:'Måler'):'Måling av';if(s.textContent!==t)s.textContent=t;
  const b=$('tb'),venter=own&&!loaded;b.hidden=!!venter;$('track').hidden=!!desk?.fs&&(on||starting&&!feilet)||location.protocol==='app:'&&!desk;
  if(desk?.fs){$('th').textContent=demo?'Ta appen i bruk':venter?'Venter på filen':on?'Målingen er på':'Målingen er av';$('tp').textContent=demo?'Alt du ser nå, er eksempler.':venter?'Et annet program bruker filen med tallene dine. De kommer tilbake når den er ledig.':'Tiden din telles ikke nå.';b.textContent=demo?'Kom i gang':on?'Stopp måling':'Start måling'}
  else{$('th').textContent=inst==='installed'?'Appen er installert':'Eksempel';$('tp').textContent=inst==='installed'?'Åpne den for å se dine egne tall.':'Alt du ser nå, er eksempler.';b.textContent=inst==='installed'?'Åpne appen':'Installer appen';b.hidden=!(inst==='available'||inst==='installed')}
}
function look(){const t=store.theme||'system';if(t==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t}
function fresher(v){newV=v;$('up').hidden=false;$('up').textContent=`Oppdater til ${v}`;if(page==='innstillinger')soft()}
function draw(){
  status();const[t,s,c,h]=V[page](),a=document.activeElement,f=!$('main').contains(a)?'':a.dataset?.do?`[data-do="${a.dataset.do}"]${a.dataset.id===undefined?'':`[data-id="${CSS.escape(a.dataset.id)}"]`}`:a.id?'#'+a.id:a.hash?`a[href="${a.hash}"]`:'';
  $('where').textContent=t;$('head').innerHTML=`<div><h1>${esc(t)}</h1><p class="m">${esc(s)}</p></div><div class="ctl">${c}</div>`;$('view').innerHTML=h;settInn();
  if(!$('nav').children.length){const l=([p,n,i])=>`<a href="#${p}">${ic(i)}${n}</a>`;$('nav').innerHTML='<h6>Oversikt</h6>'+PAGES.slice(0,-1).map(l).join('');$('nav2').innerHTML=l(PAGES.at(-1))}
  const q=night(),Q=q?store.links.filter(l=>l.g===q).slice(0,6):[],qh=Q.length?`<h6>${esc(q)}</h6>${Q.map(l=>`<button data-do="open" data-id="${l.id}">${ic(l.n==='Discord'?'message-circle':l.n==='Spotify'?'music':/^http/i.test(l.u)?'globe':/^app:/.test(l.u)?'rocket':'folder')}<span class="el">${esc(l.n)}</span></button>`).join('')}`:'';if($('quick').dataset.h!==qh){$('quick').dataset.h=qh;$('quick').innerHTML=qh}
  document.querySelectorAll('#side nav a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.querySelectorAll('[data-tip]').forEach(e=>e.setAttribute('aria-label',e.dataset.tip.replace(/\t/g,' ')));if(f)document.querySelector('#main '+f)?.focus({preventScroll:true});
}
// Tegner på nytt når nye tall kommer, men aldri mens du trykker, velger noe eller blar i grafen med tastaturet.
function soft(){status();if($('dlg').open||document.querySelector('#main :active')||document.activeElement?.matches('#main select,.col:focus-visible')||getSelection()?.toString())return;const t=!$('tip').hidden;draw();if(t)atMouse()}

/* ---------- Snarveier ---------- */
const okUrl=u=>/^https?:\/\/[^\s"]+$/i.test(u)||/^[a-z]:\\[^"<>|?*]*$/i.test(u)||/^app:[^"\s][^"]*$/.test(u);
function launch(l){
  if(demo)return say(`I appen på PC-en åpnes ${l.n} nå.`);if(!okUrl(l.u))return say(`${l.n} har en adresse som ikke kan åpnes.`);
  const[c,a]=/^http/i.test(l.u)?['rundll32.exe',['url.dll,FileProtocolHandler',l.u]]:['explorer.exe',[l.u.startsWith('app:')?'shell:AppsFolder\\'+l.u.slice(4):l.u]];
  desk.childProcess.spawn(c,a).on('error',e=>say(`Fikk ikke åpnet ${l.n}: ${grunn(e)}`));
}
function linkForm(g=''){
  const G=[...new Set(store.links.map(l=>l.g).filter(Boolean))];
  $('dlg').innerHTML=`<form id="lf"><h2>Ny snarvei</h2><label>Program, nettadresse eller mappe<input class="in" id="lu" list="sa" required placeholder="${start.length?'Skriv for eksempel Steam':'https:// eller C:\\Spill'}"><datalist id="sa">${start.map(a=>`<option value="${esc(a.n)}">`).join('')}</datalist></label><label>Navn, valgfritt<input class="in" id="ln" maxlength="40"></label><label>Gruppe, valgfritt<input class="in" id="lg" maxlength="30" value="${esc(g)}" list="gr" placeholder="For eksempel Spillkveld"><datalist id="gr">${G.map(g=>`<option value="${esc(g)}">`).join('')}</datalist></label><p id="le" class="s" role="alert" hidden></p><div class="end"><button type="button" class="bt" data-do="close">Avbryt</button><button class="bt bk">Lagre</button></div></form>`;$('dlg').showModal();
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
  update:()=>own?.apply(),news:()=>box(`Nytt i ${esc(own.version)}`,`<ul class="ls">${own.news.map(n=>`<li>${esc(n)}</li>`).join('')}</ul>`),
  check:async()=>{say('Ser etter ny versjon …');try{const v=await own.check();if(v)fresher(v);say(v?`${v} er klar.`:'Du har den nyeste versjonen.')}catch(e){say('Fikk ikke sett etter ny versjon: '+grunn(e))}},
  theme:id=>{store.theme=id;look();if(loaded)save();if(own)desk.fs.writeFile('tema:',id).catch(e=>say('Fikk ikke byttet utseende: '+grunn(e)));draw()},
  types:()=>{const L=Object.keys(store.apps).sort((a,b)=>a.localeCompare(b,'nb'));box('Spill og programmer',`<p class="m">«${HIDE}» skjuler programmet og slutter å telle.</p><div class="ty">${L.map(n=>`<div>${name(n)}${typ(n)}</div>`).join('')||empty('Programmene vises når appen har målt litt.')}</div>`)},
  export:async()=>{try{await save();await desk.fs.copyFile(FILE,'nedlastinger:');say('Kopien ligger under Nedlastinger.')}catch(e){say('Fikk ikke lagret kopien: '+grunn(e))}},
  wipe:()=>{$('dlg').innerHTML='<div class="f"><h2>Slette alt som er målt?</h2><p class="m">All spilletid, PC-tid og alle økter blir borte, også kopiene appen har laget. Dette kan ikke angres. Filer fra de gamle utgavene i Claude røres ikke.</p><div class="end"><button class="bt" data-do="close">Avbryt</button><button class="bt red" data-do="wipeyes">Slett alt</button></div></div>';$('dlg').showModal()},
  wipeyes:async()=>{$('dlg').close();store={...store,days:{},sess:[],apps:{},imported:true};cur=null;last=0;try{await save();await desk.fs.writeFile('slett-kopier:','');say('Alt som var målt, er slettet.')}catch(e){say('Kopiene ble ikke slettet: '+grunn(e))}draw()},
  logg:()=>{$('dlg').innerHTML=`<div class="f"><h2>Feillogg</h2><p class="m">Lagres bare her. Kopier teksten hvis du vil sende den til den som lager appen.</p><textarea class="in lg" readonly>${esc(LOGG.join('\n'))}</textarea><div class="end"><button class="bt" data-do="close">Lukk</button><button class="bt bk" data-do="logkopi">Kopier</button></div></div>`;$('dlg').showModal()},
  logkopi:()=>{const t=document.querySelector('.lg');t.select();const g=document.execCommand('copy');$('dlg').close();say(g?'Feilloggen er kopiert.':'Fikk ikke kopiert feilloggen.')},
  all:()=>{all=!all;draw()},kort:id=>{valgt=id;draw();$('main').scrollTo({top:0,behavior:'smooth'})},
  kortbilde:async()=>{const K=samling().filter(x=>rang(x.m)!==TOM),x=K.find(x=>x.n===valgt)||K[0];if(!x)return;try{await desk.fs.writeFile('bilde:'+x.n.replace(/[\\/:*?"<>|\x00-\x1f]/g,'').trim().slice(0,80),KORT.get('S'+x.n).e.toDataURL('image/png'));say('Kortet ligger under Nedlastinger.')}catch(e){say('Fikk ikke lagret kortet: '+grunn(e))}},
  more:()=>{shown+=30;draw()},
  pcmore:()=>box('PC-en nå',`${info?`<p class="m s">${esc(info.cpu)}. ${esc(info.gpu)}. På i ${info.up<48?info.up+' timer':Math.round(info.up/24)+' dager'}.</p>`:''}<h3>Bruker mest minne</h3>${perf.top.map(([n,m])=>line(n,m>=1024?nf(m/1024,1)+' GB':m+' MB',m/(perf.top[0][1]||1)*100)).join('')}<h3>Lagringsplass</h3>${(info?.disks||[]).map(([n,f,s])=>line(n+(f/s<.1?' er nesten full':''),nf(f)+' GB ledig',(1-f/s)*100)).join('')||empty('Leser diskene …')}`),
  ais:()=>box('AI-økter',`<p class="m s">Leses fra Claude Code og Codex på denne PC-en. Det bruker ingen AI og koster ingenting.</p><ul class="ls">${ais.slice(0,30).map(a=>`<li><b class="el">${esc(a.w||'Uten mappe')}</b><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><span>${Date.now()-a.t<12e4?'Jobber nå':since(a.t)}</span></li>`).join('')}</ul>`),
  how:()=>box('Slik måles tiden',`<p class="m">Hvert femte sekund ser appen hvilket vindu du bruker. Er du borte en stund, stopper klokka, bortsett fra i spill og video. YouTube, Twitch, ChatGPT og noen flere kjennes igjen på vindustittelen, men titlene lagres aldri. ${own?'Lukker du vinduet, fortsetter målingen fra ikonet ved klokka.':'Appen må være åpen eller minimert for å telle.'} Den leser ikke spillenes minne og endrer ingen spillfiler. Ikonene hentes fra programfilene, slik Filutforsker gjør. Alt som måles, blir på denne PC-en. Det eneste appen bruker nettet til, er å spørre GitHub om det finnes en ny versjon.</p>`),
  addnight:()=>{store.links.push(...kveld().filter(n=>!harLenke(n)).map(n=>tilLenke(n,'Spillkveld')));save();draw()},addlink:n=>{store.links.push(tilLenke(n));save();draw()},
  dellink:id=>drop('links',id,'snarveien'),
  open:id=>launch(store.links.find(l=>l.id===id)),group:openAll,newlink:id=>linkForm(id||''),close:()=>$('dlg').close(),
  dir:async()=>{try{await desk.fs.mkdir(DIR,{recursive:true});await desk.shell.openPath(DIR)}catch(e){say('Fikk ikke åpnet mappen: '+grunn(e))}}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)DO[b.dataset.do](b.dataset.id)});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='login')own.login(t.checked).then(v=>t.checked=auto=v).catch(x=>say('Fikk ikke endret oppstart: '+grunn(x)));if(t.dataset.app!==undefined){Object.assign(store.apps[t.dataset.app],{c:t.value,u:1});save();if(!$('dlg').open){t.blur();draw()}}
  if(t.id==='per'||t.id==='grain'||t.id==='game'){if(t.id==='per'){per=+t.value;try{localStorage.setItem('altmulig-periode',per)}catch{}}else if(t.id==='grain')grain=t.value;else{game=t.value;shown=30}t.blur();draw()}
  if(t.id==='away'){store.away=+t.value;save();t.blur()}if(t.id==='measure')toggle()});
$('undo').onclick=()=>{undone?.();undone=null;save();say('');draw()};
const toggle=async()=>{if(child)return halt();if(loaded){store.off=false;save()}return run()};
$('tb').onclick=async()=>{if(desk?.fs)return toggle();
  try{const r=await desk.install[inst==='installed'?'open':'request']();if(r==='installed')inst=r;if(r==='failed')say('Installeringen lyktes ikke. Prøv igjen.')}catch(e){say('Det gikk ikke: '+grunn(e))}status()};
const route=()=>{const h=location.hash.slice(1),p=has(GAMLE,h)?GAMLE[h]:h;page=has(V,p)?p:'oversikt';draw();scrollTo(0,0);$('main').scrollTo(0,0)};addEventListener('hashchange',route);
const tip=$('tip'),show=(t,x,y)=>{tip.replaceChildren(...t.dataset.tip.split('\n').map(r=>{const d=document.createElement('div');d.append(...r.split('\t').map(x=>{const e=document.createElement('span');e.textContent=x;return e}));return d}));tip.hidden=false;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x-w/2))+'px';tip.style.top=(y-h-14<8?y+18:y-h-14)+'px'};
document.fonts.load('600 20px Geist').then(()=>{skrift=true;if(page==='samlekort')soft()});
let mx=0,my=0;const atMouse=()=>{const t=document.elementFromPoint(mx,my)?.closest('[data-tip]');t?show(t,mx,my):tip.hidden=true};
document.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;atMouse();const b=page==='samlekort'&&document.querySelector('.big .kort')?.getBoundingClientRect(),i=b&&e.target.closest?.('.big'),S=$('view').style;S.setProperty('--ry',i?((mx-b.x)/b.width-.5)*26+'deg':'-13deg');S.setProperty('--rx',i?(.5-(my-b.y)/b.height)*20+'deg':'5deg')});document.documentElement.addEventListener('pointerleave',()=>tip.hidden=true);
document.addEventListener('focusin',e=>{const t=e.target.closest('[data-tip]');if(t){const r=t.getBoundingClientRect();show(t,r.x+r.width/2,r.y)}else tip.hidden=true});
document.addEventListener('scroll',()=>tip.hidden=true,true);document.addEventListener('visibilitychange',()=>{if(document.hidden){if(dirty)save()}else soft()});
let W=innerWidth;addEventListener('resize',()=>{if(W!==innerWidth){W=innerWidth;soft()}});
route();
/* ---------- Skrivebordsappen ---------- */
(async()=>{
  desk=await window.claude?.use?.('desktop')??null;if(!desk)return;
  if(!desk.fs){inst=await desk.install?.state();return status()}
  if(desk.own){own=desk.own;try{const v=localStorage.getItem('altmulig-versjon');localStorage.setItem('altmulig-versjon',own.version);if(v&&v!==own.version)say(`Oppdatert til ${own.version}. Se hva som er nytt i Innstillinger.`)}catch{}document.body.classList.add('own');DIR+='/app';FILE=DIR+'/data.json';own.onUpdate(fresher);own.onQuit(async()=>{if(loaded)await save()});own.login().then(v=>{auto=v;if(page==='innstillinger')soft()}).catch(console.warn)}
  desk.app.dock.setIcon(icon()).catch(()=>{});desk.window.setOptions({width:1400,height:940,minWidth:420,minHeight:560}).catch(()=>{});status();
  if(await desk.permissions.state('full-access')==='granted')await run();own?.ready(); // ellers venter vi på «Kom i gang»
})().catch(e=>say('Appdelen lastet ikke: '+grunn(e)));
