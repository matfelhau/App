// Gir måleskriptet på grenen det samme som det i en eldre utgave? Begge kjøres samtidig på ekte Windows, og linjene sammenlignes.
// Bruk: node maalelik-test.js GAMMEL\maling.js. Loggene må være laget av liksomlogger.js først.
const fs=require('fs'),path=require('path'),os=require('os'),{spawn,execFileSync}=require('child_process'),{gzipSync}=require('zlib');
const les=f=>{const s=fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'),i=s.indexOf('const PS=');return eval(s.slice(i+9,s.indexOf(".replace(/\\n/g,' ')",i))).replace(/\n/g,' ')};
const T=fs.mkdtempSync(path.join(os.tmpdir(),'lik-')),vent=ms=>new Promise(r=>setTimeout(r,ms));let ok=0,feil=0;const prov=(n,c,x)=>{c?ok++:feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,1500))};
// Et program med vindu, som starter en WebView2-prosess under seg, slik Teams og andre gjør.
fs.writeFileSync(T+'/lag.ps1',`$k='using System.Windows.Forms; public class P { [System.STAThread] public static void Main(string[] a){ if(a.Length>0) System.Diagnostics.Process.Start(a[0]); Form f=new Form(); f.Text="Vert"; if(a.Length==0 && System.Diagnostics.Process.GetCurrentProcess().ProcessName.StartsWith("msedge")) f.ShowInTaskbar=false; Application.Run(f); } }'
Add-Type -OutputAssembly '${T}\\Vertsprogram.exe' -OutputType WindowsApplication -ReferencedAssemblies System.Windows.Forms -TypeDefinition $k; Copy-Item '${T}\\Vertsprogram.exe' '${T}\\msedgewebview2.exe'`);
const{maal,lengde}=require('./kommandolinje.js');
function kjor(ps,navn){ // Sender ferdige linjer, og stoppes utenfra. Det nye går på stdin som i appen, det gamle på kommandolinjen som før 0.173.0 når det får plass.
  const f=path.join(T,navn+'.ps1');fs.writeFileSync(f,'\ufeff'+ps);const p=navn==='ny'?maal(ps):spawn('powershell.exe',['-NoProfile','-NonInteractive',...lengde(ps)<32600?['-Command',ps]:['-ExecutionPolicy','Bypass','-File',f]],{windowsHide:true}),L=[];let b='',e='';p.stderr.on('data',d=>e+=d);
  p.stdout.on('data',d=>{b+=d;const R=b.split(/\r?\n/);b=R.pop();for(const l of R)if(l.trim())L.push(JSON.parse(Buffer.from(l,'base64').toString('utf8')))});return{L,stopp:()=>p.kill(),feil:()=>e};
}
(async()=>{
  const nyPS=les(path.join(__dirname,'..','side','maling.js')),gmlPS=les(process.argv[2]);
  // Appen gir skriptet på stdin, så lengden har ingen grense. Med LANG_PROVE=1 er det nye gjort 40 000 tegn lengre enn før, og skal måle det samme.
  const nyKjor=process.env.LANG_PROVE?`$fyll='${'x'.repeat(4e4)}'; `+nyPS:nyPS;console.log('Skriptet er',nyPS.length,'tegn, og det gamle er',lengde(gmlPS),'på kommandolinjen');prov('ren ASCII på én linje',/^[\x20-\x7e]+$/.test(nyPS));
  execFileSync('powershell.exe',['-NoProfile','-ExecutionPolicy','Bypass','-File',T+'/lag.ps1'],{stdio:'inherit'});const vert=spawn(T+'\\Vertsprogram.exe',[T+'\\msedgewebview2.exe']);await vent(4000);
  const A=kjor(gmlPS,'gammel'),B=kjor(nyKjor,'ny');await vent(75e3);const siste=(X,k)=>X.L.findLast(m=>m.k===k);
  // Belastning på alle kjernene, så prosessoren har noe å vise.
  const last=Array.from({length:os.cpus().length},()=>spawn(process.execPath,['-e','for(;;);']));await vent(45e3);const cA=siste(A,'f').c,cB=siste(B,'f').c;for(const p of last)p.kill();
  const f=[siste(A,'f'),siste(B,'f')],a=[siste(A,'a'),siste(B,'a')],i=[siste(A,'i'),siste(B,'i')],t=[siste(A,'t'),siste(B,'t')];A.stopp();B.stopp();vert.kill();try{execFileSync('taskkill',['/f','/im','msedgewebview2.exe'],{stdio:'ignore'})}catch{}
  prov('samme slags linjer',JSON.stringify([...new Set(A.L.map(m=>m.k))].sort())===JSON.stringify([...new Set(B.L.map(m=>m.k))].sort()),[A,B].map(X=>X.L.map(m=>m.k).join('')));
  prov('ingen feilmeldinger',!B.feil().trim()&&!siste(B,'e'),[B.feil(),siste(B,'e')]);
  const sorter=x=>x.l.map(q=>[q.a,q.id,q.t,q.s,q.w]).sort((p,q)=>p.join()<q.join()?-1:1);prov('de samme '+a[0]?.l.length+' loggene, med tid og mappe',a[1]&&JSON.stringify(sorter(a[0]))===JSON.stringify(sorter(a[1]))&&a[0].l.length>50,[a[0]?.l.length,a[1]?.l.length,a[0]&&sorter(a[0]).slice(0,3),a[1]&&sorter(a[1]).slice(0,3)]);
  prov('de samme vinduene',f[1]&&JSON.stringify(f[0].w)===JSON.stringify(f[1].w)&&f[0].w.includes('vertsprogram'),[f[0].w,f[1]?.w]);
  // De minste i listen kan bytte plass på noen få megabyte. powershell er skriptene selv.
  const navn=x=>Object.fromEntries(x.top.filter(q=>!/^(powershell|node|WmiPrvSE|conhost)$/i.test(q.n)).map(q=>[q.n,q])),N=[navn(f[0]),navn(f[1])],felles=Object.keys(N[0]).filter(n=>N[1][n]);prov('de samme programmene',felles.length>=Object.keys(N[0]).length-1&&felles.length>=5,[f[0].top,f[1].top]);
  prov('med samme minne, sti og navn',felles.every(n=>{const[p,q]=[N[0][n],N[1][n]];return Math.abs(p.m-q.m)<=Math.max(4,p.m*.1)&&p.p===q.p&&p.d===q.d&&!!p.w===!!q.w}),felles.map(n=>[N[0][n],N[1][n]]));
  prov('WebView2 regnes til programmet over',!f[1].top.some(q=>q.n==='msedgewebview2'&&f[0].top.every(z=>z.n!==q.n)),[f[0].top,f[1].top]);
  prov('minnet likt',Math.abs(f[0].r-f[1].r)<=2,[f[0].r,f[1].r]);prov('prosessoren viser full last',cA>=90&&cB>=90,[cA,cB]);const ro=X=>X.L.filter(m=>m.k==='f').map(m=>m.c);console.log('prosessor, gammel',ro(A).join(' '),'ny',ro(B).join(' '));
  prov('maskinen lik',i[1]&&['cpu','gpu','ram','bt'].every(k=>Math.abs(i[0][k]-i[1][k])<2000||i[0][k]===i[1][k])&&i[0].disks.length===i[1].disks.length&&i[0].net.length===i[1].net.length&&JSON.stringify(i[0].mic)===JSON.stringify(i[1].mic),i);
  prov('programmet foran likt',t[0].n===t[1].n&&t[0].p===t[1].p,t);console.log(ok,'ok',feil,'feil');process.exit(feil?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
