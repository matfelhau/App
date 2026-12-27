// Knappene står stille når et valg bytter innhold. Kjør etter build.py: node side/staarstille-test.js
// Bruker oppsettet i compare-test.js, med egne prøver.
const fs=require('fs'),cmp=fs.readFileSync(__dirname+'/compare-test.js','utf8'),i=cmp.indexOf('await Promise.all([\nasync')+20,j=cmp.lastIndexOf('\n].map(f=>f()');
const prover=()=>[
async()=>{ // Cards og Table nederst på Time and stats, også når siden blir kortere
  const N=Array.from({length:14},(_,i)=>'Spill'+i),p=await Q(data(fyll(20,k=>Object.fromEntries(N.map((n,i)=>[n,60-i+k%3]))),{apps:sp(...N)}));await tid(p);
  const k=x=>'[data-do=gsvis][data-id='+x+']',y=()=>p.evaluate(()=>Math.round(document.querySelector('[data-do=gsvis]').getBoundingClientRect().top)),luft=()=>p.evaluate(()=>parseFloat(document.getElementById('view').style.paddingBottom)||0);
  await p.locator(k('kort')).scrollIntoViewIfNeeded();await p.evaluate(()=>document.querySelector('[data-do=gsvis]').scrollIntoView({block:'start'}));await p.clock.runFor(100);const Y=[await y()];for(const x of['tabell','kort','tabell']){await trykk(p,k(x));Y.push(await y())}
  ok('Cards og Table flytter seg ikke',Math.max(...Y)-Math.min(...Y)<=1,Y);
  await p.evaluate(()=>{document.getElementById('main').scrollTop=0;scrollTo(0,0)});await new Promise(r=>setTimeout(r,1500));await p.clock.runFor(500);ok('luften er borte når du ruller opp',await luft()===0,[await luft(),await p.evaluate(()=>{const m=document.getElementById('main');return[m.scrollTop,m.scrollHeight,m.clientHeight,document.body.className]})]);
  await p.context().close()},
async()=>{ // Compare: fanene øverst til høyre, på samme sted i begge
  const p=await Q(data(fyll(20,{Alfa:60,Beta:30}),{apps:sp('Alfa','Beta')}));await p.gå('to');const pos=()=>p.evaluate(()=>{const r=document.querySelector('[data-do=cmvis]').getBoundingClientRect();return[r.x,r.y].map(Math.round)}),a=await pos();await trykk(p,'[data-do=cmvis][data-id=mnd]');const b=await pos();ok('Games og Months står stille',Math.abs(a[0]-b[0])<=1&&Math.abs(a[1]-b[1])<=2,[a,b]);ok('ingen tom rad under',!await p.locator('.cmf').count());await p.context().close()},
];
new (Object.getPrototypeOf(async()=>{}).constructor)('require','__dirname','process',cmp.slice(0,i)+prover.toString().slice(6,-2).replace(/\\/g,'\\\\')+cmp.slice(j))(require,__dirname,process);
