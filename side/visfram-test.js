// Show me: fra nyheten rett til stedet, med en ramme rundt i to sekunder. Kjør etter build.py: node side/visfram-test.js
const kilde=require('fs').readFileSync(__dirname+'/veiene-test.js','utf8'),slutt=kilde.indexOf('\n',kilde.indexOf('const lukk='))+1,AsyncF=Object.getPrototypeOf(async()=>{}).constructor;
const kode=kilde.slice(0,slutt)+String.raw`
b=await chromium.launch();const ta=async(p,n)=>{if(process.env.BILDER)await p.screenshot({path:process.env.BILDER+'/vf-'+n+'.png'})};
// Stedene settes inn i loggen slik build.py gjør det: s = {teksten: stedet}.
const STED=[['Sessions: a day is easier to read','okter/vaner/An ordinary day'],['Cards has a new page','samlekort/milepaeler'],['Settings: a row for the gacha games','innstillinger/Games/Gacha games'],['Spending: the last 12 months','spending'],['AI: see the time','ai/aitid'],['League: the throne','challenges/league'],['PC time: the calendar','pc-tid/pckal'],['Heading that is gone','okter/vaner/Not there any more'],['A page that is gone','finnesikke'],['A part that is gone','okter/finnesikke'],['A part of Settings that is gone','innstillinger/Finnes ikke']],UTEN='An old line without a place';
const legg=p=>p.e('(()=>{const S='+JSON.stringify(STED)+';VLOGG.unshift({v:"9.9.9",d:VLOGG[0].d,n:[...S.map(x=>x[0]),'+JSON.stringify(UTEN)+'],r:[],s:Object.fromEntries(S)})})()');
const ramme=p=>p.evaluate(()=>{const e=document.getElementById('vfr');if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height].map(Math.round)}),linje=(p,t)=>p.locator('.vlr li',{hasText:t}).first();
{const p=await apne(data({}),{w:1400,hash:'versjoner'});await p.evaluate(()=>sessionStorage.setItem('altmulig-idel','Look'));const for1=await p.evaluate(()=>document.querySelector('.vlg').innerHTML);
 ok('linjene i loggen er tekst i siden',await p.e('VLOGG.every(x=>[...x.n,...x.r].every(t=>typeof t==="string"))'));
 await p.e('VLOGG.forEach(x=>{delete x.s});draw()');await p.vent(200);ok('uten felt er det ingen knapp',await p.locator('.vfk').count()===0);const gml=await p.evaluate(()=>document.querySelector('.vlr li').outerHTML);ok('og linjen ser ut som før',/^<li>(<b>|[^<])/.test(gml),gml);
 await legg(p);await p.e('draw()');await p.vent(200);await ta(p,'liste');
 ok('knapp på de sju stedene som finnes, og på det uten overskriften',await p.locator('.vfk').count()===8,await p.locator('.vfk').count());for(const t of['A page that is gone','A part that is gone','A part of Settings that is gone',UTEN])ok('ingen knapp: '+t,await linje(p,t).locator('button').count()===0);
 const x=await p.evaluate(()=>[...document.querySelectorAll('.vfk')].map(e=>Math.round(e.getBoundingClientRect().right)));ok('knappene står under hverandre',new Set(x).size===1,x);
 for(const[t,side,hode,vis]of[[0,'okter','An ordinary day',"oktV==='vaner'"],[1,'milepaeler','',''],[2,'innstillinger','Gacha games',"valgtDel()==='Games'"],[3,'spending','',''],[4,'ai','',"aiFane==='aitid'"],[5,'challenges','',"fane==='league'"],[6,'pc-tid','',"pcFane==='pckal'"]]){
  await p.evaluate(()=>location.hash='versjoner');await p.vent(200);const k=linje(p,STED[t][0]).locator('button');await k.focus();await p.keyboard.press('Enter');await p.vent(300);await p.vent(50);
  const s=await p.e('page'),R=await ramme(p),h=hode?await p.evaluate(h=>{const e=[...document.querySelectorAll('#view :is(h2,h3,label,b)')].find(e=>e.textContent.trim()===h&&e.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect();return[r.x,r.y,r.width,r.height]},hode):null;
  ok('åpner '+STED[t][1],s===side&&(!vis||await p.e(vis)),s);ok('rammen er der: '+STED[t][1],!!R&&R[2]>60&&R[3]>20&&(!hode||!!h&&R[0]<=h[0]&&R[1]<=h[1]+1&&R[0]+R[2]>=h[0]+h[2]&&R[1]+R[3]>=h[1]+h[3]),[R,h]);if(t<3)await ta(p,'sted'+t);
  await p.vent(2100);ok('og borte etter to sekunder: '+STED[t][1],await p.locator('#vfr').count()===0)}
 await p.evaluate(()=>location.hash='versjoner');await p.vent(200);await linje(p,'Heading that is gone').locator('button').click();await p.vent(300);ok('er overskriften borte, åpnes siden likevel, med rammen rundt den',await p.e('page')==='okter'&&!!await ramme(p));
 await p.evaluate(()=>location.hash='spending');await p.vent(200);ok('rammen blir ikke med til neste side',!await ramme(p));
 // Vinduet med nyheter.
 await p.e('box("New",nyheter(VLOGG[0].n))');await p.vent(200);ok('den samme knappen i vinduet med nyheter',await p.locator('#dlg .vfk').count()===8);await ta(p,'vindu');await p.locator('#dlg .vfk').first().click();await p.vent(300);ok('vinduet lukkes, og stedet åpnes',!await p.evaluate(()=>document.getElementById('dlg').open)&&await p.e('page')==='okter'&&!!await ramme(p));
 for(const w of[1000,760,420]){await p.setViewportSize({width:w,height:900});await p.evaluate(()=>location.hash='versjoner');await p.vent(300);ok('plass på '+w,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.vlr .vfk')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth&&e.scrollWidth<=e.clientWidth+1&&r.width>50})));await ta(p,'liste-'+w)}
 ok('ingen feil',!p.feil.length,p.feil)}
await b.close();console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0);`;
new AsyncF('require','process','__dirname','console',kode)(require,process,__dirname,console).catch(e=>{console.error(e);process.exit(1)});
