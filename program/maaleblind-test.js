// Måles det som er foran, med en gang MAYA starter, og også når de tunge listene henger? Ekte Windows. Det nye skriptet kjøres først, mens maskinen er kald.
// Bruk: node maaleblind-test.js [GAMMEL_maling.js]
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),vent=ms=>new Promise(r=>setTimeout(r,ms));let feil=0;const ok=(n,c,x)=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,1500))};
const les=f=>{const s=fs.readFileSync(f,'utf8').replaceAll('\r\n','\n'),i=s.indexOf('const PS=');return eval(s.slice(i+9,s.indexOf(".replace(/\\n/g,' ')",i))).replace(/\n/g,' ')},T=fs.mkdtempSync(path.join(os.tmpdir(),'blind-'));
// Kjører skriptet og skriver ned når hver linje kom, i sekunder fra start.
async function kjor(ps,navn,ferdig,ms){const f=path.join(T,navn+'.ps1');fs.writeFileSync(f,'\ufeff'+ps);const t0=Date.now(),L=[],sek=()=>(Date.now()-t0)/1e3;let b='',err='';const V={windowsHide:true,env:{...process.env,ALTMULIG_MUS:path.join(T,'mus.txt')}},p=navn==='gammel'?spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',f],V):require('./kommandolinje.js').maal(ps,V); // som i appen
 
  p.stderr.on('data',d=>err+=d);p.stdout.on('data',d=>{b+=d;const R=b.split(/\r?\n/);b=R.pop();for(const l of R)if(l.trim())L.push({at:sek(),...JSON.parse(Buffer.from(l,'base64').toString('utf8'))})});
  while(sek()*1e3<ms&&!ferdig(L))await vent(200);const slutt=sek();p.kill();const t=L.filter(m=>m.k==='t').map(m=>m.at);t.push(slutt);let hull=0,naar=0;for(let i=1;i<t.length;i++)if(t[i]-t[i-1]>hull){hull=t[i]-t[i-1];naar=t[i-1]}
  console.log(navn+': første linje etter',t[0].toFixed(1)+' s, lengste hull',hull.toFixed(1)+' s, fra',naar.toFixed(1)+' s.',L.map(m=>m.k+'@'+m.at.toFixed(1)).join(' ').slice(0,900));return{L,hull,forst:t[0],err}}
(async()=>{
  const PS=les(path.join(__dirname,'..','side','maling.js')),alle=L=>['f','i','a','b','s','p','x'].every(k=>L.some(m=>m.k===k));
  const ny=await kjor(PS,'ny',L=>alle(L)&&L.at(-1).at>60,18e4);ok('alle slags linjer kom',alle(ny.L),ny.L.map(m=>m.k).join(''));ok('ingen feilmeldinger',!ny.err.trim()&&!ny.L.some(m=>m.k==='e'||m.f),[ny.err,ny.L.filter(m=>m.f)]);ok('aldri over ti sekunder uten det som er foran',ny.hull<10,ny.hull);
  if(process.argv[2])await kjor(les(process.argv[2]),'gammel',L=>L.some(m=>m.k==='x')&&L.at(-1).at>60,18e4);
  // Listene henger for alltid. Resten skal gå som før, og etter 120 runder begynner de på nytt.
  const h=await kjor(PS.replace('@(Get-StartApps |',"@([Console]::Out.WriteLine('eyJrIjoiSEVORyJ9'); Start-Sleep 9999; Get-StartApps |").replace(/Start-Sleep -Seconds 5 \}\s*$/,'Start-Sleep -Milliseconds 60 }'),'henger',L=>L.filter(m=>m.k==='HENG').length>1,15e4);
  ok('henger listene, måles det foran likevel',h.hull<10&&h.L.filter(m=>m.k==='t').length>=120,[h.hull,h.L.length]);ok('maskinen sendes også da',h.L.some(m=>m.k==='i'));ok('og listene prøves på nytt',h.L.filter(m=>m.k==='HENG').length>1,h.L.map(m=>m.k).join('').slice(-300));
  console.log(feil+' feil');process.exit(feil?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
