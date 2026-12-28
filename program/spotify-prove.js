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
  const S=require('./src/sangko.js')({fs,path,ARTDIR:D,ADRESSE:'',tekst:(x,n=120)=>String(x??'').slice(0,n),spiller:()=>false,mus:()=>siste,lukk:async()=>{logg('  lukker Spotify');await lukk()},nettJson:async()=>{throw Error('NETT')},trykk:k=>{logg('  trykk',k);inn(k)},apne:async u=>{logg('  åpner',u,'mens',siste.s,siste.t||'');ps(`Start-Process "${u}"`)}});
  const st=()=>JSON.parse(S.LES['sangko:']()),kjor=async(n,L,rett)=>{const t=Date.now();logg('PRØVE',n,'| før:',siste.s,siste.t||'','vindu',vindu());S.SKRIV['sangko:'](JSON.stringify({L,i:0,id:'p'}));while(!['spiller','trykk','ukjent','nett','byttet'].includes(st().s)&&Date.now()-t<45e3)await vent(50);const ms=Date.now()-t,s=st().s;await vent(3500);logg(s==='spiller'&&siste.s==='spiller'&&siste.t===rett?'OK  ':'FEIL',n,s,ms+' ms','| nå:',siste.s,siste.t||'','vindu',vindu())};
  const lana=t=>[t,'Lana Del Rey',''],lukk=async()=>{ps('Get-Process Spotify -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | ForEach-Object { [void]$_.CloseMainWindow() }');await vent(6500)};
  while(siste.s==='venter')await vent(100);await vent(6000);const v0=siste.v??null;if(v0!==null)inn('volum 8');logg('start',siste.s,siste.t||'','volum',v0,'vindu',vindu());
  try{
    // Ingen lydlinje betyr at Spotify har stått stille. Det er der forrige utgave sviktet, så det prøves først.
    await kjor(v0===null?'åpen, uten lyd':'fra det som var',[lana('Cola')],'Cola');inn('volum 8');await vent(1500);
    const lyder=()=>siste.s==='spiller';if(!lyder()){logg('stoppet','ingenting spiller, så resten sier ingenting')}else{
    for(let i=0;i<2;i++){await kjor('mens en annen spiller',[lana('Get Free')],'Get Free');await kjor('mens en annen spiller',[lana('Cola')],'Cola')}
    inn('pause');await vent(1500);await kjor('pause, kort',[lana('Get Free')],'Get Free');
    inn('pause');{const t=Date.now();while(siste.v!=null&&Date.now()-t<60e3)await vent(500);logg('lydlinjen borte etter',Math.round((Date.now()-t)/1e3),'s, volum',siste.v??null)}
    await kjor('pause, lenge',[lana('Cola')],'Cola')}
  }catch(e){logg('stoppet',e.message)}
  inn('volum '+(v0??20));await vent(500);inn('pause');await vent(2500);logg('slutt',siste.s,siste.t||'','volum',siste.v,'vindu',vindu());P.kill();fs.rmSync(D,{recursive:true,force:true});process.exit(0);
})();
