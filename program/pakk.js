// Lager bundle.json (innebygd utgave) og oppdatering.json (signert). Bruk: node pakk.js 0.2.0 "nyhet" "nyhet"
const fs=require('fs'),crypto=require('crypto'),[v,...news]=process.argv.slice(2),A=__dirname+'/../side/',K=process.env.ALTMULIG_NOKKEL+'/';
// Siden ligger ikke i git. Den bygges alltid her, så en gammel side fra en annen gren aldri kan bli med ut.
require('child_process').execFileSync(process.platform==='win32'?'python':'python3',[A+'build.py'],{stdio:'ignore'});
let h=fs.readFileSync(A+'index.html','utf8');h=h.replace('../program/src/web/geist.woff2','app://alt/geist.woff2').replace(/<script type="application\/json"[^]*?<\/script>\n?/,'');
const s=fs.readFileSync(A+'maling.js','utf8'),i=s.indexOf('const PS='),e=s.indexOf(';\nfunction take',i),ps=eval(s.slice(i+9,e));
const data=JSON.stringify({v,shell:1,news,files:{'index.html':h,'core.js':fs.readFileSync(__dirname+'/src/core.js','utf8'),'opptak.js':fs.readFileSync(__dirname+'/src/opptak.js','utf8'),'opptak.cs':fs.readFileSync(__dirname+'/src/opptak.cs','utf8'),'maling.txt':ps,'geist.woff2':fs.readFileSync(__dirname+'/src/web/geist.woff2').toString('base64')}});
fs.writeFileSync(__dirname+'/src/bundle.json',data);fs.writeFileSync(__dirname+'/../oppdatering.json',JSON.stringify({sig:crypto.sign(null,Buffer.from(data,'utf8'),fs.readFileSync(K+'privat.pem')).toString('base64'),data}));fs.copyFileSync(K+'offentlig.pem',__dirname+'/src/offentlig.pem');
const p=JSON.parse(fs.readFileSync(__dirname+'/package.json'));p.version=v;fs.writeFileSync(__dirname+'/package.json',JSON.stringify(p,null,1));console.log(v,(data.length/1024|0)+' kB');
