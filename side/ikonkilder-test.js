// Ekte ikoner uten programfil: fra Steam på PC-en, startmenyen og bildeserveren til Steam. Kjør etter build.py: node side/ikonkilder-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/neste-test.js','utf8'),i=felles.indexOf("\n{const p=await ko({ko:['Hades II','Valheim','Finnes ikke']});"),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=new Function('require','__dirname',felles.slice(0,i)+'\n`;return kode')(require,__dirname)+String.raw`
// Ikonet hentes og prøves som bilde før det vises, og det tar ulik tid. Vent til det er der, i stedet for en fast tid.
const kom=async(p,f,v)=>!!await require('./testhjelp.js').til(p,async()=>await f()===v);
// Tre hele PNG-filer med én piksel hver: rød, grønn og blå.
const P=n=>'data:image/png;base64,'+[
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGN4rSMJAAM2ATFY2CsLAAAAAElFTkSuQmCC',
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNQ2JUCAAI8AT/+sNGpAAAAAElFTkSuQmCC',
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNQsHgNAAG/AURYjr0mAAAAAElFTkSuQmCC'][n-1];
{const h='c'.repeat(40),vent=async p=>{for(let i=0;i<10;i++){await p.clock.runFor(200);await new Promise(r=>setTimeout(r,15))}};
const D={v:1,days:{'2026-12-26':dg({'Blue Prince':60,Valheim:50,'The Sims 4':40,Ukjent:30})},apps:{'Blue Prince':{c:'Spill'},Valheim:{c:'Spill'},'The Sims 4':{c:'Spill'},Ukjent:{c:'Spill'}}},f={'steamauto:':'1','steameide:':JSON.stringify({spill:[['1569580','Blue Prince',60,h],['5','Farlig',0,'../x']]}),'steamikon:892970':P(1),'startikon:The Sims 4':P(2)};
f['prikon:https://media.steampowered.com/steamcommunity/public/images/apps/1569580/'+h+'.jpg']=P(3);
const p=await apne(D,f),ik=n=>p.evaluate(n=>{const e=document.createElement('div');e.innerHTML=document.querySelector('[data-spill="'+n+'"].app')?.outerHTML||'';return e.firstChild?.getAttribute('src')||e.firstChild?.tagName||'ingen'},n);
await p.til('pc-tid');await vent(p);
ok('Steam har ikonet på PC-en',await kom(p,()=>ik('Valheim'),P(1)),await ik('Valheim'));ok('fra snarveien i startmenyen',await kom(p,()=>ik('The Sims 4'),P(2)),await ik('The Sims 4'));ok('fra Steam når det ikke ligger på PC-en',await kom(p,()=>ik('Blue Prince'),P(3)),await ik('Blue Prince'));ok('ingen kilde gir merket som før',await kom(p,()=>ik('Ukjent'),'I'),await ik('Ukjent'));
ok('bare ekte adresser lagres',await p.evaluate(()=>JSON.parse(localStorage.getItem('altmulig-steamikoner')).L.length)===1);await p.close()}
{const sti='C:\\\\Games\\\\AFK Journey\\\\game\\\\AFK Journey.exe',vent=async p=>{for(let i=0;i<14;i++){await p.clock.runFor(200);await new Promise(r=>setTimeout(r,15))}},D={v:1,days:{'2026-12-26':dg({'AFK Journey':60,Nettspill:50})},apps:{'AFK Journey':{c:'Spill',p:sti},Nettspill:{c:'Spill'}}},ik=(p,n)=>p.evaluate(n=>document.querySelector('[data-spill="'+n+'"].app')?.getAttribute('src')||'ingen',n);
 const p=await apne(D,{['naboikon:AFK Journey|'+sti]:P(1),'steamnavn:Nettspill':'4195600','nettikon:4195600':P(2)});/* Settes før siden leses. Skrives det rett før reload, kan nettleseren miste det. */await p.addInitScript(()=>localStorage.getItem('altmulig-bildenavn2')||localStorage.setItem('altmulig-bildenavn2',JSON.stringify([['Nettspill',['4195600',Date.now()]]])));await p.reload();await vent(p);await p.til('pc-tid');await vent(p);
 ok('har ikke programfilen eget ikon, brukes det til starteren',await kom(p,()=>ik(p,'AFK Journey'),P(1)),await ik(p,'AFK Journey'));ok('et spill som bare finnes i butikken til Steam, får ikonet derfra',await kom(p,()=>ik(p,'Nettspill'),P(2)),await ik(p,'Nettspill'));await p.close();
 const v='data:image/png;base64,'+P(3).slice(22),q=await apne({...D,spillik:{afkjourney:v,'afk journey':v,x:'javascript:1'}},{});await vent(q);await q.til('pc-tid');await vent(q);ok('ikonet du valgte, går foran',await kom(q,()=>ik(q,'AFK Journey'),v),await ik(q,'AFK Journey'));await q.close()}
ok('ingen feil på siden',!errs.length,errs.join('\n'));console.log(pass,'ok',fail,'feil');await b.close();process.exit(fail?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process).catch(e=>{console.error(e);process.exit(1)});
