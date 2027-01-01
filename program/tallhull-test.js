// #359. node program/tallhull-test.js. Bare en ny midlertidig mappe.
const a=require('node:assert/strict'),test=require('node:test'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
test('Utgaven avgjøres av første ulike tall, også etter 9',()=>{
  const {newer}=require('./src/lib');
  const L=['0.0.0','0.0.1','0.0.9','0.0.10','0.1.0','0.9.9','0.10.0','1.0.0','1.1.1','2.0.1','9.9.9','10.0.0'];
  L.forEach((x,i)=>L.forEach((y,j)=>a.equal(newer(x,y),i>j,x+' mot '+y)))
});
test('Sju dager tilbake, gammel kopi med BOM og feil ved siste skriving',async t=>{
  t.mock.timers.enable({apis:['Date'],now:+new Date(2028,0,2,0,10)});
  const DIR=fs.mkdtempSync(path.join(os.tmpdir(),'tall-')),M=path.join(DIR,'kopier'),data=path.join(DIR,'data.json');
  t.after(()=>fs.rmSync(DIR,{recursive:true,force:true}));
  const lag=(P=fs.promises)=>require('./src/kopi')({fs:{...fs,promises:P},DIR,DATA:DIR,HOME:DIR,env:{},path,crypto,
    state:{inst:'abcdef',kopimapper:[M]},velgFil:()=>data});
  const d={days:{a:{a:{A:8}}}},s=JSON.stringify(d);
  fs.writeFileSync(data,'\ufeff'+s);
  a.deepEqual(JSON.parse(await lag().LES['kopifil:']()).d,d);
  fs.writeFileSync(data,JSON.stringify({...d,_med:{gammel:true}}));
  const dato=k=>{const n=new Date();n.setDate(n.getDate()-k);return [n.getFullYear(),n.getMonth()+1,n.getDate()].map(x=>(''+x).padStart(2,'0')).join('-')};
  const skriv=(m,k)=>m.SKRIV['diskkopi:'](M+'\n'+dato(k));
  await a.rejects(skriv(lag(),8),/EINVAL/);await skriv(lag(),7);await skriv(lag(),0);
  const f=path.join(M,'MAYA '+dato(0)+' abcdef.json'),før=fs.readFileSync(f,'utf8');
  const les=lag({...fs.promises,readFile:async()=>før});
  const lest=JSON.parse(await les.LES['kopifil:']());
  a.deepEqual(lest.d,d);a.equal(lest.laget,Date.now());a.deepEqual(lest.filer,{});
  for(const days of [[],0]){
    fs.writeFileSync(data,JSON.stringify({days}));await a.rejects(lag().LES['kopifil:'](),/KOPI/)
  }
  fs.writeFileSync(data,'{"days":{}}');
  for(const code of ['ENOSPC','EDQUOT','EIO','EROFS']){
    const m=lag({...fs.promises,open:async(...x)=>{
      const h=await fs.promises.open(...x);
      return {writeFile:s=>h.writeFile(s),close:()=>h.close(),sync:async()=>{throw Object.assign(Error(code),{code})}}
    }});
    await a.rejects(skriv(m,0),{code});a.equal(fs.readFileSync(f,'utf8'),før);a.ok(!fs.existsSync(f+'.tmp'))
  }
});
