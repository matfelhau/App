// Innholdet i sidepanelet for en økt: tallene, pausene, sangene og det som ikke skal vises. Alt er oppdiktet. Kjør etter build.py: node side/oktpanel-test.js
// Verktøyene er de samme som i enokt-test.js.
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/enokt-test.js','utf8'),i=felles.indexOf('\nawait Promise.all(['),j=felles.lastIndexOf('].map(f=>f().catch(');
const deler=String.raw`
async()=>{
  const x=S('Alfa',dag(1),'18:00',100),s=Math.floor(x.s/1e3);x.m=82;x.b=[[x.s+30*6e4,x.s+40*6e4],[x.s+60*6e4,x.s+68*6e4],[x.s+80*6e4,x.s+80*6e4+3e4]];x.mu=[0,s+60,1,s+300,0,s+600,2,s+900,3,s+1200];
  const G=S('Alfa',dag(3),'18:00',150),B=S('Beta',dag(2),'17:00',40),p=await apne(lag([G,B,x],{sanger:[['Første <b>sang</b>','Low Tide',200,'','Spotify'],['Andre','North',200,'','Spotify'],['Tredje','North',200,'','Spotify'],['Fjerde','North',200,'','Spotify']]}),'okter');
  const vis=n=>p.evaluate(n=>{const d=document.getElementById('prv')||document.body.appendChild(Object.assign(document.createElement('div'),{id:'prv'}));d.style.cssText='width:300px';d.innerHTML=(0,eval)('medDato(()=>opnInnhold(gameSess().find(x=>x.n==='+JSON.stringify(n[0])+'&&Math.round(x.m)==='+n[1]+')))');return d.innerText.replace(/\\s+/g,' ')},n);
  const t=await vis(['Alfa',82]);ok('tallene',/^1 h 22 min played 2 breaks 2nd longest of 2 3 h 52 min in all 18:00 to 19:40/.test(t),t);
  const L=await p.evaluate(()=>{const l=document.querySelector('#prv .opnl').getBoundingClientRect();return[...document.querySelectorAll('#prv .opnl i')].map(e=>{const r=e.getBoundingClientRect();return[Math.round((r.left-l.left)/l.width*100),Math.round((r.right-l.left)/l.width*100)]})});ok('linjen har hull der pausene var',JSON.stringify(L)==='[[0,30],[40,60],[68,100]]',L);
  ok('sangene, den du hørte mest først',/Songs 4 in all Første <b>sang<\\/b> 2 plays Andre 1 play Tredje 1 play$/.test(t),t);ok('navn er tekst',!await p.locator('#prv .el b').count());ok('raden åpner artisten',await p.locator('#prv .opnr').first().getAttribute('href')==='#musikk/Low%20Tide');
  ok('ingenting går utenfor',await p.evaluate(()=>[...document.querySelectorAll('#prv *')].every(e=>e.getBoundingClientRect().right<=document.getElementById('prv').getBoundingClientRect().right+1)));
  const b=await vis(['Beta',40]);ok('en økt uten pauser og sanger viser bare tiden',b==='40 min played 17:00 to 17:40',b);await p.context().close()},
`;
new Function('require','__dirname','process',felles.slice(0,i)+'\nawait Promise.all(['+deler+felles.slice(j))(require,__dirname,process);
