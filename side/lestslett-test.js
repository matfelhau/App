// node side/lestslett-test.js [eldre index.html]. Simulerer bare svar fra opptakene, aldri ekte opptak.
const fs=require('node:fs'),a=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const les=f=>fs.readFileSync(f,'utf8'),mock=les(__dirname+'/test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const fil='~/AppData/Local/AltMulig/app/data.json',A='Genshin Impact',B='Honkai: Star Rail',dag='2026-12-26',J=JSON.stringify;
const s={v:1,imported:true,sess:[],apps:{[A]:{c:'Spill'},[B]:{c:'Spill'}},days:{[dag]:{a:{[A]:30,[B]:20},h:Array(24).fill(0),ai:[]}}};
function prøve(){
  window.pr={klar:()=>loaded&&!!child,lagre:()=>save(),slett:n=>n?slettNoe([n]):DO.wipeyes(),angre:()=>$('slu').onclick(),les:async()=>{await gqLes();await save()},sett:(a,b)=>{
    const r=desk.fs.readFile,w=desk.fs.writeFile;
    window.lås=true;window.kall=[];
    let navn=[a,b];
    desk.fs.readFile=async(k,...v)=>k==='lestalt:'?JSON.stringify({navn}):k==='lestsiste:'?'{}':k==='lesthendelser:'?JSON.stringify(navn.map(spill=>({nokkel:spill+'|dailies|1',spill,type:'dailies',bevis:{},kl:Date.now()-6e4}))):r(k,...v);
    desk.fs.writeFile=async(k,t,...v)=>{
      if(k==='lestslett:'){kall.push(t);if(lås)throw Error('EBUSY');navn=t?navn.filter(n=>!JSON.parse(t).includes(n)):[];return true}
      if(k==='lesthent:'){navn=JSON.parse(t).navn;return true}
      if(k==='slett-kopier:')window.kopier=true;
      return w(k,t,...v)
    }
  }}
}
(async()=>{
 const b=await chromium.launch();
 try{
  async function åpne(d,gammel){
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='http://maya.invalid/';
    const html=les(gammel||__dirname+'/index.html').replaceAll("location.protocol==='app:'","location.protocol=='http:'").replace('</script></body>',()=>'\n('+prøve+')();</script></body>');
    await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
    await p.addInitScript('('+mock+')('+J({__own:1,[fil]:J(d)})+')');
    await p.clock.install({time:new Date('2026-12-26T16:00:00+01:00')});await p.clock.pauseAt(new Date('2026-12-26T17:00:00+01:00'));await p.goto(adr);
    for(let i=0;i<40&&!await p.evaluate(()=>pr.klar());i++)await p.clock.runFor(100);
    a.ok(await p.evaluate(()=>!!pr.klar()));await p.evaluate(([a,b])=>pr.sett(a,b),[A,B]);return p
  }
  const filen=p=>p.evaluate(f=>JSON.parse(__F[f]),fil),har=(d,n)=>d.gacha?.some(x=>x.n===n&&x.hd?.[dag]===2);
  for(const n of [null,A]){
    let p=await åpne(s);await p.evaluate(()=>pr.les());a.ok(har(await filen(p),A));
    await p.evaluate(n=>pr.slett(n),n);const varsel=await p.textContent(n?'#dlg':'#msg');a.match(varsel,/The numbers read from your recordings weren’t deleted yet. MAYA keeps trying./);
    if(process.argv[3]){
      await p.clock.runFor(350);
      for(const colorScheme of ['light','dark'])for(const width of [1400,1000,900,640,420]){
        await p.emulateMedia({colorScheme});await p.setViewportSize({width,height:940});await p.clock.runFor(40);
        const r=await p.locator(n?'#dlg':'#msg').boundingBox();a.ok(r&&r.x>=0&&r.x+r.width<=width+1);
        if(width===420||width===1400)await p.screenshot({path:process.argv[3]+'/'+colorScheme+(n?'spill':'alt')+width+'.jpg',quality:85})
      }
    }
    if(!n)a.ok(await p.evaluate(()=>window.kopier));
    await p.evaluate(()=>pr.les());let d=await filen(p);
    a.deepEqual(d.lestVenter,n?[A]:'alt');a.ok(!har(d,A));a.equal(!!har(d,B),!!n);
    if(n){await p.evaluate(()=>pr.angre());const u=await filen(p);a.ok(!u.lestVenter&&har(u,A));await p.clock.fastForward(65000);a.equal(await p.evaluate(()=>kall.length),1)}
    await p.close();
    if(process.argv[2]){p=await åpne(d,process.argv[2]);await p.evaluate(()=>pr.lagre());d=await filen(p);a.deepEqual(d.lestVenter,n?[A]:'alt');await p.close()}
    p=await åpne(d);await p.evaluate(()=>pr.les());a.ok(!har(await filen(p),A));await p.evaluate(()=>lås=false);await p.clock.fastForward(65000);await p.evaluate(()=>pr.les());
    d=await filen(p);a.ok(!d.lestVenter&&!har(d,A));a.equal(!!har(d,B),!!n);a.deepEqual(await p.evaluate(()=>kall),[n?J([A]):'']);await p.close();
    console.log(n?'Ett spill, Undo, omstart og nytt forsøk OK':'Alt, sikkerhetskopier, omstart og nytt forsøk OK')
  }
  const p=await åpne({...s,lestVenter:[12]});await p.clock.fastForward(65000);await p.evaluate(()=>pr.les());a.ok(!(await filen(p)).lestVenter);a.deepEqual(await p.evaluate(()=>kall),[]);console.log('Skadet felt blir ikke en sletteordre')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
