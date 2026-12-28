// Felles for prøvene som starter hele MAYA: nyttaar-test.js og kopihent-test.js.
const fs=require('fs'),path=require('path'),{execFileSync,spawn}=require('child_process'),win32=process.platform==='win32';
const J=f=>JSON.parse(fs.readFileSync(f,'utf8'));
// En kopi av src/ med det som ligger i lageret nå, også når utgaven ikke er pakket ennå, og en liten åpning inn i siden så prøven kan se det den husker.
function byggSrc(navn,apning){
  const SRC=path.join(__dirname,navn),A=path.join(__dirname,'..','side'),les=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');fs.rmSync(SRC,{recursive:true,force:true});fs.cpSync(path.join(__dirname,'src'),SRC,{recursive:true});
  execFileSync(win32?'python':'python3',[path.join(A,'build.py')],{stdio:'inherit',env:{...process.env,PYTHONUTF8:'1'}});const b=J(path.join(SRC,'bundle.json')),F=b.files;let h=les(path.join(A,'index.html')).replace('../program/src/web/geist.woff2','app://alt/geist.woff2').replace(/<script type="application\/json"[^]*?<\/script>\n?/,'');
  if(!h.includes('let myEndret=0;'))throw Error('fant ikke stedet i siden');F['index.html']=h.replace('let myEndret=0;',()=>`window.__p={store:()=>store,${apning}};let myEndret=0;`);
  const s=les(path.join(A,'maling.js')),i=s.indexOf('const PS='),e=s.indexOf(';\nfunction take',i);F['maling.txt']=eval(s.slice(i+9,e));
  for(const n in F){const f=path.join(__dirname,'src',n);if(!fs.existsSync(f))continue;F[n]=/\.(ico|png|woff2)$/.test(n)?fs.readFileSync(f,'base64'):les(f)}
  fs.writeFileSync(path.join(SRC,'bundle.json'),JSON.stringify(b));console.log('MAYA',b.v,'bygget av det som ligger i lageret');return navn;
}
const ps=(k,o={})=>execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',k],{encoding:'utf8',...o});
// Et tomt vindu med navnet til et program.
const byggExe=(mappe,navn)=>{const f=path.join(mappe,navn+'.exe');ps(`Add-Type -OutputAssembly '${f}' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition 'using System.Windows.Forms; public class P { [System.STAThread] public static void Main(){ Form f=new Form(); f.Text="${navn}"; f.TopMost=true; f.Shown+=delegate{ f.Activate(); }; Application.Run(f); } }'`);return f};
// Rører musa, og holder programmet med nummeret i foran.txt foran, slik du gjør når du trykker på det. Et vindu startet fra Node legger seg ellers bak.
const musOgForan=M0=>{fs.writeFileSync(path.join(M0,'mus.ps1'),`Add-Type -Namespace R -Name M -MemberDefinition '[DllImport("user32.dll")] public static extern void mouse_event(int f,int x,int y,int d,int e); [DllImport("user32.dll")] public static extern void keybd_event(byte k,byte s,int f,int e); [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h); [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();'; $i=0; while($true){ $i++; [R.M]::mouse_event(1,$(if($i%2){40}else{-40}),0,0,0); try{ $n=[IO.File]::ReadAllText('${path.join(M0,'foran.txt')}'); if($n){ $h=(Get-Process -Id $n -ErrorAction Stop).MainWindowHandle; if($h -ne 0 -and [R.M]::GetForegroundWindow() -ne $h){ [R.M]::keybd_event(18,0,0,0); [void][R.M]::SetForegroundWindow($h); [R.M]::keybd_event(18,0,2,0) } } }catch{}; try{ $f=[R.M]::GetForegroundWindow(); [IO.File]::WriteAllText('${path.join(M0,'vindu.txt')}',[string]$f+' '+[string]$h+' '+(Get-Process | Where-Object { $_.MainWindowHandle -eq $f } | Select-Object -First 1).ProcessName) }catch{}; Start-Sleep -Milliseconds 1000 }`);
  return spawn('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',path.join(M0,'mus.ps1')],{stdio:'ignore'})};
module.exports={byggSrc,ps,byggExe,musOgForan,win32,J};
