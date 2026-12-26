/* ---------- Leser fra Windows. Skriptet bare leser, åpner ikke andre programmer og endrer ingenting. ---------- */
const PS=String.raw`$ErrorActionPreference='SilentlyContinue'; $u=New-Object Text.UTF8Encoding $false;
function Send($o){ [Console]::Out.WriteLine([Convert]::ToBase64String($u.GetBytes((ConvertTo-Json -Compress -Depth 5 -InputObject $o)))); [Console]::Out.Flush() }
$def='[DllImport(~user32.dll~)] static extern IntPtr GetForegroundWindow(); [DllImport(~user32.dll~)] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); [DllImport(~user32.dll~, CharSet=CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n); [StructLayout(LayoutKind.Sequential)] struct LII { public uint cb; public uint t; } [DllImport(~user32.dll~)] static extern bool GetLastInputInfo(ref LII i); public static int Front(){ uint p; GetWindowThreadProcessId(GetForegroundWindow(), out p); return (int)p; } public static string Title(){ StringBuilder s=new StringBuilder(512); GetWindowText(GetForegroundWindow(), s, 512); return s.ToString(); } [DllImport(~kernel32.dll~, CharSet=CharSet.Unicode)] static extern uint QueryDosDevice(string d, StringBuilder t, int n); [StructLayout(LayoutKind.Sequential)] struct PII { public IntPtr id; public ushort len; public ushort max; public IntPtr buf; } [DllImport(~ntdll.dll~)] static extern int NtQuerySystemInformation(int c, ref PII i, int n, IntPtr r); public static string PathOf(int id){ PII p=new PII(); p.id=(IntPtr)id; p.max=2080; p.buf=Marshal.AllocHGlobal(2080); try{ if(NtQuerySystemInformation(88, ref p, Marshal.SizeOf(p), IntPtr.Zero)!=0) return ~~; string s=Marshal.PtrToStringUni(p.buf, p.len/2); foreach(string d in Environment.GetLogicalDrives()){ string k=d.Substring(0,2); StringBuilder t=new StringBuilder(512); if(QueryDosDevice(k, t, 512)>0 && s.StartsWith(t.ToString()+~\\~, StringComparison.OrdinalIgnoreCase)) return k+s.Substring(t.Length); } return ~~; } finally { Marshal.FreeHGlobal(p.buf); } } [DllImport(~kernel32.dll~)] static extern bool QueryUnbiasedInterruptTime(out ulong t); public static double Awake(){ ulong t; return QueryUnbiasedInterruptTime(out t)?t/1e7:0; } public static int Idle(){ LII i=new LII(); i.cb=8; if(!GetLastInputInfo(ref i)) return 0; return (int)(unchecked((uint)Environment.TickCount-i.t)/1000); }'.Replace('~',[string][char]34);
try{ Add-Type -Namespace AltMulig -Name Win -UsingNamespace System.Text -MemberDefinition $def -ErrorAction Stop }catch{ Send @{k='e';m=[string]$_.Exception.Message} };
$mus='[DllImport(~user32.dll~)] static extern IntPtr GetForegroundWindow(); [DllImport(~user32.dll~)] static extern uint GetWindowThreadProcessId(IntPtr h, out uint p); [StructLayout(LayoutKind.Sequential)] struct PT { public int x; public int y; } [StructLayout(LayoutKind.Sequential)] struct RC { public int l; public int t; public int r; public int b; } [StructLayout(LayoutKind.Sequential)] struct MI { public int cb; public RC m; public RC w; public int f; } [DllImport(~user32.dll~)] static extern bool GetCursorPos(out PT p); [DllImport(~user32.dll~)] static extern bool GetWindowRect(IntPtr h, out RC r); [DllImport(~user32.dll~)] static extern bool IsZoomed(IntPtr h); [DllImport(~user32.dll~)] static extern IntPtr MonitorFromWindow(IntPtr h, int f); [DllImport(~user32.dll~, EntryPoint=~GetMonitorInfoW~)] static extern bool GetMonitorInfo(IntPtr h, ref MI i); [DllImport(~user32.dll~)] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr c); static double sum; static readonly object laas=new object(); static volatile string fri=~~; static System.Threading.Thread th; public static long Kall;
 public static void Fri(string s){ fri=s; if(th!=null) return; th=new System.Threading.Thread(Loop); th.IsBackground=true; th.Priority=System.Threading.ThreadPriority.BelowNormal; th.Start(); } public static double Take(){ lock(laas){ double s=sum; sum=0; return s; } }
 static bool Full(IntPtr h){ if(IsZoomed(h)) return false; RC r; MI i=new MI(); i.cb=Marshal.SizeOf(i); if(!GetWindowRect(h, out r) || !GetMonitorInfo(MonitorFromWindow(h,2), ref i)) return true; return r.l<=i.m.l && r.t<=i.m.t && r.r>=i.m.r && r.b>=i.m.b; }
 static bool Ok(IntPtr h, string s){ try{ uint p; GetWindowThreadProcessId(h, out p); string n; using(System.Diagnostics.Process q=System.Diagnostics.Process.GetProcessById((int)p)) n=q.ProcessName.ToLowerInvariant(); return s.IndexOf(~|~+n+~|~, StringComparison.Ordinal)>=0 && (n==~explorer~ || !Full(h)); }catch{ return false; } }
 static void Loop(){ try{ SetThreadDpiAwarenessContext((IntPtr)(-1)); }catch{} IntPtr w=IntPtr.Zero; string s=null; bool ok=false, har=false; int i=0; PT a=new PT(), b; while(true){ IntPtr h=GetForegroundWindow(); string f=fri; if(h!=w || f!=s || ++i>=20){ if(h!=w) har=false; w=h; s=f; i=0; ok=Ok(h, f); } if(!ok){ har=false; System.Threading.Thread.Sleep(500); continue; } Kall++; if(GetCursorPos(out b)){ if(har){ double x=b.x-a.x, y=b.y-a.y; if(x!=0 || y!=0) lock(laas){ sum+=Math.Sqrt(x*x+y*y); } } a=b; har=true; } else har=false; System.Threading.Thread.Sleep(50); } }'.Replace('~',[string][char]34);
$musok=$false; try{ Add-Type -Namespace AltMulig -Name Mus -MemberDefinition $mus -ErrorAction Stop; $musok=$true }catch{};
$musfil=$env:ALTMULIG_MUS; if(-not $musfil){ $musfil=Join-Path $env:LOCALAPPDATA 'AltMulig/app/mus.txt' };
function SpillListe([string]$steam,[string]$epic,[string]$epic2,[string[]]$hoyo,$apper){ $ut=New-Object Collections.ArrayList; $sett=@{};
 $legg={ param($b,$n,$d,$id,$gb,$ferdig) $s='ok'; if(-not (Test-Path -LiteralPath $d)){ $s='borte' }elseif(-not $ferdig){ $s='venter' }; if(-not $sett[$b+$id]){ $sett[$b+$id]=1; [void]$ut.Add(@{b=$b;n=$n;d=$d;id=$id;gb=[Math]::Round([double]$gb/1GB,1);s=$s}) } };
 $felt={ param($t,$k) $m=[regex]::Match($t,'(?im)^\s*\x22'+$k+'\x22\s+\x22((?:[^\x22\\]|\\.)*)\x22'); if($m.Success){ $m.Groups[1].Value -replace '\\(.)','$1' }else{ '' } };
 try{ if($steam){ $m=@($steam);
  foreach($v in 'config','steamapps'){ $v=Join-Path $steam ($v+'\libraryfolders.vdf'); if(Test-Path -LiteralPath $v){ $m+=@([regex]::Matches([IO.File]::ReadAllText($v),'(?im)^\s*\x22path\x22\s+\x22((?:[^\x22\\]|\\.)*)\x22') | ForEach-Object { $_.Groups[1].Value -replace '\\(.)','$1' }) } };
  foreach($r in @($m | ForEach-Object { $_.Replace('/','\').TrimEnd('\') } | Sort-Object -Unique)){ foreach($f in @(Get-ChildItem -LiteralPath (Join-Path $r 'steamapps') -Filter 'appmanifest_*.acf' -File -ErrorAction SilentlyContinue)){ try{
   $t=[IO.File]::ReadAllText($f.FullName); $id=& $felt $t 'appid'; $n=& $felt $t 'name';
   if($id -match '^\d{1,20}$' -and $n -and $id -ne '228980' -and $n -notmatch '^(Proton|Steam Linux Runtime|Steamworks Common|SteamVR$)'){ $fl=[int]('0'+(& $felt $t 'StateFlags')); & $legg 'Steam' $n (Join-Path $r ('steamapps\common\'+(& $felt $t 'installdir'))) $id ('0'+(& $felt $t 'SizeOnDisk')) (($fl -band 4) -and -not ($fl -band 2208)) } }catch{} } } } }catch{};
 $navn=@{};
 try{ foreach($f in @(Get-ChildItem -LiteralPath $epic -Filter '*.item' -File -ErrorAction SilentlyContinue)){ try{ $j=[IO.File]::ReadAllText($f.FullName) | ConvertFrom-Json; $id=@($j.CatalogNamespace,$j.CatalogItemId,$j.AppName) -join ':';
   if($id -match '^[\w.-]+:[\w.-]+:[\w.-]+$' -and $j.DisplayName){ $navn[$id]=[string]$j.DisplayName; if($j.AppCategories -contains 'games' -and -not ($j.MainGameAppName -and $j.MainGameAppName -ne $j.AppName)){ & $legg 'Epic' ([string]$j.DisplayName) ([string]$j.InstallLocation).Replace('/','\') $id $j.InstallSize (-not $j.bIsIncompleteInstall) } } }catch{} } }catch{};
 try{ if($epic2 -and (Test-Path -LiteralPath $epic2)){ $siste=@{}; foreach($l in [IO.File]::ReadAllLines($epic2)){ try{ $j=$l | ConvertFrom-Json; if($j.installationId){ $siste[[string]$j.installationId]=$j } }catch{} };
  foreach($j in $siste.Values){ $id=@($j.namespace,$j.itemId,$j.artifactId) -join ':'; if(-not $j.deleted -and $j.dir -and $j.launchExecutable -and $id -match '^[\w.-]+:[\w.-]+:[\w.-]+$'){ $d=([string]$j.dir).Replace('/','\').TrimEnd('\'); $n=$navn[$id]; if(-not $n){ $n=$d.Split('\')[-1] }; & $legg 'Epic' $n $d $id 0 $j.complete } } } }catch{};
 try{ $h=@{hk4e='Genshin Impact';hkrpg='Honkai: Star Rail';nap='Zenless Zone Zero';bh3='Honkai Impact 3rd'};
  foreach($k in @(Get-ChildItem $hoyo -Recurse -ErrorAction SilentlyContinue)){ $d=[string]$k.GetValue('GameInstallPath'); $n=$h[($k.PSChildName -split '_')[0]]; if($d -and $n){ & $legg 'HoYoPlay' $n $d $k.PSChildName 0 $true } } }catch{};
 try{ foreach($p in @(Get-AppxPackage -ErrorAction SilentlyContinue | Where-Object { $_.InstallLocation -and -not $_.IsFramework -and (Test-Path -LiteralPath (Join-Path $_.InstallLocation 'MicrosoftGame.config')) })){ $a=@($apper | Where-Object { $_.id -like ($p.PackageFamilyName+'!*') })[0]; if($a){ & $legg 'Xbox' $a.n $p.InstallLocation $a.id 0 $true } } }catch{};
 ,@($ut) };
$names=@{}; $dirs=@{}; $i=-1;
while($true){ $i++;
 $id=0; $idle=0; $b=0; try{ $id=[AltMulig.Win]::Front(); $idle=[AltMulig.Win]::Idle(); $b=[Math]::Round([AltMulig.Win]::Awake(),1) }catch{}; $n=''; $x=$null; $tag='';
 if($id -gt 0){ $n=[string](Get-Process -Id $id).ProcessName; $key=[string]$id+$n; $x=$names[$key];
  if(-not $x){ $path=[string](Get-CimInstance Win32_Process -Filter ('ProcessId='+$id) -Property ProcessId,ExecutablePath).ExecutablePath; if(-not $path){ try{ $path=[AltMulig.Win]::PathOf($id) }catch{} }; $d=''; if($path){ $d=[string][Diagnostics.FileVersionInfo]::GetVersionInfo($path).FileDescription }; $x=@{p=$path;d=$d}; $names[$key]=$x };
  if($n -match '^javaw?$'){ if([AltMulig.Win]::Title() -match 'Minecraft'){$tag='Minecraft'} }
  elseif($n -match '^(chrome|msedge|firefox|brave|opera|vivaldi|arc|zen)$'){ if([AltMulig.Win]::Title() -match '(YouTube|Twitch|Netflix|ChatGPT|Claude|Gemini|Reddit)(?=( [-\u2013\u2014] [^-\u2013\u2014]*){1,2}$| (og|and) \d+|$)'){$tag=$Matches[1]} } };
 $m=0; if($musok){ try{ [AltMulig.Mus]::Fri([IO.File]::ReadAllText($musfil)) }catch{}; $m=[int][AltMulig.Mus]::Take() };
 Send @{k='t';n=$n;p=[string]$x.p;d=[string]$x.d;t=$tag;i=$idle;b=$b;m=$m};
 if($i % 3 -eq 0){ $o=Get-CimInstance Win32_OperatingSystem; $c=(Get-CimInstance Win32_PerfFormattedData_PerfOS_Processor -Filter 'Name=''_Total''').PercentProcessorTime; $g=$null; $gs=@(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -Filter 'Name like ''%engtype_3D'''); if($gs.Count){ $g=[int][Math]::Min(100,($gs | Measure-Object UtilizationPercentage -Sum).Sum) };
  $pr=@(Get-Process); $top=@($pr | Group-Object ProcessName | ForEach-Object { @{n=$_.Name;m=[int](($_.Group | Measure-Object WorkingSet64 -Sum).Sum/1MB)} } | Sort-Object { $_.m } -Descending | Select-Object -First 6);
  if($o){ Send @{k='f';c=[int]$c;g=$g;r=[int](100-100*$o.FreePhysicalMemory/$o.TotalVisibleMemorySize);top=$top;w=@($pr | Where-Object { $_.MainWindowHandle -ne 0 } | ForEach-Object { $_.ProcessName.ToLowerInvariant() } | Sort-Object -Unique)} } };
 if($i % 24 -eq 0){ $o=Get-CimInstance Win32_OperatingSystem; if(-not $cpu){ $cpu=[string](Get-CimInstance Win32_Processor | Select-Object -First 1).Name; $gpu=[string]((Get-CimInstance Win32_VideoController | ForEach-Object { $_.Name }) -join ', ') };
  $ds=@(Get-CimInstance Win32_LogicalDisk -Filter 'DriveType=3' | Where-Object { $_.Size } | ForEach-Object { @{n=$_.DeviceID;f=[int]($_.FreeSpace/1GB);s=[int]($_.Size/1GB)} });
  if($o){ Send @{k='i';cpu=$cpu;gpu=$gpu;ram=[int]($o.TotalVisibleMemorySize/1MB);up=[int]((Get-Date)-$o.LastBootUpTime).TotalHours;disks=$ds} } };
 if($i % 6 -eq 0){ $h=$env:USERPROFILE; if(-not $h){$h=$env:HOME}; $cc=$env:CLAUDE_CONFIG_DIR; if(-not $cc){$cc=Join-Path $h '.claude'}; $cx=$env:CODEX_HOME; if(-not $cx){$cx=Join-Path $h '.codex'}; $lim=(Get-Date).AddDays(-14);
  $fs=@(Get-ChildItem (Join-Path $cc 'projects/*/*.jsonl') -File | ForEach-Object { @{a='c';f=$_} }) + @(Get-ChildItem (Join-Path $cx 'sessions') -Recurse -Filter 'rollout-*.jsonl' -File | ForEach-Object { @{a='x';f=$_} });
  $l=@($fs | Where-Object { $_.f.LastWriteTime -gt $lim } | ForEach-Object { $f=$_.f; $w=$dirs[$f.FullName]; if($w -eq $null){ $w=''; try{ $s=New-Object IO.FileStream($f.FullName,[IO.FileMode]::Open,[IO.FileAccess]::Read,[IO.FileShare]7); $b=New-Object byte[] 65536; $r=$s.Read($b,0,65536); $s.Close(); if($u.GetString($b,0,$r) -match '\x22cwd\x22:\x22((?:[^\x22\\]|\\.)*)\x22'){ $w=($Matches[1] -split '[\\/]+' | Where-Object { $_ } | Select-Object -Last 1) } }catch{}; if($w -or $f.Length -gt 65536){ $dirs[$f.FullName]=[string]$w } }; @{a=$_.a;id=$f.BaseName.Substring([Math]::Max(0,$f.BaseName.Length-12));t=[long]($f.LastWriteTimeUtc-[datetime]'1970-01-01').TotalMilliseconds;w=[string]$w} });
  Send @{k='a';l=$l} };
 if($i % 120 -eq 0){ $ap=@(Get-StartApps | ForEach-Object { @{n=$_.Name;id=$_.AppID} }); $st=[string](Get-ItemProperty 'HKCU:\Software\Valve\Steam').SteamPath; Send @{k='b';l=(SpillListe $st (Join-Path $env:ProgramData 'Epic\EpicGamesLauncher\Data\Manifests') (Join-Path $env:LOCALAPPDATA 'com.epicgames.eglv2\installations.jsonl') @('HKCU:\Software\Cognosphere\HYP','HKCU:\Software\miHoYo\HYP') $ap)} };
 if($i -eq 0){ Send @{k='s';l=$ap};
  $r='HKCU:\Software\Classes\Local Settings\Software\Microsoft\Windows\Shell\MuiCache'; $g=@(Get-ChildItem 'HKCU:\System\GameConfigStore\Children' | ForEach-Object { $_.GetValue('MatchedExeFullPath') } | Where-Object { $_ }); $q=$g + @((Get-Item $r).Property | ForEach-Object { $_ -replace '\.(FriendlyAppName|ApplicationCompany)$','' });
  $q+=@(Get-ChildItem 'HKCU:\Software\Cognosphere\HYP\*','HKCU:\Software\miHoYo\HYP\*' | ForEach-Object { $_.GetValue('GameInstallPath') } | Where-Object { $_ } | ForEach-Object { Get-ChildItem (Join-Path $_ '*.exe') } | ForEach-Object { $_.FullName });
  $q+=@(Get-ChildItem 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall' | ForEach-Object { [string]$_.GetValue('DisplayIcon') -replace ',-?\d+$','' -replace '\x22','' });
  Send @{k='p';g=$g;l=@($q | Where-Object { $_ -match '^[a-z]:\\.+\.exe$' } | Sort-Object -Unique | Where-Object { Test-Path -LiteralPath $_ })} };
 Start-Sleep -Seconds 5 }`.replace(/\n/g,' ');
