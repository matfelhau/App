// Funn fra Codex: negativ saldo etter sletting, uken i Fantasy to ganger, siste dag i Battle pass, dager fram i tid, og pausene i Time of day. Kjør etter build.py: node side/codex2-test.js
const fs=require('fs'),bors=fs.readFileSync(__dirname+'/bors-test.js','utf8'),i=bors.indexOf('await Promise.all([\nasync')+20,j=bors.lastIndexOf('\n].map(f=>f()');
const prover=()=>[
async()=>{ // Musen: dager fram i tid regnes ikke med
  const d=data({[dag(0)]:{Alfa:700}},{apps:sp('Alfa')});d.days[dag(0)].mus=1000;d.days[dag(-1)]={a:{},h:Array(24).fill(0),ai:[],mus:5000};const p=await børs(d);await p.gå('milepaeler');const t=await p.t('#view');ok('bare dagene fram til i dag',/across Norway100 km/.test(t)&&!/600 km/.test(t),t.slice(0,300));await p.context().close()},
async()=>{ // Siste dag i Battle pass
  const d=data({[dag(0)]:{Alfa:60}},{apps:sp('Alfa'),pass:[{id:'a',n:'Alfa',s:'',max:3,slutt:dag(0),L:[[Date.parse(dag(1)+'T10:00Z'),1],[Date.parse(dag(0)+'T10:01Z'),2]]}]});const p=await apne(d,'spill',1400,0,NU,'pass');let t='';await p.evaluate(()=>{location.hash='gacha'});await p.clock.runFor(200);t=await p.t('#view');ok('nivået som mangler i dag, og ikke «just in time»',/You need 1 level today/.test(t)&&!/just in time|You will make it/.test(t),t.slice(0,300));await p.context().close()},
async()=>{ // Pausen regnes ikke med i timen
  const s=kl(dag(1),'12:05'),o={n:'Alfa',s,e:s+70*6e4,m:61,b:[[s+55*6e4,s+64*6e4]]},d=data(D0(20,k=>({Alfa:k===1?61:0})),{apps:sp('Alfa'),sess:[o]}),p=await apne(d,'spill',1400,0,NU);await trykk(p,'[data-do=sfane][data-id=tid]');const t=await p.t('#view');ok('55 av 61 minutter ligger i den første timen',/12:00 to 13:00/.test(t),(t.match(/Time of day.{0,80}/)||[])[0]);await p.context().close()}
];
new (Object.getPrototypeOf(async()=>{}).constructor)('require','__dirname','process',bors.slice(0,i)+prover.toString().slice(6,-2).replace(/\\\\/g,'\\')+bors.slice(j))(require,__dirname,process);
