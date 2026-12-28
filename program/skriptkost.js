// Hva hver del av måleskriptet koster på ekte Windows. Skriptet er det som ligger i side/maling.js, med en klokke mellom delene.
// Bruk: node skriptkost.js [runder, ellers 720] [ms mellom rundene, ellers 300]. Resultatet er regnet om til fem sekunder mellom rundene.
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),RUNDER=+process.argv[2]||720,VENT=+process.argv[3]||300;
const s=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replaceAll('\r\n','\n'),i=s.indexOf('const PS=');
const PS=eval(s.slice(i+9,s.indexOf(".replace(/\\n/g,' ')",i)));
// Navnet på delen som begynner der teksten står. En tekst som ikke finnes i denne utgaven, hoppes over.
const DELER=[["$id=0; $idle=0;",'vindu foran'],["$m=0; $mq='';",'musa'],['Send @{k=\'t\'','sende t'],['if($i % 3 -eq 0){ try{ $sf=','sang'],
  ['$o=Get-CimInstance Win32_OperatingSystem; $c=','f minne'],['$c=(Get-CimInstance','f prosessor'],['$g=$null; $gs=','f skjermkort'],['$o=[AltMulig.Win]::Minne()','f minne og prosessor'],['$pr=@(Get-Process);','f alle programmer'],['[AltMulig.Win]::Les();','f alle programmer'],['if([AltMulig.Win]::Ukjent','f webview'],["if(@($pr | Where-Object { $_.ProcessName -eq 'msedgewebview2'",'f webview'],['$sys=0;','f gruppere'],['$top=@($gr','f navn'],["if($o){ Send @{k='f'",'f sende'],
  ['if($i % 24 -eq 0){','i maskinen'],['$ds=@(','i disker'],['$nt=@();','i nett og mikrofon'],["if($o){ Send @{k='i'",'i sende'],["if($os){ Send @{k='i'",'i sende'],['if($i % 6 -eq 0){ $h=','a mapper'],['$ag=@{};','a finne filer'],['$l=@($fs','a lese'],['$l=@(foreach($f in','a finne og lese'],["Send @{k='a'",'a sende'],['if($i % 120 -eq 0){','b butikker'],['if($i -eq 0){ Send','oppstart'],['if($i % 720 -eq 2){','x installert'],['if($i % 12 -eq 2 -and $i -ge $xn','x installert']];
const a=PS.indexOf('while($true){');let løkke=PS.slice(a),mangler=[];
for(const[t,n]of DELER){const k=løkke.indexOf(t);if(k<0){mangler.push(n+': '+t);continue}løkke=løkke.slice(0,k)+`[MayaKost]::M('${n}'); `+løkke.slice(k)}
løkke=løkke.replace(/Start-Sleep -Seconds 5 \}\s*$/,`[MayaKost]::M('slutt'); if($i -ge ${RUNDER-1}){ [Console]::Out.WriteLine('KOST'+[MayaKost]::Ut()); exit }; Start-Sleep -Milliseconds ${VENT}; [MayaKost]::Null() }`);
const klokke=`Add-Type -TypeDefinition @'
using System;using System.Collections.Generic;using System.Diagnostics;using System.Text;
public static class MayaKost{
 static Process jeg=Process.GetCurrentProcess();static List<Process> w=new List<Process>();static int nr=0;static string del=null;static double e0,w0;static Stopwatch k=Stopwatch.StartNew();
 static Dictionary<string,double[]> S=new Dictionary<string,double[]>();static List<string> R=new List<string>();public static int Vert=0;
 static double E(){jeg.Refresh();return jeg.TotalProcessorTime.TotalMilliseconds;}
 static double W(){double s=0;foreach(Process p in w)try{p.Refresh();s+=p.TotalProcessorTime.TotalMilliseconds;}catch{}return s;}
 public static void Null(){del=null;w.Clear();w.AddRange(Process.GetProcessesByName("WmiPrvSE"));try{w.Add(Process.GetProcessById(Vert));}catch{}nr++;}
 public static void M(string n){double e=E(),v=W(),t=k.Elapsed.TotalMilliseconds;if(del!=null){double[] a;if(!S.TryGetValue(del,out a)){S[del]=a=new double[5];R.Add(del);}a[0]++;a[1]+=e-e0;a[2]+=Math.Max(0,v-w0);a[3]+=t;a[4]=Math.Max(a[4],t);}del=n=="slutt"?null:n;e0=E();w0=W();k.Restart();}
 public static string Ut(){StringBuilder b=new StringBuilder("[");foreach(string n in R){double[] a=S[n];b.Append(b.Length>1?",":"").Append("[\\""+n+"\\"");foreach(double x in a)b.Append(","+x.ToString("0.0",System.Globalization.CultureInfo.InvariantCulture));b.Append("]");}return b+"]";}
}
'@
[MayaKost]::Vert=[int](Get-CimInstance Win32_Service -Filter "Name='Winmgmt'").ProcessId; [MayaKost]::Null()
`;
const f=path.join(os.tmpdir(),'maya-kost.ps1');fs.writeFileSync(f,'\ufeff'+PS.slice(0,a).replace(/^/,'')+'\n'+klokke+løkke);if(process.argv[4]==='vis'){console.log(f,mangler);process.exit()}
const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',f]);let buf='',linjer={},siste={},err='';
p.stderr.on('data',d=>err+=d);p.stdout.on('data',d=>{buf+=d;const L=buf.split(/\r?\n/);buf=L.pop();for(const l of L){if(l.startsWith('KOST')){vis(JSON.parse(l.slice(4)));continue}try{const m=JSON.parse(Buffer.from(l,'base64').toString('utf8'));linjer[m.k]=(linjer[m.k]||0)+1;if(m.k!=='a'&&m.k!=='p'&&m.k!=='x'&&m.k!=='s'&&m.k!=='b')siste[m.k]=m}catch{}}});
function vis(K){
  const t=K.map(([n,a,e,w,ms,maks])=>({del:n,ganger:a,'skript ms':+(e/a).toFixed(1),'WMI ms':+(w/a).toFixed(1),'ventetid ms':+(ms/a).toFixed(1),'lengst ms':Math.round(maks),// Installerte programmer leses én gang i timen, altså på 720 runder.
    'ms per minutt':+((e+w)/(n==='x installert'?Math.max(720,RUNDER):RUNDER)*12).toFixed(1)})).sort((x,y)=>y['ms per minutt']-x['ms per minutt']);
  console.table(t);const sum=t.reduce((s,x)=>s+x['ms per minutt'],0);console.log(`Sum ${sum.toFixed(0)} ms prosessortid i minuttet = ${(sum/600).toFixed(2)} % av én kjerne`);
  console.log('::notice title=Hva delene av måleskriptet koster::'+t.slice(0,12).map(x=>`${x.del} ${x['ms per minutt']}`).join(', ')+`. Sum ${sum.toFixed(0)} ms i minuttet`);
}
p.on('exit',k=>{console.log('Linjer sendt',linjer);for(const x in siste)console.log(x,JSON.stringify(siste[x]).slice(0,900));if(mangler.length)console.log('Ikke i denne utgaven:',mangler);if(err)console.log('Feil:',err.slice(0,1500));process.exit(k||(!linjer.f?1:0))});
