// Ligger Claude Code eller Codex to steder, spør MAYA begge hvilken utgave de er, kort tid etter start. Det skal vente når et spill er foran. Koden hentes rett fra core.js. Kjør: node program/startvent-test.js
const a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{EventEmitter}=require('node:events');
const K=fs.readFileSync(path.join(__dirname,'src','core.js'),'utf8').replace(/\r/g,''),del=(fra,til)=>{const i=K.indexOf(fra),j=K.indexOf(til,i);return i<0||j<0?'':K.slice(i,j)},kode=del('const programSteder=','// Åpner et vindu med claude eller codex i mappen.')+del('const sporSteder=','\n');a.ok(kode);
const lag=oppe=>{let nå=0,ur=[];const startet=[],finnes=/^[/\\]?(?:[a-z]:)?[/\\](en|to)[/\\]claude(\.exe)?$/i,x={s:false,m:false};
  const spawn=f=>{startet.push(f);const p=new EventEmitter;p.stdout=new EventEmitter;queueMicrotask(()=>p.emit('close',0));return p},tid=(f,ms)=>{ur.push([nå+ms,f]);return{unref(){}}};
  const en=path.resolve('/en'),to=path.resolve('/to'),f=new Function('x','process','path','fs','spawn','setTimeout','win32','HOME','DIR','lib',kode.replaceAll('spillMålt','x.m').replace(/\bspiller\b/g,'x.s')+';return 1');
  f(x,{env:{PATH:[en,to].join(path.delimiter)},uptime:()=>oppe+nå/1e3},path,{existsSync:p=>finnes.test(p)},spawn,tid,false,path.resolve('/hjem'),path.resolve('/'),{newer:()=>false});
  return{x,startet,gaa:async ms=>{const til=nå+ms;for(;;){ur.sort((a,b)=>a[0]-b[0]);if(!ur.length||ur[0][0]>til)break;const[t,g]=ur.shift();nå=t;g();await new Promise(setImmediate)}nå=til}}};
(async()=>{
  let m=lag(1);m.x.m=true;await m.gaa(5e3);a.equal(m.startet.length,2,'uten spill spørres begge med en gang');
  m=lag(1);await m.gaa(1e4);a.equal(m.startet.length,0,'før den første målingen startes ingenting');m.x.m=m.x.s=true;await m.gaa(36e5);a.equal(m.startet.length,0,'mens spillet er foran startes ingenting');m.x.s=false;await m.gaa(3e3);a.equal(m.startet.length,2,'når spillet er lukket spørres de');
  m=lag(1);await m.gaa(17e4);a.equal(m.startet.length,0);await m.gaa(2e4);a.equal(m.startet.length,2,'kommer målingen aldri, ventes det høyst tre minutter');
  console.log('OK: Claude Code og Codex startes ikke mens et spill er foran')})().catch(e=>{console.error(e.message);process.exit(1)});
