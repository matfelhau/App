// Play på coverne i Music: hvit med svart pil, alltid synlig, også mens den laster og når musa er et annet sted. Alt er oppdiktet. Kjør etter build.py: node side/coverplay-test.js
const fs=require('fs'),les=n=>fs.readFileSync(__dirname+'/'+n,'utf8'),før=(t,s)=>t.slice(0,t.indexOf(s)),AsyncF=Object.getPrototypeOf(async()=>{}).constructor,Mo=les('musokt-test.js'),HJELP=eval('`'+før(Mo.slice(Mo.indexOf('const S=(n')),'await Promise.all([')+'`');
let M=les('musikkside-test.js');M=M.slice(M.indexOf('const AR=['));const FYLL=eval('`'+før(M,'await Promise.all([')+'`');
const kode=før(les('nyere-test.js'),'await Promise.all([').replace('(async()=>{const b','const b').replace('time:NU','time:d.__nu||NU').replace('{__own:1,','{__own:1,...(d.__F||{}),')+HJELP+FYLL+`
const ro=async(p,ms=1200)=>{await p.clock.runFor(ms);await new Promise(r=>setTimeout(r,120));await p.clock.runFor(100)},ta=async(p,n)=>process.env.BILDER&&p.screenshot({path:process.env.BILDER+'/cover-'+n+'.png'});
const SA=[['Salt and Timber','Low Harbour','Album 1',200],['Clear Fruit','Glass Orchard','Album 2',208],['Signal Bloom','Velvet Antenna','Album 1',190],['Paper Moon','Low Harbour','Album 2',180]],cdata=()=>{const d=full(30,{lister:[{id:'l1',n:'Late night',at:3,s:SA},{id:'l2',n:'Morning walk',at:2,s:SA.slice(1,2)},{id:'l3',n:'Empty one',at:1,s:[]}]});d.__F=process.env.OMSLAG?JSON.parse(fs.readFileSync(process.env.OMSLAG,'utf8')):{};return d};
// Synlig, hvit rund flate med svart tegn på, og hele knappen ligger på coveret
const csett=(p,q,flate='',cover='.lstb,.mqb')=>p.evaluate(([q,flate,cover])=>[...document.querySelectorAll(q)].map(k=>{const s=getComputedStyle(k),f=getComputedStyle(k,flate||null),r=k.getBoundingClientRect(),c=k.parentElement.querySelector(cover).getBoundingClientRect(),w=flate?parseFloat(f.width):r.width;return{syn:+s.opacity===1&&s.visibility==='visible',hvit:f.backgroundColor==='rgb(255, 255, 255)',svart:s.color==='rgb(17, 17, 20)',rund:f.borderRadius==='50%',paa:r.left>=c.left-1&&r.right<=c.right+1&&r.top>=c.top-1&&r.bottom<=c.bottom+1,w}}),[q,flate,cover]);
const crett=L=>L.length>0&&L.every(x=>x.syn&&x.hvit&&x.svart&&x.rund&&x.paa);
await Promise.all([
...[['lys',1280],['mork',1280],['lys',420],['mork',420]].map(([tema,w])=>async()=>{
  const p=await apne({...cdata(),theme:tema==='mork'?'dark':'light'},'musikk',w,1),n=tema+' '+w;await ro(p);await p.mouse.move(3,3);await p.evaluate(t=>document.documentElement.dataset.theme=t,tema==='mork'?'dark':'light');
  await fane(p,'muhist');await ro(p);for(let i=await p.locator('.hih[aria-expanded=false]').count();i&&!await p.locator('.lsbi').count();i--){await p.locator('.hih[aria-expanded=false]').first().click();await ro(p,200)}await p.mouse.move(3,3);
  let L=await csett(p,'#view .lsbi>.lspk','::before');ok(n+': små cover har hvit play uten at musa er der',crett(L),L.slice(0,3));await ta(p,'smaa-'+tema+w);
  await p.locator('#view .mql>li:has(.lsbi)').nth(1).hover({timeout:4000});await p.clock.runFor(400);L=await csett(p,'#view .lsbi>.lspk','::before');ok(n+': og på alle radene når musa er på én',crett(L),L.slice(0,3));await p.mouse.move(3,3);
  await fane(p,'mulister');await ro(p);L=await csett(p,'#view .lstp');ok(n+': spillelistene har den, og den tomme har ingen',crett(L)&&L.length===2&&L[0].w===44,L);await ta(p,'lister-'+tema+w);
  // Mens den laster, står den på samme sted med ringen i svart
  const sted=()=>p.evaluate(()=>{const r=document.querySelector('.lstp').getBoundingClientRect();return[r.left,r.top,r.width].map(Math.round).join()}),a=await sted();
  await p.evaluate(()=>{document.querySelector('.lstp').click();window.__F['sangko:']=JSON.stringify({s:'finner',i:0,n:4,id:'l1',t:'Salt and Timber',a:'Low Harbour'})});await ro(p,300);L=await csett(p,'#view .lstp');
  ok(n+': laster på det coveret du trykket på, og bare der',crett(L)&&await p.locator('.lstp .aysp').count()===1&&await p.locator('[data-l=l1] .lstp .aysp').count()===1&&await sted()===a&&await p.evaluate(()=>getComputedStyle(document.querySelector('.lstp .aysp')).color==='rgb(17, 17, 20)'),[L,a,await sted()]);await ta(p,'laster-'+tema+w);
  await p.context().close()}),
].map(f=>f().catch(e=>{feil++;console.log('FAIL krasj '+e.message.slice(0,500))})));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass,'ok',feil,'feil');process.exit(feil?1:0)`;
new AsyncF('require','__dirname','process',kode)(require,__dirname,process);
