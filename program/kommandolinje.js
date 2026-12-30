// Windows tar høyst 32 767 tegn på en kommandolinje. Er linjen lengre, starter ikke programmet, og da slutter MAYA å måle.
// Måler alt MAYA gir til PowerShell. pakk.js lager ingen utgave når en linje er over GRENSE, altså lenge før Windows stopper.
const GRENSE=27000;
// Slik Node skriver et argument på Windows: anførselstegn får en skråstrek foran.
const lengde=t=>t.replace(/(\\*)"/g,'$1$1\\"').length+100;
const tekst=(kode,navn)=>{const m=new RegExp('(?:const |let |[,;])'+navn+'=(String\\.raw)?([`\'"])').exec(kode);if(!m)return null;const s=m.index+m[0].length-1,q=m[2];let e=s+1;while(e<kode.length&&(kode[e]!==q||!m[1]&&kode[e-1]==='\\'&&/(^|[^\\])(\\\\)*\\$/.test(kode.slice(Math.max(0,e-20),e))))e++;try{return(0,eval)((m[1]||'')+kode.slice(s,e+1))}catch{return null}};
// kode: {filnavn: innhold}. Gir [[fil, navn, tegn]]. Tegn er null når prøven ikke fant teksten, og da må den legges til her.
function linjer(kode){
  const L=[];for(const f in kode)for(const m of kode[f].matchAll(/'-(EncodedCommand|Command)',(?:Buffer\.from\()?(?:(['"`])|([\w.]+))/g)){
    const navn=m[3]||'fast tekst',t=m[2]?kode[f].slice(m.index+m[0].length,kode[f].indexOf('\n',m.index)):tekst(kode[f],navn);
    L.push([f,navn,t===null?null:m[1]==='Command'?lengde(t):Math.ceil(Buffer.byteLength(t,'utf16le')/3)*4+100]);
  }return L}
// Sier fra om det som er galt, eller gir tom liste. Måleskriptet sendes på stdin, og må være ren ASCII på én linje.
function feil(kode,skript){
  const F=linjer(kode).filter(([,,n])=>n===null||n>GRENSE).map(([f,n,l])=>`${f}: ${n} ${l===null?'er ikke målt av kommandolinje.js':`er ${l} tegn på kommandolinjen, og grensen er ${GRENSE}`}`);
  if(!/^[\x20-\x7e]+$/.test(skript||''))F.push('Måleskriptet må være ren ASCII på én linje');
  if(!linjer(kode).some(([f,n])=>f==='core.js'&&n==='MAALSTART')||!kode['core.js'].includes("p.stdin.end(bundle.files['maling.txt'])"))F.push('Måleskriptet skal sendes på stdin, ikke på kommandolinjen');
  return F}
// Starter måleskriptet slik core.js gjør, til prøvene.
const maal=(skript,valg)=>{const p=require('child_process').spawn('powershell.exe',['-NoProfile','-NonInteractive','-InputFormat','None','-Command',tekst(require('fs').readFileSync(__dirname+'/src/core.js','utf8'),'MAALSTART')],{windowsHide:true,...valg});p.stdin.on('error',()=>{});p.stdin.end(skript);return p};
module.exports={linjer,feil,maal,lengde,GRENSE};
if(require.main===module){const fs=require('fs'),S=__dirname+'/src/',K=Object.fromEntries(fs.readdirSync(S).filter(f=>/\.js$/.test(f)).map(f=>[f,fs.readFileSync(S+f,'utf8')]));console.table(linjer(K))}
