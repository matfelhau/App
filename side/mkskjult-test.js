// Et skjult spill i Game Market: aldri navn, ikon eller bilde, men andelene, prisene og Company er som før. Kjør etter build.py: node side/mkskjult-test.js
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/firma-test.js','utf8'),i=felles.indexOf('await Promise.all(['),AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=felles.slice(0,i).replace('(async()=>{const b','const b')+`
const til='2027-01-20',nu=T(til,'20:00');
const lag=(skj,eide=true)=>data(til,{...RIK,ldr:{t:'2026-12-20',p:0,m:'2027-01',r:1},skjulte:skj?['Beta']:[],market:[[T('2027-01-02'),'Alfa',12,20],...(eide?[[T('2027-01-03'),'Beta',8,20],[T('2027-01-06'),'Beta',-2,24]]:[])],firma:{b:[B(),B({id:'b',g:'Beta',k:'arena',n:'Beta Arena',p:1})],h:[],a:[{id:'nova',t:T('2027-01-03','09:00'),m:5000,l:{}}]}});
// Alt som kan leses eller høres på siden, også det som vises når du peker. data-id brukes bare av koden.
const ser=p=>p.evaluate(()=>{const U=[];for(const r of[document.getElementById('main'),document.querySelector('dialog[open]')].filter(Boolean)){U.push(r.innerText);for(const e of r.querySelectorAll('*'))for(const a of['aria-label','title','data-tip','placeholder','alt'])if(e.hasAttribute(a))U.push(e.getAttribute(a));for(const e of r.querySelectorAll('input:not([type=checkbox])'))U.push(e.value);for(const e of r.querySelectorAll('[data-spill],[data-prog]'))U.push(e.dataset.spill||e.dataset.prog)}return U.join('\\n')});
const gå=async(p,navn)=>{const s=await ser(p);ok('uten navnet: '+navn,!/Beta/.test(s),(s.match(/.{0,60}Beta.{0,40}/)||[])[0])};
await Promise.all([
async()=>{const p=await apne(lag(true),nu);await p.tikk();
  await marked(p,'t');ok('står som Hidden game når du eier andeler',/Hidden game/.test(await ser(p)));await gå(p,'Games');
  await trykk(p,'#main [data-do=maksje][data-id=Beta]');ok('og kan fortsatt åpnes og selges',await p.e("aksje==='Beta'")&&/Hidden game/.test(await t(p,'.bsh')));await gå(p,'grafen');await trykk(p,'[data-do=maksje][data-id=Alfa]');await trykk(p,'#bsmb');await gå(p,'Compare with');await trykk(p,'[data-do=bsmed][data-id=Beta]');await gå(p,'to linjer');
  await p.e('bsFlis=false;draw();1');await gå(p,'listen');await p.e('bsFlis=true;draw();1');await gå(p,'rutene');
  for(const v of['x','l','c','f']){await marked(p,v);await gå(p,v)}await marked(p,'x');await trykk(p,'#main [data-do=invelg]');await gå(p,'ett fond');ok('Your coins har andelene med',(await marked(p,'c'),/Hidden game/.test(await ser(p))));
  await marked(p,'f');await trykk(p,'.fzr [data-do=fiaapne][data-id=b]');ok('bedriften heter det typen heter',await p.inputValue('#finv')==='Arena');await gå(p,'vinduet for bedriften');await trykk(p,'[data-do=close]');ok('navnet du ga den, er ikke endret',(await les(p)).b[1].n==='Beta Arena');
  await trykk(p,'[data-do=fihun]');await gå(p,'den ansatte');await trykk(p,'[data-do=close]');
  await p.context().close()},
async()=>{const p=await apne(lag(true,false),nu);await p.tikk();await marked(p,'t');ok('uten andeler er det ikke på markedet i det hele tatt',!/Beta|Hidden game/.test(await ser(p)));await p.context().close()},
async()=>{const d=lag(true);d.mynt.sett={u:'2027-01-04',n:7};d.firma.b.forEach(b=>b.i={'2027-01-18':[T('2027-01-18','06:00'),20]});d.mynt.ut='2027-01-18';const p=await apne(d,nu);await p.tikk();await marked(p,'t');await p.clock.runFor(500);ok('mandagen viser utbetalingen',await p.locator('dialog[open] .oyr').count()>1);await gå(p,'mandagen');await p.context().close()},
async()=>{const R=[];for(const s of[false,true]){const p=await apne(lag(s),nu);await p.tikk();R.push(await p.e('(()=>{const K=kurser();return[...K.keys()].map(g=>[g,naa(K,g)]).concat([[verdi(K),ubrukt()]],K.ldr.map(o=>o.V))})()'));await p.context().close()}ok('å skjule et spill flytter ingen priser, coins eller plasser',JSON.stringify(R[0])===JSON.stringify(R[1]))},
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.stack.slice(0,700))})));ok('ingen feil på siden',!errs.filter(e=>!/network error/.test(e)).length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
