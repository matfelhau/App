// Siden skal stå helt stille når en meny eller et vindu åpnes og lukkes, også mens det toner ut. Rullefeltene vises, slik de gjør på en PC. Kjør etter build.py: node side/stille-test.js
const{chromium}=require('playwright'),{SIDE,FILER,LS,mock}=require('./bevegelse-test.js');
let pass=0,feil=0;const errs=[],ok=(n,v,i)=>{v?pass++:feil++;if(!v||process.env.ALT)console.log(v?'ok  ':'FEIL',n,i===undefined||v?'':JSON.stringify(i).slice(0,700))};
(async()=>{const b=await chromium.launch({ignoreDefaultArgs:['--hide-scrollbars']});
const apne=async(side,w,h)=>{const p=await(await b.newContext({viewport:{width:w,height:h},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(side+': '+e.message));
 await p.addInitScript(`(${mock})(${JSON.stringify({...FILER,__own:true})});for(const[k,v]of Object.entries(${JSON.stringify(LS)}))if(localStorage.getItem(k)===null)localStorage.setItem(k,v)`);await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html#'+side);await p.waitForFunction(()=>__e('loaded')&&document.querySelector('#view').childElementCount);await p.waitForTimeout(700);
 // Bredden og plassen til vinduet, siden og toppen i hvert bilde fra f og 420 ms fram. Bare det som er annerledes enn før, kommer med.
 p.maal=f=>p.evaluate(async f=>{const D=document.documentElement,les=()=>{const m=document.querySelector('#main'),r=m.getBoundingClientRect(),t=document.querySelector('#top').getBoundingClientRect();return[D.clientWidth,D.clientHeight,scrollX,scrollY,r.left,r.top,r.width,r.height,m.clientWidth,m.scrollLeft,t.left,t.width,t.top].map(Math.round).join()},for0=les(),ut=new Set();let synes=0;__e(f);const s=performance.now();while(performance.now()-s<420){const n=les();if(n!==for0)ut.add(n);const g=document.querySelector('.glut:not(main *)');if(g){const c=getComputedStyle(g);if(c.position!=='fixed'&&c.position!=='absolute')ut.add('kopien er '+c.position);else synes++}await new Promise(requestAnimationFrame)}return{for0,ut:[...ut],synes}},f);return p};
const LUKK={trykk:"document.querySelector('#view').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))",esc:"document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))"};
const V=[[1440,900],[1155,860],[820,700],[420,760]].map(([w,h])=>async()=>{
 const p=await apne('ai',w,h);ok('eget vindu ved '+w,await p.evaluate(()=>document.body.classList.contains('own')));
 for(const[n,opp,ned,sel]of[
  ['menyen',"meny([['folder','Open the folder',()=>{}],['pause','Pause',()=>{}],['plus','New session',()=>{}],null,['bell','No notifications',()=>{}]],innerWidth-300,400)",LUKK.trykk,'#smeny'],
  ['menyen med Escape',"meny([['folder','Open the folder',()=>{}],['pause','Pause',()=>{}]],innerWidth-300,innerHeight-60)",LUKK.esc,'#smeny'],
  ['bjella',"document.querySelector('#bj').click()","document.querySelector('#bj').click()",'#vp:not([hidden])'],
  ['beskjeden',"say('Paused')","$('msg').hidden=true",'#msg:not([hidden])'],
  ['vinduet',"bekreft('Close it?','It is still open.','Close','stille','x')","$('dlg').close()",'#dlg[open]'],
 ]){const a=await p.maal(opp),synlig=await p.locator(sel).count();const c=await p.maal(ned);ok(n+' åpnes ved '+w,synlig&&!a.ut.length,{synlig,...a});ok(n+' lukkes ved '+w,!c.ut.length&&!await p.locator(sel).count(),c);if(/menyen$|bjella/.test(n))ok(n+' toner ut ved '+w,c.synes>0,c)}
 await p.evaluate(()=>location.hash='spill');await p.waitForTimeout(700);
 {const a=await p.maal("document.querySelector('[data-do=bfapne]').click()"),s=await p.locator('#bfil').count(),c=await p.maal('bfLukk()');ok('filteret ved '+w,s&&!a.ut.length&&!c.ut.length,{s,a,c})}
 await p.context().close()});
// Alle knapper som åpner en boks på siden sin, og at vinduet selv aldri får rullefelt på noen side.
V.push(...[1155,1440].map(w=>async()=>{const p=await apne('oversikt',w,860);const S=['oversikt','next','uka','snart','spill','spill/Valheim','okter','samlekort','challenges','pc-tid','musikk','snarveier','ai','to','graf','stats','innstillinger','versjoner','utenom','jakten','milepaeler','progkort','ferdig'];const galt=[],hopp=[];let n=0;
 for(const s of S){await p.evaluate(s=>location.hash=s,s);await p.waitForTimeout(450);const r=await p.evaluate(()=>[document.documentElement.scrollHeight-innerHeight,document.documentElement.clientWidth-innerWidth]);if(r.some(Boolean))galt.push([s,r]);
  {const a=await p.maal("meny([['folder','Open the folder',()=>{}],['pause','Pause',()=>{}]],innerWidth-300,300)"),c=await p.maal(LUKK.trykk);if(a.ut.length||c.ut.length||!c.synes)hopp.push([s,'høyreklikk',a,c])}
  for(const d of await p.evaluate(()=>[...new Set([...document.querySelectorAll('#main .kalw>button[data-do],#main button[aria-haspopup=menu]')].filter(b=>b.offsetWidth&&!b.disabled).map(b=>b.dataset.do))])){const k=`document.querySelector('#main button[data-do="${d}"]')?.click()`;const a=await p.maal(k);const c=await p.maal(`if($('smeny'))$('smeny').remove();else ${k}`);n++;if(a.ut.length||c.ut.length)hopp.push([s,d,a,c])}}
 ok('vinduet har aldri eget rullefelt ved '+w,S.length>9&&!galt.length,{n:S.length,galt});ok(n+' knapper flytter ikke siden ved '+w,n>4&&!hopp.length,hopp);await p.context().close()}));
await Promise.all(V.map(f=>f().catch(e=>ok('prøven gikk',false,e.stack))));ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0)})();
