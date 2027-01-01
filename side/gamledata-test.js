// Gamle data fra før endringer i lagringen. Kjør etter build.py med node side/gamledata-test.js.
// Filene er små eksempler på formatene før endringene på hovedgrenen. Utgave i filnavnet følger program/package.json.
// 0.6.4–0.43.0: dager, timer per program, skjulte spill og valg før egne Steam-filer (37815333, fd4b8576, cf326608, 026bbd7b, c735777a).
// 0.45.0 og 0.59.0: Steam uten sum før 15939526, økter med pause før Minecraft (b0cba008).
// 0.61.0–0.64.0: verdener uten leseliste før 8ab50155, ingen sangliste før 655c1f2a.
// 0.75.0–0.78.0: sangpar før 21674729, varighet og album før 001653c3 og dagslogg uten app før 5a5d805b.
// 0.88.0–0.99.0: Minecraft uten detaljtall før 5e05c012, sang per app (2b5dd03f), kjøp (192934d3), gacha (56f7220f).
// 0.113.0–0.196.0: før minuttfilen (62562d54), to lagringsfiler, flere kopisteder (4827a1de) og nummer ved gjenoppretting (09482682).
const a=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{rolig,til}=require('./testhjelp.js');
const les=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),mock=les('test.js').replace("version:'0.6.4'","version:'"+require('../program/package.json').version+"'").split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const H=les('index.html'),i=H.lastIndexOf('</script>'),html=H.slice(0,i)+';globalThis.INNE=s=>eval(s);'+H.slice(i);
const rot='~/AppData/Local/AltMulig/app/',fil=rot+'data.json',tid=+new Date('2026-12-28T15:00:00+01:00');
const data=f=>les('gamledata/'+f),egne=['prestasjoner.json','verdener.json','okter.json'];
function sjekk(d,s){
 a.deepEqual(Object.keys(s.days).filter(k=>Object.keys(s.days[k].a||{}).length).sort(),Object.keys(d.days).sort());
 for(const [k,x]of Object.entries(d.days)){
  for(const f of ['a','h','t','ly'])if(x[f])a.deepEqual(s.days[k]?.[f],x[f],k+' '+f);
 }
 a.deepEqual(s.sess.map(({n,s,e,m,b,mu,ap})=>[n,s,e,m,b,mu,ap]),d.sess.map(({n,s,e,m,b,mu,ap})=>[n,s,e,m,b,mu,ap]));
 for(const f of ['theme','tekst','gjem','morkt','farge','off','lyttav','hide','sanger','lytt','diskkopi','diskmer','framtid','foer','steam','tilbakeNr','gacha','links'])if(f in d)a.deepEqual(s[f],d[f],f);
 // Nuller i Minecraft utelates når lagringen ryddes.
 if(d.mcokt){const mc=L=>L.map(([t,id,n,x,u])=>[t,id,n,'bmdrhfalt'.split('').map(k=>x[k]??0),u]);a.deepEqual(mc(s.mcokt),mc(d.mcokt))}
 if(d.penger)for(const f of ['val','kj','ab'])a.deepEqual(s.penger?.[f],d.penger[f],f);
}
async function prøv(b,f){
 const tekst=data(f),d=JSON.parse(tekst),nr=Number(f.split('.')[1]);
 let F={__own:true,[fil]:tekst};
 // Første import fra Spilldagbok skal skje én gang selv om kilden fortsatt finnes ved neste start.
 if(f==='dagbok.json'){
  F['~/AppData/Local/Spilldagbok/okter.json']=data('okter.json');
  const fasit=JSON.parse(data('0.6.4-grunn.json'));d.days=fasit.days;d.sess=fasit.sess;
 }
 // Format 1 fra 62562d54. Siste økt finnes bare i minuttfilen. Beregn kontrollsummene uten appens kode.
 if(nr===125){
  const sha=t=>require('node:crypto').createHash('sha256').update(t).digest('hex'),fra='2026-12-15',grunn=JSON.parse(data('0.123.0-lydav.json'));
  grunn.utg=d.utg;F[fil]=JSON.stringify(grunn);
  F[rot+'data-kopi-naa.json']=JSON.stringify([[1,sha(F[fil]),fra,sha(fra+'|'+JSON.stringify(d))],d]);
 }
 if(nr>=45)F[rot+egne[0]]=data(egne[0]);if(nr>=61)F[rot+egne[1]]=data(egne[1]);
 for(let gang=0;gang<2;gang++){
  const c=await b.newContext({timezoneId:'Europe/Oslo',locale:'en-GB'}),p=await c.newPage(),feil=[];
  try{
   p.on('pageerror',e=>feil.push(e.message));await p.route(/^https?:/,r=>r.abort());
   await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
   await p.addInitScript('('+mock+')('+JSON.stringify(F)+')');
   rolig(p);await p.clock.install({time:tid});
   await p.goto(require('node:url').pathToFileURL(__dirname+'/index.html').href+'#spill');
   const les=s=>p.evaluate(s=>INNE(s),s);
   a.ok(await til(p,()=>les('loaded&&!demo')),'åpnet ikke');sjekk(d,await les('store'));
   if(nr>=45)a.ok(await til(p,()=>les('PR?.[123]?.tall?.[0]?.[1]===2')),'Steam');
   if(nr>=61){await les('mcLast()');a.ok(await til(p,()=>les('MC?.v.a?.tall?.b===14')),'Minecraft')}
   const sider=await les('Object.keys(V)');
   for(const side of sider){
    // Områder under arbeid og visninger som trenger en bestemt økt, kveld, hylle eller et klipp.
    if(['oversikt','okter','events','veien','okt','kveld','klippvis','hylle'].includes(side))continue;
    await p.evaluate(k=>{location.hash=k},side);await p.clock.runFor(100);
    a.equal(await les('page'),side);
    const v=await p.locator('#view').innerText();a.ok(v.trim(),side+' er tom');
    a.doesNotMatch(v,/TypeError|ReferenceError|Something went wrong:|RangeError/);
    a.deepEqual(feil,[],side);
   }
   a.equal(await les('save()'),true);sjekk(d,await les('store'));
   sjekk(d,JSON.parse(await p.evaluate(()=>window.__lagret())));
   const disk=await p.evaluate(()=>window.__F);
   F={__own:true,...Object.fromEntries(Object.entries(disk).filter(([k])=>k.startsWith('~/')))};
   sjekk(d,JSON.parse(F[fil]));a.deepEqual(feil,[]);
  }finally{await c.close()}
 }
}
(async()=>{
 const b=await chromium.launch(),filer=fs.readdirSync(__dirname+'/gamledata').filter(f=>f.endsWith('.json')&&!egne.includes(f)&&(!process.argv[2]||f.includes(process.argv[2])));
 a.ok(filer.length);if(!process.argv[2]){a.ok(filer.filter(f=>f.startsWith('0.')).length>=12);for(const f of ['halv.json','nyere.json'])a.ok(filer.includes(f),f)}let n=0;try{await Promise.all([1,2].map(async()=>{for(let f;f=filer.shift();){try{await prøv(b,f);n++;console.log('ok',f)}catch(e){console.error('FAIL',f,e);process.exitCode=1}}}))}finally{await b.close()}console.log(n,'ok')
})().catch(e=>{console.error(e);process.exitCode=1});
