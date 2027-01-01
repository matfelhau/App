// Pakker utgaven med en engangsnøkkel og kjører opptak-omstart-app-test.js for alle tre måtene MAYA kan stoppe på. Kjøres fra program/.
const fs=require('fs'),os=require('os'),path=require('path'),{execFileSync,spawnSync}=require('child_process'),crypto=require('crypto');
const N=fs.mkdtempSync(path.join(os.tmpdir(),'nokkel-')),k=crypto.generateKeyPairSync('ed25519');fs.writeFileSync(N+'/privat.pem',k.privateKey.export({type:'pkcs8',format:'pem'}));fs.writeFileSync(N+'/offentlig.pem',k.publicKey.export({type:'spki',format:'pem'}));
fs.rmSync(path.join(__dirname,'src/sjef.js'),{force:true});execFileSync(process.execPath,['pakk.js',require('../side/nyheter/logg.json')[0].v],{cwd:__dirname,stdio:'inherit',env:{...process.env,ALTMULIG_NOKKEL:N}});
const O=path.join(__dirname,'opptak-test.js');fs.writeFileSync(O,fs.readFileSync(O,'utf8').replace(/\r\n/g,'\n'));
let feil=0;{const r=spawnSync(process.execPath,['smaafil-laas-test.js'],{cwd:__dirname,stdio:'inherit',timeout:3e5});if(r.status!==0)feil++}
for(const del of['oppdater','avslag','drept']){const r=spawnSync(process.execPath,['opptak-omstart-app-test.js','.',del,N],{cwd:__dirname,stdio:'inherit',timeout:42e4});console.log((r.status===0?'ok   ':'FEIL ')+del+' ferdig '+r.status);if(r.status!==0)feil++}
console.log(feil+' feil');process.exit(feil?1:0);
