// node side/slettevern-test.js etter build.py. Både filene og opptakene er oppdiktet.
const a=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require(process.env.PLAYWRIGHT||'playwright');
const {rolig,til,gaa}=require('./testhjelp.js'),les=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),J=JSON.stringify;
const mock=les('test.js').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,'');
const rot='~/AppData/Local/AltMulig/app/',fil=rot+'data.json',kopi=rot+'data-kopi.json',liten=rot+'data-kopi-naa.json';
const data=lestVenter=>J({v:1,tilbake:123,imported:true,days:{},apps:{},sess:[],lestVenter});
function prøve(){
  const kall=[];
  window.vern={klar:()=>loaded,lagre:lås=>{
    const skriv=desk.fs.writeFile;
    desk.fs.writeFile=async(k,...r)=>{if(k!=='lestslett:')return skriv(k,...r);kall.push(r[0]);if(lås)throw Error('EBUSY')};
    return save()
  },prøv:()=>laPrøvIgjen(),kall};
}
const html=les('index.html').replaceAll("location.protocol==='app:'","location.protocol==='https:'").replace('</script></body>',()=>'\n('+prøve+')();</script></body>');
(async()=>{
 const b=await chromium.launch();
 try{
  async function start(filer,ventet,låst=false){
    const p=await b.newPage({timezoneId:'Europe/Oslo'}),adr='https://maya.invalid/';
    try{
      await p.route('**/*',r=>r.request().url()===adr?r.fulfill({contentType:'text/html; charset=utf-8',body:html}):r.abort());
      await p.addInitScript('('+mock+')('+J({...filer,__own:1})+')');
      rolig(p);await p.clock.install({time:new Date('2026-12-26T17:00:00+01:00')});await p.goto(adr);
      a.ok(await til(p,()=>p.evaluate(()=>window.vern?.klar())));
      const før=await gaa(p,p.evaluate(async lås=>{await vern.lagre(lås);return {...__F}},låst));
      a.deepEqual(JSON.parse(før[fil]).lestVenter,ventet);
      await gaa(p,p.evaluate(()=>vern.prøv()));
      const [kall,etter]=await p.evaluate(()=>[vern.kall,{...__F}]);
      a.deepEqual(kall,ventet===undefined?[]:[ventet==='alt'?'':J(ventet)]);
      a.deepEqual(JSON.parse(etter[fil]).lestVenter,låst?ventet:undefined);
      return etter
    }finally{await p.close()}
  }
  const s=await start({[fil]:data(['Example',3]),[kopi]:data('alt')},['Example'],true);
  const t=await start({...s,[kopi]:data('alt')},['Example']);
  await start({...t,[kopi]:data('alt')},undefined);
  console.log('Bare Example, også etter lås, ny start og fullført sletting');
  for(const v of [null,'noe',{},[],[3,' ',false],undefined])await start({[fil]:data(v),[kopi]:data(['Other'])},undefined);
  for(const f of ['{',undefined])await start({[fil]:f,[kopi]:data('alt')},undefined);
  await start({[fil]:data(['A','','x'.repeat(513),'B','alt']),[kopi]:data('alt')},['A','B','alt']);
  await start({[fil]:data('alt'),[kopi]:data(['A'])},'alt');
  console.log('Ingen bestilling fra kopi eller skadet felt, gyldige valg beholdes');
  const sum=t=>require('node:crypto').createHash('sha256').update(t).digest('hex'),fra='2026-12-23',hel=data('alt'),ny=data(['B',3]);
  await start({[fil]:hel,[kopi]:data('alt'),[liten]:J([[1,sum(hel),fra,sum(fra+'|'+ny)],JSON.parse(ny)])},['B']);
  console.log('Den nyere minuttfilen gjelder også ved skade i listen')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
