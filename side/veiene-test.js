// Alle veiene inn i MAYA: søket, menyene, høyreklikk, varslene, Next, Shortcuts, Settings, lenkene på sidene, tilbakeknappen, gamle adresser og valg som er lagret fra en eldre utgave.
// Ingen av dem skal åpne en tom side, feil side, en fane som er borte eller gi en feil. Er noe flyttet, skal veien åpne det nye stedet. Kjør etter build.py: node side/veiene-test.js [bare denne delen]
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),fs=require('fs'),os=require('os'),mock=fs.readFileSync(__dirname+'/test.js','utf8').split('const mock=')[1].split('const D=')[0].trim().replace(/;$/,''),FIL='~/AppData/Local/AltMulig/app/data.json';
process.env.TZ='Europe/Oslo';let pass=0,feil=0;const ok=(n,c,x='')=>{c?pass++:feil++;if(!c||process.env.ALT)console.log((c?'ok   ':'FAIL ')+n,c?'':String(typeof x==='string'?x:JSON.stringify(x)).replace(/\s+/g,' ').slice(0,600))};
// Fanene fra sist åpnes bare i programmet (startSide i innst.js). Med «somapp» i localStorage gjør prøven det samme.
const HTML=os.tmpdir()+'/veiene-'+process.pid+'.html';{const r=fs.readFileSync(__dirname+'/index.html','utf8'),h=r.replace("if(location.protocol!=='app:'||location.hash)return;const h=faStart()","if(!localStorage.getItem('somapp')||location.hash)return;const h=faStart()"),i=h.lastIndexOf('</script>');fs.writeFileSync(HTML,h.slice(0,i)+';globalThis.INNE=s=>eval(s);'+h.slice(i));if(h===r)throw Error('startSide er flyttet')}
const NÅ=+new Date('2026-12-28T21:00:00+01:00'),dag=k=>new Date(NÅ-k*864e5).toISOString().slice(0,10),kl=(k,t)=>+new Date(dag(k)+'T'+t+':00+01:00');
/* ---------- Oppdiktede data: litt av alt, så ingen side er tom fordi noe mangler ---------- */
const SPILL=['Valheim','Hades II','Genshin Impact','Stardew Valley'],PROG=[['Discord','Prat'],['Google Chrome','Nettleser'],['Code','Lage']];
function data(x={}){
  const days={},sess=[];for(let k=70;k>=0;k--){const a={},h=Array(24).fill(0);SPILL.forEach((n,i)=>{if((k+i)%(i+1))return;const m=80-i*12,s=kl(k,`${15+i}:00`);a[n]=m;sess.push({n,s,e:s+m*6e4,m});h[15+i]+=60});PROG.forEach(([n],i)=>a[n]=90-i*20);days[dag(k)]={a,h,ai:[]}}
  return{v:1,imported:true,hide:[],off:false,steam:[],sess,days,apps:Object.fromEntries([...SPILL.map(n=>[n,{c:'Spill',p:'C:\\G\\'+n+'.exe'}]),...PROG.map(([n,c])=>[n,{c}])]),links:[],foer:{Valheim:9000},serier:{2025:[['Valheim',900,3,120],['Hades II',700,2,90]]},
    ko:['Hades II','Stardew Valley'],fullfort:[{id:'f1',n:'Hades II',d:dag(20),k:8,m:900}],slipp:[{id:'s1',n:'Fable',d:dag(0)}],gacha:[{n:'Genshin Impact'}],pass:[{id:'p1',n:'Valheim',navn:'Season',niva:3,max:50,start:dag(40),slutt:dag(-3)}],...x};
}
const errs=[];let b;
async function apne(D,{ls={},hash='',w=1300,F={}}={}){
  const c=await b.newContext({viewport:{width:w,height:900},timezoneId:'Europe/Oslo',locale:'en-GB',reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(9e4);p.feil=[];p.on('pageerror',e=>{if(!/network error/i.test(e.message))p.feil.push(e.message)});p.on('dialog',d=>d.dismiss());
  await p.addInitScript(L=>{try{if(!sessionStorage.getItem('ls')){sessionStorage.setItem('ls','1');for(const k in L)localStorage.setItem(k,L[k])}}catch{}},ls);await p.clock.install({time:NÅ});await p.addInitScript(`(${mock})(${JSON.stringify({__own:true,[FIL]:JSON.stringify(D),...F})})`);await p.goto('file://'+HTML+(hash?'#'+hash:''),{timeout:60000});
  p.e=s=>p.evaluate(s=>INNE(s),s);p.vent=async(n=250)=>{await p.clock.runFor(n);await new Promise(r=>setTimeout(r,8))};for(let i=0;i<80&&!await p.e('!!(store&&loaded)').catch(()=>0);i++){await p.vent(200);await new Promise(r=>setTimeout(r,30))}await p.vent();return p;
}
// Det siden viser nå. En fane som er valgt, skal finnes i raden, og siden skal ha innhold under toppen.
const naa=p=>p.evaluate(()=>{const v=document.getElementById('view'),t=(v.innerText||'').replace(/\s+/g,' ').trim(),F=[...document.querySelectorAll('#head .fnr,#view>.ufr .fnr')].filter(f=>f.querySelector('[aria-pressed]'));
  return{page:INNE('page'),hash:location.hash,h1:document.querySelector('#head h1')?.textContent.trim()||'',n:t.length+v.querySelectorAll('canvas,svg,img,input').length*5,t:t.slice(0,160),valgt:(F[0]?.querySelector('[aria-pressed=true]')?.textContent||'').replace(/\d+$/,'').trim(),utenValg:F.filter(f=>!f.querySelector('[aria-pressed=true]')).map(f=>f.textContent.trim().slice(0,80)),rart:/\bundefined\b|\bNaN\b|\[object /.exec(t)?.[0]||'',dlg:!!document.querySelector('dialog[open]')}});
async function se(p,navn,vil){const s=await naa(p),f=p.feil.splice(0),G=[];if(f.length)G.push('feil: '+f.join(' | '));if(!s.h1)G.push('uten overskrift');if(s.n<12)G.push('tom side');if(s.utenValg.length)G.push('ingen fane er valgt i '+s.utenValg);if(s.rart)G.push(s.rart);if(vil&&s.page!==vil)G.push(`åpnet ${s.page}, ikke ${vil}`);ok(navn,!G.length,[G,s]);return s}
const lukk=async p=>{await p.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close();document.getElementById('smeny')?.remove()})};
// Tilbake til et sted som ikke er målet, så en vei som ikke gjør noe, synes.
const hjem=async(p,h='versjoner')=>{await lukk(p);await p.evaluate(h=>location.hash=h,h);await p.vent(120);p.feil.length=0};
const DELER={
/* ---------- Søket ---------- */
async soket(){
  const p=await apne(data()),N=await p.e('SOKSIDER().map(x=>x[0])'),VIL={Settings:'innstillinger','Version history':'versjoner'},FANE=['Library','Up next','Time and stats','Screenshots','Clips','Frames','Milestones','Road','Album','Coming up'];
  for(let i=0;i<N.length;i++){await hjem(p,N[i]==='Version history'?'oversikt':'versjoner');await p.e(`(SOKSIDER()[${i}][3](),1)`);await p.vent(300);const d=(await naa(p)).dlg;if(d)ok('søket: '+N[i]+' åpner et vindu',!p.feil.length,p.feil);else{const s=await se(p,'søket: '+N[i],VIL[N[i]]);if(N[i]!=='Version history')ok('søket: '+N[i]+' går et sted',s.page!=='versjoner',s);const f=N[i]==='Program cards'?'Programs':FANE.includes(N[i])?N[i]:'';if(f)ok('søket: '+N[i]+' åpner den fanen',s.valgt===f,s.valgt)}}
  const H=await p.e('sokInnst()');ok('søket kjenner innstillingene',H.length>30,H.length);
  for(const[n,d]of H){await hjem(p);await p.e(`(tilInnst(${JSON.stringify(n)},${JSON.stringify(d)})(),1)`);await p.vent(150);const s=await naa(p);ok(`søket: innstillingen «${n}» i ${d} finnes der`,s.page==='innstillinger'&&!p.feil.length&&await p.evaluate(n=>[...document.querySelectorAll('.set :is(.row,.vav)')].some(r=>r.querySelector('label,b')?.textContent.trim()===n&&r.getClientRects().length),n),[s,p.feil.splice(0)])}
  for(const q of['fantasy','board','year','pictures','live','usual','series','battle','programs']){const T=await p.e(`treff(${JSON.stringify(q)}).flatMap(([g,R])=>g==='Pages and settings'?R.map(r=>r[1]):[])`);for(const t of T){await hjem(p);await p.e(`(treff(${JSON.stringify(q)}).flatMap(([g,R])=>g==='Pages and settings'?R:[]).find(r=>r[1]===${JSON.stringify(t)})[3](),1)`);await p.vent(300);await se(p,`søk på «${q}»: ${t}`)}}
  await p.context().close()},
/* ---------- Menyene: hver form, boksen ved ikonet og raden av sider ---------- */
async menyene(){
  for(const form of['liste','fliser','ikoner','topp']){const p=await apne(data(form==='liste'?{}:{meny:form})),L=await p.evaluate(()=>[...document.querySelectorAll('#nav a[href^="#"],#nav [data-do=slgaa],#nav [data-do=undertil],#mbunn [data-do=slgaa]')].map(e=>e.getAttribute('href')||e.dataset.do+' '+e.dataset.id));ok('menyen har sider: '+form,L.length>2,L);
    for(const l of new Set(L)){await hjem(p);if(l[0]==='#')await p.evaluate(h=>location.hash=h,l);else await p.e(`(DO[${JSON.stringify(l.split(' ')[0])}](${JSON.stringify(l.split(' ')[1])}),1)`);await p.vent(250);if((await naa(p)).dlg)ok(form+': '+l,!p.feil.length,p.feil);else await se(p,form+': '+l,/^#[\w-]+$/.test(l)?l.slice(1):undefined)}
    await p.context().close()}
  const p=await apne(data({meny:'topp'})),M=async()=>{await p.e('(DO.mermeny(),1)');await p.vent(80);return p.locator('#smeny button')},A=await(await M()).allTextContents();ok('More har sider',A.length>5,A);
  for(const[i,t]of A.entries()){await hjem(p);await(await M()).nth(i).click();await p.vent(300);if((await naa(p)).dlg)ok('More: '+t,!p.feil.length,p.feil);else await se(p,'More: '+t)}await lukk(p);
  const S=await p.e(`PAGES.flatMap(([k,n])=>{const t=document.createElement('template');t.innerHTML=mpopInn(k,n);return[...t.content.querySelectorAll('[data-do=undertil],[data-do=slgaa]')].map(b=>[b.dataset.do,b.dataset.id,b.textContent.trim()])})`);ok('boksene har sider',S.length>15,S.length);
  for(const[d,k,t]of S){await hjem(p);await p.e(`(DO[${JSON.stringify(d)}](${JSON.stringify(k)}),1)`);await p.vent(250);await se(p,'boksen: '+t)}
  await p.context().close()},
/* ---------- Varslene som er lagret, også fra eldre utgaver ---------- */
async varslene(){
  const K=['utbvis','fivis','aivis','maal','lagre','spillene','kopi','rekord','liga','aaret','upnext','marked','ldrvis','cnmaya','cnniva','knvis','gratis','opptak','strom','#ai','#torn','#samlekort','#okter','#spill','#innstillinger'],MAAL={spillene:'spill',kopi:'innstillinger',rekord:'okter',liga:'challenges',upnext:'spill',marked:'challenges',knvis:'challenges',gratis:'spill',opptak:'spill',strom:'spill'};
  const p=await apne(data({varsler:K.map((k,i)=>({id:'v'+i,t:'kort',T:'Prøve',s:'',k:['Show',k],tid:NÅ-i*1000}))}));const U=await p.e('Object.keys(VGJOR)');ok('alle varslene er med i prøven',U.every(k=>K.includes(k)||['aifort','update'].includes(k)),U.filter(k=>!K.includes(k)));
  for(const[i,k]of K.entries()){await hjem(p);await p.e(`(store.varsler=[{id:'v${i}',t:'kort',T:'x',s:'',k:['Show',${JSON.stringify(k)}],tid:Date.now()}],DO.vgjor('v${i}'),1)`);await p.vent(350);const s=await naa(p);if(s.dlg)ok('varsel: '+k,!p.feil.length,p.feil);else await se(p,'varsel: '+k,k[0]==='#'?k.slice(1):MAAL[k])}
  await p.context().close()},
/* ---------- Next: knappene på hver rad, også når flere er slått sammen ---------- */
async next(){
  const p=await apne(data()),src=[...fs.readFileSync(__dirname+'/trenger.js','utf8').matchAll(/k:\['[^']+','(\w+)','?([\w/-]*)'?/g)].map(m=>[m[1],m[2]]).filter(([d])=>['nxtaapne','slgaa','undertil','nxtgratis'].includes(d));ok('Next har lenker',src.length>8,src.length);
  for(const[d,k]of src.filter((x,i,A)=>A.findIndex(y=>y+''===x+'')===i)){await hjem(p);await p.e(`(DO[${JSON.stringify(d)}](${JSON.stringify(k)}),1)`);await p.vent(300);await se(p,`Next: ${d} ${k}`,d==='nxtaapne'?k.split('/')[0].replace(/^$/,'ai'):d==='slgaa'?'gacha':'spill')}
  await p.evaluate(()=>location.hash='next');await p.vent();const N=await p.locator('[data-nxt] button').count();ok('Next har rader med disse dataene',N>=2,N);for(let i=0;i<N;i++){await hjem(p,'next');const t=await p.locator('[data-nxt]').nth(i).textContent().catch(()=>'');if(!t)break;await p.locator('[data-nxt] button').nth(i).click();await p.vent(300);if((await naa(p)).dlg)ok('Next: '+t,!p.feil.length,p.feil);else await se(p,'Next: '+t)}
  await p.context().close()},
/* ---------- Snarveier til sider, også til sider som er borte ---------- */
async snarveiene(){
  const S=['oversikt','spill','pc-tid','musikk','ai','torn','okter','gacha','samlekort','spending','challenges','uka','snart','jakten','tidsbruk'],p=await apne(data({links:[...S.map((s,i)=>({id:'l'+i,n:s,u:'side:'+s,g:'Sider'})),{id:'sp',n:'Valheim',u:'spill:Valheim',g:'Sider'}]}));
  for(const[i,s]of S.entries()){await hjem(p);await p.e(`(DO.open('l${i}'),1)`);await p.vent(300);await se(p,'snarvei: '+s,{tidsbruk:'pc-tid'}[s]||s)}await p.context().close()},
/* ---------- Høyreklikk på et spill ---------- */
async hoyreklikk(){
  const p=await apne(data());for(const n of SPILL){const R=await p.e(`menyValg(medNavn(${JSON.stringify(n)})).map(r=>r[1])`);
    for(const[i,t]of R.entries()){if(!/^(See|Open its|Open game|Mark|Shelf|Change|Hide)/.test(t))continue;await hjem(p,'uka');await p.e(`(VIST.set(medNavn(${JSON.stringify(n)}).id,medNavn(${JSON.stringify(n)})),menyValg(medNavn(${JSON.stringify(n)}))[${i}][2](),1)`);await p.vent(300);if((await naa(p)).dlg)ok(`${n}: ${t}`,!p.feil.length,p.feil);else await se(p,`høyreklikk på ${n}: ${t}`)}}
  await p.context().close()},
/* ---------- Lenkene og fanene på hver side ---------- */
async lenkene(){
  const p=await apne(data()),S=await p.e("Object.keys(V).filter(k=>!['okt','kveld','klippvis','hylle'].includes(k))"),L=new Map;
  for(const s of S){await hjem(p,'versjoner');await p.evaluate(s=>location.hash=s,s);await p.vent(300);if(s!=='versjoner')await se(p,'siden '+s,s);
    const F=await p.evaluate(()=>[...document.querySelectorAll('#head .fnr button[data-do],#view>.ufr .fnr button[data-do]')].map(b=>[b.dataset.do,b.dataset.id,b.textContent.trim()]));for(const[d,k,t]of F){await p.evaluate(s=>location.hash=s,s);await p.vent(120);await p.e(`(DO[${JSON.stringify(d)}](${JSON.stringify(k)}),1)`);await p.vent(250);await se(p,`${s}: fanen ${t}`);for(const h of await p.evaluate(()=>[...document.querySelectorAll('#head a[href^="#"],#view a[href^="#"]')].map(a=>a.getAttribute('href'))))L.set(h,s+' '+t)}
    await p.evaluate(s=>location.hash=s,s);await p.vent(150);const D=await p.evaluate(()=>{const DO=INNE('DO');return{h:[...document.querySelectorAll('#head a[href^="#"],#view a[href^="#"]')].map(a=>a.getAttribute('href')),d:[...document.querySelectorAll('[data-do]')].map(b=>b.dataset.do).filter(d=>typeof DO[d]!=='function')}});for(const h of D.h)L.set(h,s);ok('alle knappene på '+s+' gjør noe',!D.d.length,D.d)}
  const form=h=>h.replace(/\/.*/,'/x'),sett=new Map;for(const[h,s]of L){const f=form(h);if((sett.get(f)||0)>=4)continue;sett.set(f,(sett.get(f)||0)+1);await hjem(p,h==='#versjoner'?'oversikt':'versjoner');await p.evaluate(h=>location.hash=h,h);await p.vent(250);const m=h.slice(1).split('/')[0];if((await naa(p)).dlg)continue;await se(p,`lenken ${h} fra ${s}`,m)}
  await p.context().close()},
/* ---------- All stats: hvert område, hvert valg til venstre, hver lenke og hvert treff i søket ---------- */
async allstats(){
  // I tillegg til spillene: musikk, AI-økter, koding og når PC-en sto på, så alle områdene har tall.
  const alt=(x={})=>{const D=data({lytt:[['Salt and Timber','Low Harbour',200,'Tide Tables'],['Clear Fruit','Glass Orchard',208,'Orchard Road']],sjanger:{'low harbour':[1,['indie folk']]},ailogg2:1,pcti:dag(60),pc:[],...x});for(let k=60;k>=0;k--){const d=D.days[dag(k)],n=kl(k,'00:00'),i='c'+k.toString(16).padStart(12,'0');d.ly=[k%2,43200,200,(k+1)%2,43500,200];if(k%3===0){d.ai=[i];d.ak={[i]:['c','maya',n+36e6,n+432e5]};d.akt={[i]:[36000,43200]};d.ax={[i]:[1000,2000,3000,5,3600,4]}}D.pc.push([n+324e5,n+79e6])}return D};
  const p=await apne(alt(),{hash:'stats'}),gaa=async h=>{await p.evaluate(h=>location.hash=h,h);await p.vent(200)},hvor=()=>p.evaluate(()=>[document.querySelector('.fnr [aria-pressed=true]')?.textContent,document.querySelector('.alsvn h2,.stthe h2')?.textContent||'']);
  const O=await p.e("Object.keys(ALSNAVN).map(o=>[o,ALSNAVN[o],alsHar(o),alsHver(o)?.L.map(x=>x.id)||[]])");ok('alle områdene har tall',O.every(o=>o[2]),O);
  const L=new Map;for(const[o,n,,V]of O){
    await gaa('stats');await p.locator('.fnr button',{hasText:n}).first().click();await p.vent(200);await se(p,'fanen '+n,'stats');ok('fanen '+n+' har egen adresse',(await naa(p)).hash==='#stats/'+o,await naa(p));
    for(const v of['',...V.slice(0,6)]){const h='stats/'+o+(v?'/'+encodeURIComponent(v):'');await gaa(h);const s=await se(p,'#'+h,'stats'),x=await hvor();ok('riktig sted: #'+h,x[0]===n&&!!x[1]===!!v&&s.hash==='#'+h,[x,s.hash]);
      const D=await p.evaluate(()=>{const DO=INNE('DO');return{h:[...document.querySelectorAll('#view a[href^="#"]')].map(a=>a.getAttribute('href')),d:[...document.querySelectorAll('[data-do]')].map(b=>b.dataset.do).filter(d=>typeof DO[d]!=='function')}});ok('alle knappene gjør noe: #'+h,!D.d.length,D.d);
      // Lenken i en rad kommer først når raden er åpen.
      for(const g of await p.e(`alsRegn(${JSON.stringify(o)},${JSON.stringify(v)}).flatMap(g=>g.rader.map(r=>r.gaa)).filter(Boolean)`))D.h.push('#'+g);for(const l of D.h)if(!l.startsWith('#stats'))L.set(l,h);
      for(const l of await p.locator('.sttun a').evaluateAll(L=>L.map(a=>a.getAttribute('href')))){await gaa(l);await se(p,l,'stats');ok('undersiden er merket: '+l,await p.locator('.sttun [aria-current]').getAttribute('href')===l)}
      const G=await p.locator('.alsv [data-do=alsgr]').count();for(let i=0;i<G;i++){const b=p.locator('.alsv [data-do=alsgr]').nth(i);await b.click();await p.vent(60);if(await b.getAttribute('aria-current')!=='true')ok('gruppen blir merket: #'+h,false,await b.textContent())}}
  }
  ok('sidene har lenker ut',L.size>3,[...L]);const sett=new Map;for(const[l,h]of L){const f=l.split('/')[0];if((sett.get(f)||0)>=6)continue;sett.set(f,(sett.get(f)||0)+1);await hjem(p);await gaa(l);const s=await se(p,`lenken ${l} fra #${h}`,f.slice(1));ok('lenken blir stående: '+l,s.hash===l,s.hash)}
  // Hvert treff i søket på siden lander der det sier. Tallene for hvert spill regnes ut i bakgrunnen, så prøven venter til alle er med.
  const fylt=async()=>{for(let i=0;i<200&&!await p.e("Object.keys(ALSNAVN).every(o=>(alsHver(o)?.L||[]).every(x=>alsMinne().has('r'+o+'/'+x.id)))");i++)await p.vent(100);await p.vent(150)};
  for(const q of['hours','Valheim','Low Harbour','longest','a']){await hjem(p);await gaa('stats');await p.fill('#alsok',q);await fylt();  // Hvert treff i søket på siden lander der det sier
  for(const q of['hours','Valheim','Low Harbour','longest','a']){await hjem(p);await gaa('stats');await p.fill('#alsok',q);await p.vent(1500);
    // Treffene regnes ut litt om gangen, og på en travel maskin tar det flere runder. Da venter vi til alle er regnet.
    const stille=async()=>{for(let i=0;i<200&&!await p.e("Object.keys(ALSNAVN).every(o=>(alsHver(o)?.L||[]).every(x=>alsMinne().has('r'+o+'/'+x.id)))");i++)await p.vent(100);await p.vent(300)};await stille();const T=await p.e('alsL.map(t=>({o:t.o,navn:t.navn,til:t.til,id:t.id||""}))');ok('søket finner '+q,T.length>0);
    for(const t of T){await hjem(p);await gaa('stats');await p.fill('#alsok',q);await fylt();const i=await(async()=>{let i=-1;for(let n=0;n<60&&i<0;n++){if(!n)await stille();else await p.vent(100);i=await p.e(`alsL.findIndex(t=>t.o===${JSON.stringify(t.o)}&&t.til===${JSON.stringify(t.til)}&&t.navn===${JSON.stringify(t.navn)}&&(t.id||'')===${JSON.stringify(t.id)})`)}return i})();if(i<0){ok('treffet er der ennå: '+t.navn,false,q);continue}await p.locator('[data-alst]').nth(i).click();await p.vent(500);const s=await se(p,`treffet «${t.navn}» for ${q}`,t.til.slice(1).split('/')[0]);ok('treffet går til '+t.til,s.hash===t.til,s.hash);if(t.id&&s.page==='stats')ok('raden synes: '+t.navn,await p.evaluate(id=>{const e=document.querySelector(`[data-alsr="${CSS.escape(id)}"]`),r=e?.getBoundingClientRect();return!!r&&r.top>=0&&r.bottom<=innerHeight},t.id),t)}}
  // Tilbake og fram mellom stedene
  const S=['stats','stats/games','stats/games/Valheim','stats/music','stats/ai','stats/pc'];await hjem(p);for(const h of S)await gaa(h);for(const h of S.slice(0,-1).reverse()){await p.goBack();await p.vent(200);const s=await se(p,'tilbake til #'+h,'stats');ok('tilbake er på #'+h,s.hash==='#'+h,s.hash)}for(const h of S.slice(1)){await p.goForward();await p.vent(200);ok('fram er på #'+h,(await naa(p)).hash==='#'+h)}await p.context().close();
  // Adresser som er skrevet feil eller gjelder noe som er borte, og faner som sto åpne sist
  for(const h of['stats/x','stats/games/Finnes%20ikke','stats/games/%E0%A4%A','stats/games/','stats/music/borte','stats/pc/x/y','stats/constructor','stats/games/__proto__']){const q=await apne(alt(),{hash:h});await se(q,'adressen #'+h,'stats');await q.context().close()}
  {const L=['stats','stats/games/Valheim','stats/borte'].map(h=>({h,f:'',r:0}));for(let i=0;i<L.length;i++){const q=await apne(alt(),{ls:{somapp:'1','altmulig-faner':JSON.stringify({i,L})}});await q.vent(300);await se(q,'fanen '+L[i].h+' fra sist','stats');await q.context().close()}}
  // Stedet i menyen er merket i alle formene, også inne i et område
  for(const meny of['liste','fliser','ikoner','topp']){const q=await apne(alt(meny==='liste'?{}:{meny}),{hash:'stats/games/Valheim'});const n=await q.evaluate(()=>[...document.querySelectorAll('#nav [aria-current=page]')].map(e=>e.textContent.trim()));ok('menyen viser hvor du er: '+meny,n.length===1,n);await q.context().close()}
  // Et skjult spill har ingen vei inn, heller ikke fra en gammel adresse
  const q=await apne(alt({skjulte:['Hades II']}),{hash:'stats/games/'+encodeURIComponent('Hades II')});await se(q,'adressen til et skjult spill','stats');ok('det skjulte spillet nevnes ikke',!/Hades/.test(await q.evaluate(()=>document.getElementById('main').innerText)));await q.fill('#alsok','Hades');await q.vent(1500);ok('søket finner det ikke',!await q.locator('[data-alst]').count());await q.context().close()},
/* ---------- Adresser fra eldre utgaver, og tilbake og fram mellom alle sidene ---------- */
async adressene(){
  for(const[h,vil]of[['hjem','oversikt'],['tidsbruk','pc-tid'],['pc','oversikt'],['fantasy','oversikt'],['finnesikke','oversikt'],['spill/Finnes%20ikke','spill'],['spill/%E0%A4%A','spill'],['ai/borte','ai'],['okt/borte',''],['kveld/2020-01-01',''],['hylle/borte',''],['klippvis/borte','']]){const p=await apne(data(),{hash:h});await se(p,'adressen #'+h,vil||undefined);await p.context().close()}
  const p=await apne(data()),S=['spill','samlekort','progkort','albumet','okter','pc-tid','gacha','challenges','next','innstillinger','spill/Valheim','snart'];for(const s of S){await p.evaluate(s=>location.hash=s,s);await p.vent(200)}
  for(const s of S.slice(0,-1).reverse()){await p.goBack();await p.vent(250);const x=await se(p,'tilbake til '+s,s.split('/')[0]);ok('adressen følger med til '+s,x.hash==='#'+s,x.hash)}for(const s of S.slice(1)){await p.goForward();await p.vent(200);await se(p,'fram til '+s,s.split('/')[0])}await p.context().close()},
/* ---------- Valg som er lagret på PC-en fra en eldre utgave ---------- */
async gamlevalg(){
  // [nøkkelen, det som kan ligge der, siden den gjelder]
  const G=[['kovis',['liste','bilder','tavle','kal','aar','live','x'],'spill','ko'],['spillfane',['bib','ko','tid','bilder','klipp','live','aar','x'],'spill'],['fane',['alt','boss','norge','krig','market','league','fantasy','pass','aipro','x'],'challenges'],['bibtopp',['uke','ingen','siste','x'],'spill','bib'],['bibvegg',['1','0','x'],'spill','bib'],['bibform',['bilder','liste','x'],'spill','bib'],['mndgraf',['0','1','x'],'okter'],['okt',['mnd','natt','x','{"v":"mnd"}'],'okter'],['kortperiode',['uke','x'],'spill','tid'],['periode',['uke','mnd','aar','alt','x','6'],'pc-tid'],['pckol',['usual','endring','x','["usual","serie"]'],'pc-tid'],['pcgrp',['x','1'],'pc-tid'],['dagform',['x','felt','rute'],'oversikt'],['mest',['x','pleier'],'oversikt'],['compare',['x','{"mer":"uker"}','{"mer":"finnes"}','{"mer":"ledet"}'],'to'],['uke',['x','1'],'okter'],['side',['pass','spill','x'],'oversikt']];
  await Promise.all([0,1,2].map(async del=>{for(const[i,[k,V,s,f]]of G.entries()){if(i%3!==del)continue;for(const v of V){const p=await apne(data(),{ls:{['altmulig-'+k]:v,...(f?{'altmulig-spillfane':f}:{})},hash:s});await se(p,`lagret ${k}=${v}`,s);if(k==='kovis')ok(`Up next med ${v}: List eller Calendar er valgt`,await p.locator('[data-do=kovis][aria-pressed=true]').count()===1);if(k==='fane')ok(`Arcade med ${v}: ${v==='fantasy'?'Fantasy vises ikke':'har innhold'}`,v!=='fantasy'||!/Fantasy/.test(await p.textContent('#view')),await p.textContent('#view'));await p.context().close()}}}));
  // Flere faner som sto åpne da MAYA ble lukket
  const L=[['spill','live'],['spill','aar'],['pass','pass'],['challenges','fantasy'],['challenges','pass'],['samlekort',''],['borte','']].map(([h,f])=>({h,f,r:0}));for(let i=0;i<L.length;i++){const p=await apne(data(),{ls:{somapp:'1','altmulig-faner':JSON.stringify({i,L})}});await p.vent(300);await se(p,`fanen ${L[i].h} ${L[i].f} fra sist`);if(L[i].f==='fantasy')ok('Fantasy åpnes ikke av en gammel fane',!/Fantasy/.test(await p.textContent('#view')),await p.textContent('#view'));await p.context().close()}},
/* ---------- Visninger som er skjult i League, Achievements og Compare ---------- */
async skjulte(){
  // [knappen, alle som har stått der, siden, den som åpner seg i stedet, og hvordan du kommer dit]
  const naa=Math.round(NÅ/1e3),PR=JSON.stringify({p:[1,2,3,4].map(i=>['A'+i,naa-i*9e5]),s:[1,2,3,4,5].map(i=>['A'+i,'Trophy '+i,'x',0,'']),n:[],t:[]});
  const G=[['lgside','durcys'.split(''),'challenges',"DO.fane('league')"],['pqfane',['mnd','vegg','dag','to'],'spill',"(DO.undertil('tid'),DO.pqaar('2026'))"],['dpvis',['to','dag','flyt','en'],'to',"DO.cmvis('dato')"]];
  const D=data({foer:{'Hades II':6000},steam:['Hades II'],ligpar:{[dag(1)]:[['Valheim','Hades II']]}}),LIB={k:'b',l:['Valheim','Hades II'].map((n,i)=>({b:'Steam',n,d:'D:\\'+i,id:['892970','1145350'][i],gb:1,s:'ok'}))};
  // Visningene kom med den samme pakken som Best of seven. Uten den er det ingenting å åpne.
  {const p=await apne(D),med=await p.e('!!DO.syvapne');await p.context().close();if(!med)return}
  // Slettes tiden for ett spill, går kampene med det ut, også de fra Today som ikke vises lenger. De andre står.
  {const J=(a,b)=>({a,b,d:dag(1),R:Array(6).fill([1,2])}),p=await apne(data({ligpar:{[dag(1)]:[['Valheim','Hades II'],['Genshin Impact','Stardew Valley']]},syv:[J('Valheim','Hades II'),J('Genshin Impact','Stardew Valley')]})),r=await p.e("(()=>{const s=structuredClone(store);utfSlett(s,utfNavn(['Hades II']));return[s.ligpar,s.syv.map(x=>[x.a,x.b])]})()");
    ok('sletting av ett spill tar kampene med det',JSON.stringify(r)===JSON.stringify([{[dag(1)]:[['Genshin Impact','Stardew Valley']]},[['Genshin Impact','Stardew Valley']]]),r);await p.context().close()}
  await Promise.all(G.map(async([d,V,s,vei])=>{for(const v of V){
    const p=await apne(D,{hash:s,F:{'steamnokkel:':'1','steamauto:':'1','steampr:892970|s':PR,'steampr:1145350|s':PR},ls:{'altmulig-compare':JSON.stringify({peri:'x',seier:'x',skala:'x',enhet:'x',mer:'x',hvem:'Borte',lengst:'x',time:99,mnd:'x'})}});
    if(d==='pqfane'){await p.evaluate(l=>window.__send?.(l),LIB)}
    await p.e(`(${vei},1)`);await p.vent(400);const K=()=>p.evaluate(d=>[...document.querySelectorAll(`#view [data-do=${d}],#head [data-do=${d}]`)].map(b=>[b.dataset.id,b.getAttribute('aria-pressed')]),d);
    const L=await K();ok(`${d}: raden er der`,L.length>1,L);await p.e(`(DO.${d}('${v}'),1)`);await p.vent(400);await se(p,`${d}=${v}`,s);const N=await K(),valgt=N.filter(x=>x[1]==='true').map(x=>x[0]).join(),skjult=!L.some(x=>x[0]===v);
    ok(`${d}=${v}: ${skjult?'er skjult og åpner den første':'åpner den fanen'}`,valgt===(skjult?d==='lgside'?'u':L[0][0]:v),[N,v]);if(d==='lgside')ok('kampene fra før er tatt vare på',(await p.e('store')).ligpar?.[dag(1)]?.length===1);await p.context().close()}}))},
/* ---------- En data.json fra en eldre utgave ---------- */
async gammeldata(){
  const X={utf:{r:['fantasy','market','league'],av:[]},fantasy:{uke:'2026-12-21',lag:['Valheim','Hades II','Stardew Valley']},league:{uke:'2026-12-21',lag:['Valheim','Hades II','Stardew Valley'],hist:[]},strom:{L:[['noen','Noen']]},plan:{2027:{1:'Hades II'}},plannei:['Valheim'],kosort:'linje',oppsett:{r:['pc','spill','dag','live'],av:[]},pcord:1,ktall:['timer'],kvis:'x',nxt:{av:['strom','borte'],skjul:{}},par:[['Valheim','Hades II']],linje:false,koer:'x',bibtopp:'uke'},S=['oversikt','spill','okter','pc-tid','gacha','samlekort','progkort','snart','challenges','next','to','innstillinger','uka','utenom','jakten','milepaeler','veien','albumet','spending','snarveier','stats','graf'];
  const p=await apne(data(X));for(const s of S){await p.evaluate(s=>location.hash=s,s);await p.vent(300);await se(p,'gammel data.json: '+s,s)}for(const f of['bib','ko','tid','bilder','klipp']){await p.e(`(DO.undertil('${f}'),1)`);await p.vent(300);await se(p,'gammel data.json: Games, '+f,'spill')}
  const D=await p.e('store');ok('planen, streamerne og fantasy er tatt vare på',D.plan?.['2027']?.['1']==='Hades II'&&D.strom?.L?.length===1&&!!D.fantasy,[D.plan,D.strom,!!D.fantasy]);await p.context().close();
  // En helt tom og ny MAYA: hver side sier hva du kan gjøre
  const q=await apne({v:1,imported:true,hide:[],off:false,links:[],steam:[],sess:[],days:{},apps:{}});for(const s of S){await q.evaluate(s=>location.hash=s,s);await q.vent(300);await se(q,'uten data: '+s,s)}for(const f of['bib','ko','tid','bilder','klipp']){await q.e(`(DO.undertil('${f}'),1)`);await q.vent(300);await se(q,'uten data: Games, '+f,'spill')}await q.context().close()}
};
(async()=>{b=await chromium.launch();const bare=process.argv[2],N=Object.keys(DELER).filter(k=>!bare||k===bare);let i=0;
  await Promise.all([0,1,2].map(async()=>{while(i<N.length){const k=N[i++],t=Date.now();try{await DELER[k]()}catch(e){ok(k+' stoppet',false,e.message)}if(process.env.ALT)console.log('   ',k,Date.now()-t,'ms')}}));
  await b.close();fs.unlinkSync(HTML);console.log(pass+' ok '+feil+' feil');process.exit(feil?1:0)})();
