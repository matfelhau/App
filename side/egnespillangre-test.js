// Add a game. Vent med å skrive bildefilen til etter Undo i siste prøve.
const h=require('./testhjelp.js'),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const start=h.start().replace('writeFile:async(p,d)=>{',`writeFile:async(p,d)=>{
  if(d&&p.includes('/spillbilde-')&&F.__vent)await new Promise(r=>window.__slipp=r);`);
async function prover(){
  const {til}=require('./testhjelp.js'),B='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const aapne=async(x,f)=>{const p=await apne(x,f);await p.til('spill');await p.trykk('[data-do=sfane][data-id=bib]');await p.trykk('[data-do=bmangler]');return p};
  {const p=await aapne({apps:{Blender:{c:'Lage'}},days:{'2026-12-25':dg({Blender:50})}});
    await p.fill('#egnn','  blender ');
    ok('viser til programlisten og sperrer Add',await p.isDisabled('#mgk')&&/below/.test(await p.textContent('#egs')));
    await p.fill('#egnn','');await p.check('.mgl input[value="Blender"]');await p.trykk('#mgk');
    const d=await p.data();ok('avkrysning endrer kategori',d.apps.Blender.c==='Spill'&&!d.egne?.length);await p.close()}
  for(const modus of ['ny','fra før','sen']){
    const gammel='spillbilde-for.txt',før=modus==='fra før'?{bilder:{testspill:gammel},spillik:{testspill:B},bildetype:{testspill:'scene'},bildeform:{testspill:{s:[10,50,2]}},sider:{'Test Spill':{skift:true,lenker:[]}}}:{};
    const p=await aapne(før,{[MAPPE+'/'+gammel]:B,__vent:modus==='sen'});
    await p.fill('#egnn','Test Spill');const v=p.waitForEvent('filechooser');await p.click('#egb');
    await(await v).setFiles({name:'a.png',mimeType:'image/png',buffer:Buffer.from(B.split(',')[1],'base64')});
    await til(p,()=>p.locator('#egb img').count());await p.trykk('#mgk');
    if(modus==='sen')ok('venter på skriving',await til(p,()=>p.evaluate(()=>!!window.__slipp)));
    else ok('nytt bilde og ikon '+modus,await til(p,async()=>{const d=await p.data();return d.bilder?.testspill&&d.bilder.testspill!==gammel&&d.spillik?.testspill&&d.spillik.testspill!==B}));
    await p.trykk('#undo');if(modus==='sen')await p.evaluate(()=>window.__slipp());
    await p.clock.runFor(500);const d=await p.data();
    ok('Undo tar tilbake spillet og alle bildevalg '+modus,!d.egne?.length&&['bilder','spillik','bildetype','bildeform','sider'].every(k=>JSON.stringify(d[k]||{})===JSON.stringify(før[k]||{})));
    ok('bare gammel bildefil har innhold '+modus,await p.F(MAPPE+'/'+gammel)===B&&await p.evaluate(g=>Object.keys(__F).every(k=>!k.includes('/spillbilde-')||k.endsWith(g)||!__F[k]),gammel));await p.close()
  }
  ok('ingen feil på siden',!errs.length,errs);console.log(pass+' ok '+fail+' feil')
}
new AsyncF('require','__dirname',start+new Function('return`'+h.hode()+'`')()+'\ntry{await ('+prover.toString()+')()}finally{await b.close()}process.exitCode=fail?1:0')(require,__dirname).catch(e=>{console.error(e);process.exitCode=1});
