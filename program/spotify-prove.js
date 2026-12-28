// Prøver sangko.js og skriptet som leser musikken, slik de er i MAYA, mot ekte Spotify på en PC. Kjøres for hånd: node spotify-prove.js. Setter ned bare lyden til Spotify, og setter den tilbake.
const fs=require('fs'),path=require('path'),os=require('os'),{spawn,execFileSync}=require('child_process');
const kode=/const musikkKode=`([\s\S]*?)`;/.exec(fs.readFileSync(path.join(__dirname,'src','core.js'),'utf8').replace(/\r/g,''))[1],vent=ms=>new Promise(r=>setTimeout(r,ms));
const enc=k=>['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(k,'utf16le').toString('base64')],ps=k=>execFileSync('powershell.exe',enc(k),{encoding:'utf8',windowsHide:true}).trim();
const vindu=()=>ps('$ErrorActionPreference="SilentlyContinue";Add-Type -Namespace T -Name U -MemberDefinition \'[DllImport("user32.dll")] public static extern bool IsIconic(System.IntPtr h);\';$p=@(Get-Process Spotify | Where-Object { $_.MainWindowHandle -ne 0 })[0]; if($p){ if([T.U]::IsIconic($p.MainWindowHandle)){"nede"}else{"synlig"} }else{"uten vindu"}');
const logg=(...x)=>console.log(new Date().toISOString().slice(11,23),...x);
(async()=>{
  const P=spawn('powershell.exe',enc(kode),{windowsHide:true,stdio:['pipe','pipe','ignore'],env:{...process.env,MAYA_MUSIKK:'(?i)spotify',MAYA_LYDNAVN:'Spotify'}});let siste={s:'venter'},buf='';P.stdout.setEncoding('utf8');P.stdout.on('data',d=>{buf+=d;for(let i;(i=buf.indexOf('\n'))>=0;buf=buf.slice(i+1))try{const o=JSON.parse(buf.slice(0,i));delete o.b;siste={...o,at:Date.now()}}catch{}});
  const D=fs.mkdtempSync(path.join(os.tmpdir(),'spv-')),inn=k=>P.stdin.write(k+'\n'),K=(a,i)=>['lana'+'delrey|'+a,{i,d:Date.now()}];
  fs.writeFileSync(path.join(D,'lenker.json'),JSON.stringify(Object.fromEntries([K('cola',['4XjYVIweUldL23o4wsgQ3c','0TpGiaK7OgmNIWmZ66Ykqq']),K('getfree',['1AuIetjrb3KjWrAC56Tzxo','761QvVHTibYjEi2r6A4g4Q'])])));
  const S=require('./src/sangko.js')({fs,path,ARTDIR:D,ADRESSE:'',tekst:(x,n=120)=>String(x??'').slice(0,n),spiller:()=>false,mus:()=>siste,nettJson:async()=>{throw Error('NETT')},trykk:k=>{logg('  trykk',k);inn(k)},apne:async u=>{logg('  åpner',u,'mens',siste.s,siste.t||'');ps(`Start-Process "${u}"`)}});
  const st=()=>JSON.parse(S.LES['sangko:']()),kjor=async(n,L,rett)=>{const t=Date.now();logg('PRØVE',n,'| før:',siste.s,siste.t||'','vindu',vindu());S.SKRIV['sangko:'](JSON.stringify({L,i:0,id:'p'}));while(!['spiller','trykk','ukjent','nett','byttet'].includes(st().s)&&Date.now()-t<45e3)await vent(50);const ms=Date.now()-t,s=st().s;await vent(3500);logg(s==='spiller'&&siste.s==='spiller'&&siste.t===rett?'OK  ':'FEIL',n,s,ms+' ms','| nå:',siste.s,siste.t||'','vindu',vindu())};
  const lana=t=>[t,'Lana Del Rey',''],lukk=async()=>{ps('Get-Process Spotify -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | ForEach-Object { [void]$_.CloseMainWindow() }');await vent(2500);ps('Get-Process Spotify -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue');await vent(4000)};
  while(siste.s==='venter')await vent(100);await vent(6000);const v0=siste.v??null;if(v0!==null)inn('volum 8');logg('start',siste.s,siste.t||'','volum',v0,'vindu',vindu());
  try{
    if(siste.s==='ingen')await kjor('lukket (første)',[lana('Get Free')],'Get Free');inn('volum 8');
    await kjor('fra det som var',[lana('Cola')],'Cola');for(let i=0;i<3;i++){await kjor('mens en annen spiller',[lana('Get Free')],'Get Free');await kjor('mens en annen spiller',[lana('Cola')],'Cola')}
    inn('pause');await vent(1500);await kjor('mens Spotify står på pause',[lana('Get Free')],'Get Free');await kjor('den samme en gang til',[lana('Get Free')],'Get Free');
    await kjor('en liste, første',[lana('Cola'),lana('Get Free')],'Cola');inn('seek '+Math.max(0,Math.floor(siste.d)-6));{const t=Date.now();while(!(siste.t==='Get Free'&&siste.s==='spiller')&&Date.now()-t<25e3)await vent(50);logg(siste.t==='Get Free'&&siste.s==='spiller'?'OK  ':'FEIL','neste i lista',Date.now()-t,'ms etter spolingen, seks sekunder før slutten',JSON.stringify(st()));await vent(2500);logg('vindu',vindu());S.SKRIV['sangko:']('')}
    for(let i=0;i<2;i++){await lukk();await kjor('Spotify er lukket',[lana(i?'Get Free':'Cola')],i?'Get Free':'Cola')}
  }catch(e){logg('stoppet',e.message)}
  inn('volum '+(v0??20));await vent(500);inn('pause');await vent(2500);logg('slutt',siste.s,siste.t||'','volum',siste.v,'vindu',vindu());P.kill();fs.rmSync(D,{recursive:true,force:true});process.exit(0);
})();
