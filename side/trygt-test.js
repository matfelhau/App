// Er tallene trygge? Fil som ikke kan leses, kopi hver time, og kopier som ikke ble tatt. Kjør etter build.py: node side/trygt-test.js
const fs=require('fs'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const start=fs.readFileSync(__dirname+'/innst-test.js','utf8'),kode=start.slice(start.indexOf('const{chromium}'),start.indexOf('await Promise.all([')).replace('(async()=>{const b','const b');
const prøver=async(apne,ok,data,dag,U,O,D)=>{
  const d=()=>data({[dag(0)]:{Alfa:30},[dag(1)]:{Alfa:90}},U),alfa=t=>JSON.parse(t).days[dag(0)]?.a.Alfa,mal=async(p,n)=>{for(let j=0;j<n;j++){await p.evaluate(o=>window.__send(o),{k:'t',n:'alfa',p:'',d:'Alfa',t:'',i:0});await p.clock.runFor(1e4)}};
  await Promise.all([
  async()=>{ // Filen finnes, men lar seg ikke lese
    const p=await apne(d(),'oversikt',{ekstra:{[O]:'!EIO: i/o error, read',[D+'/data-kopi.json']:JSON.stringify(d())}});ok('uleselig: ingen spørsmål med en gang',!await p.locator('#dlg[open]').count());
    await p.clock.runFor(7e4);ok('uleselig: etter et minutt får du valget',/can’t open your numbers/.test(await p.t('#dlg'))&&/goes up to Saturday 26 December/.test(await p.t('#dlg')),await p.t('#dlg'));if(process.env.BILDER)await p.screenshot({path:process.env.BILDER+'/trygt.png'});
    await p.click('#lsk');await p.clock.runFor(500);ok('uleselig: kopien tas i bruk, og filen blir liggende',alfa(await p.F(O))===30&&(await p.evaluate(()=>Object.keys(window.__F).filter(k=>/data-ulest-\d+\.json$/.test(k)).length))===1);await mal(p,14);ok('uleselig: målingen går',alfa(await p.F(O))>31,alfa(await p.F(O)));await p.context().close()},
  async()=>{ // Blir den ledig imens, brukes filen
    const p=await apne(d(),'oversikt',{ekstra:{[O]:'!EBUSY: resource busy',[D+'/data-kopi.json']:JSON.stringify(data({[dag(1)]:{Alfa:5}},U))}});await p.clock.runFor(7e4);await p.evaluate(([f,t])=>{window.__F[f]=t},[O,JSON.stringify(d())]);await p.click('#lsk');await p.clock.runFor(500);ok('ledig igjen: filen brukes, ikke kopien',alfa(await p.F(O))===30&&!await p.evaluate(()=>Object.keys(window.__F).some(k=>/ulest/.test(k))));await p.context().close();
    const q=await apne(d(),'oversikt',{ekstra:{[O]:'!EIO: i/o error, read'}});await q.clock.runFor(7e4);ok('uten kopi står det',/There is no copy/.test(await q.t('#dlg'))&&!await q.locator('#lsk').count());await q.context().close()},
  async()=>{ // Kopi hver time
    const p=await apne(d()),K=async()=>alfa(await p.F(D+'/data-kopi.json')),første=await K();await mal(p,60);ok('ti minutter senere er kopien den samme',await K()===første,await K());await mal(p,320);const nå=alfa(await p.F(O));ok('etter en time er kopien ny',await K()>første+40&&nå-await K()<20,[await K(),nå]);await p.context().close()},
  async()=>{ // Full disk
    const p=await apne(d());ok('kopien er tatt',/Last copy today/.test(await p.t('#main')));await p.context().close();
    const q=await apne({...d(),__fullt:1},'oversikt');await q.gå('innstillinger');ok('full disk: det står at kopien mangler',/No copy yet today/.test(await q.t('#main'))&&!/Last copy today/.test(await q.t('#main')),(await q.t('.dmg')));if(process.env.BILDER)await q.screenshot({path:process.env.BILDER+'/trygt2.png'});
    await q.evaluate(()=>{window.__fullt=false});await mal(q,370);ok('og den tas når det er plass',/Last copy today/.test(await q.t('#main')),await q.t('.dmg'));await q.context().close()}
  ].map(f=>f().catch(e=>ok('krasj',false,e.stack))));
};
new AsyncF('require','__dirname','process','prøver',kode.replace("await p.clock.install({time:nu})","if(d.__fullt)await p.addInitScript('window.__fullt=true');await p.clock.install({time:nu})")+`
await prøver(apne,ok,data,dag,U,O,D);ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`)(require,__dirname,process,prøver);
