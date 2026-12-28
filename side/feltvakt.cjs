// Kjør f.eks. node -r ./side/feltvakt.cjs side/innst-test.js etter build.py.
// Sett vakten bare i prøvens nettleser. Ingen verdier eller navn fra brukerens data logges.
const fs=require('node:fs'),sti=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const fil=sti.join(__dirname,'index.html'),start='function lagreTekst(s){';
const html=fs.readFileSync(fil,'utf8');
if(!html.includes(start))throw Error('Fant ikke lagreTekst. Bygg siden først.');
const unntak=sti.basename(process.argv[1])==='innst-test.js'?['menyrekke','korden']:[];
const body=html.replace(start,start+`
  if(s===store){
    console.debug('FELTVAKT');
    for(const k of Object.keys(s))if(s[k]!==undefined&&!feltHel(k,s[k]))console.debug('FELTVAKT '+k);
  }`);
const feil=new Set,åpne=chromium.launch.bind(chromium);
let lest=0;
chromium.launch=async(...valg)=>{
  const b=await åpne(...valg),ny=b.newContext.bind(b);
  b.newContext=async(...v)=>{
    const c=await ny(...v);
    c.on('console',m=>{
      const t=m.text();
      if(t==='FELTVAKT')lest++;
      else if(t.startsWith('FELTVAKT ')&&!unntak.includes(t.slice(9)))feil.add(t.slice(9))
    });
    await c.route(require('node:url').pathToFileURL(fil).href,r=>r.fulfill({contentType:'text/html',body}));
    return c
  };
  return b
};
process.on('exit',()=>{
  console.log('Feltvakt:',lest,'lagringer, avvist:',[...feil].join(', ')||'ingen');
  if(!lest||feil.size)process.exitCode=1
});
