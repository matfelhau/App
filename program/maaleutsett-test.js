// De tunge listene (Start-menyen, pakkene fra Microsoft Store og installerte programmer) skal vente mens et spill er åpent, og komme når det lukkes. Ekte Windows, med kort pause mellom rundene.
// Bruk: node maaleutsett-test.js
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process'),vent=ms=>new Promise(r=>setTimeout(r,ms));let feil=0;const ok=(n,c,x)=>{if(!c)feil++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,1200))};
const s=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replaceAll('\r\n','\n'),i=s.indexOf('const PS='),PS=eval(s.slice(i+9,s.indexOf(".replace(/\\n/g,' ')",i)));
const T=fs.mkdtempSync(path.join(os.tmpdir(),'utsett-')),spill=path.join(T,'testspill.exe');fs.copyFileSync(path.join(process.env.windir,'System32','PING.EXE'),spill);fs.writeFileSync(path.join(T,'gpu.txt'),'|javaw|testspill|');
// Modulene lastes først. Ellers legger de sine egne funksjoner over tellerne.
const teller="Import-Module StartLayout,Appx; function Get-AppxPackage{ [Console]::Out.WriteLine('PAKKER'); Appx\\Get-AppxPackage }; function Get-StartApps{ [Console]::Out.WriteLine('MENY'); StartLayout\\Get-StartApps };\n";
const f=path.join(T,'s.ps1');fs.writeFileSync(f,'\ufeff'+teller+PS.replace(/Start-Sleep -Seconds 5 \}\s*$/,'Start-Sleep -Milliseconds 60 }'));
(async()=>{
  const g=spawn(spill,['-t','127.0.0.1'],{stdio:'ignore'}),L=[];let b='',err='';const p=spawn('powershell.exe',['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',f],{env:{...process.env,ALTMULIG_MUS:path.join(T,'mus.txt')}});
  p.stderr.on('data',d=>err+=d);p.stdout.on('data',d=>{b+=d;const R=b.split(/\r?\n/);b=R.pop();for(const l of R)if(l.trim())L.push(/^(PAKKER|MENY)$/.test(l)?{k:l}:JSON.parse(Buffer.from(l,'base64').toString('utf8')))});
  const n=k=>L.filter(m=>m.k===k).length,til=async(c,ms)=>{for(const t=Date.now();Date.now()-t<ms;){if(c())return true;await vent(200)}return false};
  ok('butikkene sendes også med spillet åpent',await til(()=>n('b')>=3,15e4),L.map(m=>m.k).join(' ').slice(-600));const B=L.filter(m=>m.k==='b');ok('med det samme innholdet',B.every(m=>JSON.stringify(m.l)===JSON.stringify(B[0].l)),B);
  ok('de tunge listene er bare hentet ved oppstart',n('PAKKER')===1&&n('MENY')===1,[n('PAKKER'),n('MENY')]);ok('installerte programmer venter',n('x')===0,n('x'));
  g.kill();ok('og kommer når spillet er lukket',await til(()=>n('x')===1,4e4),n('x'));const x=L.find(m=>m.k==='x');ok('med programmene i',x?.i?.length>5&&!x.f,x);
  const m=n('MENY');ok('Start-menyen leses igjen etterpå',await til(()=>n('MENY')>m&&n('PAKKER')>1,9e4),[n('MENY'),n('PAKKER')]);await vent(3000);ok('installerte programmer kommer ikke på nytt med en gang',n('x')===1,n('x'));
  ok('tiden er sendt i hver runde',n('t')>=360,n('t'));ok('ingen feilmeldinger',!err.trim()&&!n('e'),err);p.kill();console.log(feil+' feil');process.exit(feil?1:0);
})().catch(e=>{console.error(e);process.exit(1)});
