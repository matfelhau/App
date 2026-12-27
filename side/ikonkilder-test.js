// Ekte ikoner uten programfil: fra Steam på PC-en, startmenyen og bildeserveren til Steam. Kjør etter build.py: node side/ikonkilder-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/neste-test.js','utf8'),i=felles.indexOf("\n{const p=await ko({ko:['Hades II','Valheim','Finnes ikke']});"),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=new Function('require','__dirname',felles.slice(0,i)+'\n`;return kode')(require,__dirname)+String.raw`
{const P=n=>'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJgg'+'g'.repeat(n)+'==',h='c'.repeat(40),vent=async p=>{for(let i=0;i<10;i++){await p.clock.runFor(200);await new Promise(r=>setTimeout(r,15))}};
const D={v:1,days:{'2026-12-26':dg({'Blue Prince':60,Valheim:50,'The Sims 4':40,Ukjent:30})},apps:{'Blue Prince':{c:'Spill'},Valheim:{c:'Spill'},'The Sims 4':{c:'Spill'},Ukjent:{c:'Spill'}}},f={'steamauto:':'1','steameide:':JSON.stringify({spill:[['1569580','Blue Prince',60,h],['5','Farlig',0,'../x']]}),'steamikon:892970':P(1),'startikon:The Sims 4':P(2)};
f['prikon:https://media.steampowered.com/steamcommunity/public/images/apps/1569580/'+h+'.jpg']=P(3);
const p=await apne(D,f),ik=n=>p.evaluate(n=>{const e=document.createElement('div');e.innerHTML=document.querySelector('[data-spill="'+n+'"].app')?.outerHTML||'';return e.firstChild?.getAttribute('src')||e.firstChild?.tagName||'ingen'},n);
await p.til('pc-tid');await vent(p);
ok('Steam har ikonet på PC-en',await ik('Valheim')===P(1),await ik('Valheim'));ok('fra snarveien i startmenyen',await ik('The Sims 4')===P(2),await ik('The Sims 4'));ok('fra Steam når det ikke ligger på PC-en',await ik('Blue Prince')===P(3),await ik('Blue Prince'));ok('ingen kilde gir merket som før',await ik('Ukjent')==='I',await ik('Ukjent'));
ok('bare ekte adresser lagres',await p.evaluate(()=>JSON.parse(localStorage.getItem('altmulig-steamikoner')).L.length)===1);await p.close()}
ok('ingen feil på siden',!errs.length,errs.join('\n'));console.log(pass,'ok',fail,'feil');await b.close();process.exit(fail?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
