// Sessions: klippene i panelet for en økt. Alt er oppdiktet. Kjør etter build.py: node side/oktklipp-test.js
// Verktøyene er de samme som i enokt-test.js, og oppsettet som i oktsider-test.js.
const fs=require('fs'),felles=fs.readFileSync(__dirname+'/enokt-test.js','utf8'),i=felles.indexOf('\nawait Promise.all(['),j=felles.lastIndexOf('].map(f=>f().catch(');
const for_=String.raw`
const inne=(p,f,a)=>p.evaluate(([f,a])=>INNE('('+f+')')(a),[f.toString(),a]);
const E=(n,a,m,o={})=>({n,s:+new Date(a),e:+new Date(a)+m*6e4,m,...o}),D0=(n,o)=>({a:o,h:Array(24).fill(0),ai:[]});
const nå_=(L,nu,o={})=>({...lag(L,o),__nu:nu}),visn=async(p,k)=>{await inne(p,k=>{DO.oktvis2(k)},k);await vent(p)};
`;
const deler=String.raw`
async()=>{
  const x=E('Alfa','2027-01-08T17:00+01:00',120),y=E('Beta','2027-01-07T17:00+01:00',60),JPG='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAA//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AN//Z';
  const k=(id,min,o={})=>({id:'klipp0'+id,type:'klipp',n:'Alfa',s:x.s+min*6e4,l:30,b:1e6,k:0,spor:[],m:[],...o}),K=[k(1,30),k(2,60),k(3,90),k(4,110),k(5,-60),k(6,121),k(7,40,{n:'Beta'}),k(8,50,{type:'okt',l:3000})];
  const F=l=>({'opptak:':JSON.stringify({paa:true,verktoy:'klar',rester:{n:0,b:0},pst:0,koder:'x',tar:null,venter:false,lagrer:0,feil:'',nr:1,ryddet:0}),'opptakliste:':JSON.stringify({l,ledig:3e11,mappe:'D:'}),...Object.fromEntries(l.map(k=>['opptakbilde:'+k.id,JPG]))});
  const alt=F(K),uten0=Object.fromEntries(Object.entries(alt).filter(([k])=>!k.startsWith('opptakbilde:'))),p=await apne({...nå_([x,y],'2027-01-08T21:00:00+01:00'),__F:uten0},'okter',1400,1);await visn(p,'alle');const aapne=async x=>{await inne(p,id=>{OPAN.apne(id)},JSON.stringify([x.s,x.n]));await p.clock.runFor(700);await vent(p)},hoy=()=>p.evaluate(()=>document.querySelector('.opnk')?.getBoundingClientRect().height);
  // Bildene holdes igjen, så høyden før og etter kan måles.
  await p.evaluate(g=>{window.__G=g},alt);await inne(p,()=>{OQB.clear();OQE.clear();OQK.length=0});await aapne(x);
  ok('tre klipp fra økta, eldst først, og tallet på alle',(await p.alle('.opnk .m')).join()==='17:30,18:00,18:30'&&/Clips ?All 4/.test(await p.t('.opnd:has(.opnk) h3')),[await p.alle('.opnk .m'),await p.t('.bpc')]);ok('lengden står på bildet',(await p.alle('.opnk .oqb>span'))[0]==='0:30');
  const M=await p.$$eval('.opnl u',E=>E.map(e=>{const r=e.getBoundingClientRect(),l=e.parentElement.getBoundingClientRect();return Math.round((r.left+r.width/2-l.left)/l.width*100)}));ok('alle fire er merker på linjen, på rett plass',M.join()==='25,50,75,92',M);
  const h0=await hoy(),uten=await p.locator('.opnk img').count();await p.evaluate(()=>Object.assign(__F,__G));await inne(p,()=>{settOpptak()});await vent(p);await vent(p);ok('bildene kommer uten at noe flytter seg',uten===0&&await p.locator('.opnk img').count()===3&&await hoy()===h0,[uten,h0,await hoy()]);
  await p.click('[data-do=opnklalle]');await vent(p);ok('tallet viser resten, og fokus blir der',await p.locator('.opnk>div').count()===4&&await p.evaluate(()=>document.activeElement.dataset.do)==='opnklalle');ok('bildene som er hentet, står der med en gang',await p.locator('.opnk img').count()>=3);await p.click('[data-do=opnklalle]');await vent(p);ok('og skjuler dem igjen',await p.locator('.opnk>div').count()===3);
  await aapne(y);ok('ingen klipp, ingen del',!await p.locator('.opnk,.opnl u').count());await aapne(x);
  // Etter en omstart er lista ikke lest ennå. Da vises det fra sist.
  const s=await inne(p,()=>{OQL=null;oqHent=true;draw();return document.querySelectorAll('.opnk>div').length+'|'+document.querySelectorAll('.opnk img').length+'|'+document.querySelectorAll('.opnl u').length});ok('det som er hentet før, vises før lista er lest',s==='3|3|4',s);await inne(p,()=>{oqHent=false;oqNr=-1;oqVent=0;draw()});await vent(p);
  await inne(p,()=>{store.skjulte=['Alfa'];draw()});ok('klipp fra et skjult spill vises ikke',!await p.locator('.opnk').count());await inne(p,()=>{store.skjulte=[];draw()});await vent(p);
  await p.click('.opnk .oqb >> nth=1');await vent(p);ok('ett trykk åpner klippet',await her(p)==='#klippvis/klipp02',await her(p));await p.evaluate(()=>history.back());await vent(p);ok('og Tilbake går til økta som var åpen',await p.locator('.opnk>div').count()===3);await p.click('.opnl u >> nth=3');await vent(p);ok('merket åpner det også',await her(p)==='#klippvis/klipp04',await her(p));await p.context().close()},
`;
// Sidens egne funksjoner, så tallene kan leses rett fra dem.
const inn=k=>k.replace("felles.slice(0,i)","felles.slice(0,i).replace('body:SIDEN','body:(j=>SIDEN.slice(0,j)+\";globalThis.INNE=s=>eval(s);\"+SIDEN.slice(j))(SIDEN.lastIndexOf(\"</script>\"))')");
new Function('require','__dirname','process',inn(felles.slice(0,i))+for_.replaceAll('`','\\`')+'\nawait Promise.all(['+deler+felles.slice(j))(require,__dirname,process);
