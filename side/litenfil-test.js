// node side/litenfil-test.js [forrige index.html]. Bruk de virkelige lagringskallene med et skrivebord i minnet.
const fs=require('node:fs'),a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const les=f=>fs.readFileSync(f,'utf8'),mock=les(__dirname+'/test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const F='~/AppData/Local/AltMulig/app/data.json',L=F.replace('data.json','data-kopi-naa.json'),K=F.replace('data.json','data-kopi.json');
const prøve=`window.pr={
  klar:()=>loaded&&!!child,vent:()=>saving,
  legg:(n,k=Date.now())=>{store.apps.Example={c:'Spill'};const d=day(k);d.a.Example=n;d.h[0]=n;dirty=true},
  tall:()=>store.days['2027-01-01']?.a?.Example,
  lagre:b=>save(b?'minutt':''),slett:()=>slettNoe(['Example']),alt:()=>DO.wipeyes(),ut:()=>DO.export(),
  feil:()=>lagreFeil,
  lås:()=>{const w=desk.fs.writeFile;desk.fs.writeFile=(f,...a)=>f===FILE+'.tmp'?Promise.reject(Error('EBUSY')):w(f,...a);window.fri=()=>desk.fs.writeFile=w},
  klokke:()=>kopiT=0,
  nytt:()=>({onsker:store.onsker,evdato:store.evdato,dagrunde:store.dagrunde,jaktmer:store.jaktmer,kortsort:store.kortsort,links:store.links,yt:store.days['2027-01-01'].yt}),
  endre:()=>{store.onsker.l[0].h.push(['2027-01-01',9900]);store.onsker.l[0].u=99;store.evdato.f['gi:b:test:1']='a';store.dagrunde.h.push([1798000000000,1798000900000,[['Example',7]]]);store.jaktmer.push({n:'Other',r:0,til:'2027-06-01',fri:[]});store.kortsort='mest';store.links.push({id:'s2',n:'Two',u:'https://example.org/2',g:''});day(Date.now()).yt={144:[20,14,46,50]};dirty=true}
}`;
(async()=>{
  const b=await chromium.launch();
  async function åpne(filer,gammel){
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='https://maya.invalid/';
    const html=les(gammel||__dirname+'/index.html').replaceAll("location.protocol==='app:'","location.protocol=='https:'").replace('</script></body>',()=>'\n'+prøve+';</script></body>');
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
    await p.addInitScript('('+mock+')('+JSON.stringify({__own:1,...filer})+')');
    await p.clock.install({time:new Date('2027-01-01T11:55:00+01:00')});await p.clock.pauseAt(new Date('2027-01-01T12:00:00+01:00'));
    await p.goto(adr);for(let i=0;i<40&&!await p.evaluate(()=>pr.klar());i++)await p.clock.runFor(100);
    a.ok(await p.evaluate(()=>pr.klar()&&pr.vent()));return p
  }
  const filer=p=>p.evaluate(([F,L,K])=>Object.fromEntries([F,L,K,'nedlastinger:'].filter(f=>__F[f]).map(f=>[f,__F[f]])),[F,L,K]);
  try{
    let p;
    // Strømmen går rett etter en minuttlagring, og mens den neste skrives. Det som kom i 0.160.0 til 0.165.0, skal være slik det var et minutt før.
    {const base={days:{'2027-01-01':{a:{Example:5},h:[5,...Array(23).fill(0)],ai:[]}},sess:[],apps:{Example:{c:'Spill'},Other:{c:'Spill'}},imported:true,v:1,snarny:true,links:[{id:'s1',n:'One',u:'https://example.org/1',g:''}],jakt:{n:'Example',r:0,til:'2027-06-01',fri:[]},jaktmer:[],kortsort:'navn',
      onsker:{t:1798790000000,l:[{s:'777',n:'Game',d:'',e:1,p:19900,f:29900,til:0,u:150,h:[['2026-12-20',19900]]}]},evdato:{t:{gi:1798790000000},l:[{i:'gi:b:test:1',k:'gi',y:'b',n:'Test',a:'2027-01-05T06:008',b:'2027-01-26T17:598',u:'1'}],f:{}},dagrunde:{h:[[1797000000000,1797000900000,[['Example',12]]]]}};
     p=await åpne({[F]:JSON.stringify(base)});a.ok(await p.evaluate(()=>{dirty=true;return pr.lagre()}));await p.evaluate(()=>pr.endre());a.ok(await p.evaluate(()=>pr.lagre(true)));const N=await p.evaluate(()=>pr.nytt()),D=await filer(p);await p.close();a.ok(D[L]&&!D[F].includes('144'));a.equal(N.dagrunde.h.length,2);
     for(const [navn,X] of [['etter',{}],['i minuttfilen',{[L+'.tmp']:D[L].slice(0,900)}],['i hele filen',{[F+'.tmp']:D[F].slice(0,900)}],['i begge',{[F+'.tmp']:'',[L+'.tmp']:'[[1,'}]]){p=await åpne({...D,...X});a.deepEqual(await p.evaluate(()=>pr.nytt()),N,navn);await p.close()}
     console.log('ok strømbrudd: ønskelisten, Events, Daily run, Frames, snarveiene og Performance')}
    p=await åpne({[F]:JSON.stringify({days:{},sess:[],apps:{},imported:true,v:1})});
    a.ok(await p.evaluate(()=>{pr.legg(10);return pr.lagre()}));
    const kort=async n=>a.ok(await p.evaluate(n=>{pr.legg(n);return pr.lagre(true)},n));
    await kort(20);const B=await filer(p);a.ok(B[L]);a.equal(JSON.parse(B[F]).days['2027-01-01'].a.Example,10);await p.close();
    if(process.argv[2]){
      p=await åpne(B,process.argv[2]);a.equal(await p.evaluate(()=>pr.tall()),10);
      await p.evaluate(()=>{pr.legg(15);return pr.lagre()});const G=await filer(p);await p.close();
      p=await åpne(G);a.equal(await p.evaluate(()=>pr.tall()),15);await p.close();console.log('Forrige utgave lagret. Ny utgave så endringen og avviste den gamle minuttfilen.')
    }
    p=await åpne(B);a.equal(await p.evaluate(()=>pr.tall()),20);const R=await filer(p);a.ok(!R[L]);a.equal(JSON.parse(R[K]).days['2027-01-01'].a.Example,20);
    await kort(25);await p.evaluate(()=>pr.ut());a.equal(JSON.parse((await filer(p))['nedlastinger:']).days['2027-01-01'].a.Example,25);
    await kort(30);await p.evaluate(()=>{pr.klokke();return pr.lagre(true)});a.equal(JSON.parse((await filer(p))[K]).days['2027-01-01'].a.Example,30);
    a.equal(await p.evaluate(()=>{pr.lås();pr.legg(33);return pr.lagre()}),false);
    a.ok(await p.evaluate(()=>pr.feil()));a.equal(await p.evaluate(async()=>JSON.parse(await __lagret()).days['2027-01-01'].a.Example),33);
    await p.evaluate(()=>pr.alt());a.equal(await p.evaluate(async()=>JSON.parse(await __lagret()).days['2027-01-01'].a.Example),33);
    await p.evaluate(()=>fri());
    await kort(35);await p.evaluate(()=>{window.__lås=true;return pr.ut()});a.equal(JSON.parse((await filer(p))['nedlastinger:']).days['2027-01-01'].a.Example,25);
    await p.evaluate(()=>{window.__lås=false;return pr.slett()});const D=await filer(p);a.ok(!D[L]);a.ok(!JSON.parse(D[F]).days['2027-01-01']?.a?.Example);
    await p.evaluate(()=>document.getElementById('slu').onclick());a.equal(await p.evaluate(()=>pr.tall()),35);
    await kort(40);await p.evaluate(()=>pr.alt());const A=await filer(p);a.ok(!A[L]);a.deepEqual(JSON.parse(A[F]).days,{});
    console.log('OK: omstart, timekopi, eksport, låst fil, slett én, angre og slett alt')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
