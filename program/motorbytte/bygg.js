// Lager alt prøven av motorbyttet trenger, på Windows i GitHub: node bygg.js <mappe med 0.113.0> <mappe med den nye koden> <ut>
// Nøkkelen lages her, finnes bare under kjøringen, og bare den offentlige delen følger med ut. Den ekte nøkkelen er aldri i nærheten.
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync,execSync}=require('child_process');
const[GML,NY,UT]=process.argv.slice(2).map(x=>path.resolve(x)),FRA=process.env.FRA,TIL=process.env.TIL,V='0.200.0',les=f=>fs.readFileSync(f,'utf8');
fs.mkdirSync(UT,{recursive:true});
const nokkel=n=>{const d=path.join(process.env.RUNNER_TEMP,n),k=crypto.generateKeyPairSync('ed25519');fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/privat.pem',k.privateKey.export({type:'pkcs8',format:'pem'}));fs.writeFileSync(d+'/offentlig.pem',k.publicKey.export({type:'spki',format:'pem'}));return d};
const K=nokkel('prove-nokkel'),FEIL=nokkel('feil-nokkel');
const sh=(k,cwd,env={})=>execSync(k,{cwd,stdio:'inherit',env:{...process.env,...env}});
const pakk=(rot,v,k=K)=>sh(`node pakk.js ${v}`,rot+'/program',{ALTMULIG_NOKKEL:k});
const makensis=execFileSync('powershell.exe',['-NoProfile','-Command',`(Get-ChildItem "$env:LOCALAPPDATA\\electron-builder\\Cache" -Recurse -Filter makensis.exe -ErrorAction SilentlyContinue | Where-Object FullName -match 'Bin' | Select-Object -First 1).FullName`],{encoding:'utf8'});
const electron=(p,v)=>{const f=p+'/package.json',j=JSON.parse(les(f));j.devDependencies.electron=v;fs.writeFileSync(f,JSON.stringify(j,null,1));sh('npm install --no-audit --no-fund',p);const e=JSON.parse(les(p+'/package-lock.json')).packages['node_modules/electron'].version;if(e!==v)throw Error(`Electron ${e}, ventet ${v}`)};
const app=p=>{sh('npx electron-builder --win dir --publish never',p);fs.copyFileSync(p+'/src/maya.ico',p+'/ut/ikon.ico')};
const finn=()=>{const m=makensis.trim()||execFileSync('powershell.exe',['-NoProfile','-Command',`(Get-ChildItem "$env:LOCALAPPDATA\\electron-builder\\Cache" -Recurse -Filter makensis.exe | Where-Object FullName -match 'Bin' | Select-Object -First 1).FullName`],{encoding:'utf8'}).trim();if(!m)throw Error('fant ikke makensis');return m};
const nsis=(p,navn,nsi='installer.nsi')=>{execFileSync(finn(),['-INPUTCHARSET','UTF8','-V2','-XSetCompressor /FINAL zlib',nsi],{cwd:p,stdio:'inherit'});fs.copyFileSync(p+'/ut/Alt-mulig-installer.exe',path.join(UT,navn));console.log(navn,(fs.statSync(path.join(UT,navn)).size/1e6|0)+' MB')};
// Den gamle MAYA, akkurat som 0.113.0, men med prøvenøkkelen og forrige Electron.
const g=GML+'/program',n=NY+'/program';
electron(g,FRA);pakk(GML,JSON.parse(les(GML+'/side/nyheter/logg.json'))[0].v);sh('npx electron-builder --win nsis --publish never',g);fs.copyFileSync(g+'/src/maya.ico',g+'/ut/ikon.ico');nsis(g,'gammel.exe');
// Den nye, med koden til motoren.
const LF=NY+'/side/nyheter/logg.json',L=JSON.parse(les(LF));L.unshift({v:V,n:['Test'],r:[]});fs.writeFileSync(LF,JSON.stringify(L));
electron(n,TIL);pakk(NY,V);app(n);nsis(n,'ny.exe');
// Samme fil, men den stanser noen sekunder på hvert trinn når prøven ber om det, så den kan drepes akkurat der.
const S=les(n+'/installer.nsi'),bytt=(s,a,b)=>{if(s.split(a).length!==2)throw Error('installer.nsi er endret: '+a);return s.replace(a,()=>b)};
let p=bytt(S,'!macro punkt navn\n!ifdef SKALLTEST\n','!macro punkt navn\n!ifndef INGENPUNKT\n');
p=bytt(p,'  Delete "${DATA}\\skall-ok.txt"\n  IfFileExists','  !insertmacro punkt varslet\n  Delete "${DATA}\\skall-ok.txt"\n  IfFileExists');
p=bytt(p,'  RMDir /r "$brukt"\n  RMDir /r "$INSTDIR.ny"\n','  !insertmacro punkt rydder\n  RMDir /r "$brukt"\n  RMDir /r "$INSTDIR.ny"\n');
fs.writeFileSync(n+'/punkt.nsi',p);nsis(n,'punkt.exe','punkt.nsi');
// To motorer som ikke virker: én som ikke starter, og én som starter uten å vise noe.
const W=n+'/ut/win-unpacked',dll=W+'/ffmpeg.dll',D=fs.readFileSync(dll);fs.writeFileSync(dll,'ikke en dll');nsis(n,'starterikke.exe');fs.writeFileSync(dll,D);
const asar=W+'/resources/app.asar',tmp=path.join(process.env.RUNNER_TEMP,'tom');fs.mkdirSync(tmp+'/src',{recursive:true});fs.writeFileSync(tmp+'/package.json','{"name":"alt-mulig","version":"0.0.1","main":"src/main.js"}');fs.writeFileSync(tmp+'/src/main.js','setInterval(()=>{},1e3)');fs.rmSync(asar);sh(`npx asar pack "${tmp}" "${asar}"`,n);nsis(n,'taus.exe');
// Den signerte oppdateringen for hver av dem. Bare denne sier hva MAYA skal hente.
const sum=f=>{const b=fs.readFileSync(path.join(UT,f));return{byte:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex')}};
const melding=(ut,f,k=K,endre={})=>{fs.writeFileSync(n+'/skall.json',JSON.stringify({electron:TIL,fil:`skall-${TIL}/Alt-mulig-installer.exe`,...sum(f),...endre}));pakk(NY,V,k);fs.copyFileSync(NY+'/oppdatering.json',path.join(UT,ut))};
for(const f of['ny','punkt','starterikke','taus'])melding(f+'.json',f+'.exe');
melding('feilsum.json','ny.exe',K,{sha256:'0'.repeat(64)});melding('feilsignatur.json','ny.exe',FEIL);
fs.writeFileSync(path.join(UT,'om.json'),JSON.stringify({FRA,TIL,V}));