function take(line){
  const m=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(line.replace(/[^A-Za-z0-9+/=]/g,'')),c=>c.charCodeAt()))),L=x=>Array.isArray(x)?x:x?[x]:[];
  if(m.k==='t')seen(m);musFri(m);
  if(m.k==='f'){perf={c:+m.c,g:m.g===null?null:+m.g,r:+m.r,top:L(m.top).map(x=>[String(x.n),+x.m])};VINDU=new Set(L(m.w).map(String));pcLogg(perf)}
  else if(m.k==='i')info={cpu:m.cpu,gpu:m.gpu,ram:+m.ram,up:+m.up,disks:L(m.disks).map(d=>[d.n,+d.f,+d.s])};
  else if(m.k==='s')start=L(m.l).filter(x=>x.n&&x.id);
  else if(m.k==='a'){ais=L(m.l).sort((a,b)=>b.t-a.t);for(const x of ais){if(x.t<(store.fra||0))continue;const d=day(x.t),id=x.a+x.id;if(!d.ai.includes(id)){d.ai.push(id);dirty=true}}}
  else if(m.k==='p'){STIER=L(m.l).map(String);L(m.g).forEach(p=>KJENT.add(String(p).toLowerCase()));for(const p of L(m.l)){ // spill som mangler ikon, fra Windows sine egne lister over installerte programmer
    const f=String(p).split('\\').pop().replace(/\.exe$/i,'');if(/unins|crash(report|pad|handler|sender|dump)|setup|install|launcher|helper|redist|report/i.test(f))continue;const w=who({n:f,p});if(w&&has(store.apps,w[0])&&!store.apps[w[0]].p){store.apps[w[0]].p=p;dirty=true}}}
  else if(m.k==='b')bibSett(L(m.l));
  else if(m.k==='e')say('Time can’t be tracked on this PC: '+grunn(m.m));
  if(dirty&&Math.abs(Date.now()-lastSave)>55e3)save();if(!document.hidden)soft();
}
async function run(){
  if(child||starting)return;starting=true;
  try{
    if(await desk.os.platform()!=='win32')throw Error('The app only works on Windows for now.');
    if(!loaded)await load();
    if(!store.off){
      await friSkriv(true);
      const c=child=desk.childProcess.spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',PS]);let buf='',err='';last=0;
      c.stdout.on('data',d=>{buf+=d;const L=buf.split('\n');buf=L.pop();for(const l of L)if(l.trim())try{take(l)}catch(e){say('Couldn’t read the numbers from Windows: '+grunn(e))}});
      c.stderr.on('data',d=>err=(err+d).slice(-300));
      const end=t=>{if(child!==c)return;child=null;cur=null;save();soft();if(own&&!store.off)setTimeout(run,1e4);else say('Tracking stopped: '+grunn(t))};c.on('error',e=>end(e.message));c.on('exit',()=>end(err));
    }
    desk.tray.set({icon:icon(),iconIsTemplate:false,toolTip:store.off?'Tracking is off':'Tracking your time',click:()=>desk.window.show()}).catch(()=>{});
  }catch(e){child=null;feilet=!loaded;say(e.message.startsWith('EPERM')?'The app needs access to track time and save on this PC.':'Couldn’t start tracking, trying again: '+grunn(e));if(!loaded&&own)setTimeout(run,1e4)}
  starting=false;draw();
}
function halt(){const c=child;child=null;cur=null;perf=null;c?.kill().catch(()=>{});store.off=true;save();draw()}
function icon(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#1c1e21';x.beginPath();x.roundRect(8,8,240,240,56);x.fill();[[62,62,'#fff'],[136,62,'#9b9fa5'],[62,136,'#9b9fa5'],[136,136,'#fff']].forEach(([a,b,f])=>{x.fillStyle=f;x.beginPath();x.roundRect(a,b,58,58,14);x.fill()});return c.toDataURL('image/png')}

