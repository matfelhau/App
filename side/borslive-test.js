// Game Market: 1 min og 5 min, live. Kjør etter build.py: node side/borslive-test.js
// Bruker oppsettet i bors-test.js, med egne prøver.
const fs=require('fs'),bors=fs.readFileSync(__dirname+'/bors-test.js','utf8'),i=bors.indexOf('await Promise.all([\nasync')+20,j=bors.lastIndexOf('\n].map(f=>f()');
const prover=()=>[
async()=>{ // Linjen flytter seg, og enden er tallet i toppen
  const p=await børs(data(D0(30,k=>({Alfa:60,Beta:20})),{apps:sp('Alfa','Beta'),sess:[okt('Alfa',1,'20:00',60)]})),d=()=>p.getAttribute('#bls .c','d'),lik=async()=>(await p.t('#ble b'))===(await p.t('[data-pris]'));
  await v(p,'x');ok('ett minutt',(await d()).split(/[ML]/).length===63&&/The last minute, live/.test(await p.t('#bsu')),(await d()).split(/[ML]/).length);await p.clock.runFor(1000);const a=await d();await p.clock.runFor(1000);const b=await d();await p.clock.runFor(1000);const c=await d();ok('ny strek hvert sekund',a!==b&&b!==c);ok('enden er tallet i toppen',await lik(),[await p.t('#ble b'),await p.t('[data-pris]')]);
  const x=await p.evaluate(()=>{const e=document.getElementById('bls').getAnimations()[0];return e&&e.effect.getTiming().duration});ok('glir jevnt i ett sekund',x===1000,x);
  await v(p,'f');ok('fem minutter',(await d()).split(/[ML]/).length===303&&/4 min/.test(await p.t('#bll')));await p.clock.runFor(2000);ok('fortsatt samme tall',await lik());
  const pos=()=>p.evaluate(()=>{const r=document.querySelector('[data-do=prvis]').getBoundingClientRect();return[r.x,r.y].map(Math.round).join()}),P=[];for(const k of 'xfhdwma'){await v(p,k);P.push(await pos())}ok('knappene står på samme sted i alle sju',new Set(P).size===1,P);
  await v(p,'x');await trykk(p,'[data-do=bsmeny]');await trykk(p,'[data-do=bsmed][data-id=Beta]');ok('sammenligning går til 1 h',await p.getAttribute('[data-do=prvis][data-id=h]','aria-pressed')==='true'&&!await p.locator('#bll').count());await v(p,'x');ok('og 1 min tar bare det ene spillet',await p.locator('#bll').count()===1);await rent(p,'live');await p.context().close()},
async()=>{ // Mens et spill er foran, tegnes ingenting. Huskes til neste gang
  const p=await børs(data(D0(30,k=>({Alfa:60})),{apps:sp('Alfa'),sess:[okt('Alfa',1,'20:00',60)]}),{'altmulig-prisvis':'x'});ok('valget huskes',await p.locator('#bll').count()===1);
  await p.evaluate(()=>{document.hasFocus=()=>false});const d=()=>p.getAttribute('#bls .c','d');let a=await d();await p.clock.runFor(2000);ok('går videre når ingen spiller',a!==await d());await p.context().close()},
async()=>{ // Codex #31: et kjøp som er eldre enn vinduet, blir borte fra grafen
  const p=await børs(data(D0(30,k=>({Alfa:60})),{apps:sp('Alfa'),sess:[okt('Alfa',1,'20:00',60)]}),{'altmulig-prisvis':'x'});await p.evaluate(()=>{const i=document.createElement('i');i.className='hpk b';i.style.left='4%';document.getElementById('bll').append(i)});await p.clock.runFor(1000);ok('merket flytter seg',await p.locator('#bll .hpk').count()===1);await p.clock.runFor(4000);ok('og er borte når det er for gammelt',await p.locator('#bll .hpk').count()===0);await p.context().close()},
async()=>{ // Første dag: de korte er klare med en gang
  const p=await børs(data({[dag(0)]:{Alfa:47}},{apps:sp('Alfa'),sess:[okt('Alfa',0,'20:20',47)]}));ok('første dag: 1 min, 5 min, 1 h og Today',await p.locator('[data-do=prvis]:not([aria-disabled=true])').count()===4);await v(p,'f');ok('fem minutter første dag',await p.locator('#bll').count()===1);await rent(p,'første dag live');await p.context().close()}
];
new (Object.getPrototypeOf(async()=>{}).constructor)('require','__dirname','process',bors.slice(0,i)+prover.toString().slice(6,-2).replace(/\\/g,'\\\\')+bors.slice(j))(require,__dirname,process);
