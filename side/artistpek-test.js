// Boksen for en artist når du peker på en sang, og boksen for et spill på All stats og til venstre. Alt er oppdiktet. Kjør etter build.py: node side/artistpek-test.js
// Verktøyene er de samme som i veiene-test.js.
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+`
const SA=[['Salt and Timber','Low Harbour',200,'Tide Tables'],['Lamplighter','Low Harbour',95,''],['Clear Fruit','Glass Orchard',208,'Orchard Road'],['No Name','',100,'']];
function musikk(x={}){const D=data({lytt:SA,...x}),l=(k,L)=>{const d=D.days[dag(k)]||=({a:{},h:Array(24).fill(0),ai:[]});d.ly=L};l(40,[0,40000,200]);l(1,[0,40000,200,0,40400,200,1,41000,95,2,42000,208]);l(0,[0,30000,200]);return D}
const til=async(p,h)=>{await p.evaluate(h=>location.hash=h,h);await p.vent()},pek=async(p,s)=>{await p.mouse.move(2,2);await p.hover(s);await p.vent(400)},boks=(p,id)=>p.evaluate(id=>{const e=document.getElementById(id);return e&&!e.hidden?e.innerText.replace(/\\s+/g,' '):''},id);
const fri=(p,id,rad)=>p.evaluate(([id,s])=>{const R=[...document.querySelectorAll(s)].find(e=>e.matches(':hover')),a=document.getElementById(id).getBoundingClientRect(),b=(R.closest('li,tr')||R).getBoundingClientRect(),l=document.getElementById('slin').getBoundingClientRect();return(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom)&&(!l.height||a.bottom<=l.top)&&a.top>=0&&a.left>=0},[id,rad]);
const inn=async(p,id,y)=>{const r=await p.locator('#'+id).boundingBox();await p.mouse.move(r.x+r.width/2,y||r.y+60,{steps:14});await p.vent(60);return p.evaluate(id=>!document.getElementById(id).hidden&&document.getElementById(id).classList.contains('inne'),id)};
b=await chromium.launch();
await Promise.all([
async()=>{ // All stats
  const p=await apne(musikk(),{hash:'stats'});await p.vent(600);await pek(p,'.alsl a >> nth=0');const t=await boks(p,'titt');
  ok('artisten, tiden, avspillingene og sangen du hører mest',/Low Harbour.*Today.*Last 7 days 11 min.*Plays 5.*All time 14 min.*Most played: Salt and Timber/.test(t),t);
  ok('boksen står ved siden av raden',await p.evaluate(()=>{const a=document.getElementById('titt').getBoundingClientRect(),b=document.querySelector('.alsl a').getBoundingClientRect(),t=document.querySelector('#titt .arpkb>.mqb').getBoundingClientRect();return(a.right<=b.left||a.left>=b.right)&&a.left>=0&&Math.abs(t.width-a.width)<4}));
  ok('musa kan flyttes inn på den',await inn(p,'titt'));await p.mouse.down();await p.mouse.up();await p.vent();ok('og et trykk åpner artisten i Music',await p.evaluate(()=>location.hash)==='#musikk/Low%20Harbour'&&!await boks(p,'titt'));
  await p.hover('#view a[href*="/song/"] >> nth=0');await p.vent(400);ok('på siden til artisten kommer den ikke',!await boks(p,'titt'));
  await til(p,'stats');await p.click('.alsl a >> nth=0');await p.vent();ok('raden åpner også artisten',await p.evaluate(()=>location.hash)==='#musikk/Low%20Harbour');
  await til(p,'stats');await pek(p,'.alst a >> nth=0');const s=await boks(p,'tip');ok('bildet av et spill har boksen for spillet',/Last 7 days.*(Longest|Today).*All time/.test(s),s);ok('boksen ligger under timene',await fri(p,'tip','.alst a'));ok('og den kan trykkes på',await inn(p,'tip'));await p.mouse.down();await p.mouse.up();await p.vent();ok('siden til spillet',/^#spill\\//.test(await p.evaluate(()=>location.hash)));
  await til(p,'stats/games');await pek(p,'.alsv a.alsj >> nth=0');ok('listen til venstre på All stats',/All time/.test(await boks(p,'tip'))&&await inn(p,'tip'));await p.context().close()},
async()=>{ // Sidemenyen, Music og avrundingen
  const p=await apne(musikk(),{hash:'spill'});await p.vent(400);if(await p.locator('#minespill a').count()){await pek(p,'#minespill a >> nth=0');ok('spillene i sidemenyen',/All time/.test(await boks(p,'tip'))&&await p.evaluate(()=>document.getElementById('tip').getBoundingClientRect().left>=document.querySelector('#minespill a').getBoundingClientRect().right))}else ok('spillene i sidemenyen finnes',false);
  await til(p,'musikk');await pek(p,'#view a[href="#musikk/Glass%20Orchard"] >> nth=0');ok('artister på siden Music',/Glass Orchard.*Plays 1/.test(await boks(p,'titt')),await boks(p,'titt'));
  for(const h of[1000,760])for(const i of[0,2]){await p.setViewportSize({width:1300,height:h});await p.vent();const S='#view li a[href*="/song/"]';await p.locator(S).nth(i).scrollIntoViewIfNeeded();await p.mouse.move(2,2);await p.vent();await p.locator(S).nth(i).hover();await p.vent(450);ok('dekker verken raden eller linjen nederst '+h+' '+i,!!await boks(p,'titt')&&await fri(p,'titt',S));if(h===1000)ok('musa når boksen fra raden '+i,await inn(p,'titt',await p.locator(S).nth(i).boundingBox().then(r=>r.y+r.height/2)))}
  ok('35,6 minutter skrives likt overalt',await p.e("[tt(35.6),dur(35.6),tt(59.96),dur(59.96)].join()")==='35 min,35 min,60 min,1 h'||await p.e("tt(35.6)===dur(35.6)"));
  await p.e("(store.days['"+dag(0)+"'].a['Hades II']=50,store.sess=store.sess.filter(x=>x.n!=='Hades II').concat({n:'Hades II',s:Date.now()-3e5,e:Date.now(),m:4}),1)");const h=await p.e("medBuf(()=>spillInfo('Hades II'))");ok('lengste økt vises ikke når øktene mangler',!/Longest/.test(h)&&/Today<\\/dt><dd>50 min/.test(h),h.slice(-600));await p.context().close()},
].map(f=>f().catch(e=>ok('krasj',false,e.stack))));
await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','__dirname','process','globalThis',kode)(require,__dirname,process,globalThis).catch(e=>{console.error(e);process.exit(1)});
