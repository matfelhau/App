// Connections i Settings: tjenestene, merkene og hva som sendes. Kjør etter build.py: node side/koblinger-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/nyere-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,i).replace('(async()=>{const b','const b')+`
const del=async p=>{await p.gå('innstillinger');await p.click(await p.isVisible('.idl')?'.idl [data-id=Connections]':'#idb');if(!await p.isVisible('.idl'))await p.click('.idm [data-id=Connections]');await p.clock.runFor(200)},rad=(p,n)=>p.evaluate(n=>[...document.querySelectorAll('.idd .row')].find(r=>r.querySelector('label')?.textContent===n)?.textContent.replace(/\\\\s+/g,' ')||'',n);
await Promise.all([
async()=>{const p=await apne(data({[dag(1)]:{Alfa:60}},{apps:sp('Alfa')}),'oversikt',1400,1);await p.evaluate(()=>sessionStorage.setItem('altmulig-idel','General'));await del(p);
  for(const n of['Steam','Torn','Music','Claude Code','Codex','Without signing in'])ok('raden for '+n,!!await rad(p,n),await p.t('.idd'));
  ok('ingenting er koblet til',!await p.locator('.idd .tg,.idd .tag').filter({hasText:'Connected'}).count()&&await p.locator('[data-do=steamtimer]').count()===1&&await p.locator('[data-do=tnkoble]').count()===1&&await p.locator('[data-do=stkoble]').count()>=1&&await rad(p,'Twitch'));ok('Minecraft bare når du har det',!await rad(p,'Minecraft worlds'));
  await p.click('[data-do=kobhva]');const t=await p.t('#dlg');ok('hva som sendes',/LRCLIB/.test(t)&&/MusicBrainz/.test(t)&&/GitHub/.test(t),t);await p.keyboard.press('Escape');
  for(const w of[1280,700,420]){await p.setViewportSize({width:w,height:800});await p.clock.runFor(150);ok('får plass på '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.idd .row *')].every(e=>e.getBoundingClientRect().right<=innerWidth+1)))}
  await p.setViewportSize({width:1280,height:800});ok('Streamers er borte',!await p.locator('.idl [data-id=Streamers]').count());ok('Torn står bare i listen når det er koblet til',!await p.locator('.idl [data-id=Torn]').count());await p.context().close()},
async()=>{const p=await apne(data({[dag(1)]:{Minecraft:60}},{apps:sp('Minecraft')}),'oversikt');await p.evaluate(()=>sessionStorage.setItem('altmulig-idel','General'));await del(p);ok('Minecraft står der når du har spilt det',/page for Minecraft/.test(await rad(p,'Minecraft worlds')));await p.context().close()},
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,500))})));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
