// Stopper bygget når noe MAYA gir til PowerShell nærmer seg det Windows tåler? På Windows prøves også grensen på ekte. Kjør: node kommandolinje-test.js
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),{linjer,feil,maal,GRENSE}=require('./kommandolinje.js');
let galt=0;const ok=(n,c,x)=>{if(!c)galt++;console.log((c?'ok   ':'FEIL ')+n,c?'':JSON.stringify(x)?.slice(0,900))};
const S=path.join(__dirname,'src'),K=()=>Object.fromEntries(fs.readdirSync(S).filter(f=>/\.js$/.test(f)).map(f=>[f,fs.readFileSync(path.join(S,f),'utf8').replace(/\r\n/g,'\n')])),s=fs.readFileSync(path.join(__dirname,'..','side','maling.js'),'utf8').replace(/\r\n/g,'\n'),i=s.indexOf('const PS='),PS=eval(s.slice(i+9,s.indexOf(';\nfunction take',i)));
const med=f=>{const k=K();f(k);return feil(k,PS)},L=linjer(K());
ok('alt er langt under grensen nå',!feil(K(),PS).length,feil(K(),PS));
const antall=Object.values(K()).join('').match(/'-(Encoded)?Command'/g).length;ok(`alle ${antall} stedene er målt`,L.length===antall&&L.every(l=>l[2]>0),L);
ok('måleskriptet kan bli så langt det vil',!feil(K(),PS+' '.repeat(1e5)).length);
for(const[navn,sted]of[['musikkKode','const musikkKode=`'],['AIVINDU','AIVINDU=String.raw`'],['spillukkKode',"spillukkKode='"],['hent',"hent='"],['MAPPER',"MAPPER='"]]){
  let traff=false;const f=med(k=>{const m=new RegExp(navn+'=(?:String\\.raw)?[`\'"]').exec(k['core.js']);if(!m)return;traff=true;const j=m.index+m[0].length;k['core.js']=k['core.js'].slice(0,j)+'$a=1;'.repeat(5400)+k['core.js'].slice(j)});ok('stopper når '+navn+' blir for lang',traff&&f.length===1&&f[0].includes(navn),[traff,f])}
ok('stopper når måleskriptet går på kommandolinjen igjen',med(k=>k['core.js']=k['core.js'].replace("'-InputFormat','None','-Command',MAALSTART]","'-Command',bundle.files['maling.txt']]")).length>=1);
ok('stopper på et nytt sted prøven ikke kjenner',med(k=>k['ny.js']="spawn('powershell.exe',['-Command',hvaSomHelst])").some(f=>/ny\.js: hvaSomHelst er ikke målt/.test(f)));
ok('stopper på æ, ø og å i måleskriptet',feil(K(),PS+' #ø').length===1);ok('stopper på linjeskift i måleskriptet',feil(K(),PS+'\n').length===1);
(async()=>{
  if(process.platform==='win32'){
    const kjor=n=>spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"'svar'".padEnd(n-100)],{encoding:'utf8',windowsHide:true});
    const a=kjor(GRENSE),b=kjor(33000);ok('Windows tar en linje på grensen',a.stdout?.includes('svar'),[a.error,a.stderr]);ok('og stopper på 33 000, så grensen er ekte',!!b.error,b.stdout);
    const p=maal(`$fyll='${'x'.repeat(2e5)}'; [Console]::Out.WriteLine("lengde "+$fyll.Length+" "+$MyInvocation.ScriptName); [Console]::Out.WriteLine($global:fyll.Length)`);let u='',e='';p.stdout.on('data',d=>u+=d);p.stderr.on('data',d=>e+=d);const kode=await new Promise(r=>p.on('close',r));
    ok('et skript på 200 000 tegn kjøres helt og globalt',kode===0&&u.includes('lengde 200000')&&/^200000\r?$/m.test(u)&&!e.trim(),[kode,u,e]);
  }
  console.log(galt+' feil');process.exit(galt?1:0);
})();
