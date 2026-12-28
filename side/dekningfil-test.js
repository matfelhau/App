// node side/dekningfil-test.js [eldre index.html]. Oppdiktede tall og skrivebordet fra test.js.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('node:fs'),a=require('node:assert/strict');
const les=f=>fs.readFileSync(f,'utf8'),mock=les(__dirname+'/test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json',kopi=fil.replace('data.json','data-kopi.json'),k='2026-12-31',d={t:[0,120],m:[30,45],a:[50,-1]},data={v:1,days:{},sess:[],apps:{},imported:true,dekning:{[k]:d}};
(async()=>{
  const b=await chromium.launch();
  async function åpne(s,eldre,frisk){
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='http://maya.invalid/';
    const html=les(eldre||__dirname+'/index.html').replaceAll("location.protocol==='app:'","location.protocol=='http:'").replace('</script></body>',()=>'\nwindow.pr={klar:()=>loaded&&child!==null,les:()=>store.dekning,skriv:()=>save(),slett:()=>slettMaalt(store,["Example"]),alt:()=>DO.wipeyes(),tilbake:d=>gaaTilbake({f:"fil",d,dag:"2026-12-31"}),steam:()=>steamLes(""),ai:()=>aiTell()};</script></body>');
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
    const F={__own:1,[fil]:JSON.stringify(s),'steamauto:':'1','steamtimer:':'{"spill":[]}','ailogg:':'{"st":"ok","L":[]}'};
    if(frisk)F[kopi]=JSON.stringify(frisk);
    await p.addInitScript('('+mock+')('+JSON.stringify(F)+')');
    await p.clock.install({time:new Date('2027-01-01T11:55:00+01:00')});await p.clock.pauseAt(new Date('2027-01-01T12:00:00+01:00'));
    await p.goto(adr);for(let i=0;i<40&&!await p.evaluate(()=>pr.klar());i++)await p.clock.runFor(150);
    a.ok(await p.evaluate(()=>!!pr.klar()));return p
  }
  try{
    const lagre=async p=>{a.ok(await p.evaluate(()=>pr.skriv()));return p.evaluate(f=>JSON.parse(__F[f]),fil)};
    let s=data;
    if(process.argv[2]){const g=await åpne(s,process.argv[2]);s=await lagre(g);a.deepEqual(s.dekning[k],d);await g.close();console.log('Eldre utgave OK')}
    const feil=structuredClone(s);feil.dekning[k].m=[-7];feil.dekning[k].t=[0,130];
    const p=await åpne(feil,null,s);a.deepEqual(await p.evaluate(k=>pr.les()[k],k),{...d,t:[0,130]});
    await p.evaluate(()=>{pr.slett();__send({k:'mt'});__send({k:'f',c:10,r:20,g:15,top:[],w:[]})});await p.clock.runFor(15000);
    await p.evaluate(async()=>{__send({k:'b',l:[]});__send({k:'f',c:20,r:30,g:10,top:[],w:[]});__send({k:'mt'});await pr.steam();await pr.ai()});
    const r=(await lagre(p)).dekning;a.deepEqual(r[k].m,d.m);const nå=r['2027-01-01'];
    a.equal(nå.m[1]-nå.m[0],15);a.ok(nå.a[0]>=0&&nå.s[0]>=0);
    a.deepEqual(nå.f,nå.m);
    // Andre svar mellom f og musikk skal ikke forlenge bitene når de to selv er stille.
    for(let i=0;i<4;i++){await p.clock.fastForward(30000);await p.evaluate(()=>__send({k:'t',n:'notepad',i:0,m:0,b:0}))}
    await p.evaluate(()=>{__send({k:'mu',t:'Example',p:1,l:120});__send({k:'x',l:[],r:[],i:[]});__send({k:'f',c:15,r:20,g:5,top:[],w:[]})});
    const etter=(await lagre(p)).dekning['2027-01-01'];
    a.deepEqual(etter.f,etter.m);a.equal(etter.m.length,4);a.equal(etter.f[2]-etter.f[1],120);
    a.ok(await p.evaluate(s=>pr.tilbake(s),s));a.deepEqual(await p.evaluate(k=>pr.les()[k],k),d);
    await p.evaluate(()=>pr.alt());a.equal((await lagre(p)).dekning,undefined);
    console.log('OK: skadet felt, kopi, sletting av ett navn, tomme svar, tilbake og slett alt')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
