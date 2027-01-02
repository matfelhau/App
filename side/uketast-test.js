// Ukene i League og Sessions med tastatur: Places er ett stopp med Tab og piler fra uke til uke, og knappen for én ukedag ligger ved siden av raden, rett oppå navnet. Kjør etter build.py: node side/uketast-test.js
const{chromium}=require('playwright'),{SIDE,FILER,LS,mock}=require('./bevegelse-test.js');
const O=Object.keys(FILER).find(k=>/data\.json$/.test(k)),J=JSON.parse(FILER[O]);let pass=0,feil=0;const errs=[],ok=(n,v,i)=>{v?pass++:feil++;console.log(v?'ok  ':'FEIL',n,i===undefined||v?'':JSON.stringify(i).slice(0,900))};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,dag=n=>{const d=new Date;d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d},man=n=>{const d=dag(0);d.setDate(d.getDate()-(d.getDay()+6)%7-7*n);return key(d)};
const S=['Alfa','Beta','Gamma','Delta','Epsilon'],days={},sess=[];for(let i=1;i<60;i++){const d=dag(i),a={};S.forEach((n,j)=>{if((i+j)%3)a[n]=20+(i*7+j*13)%50});days[key(d)]={a,h:Array(24).fill(0),ai:[]};if(i%4){d.setHours(18,0,0,0);sess.push({n:S[i%5],s:+d,e:+d+36e5,m:60,b:[]})}}
const DATA={...J,apps:Object.fromEntries(S.map(n=>[n,{c:'Spill'}])),days,sess:sess.reverse(),league:{uke:man(0),lag:S.slice(0,4),hist:[6,5,4,3,2,1].map(n=>({u:man(n),L:S.slice(0,4).map((_,i)=>S[(i+n)%5])})),ut:{}}};
(async()=>{const b=await chromium.launch();
const apne=async(side,w)=>{const p=await(await b.newContext({viewport:{width:w,height:900},locale:'nb-NO',timezoneId:'Europe/Oslo'})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(`(${mock})(${JSON.stringify({...FILER,[O]:JSON.stringify(DATA),__own:true})});for(const[k,v]of Object.entries(${JSON.stringify(LS)}))if(localStorage.getItem(k)===null)localStorage.setItem(k,v)`);
 await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html#'+side);await p.waitForFunction(()=>__e('loaded')&&document.querySelector('#view').childElementCount);await p.waitForTimeout(500);return p};
for(const w of[1400,1000,420]){
 { // League
  const p=await apne('challenges',w);await p.evaluate(()=>__e("DO.fane('league')"));await p.waitForSelector('.plk');await p.waitForTimeout(400);
  const n=await p.locator('.plk').count(),naa=()=>p.evaluate(()=>{const a=document.activeElement,t=document.querySelector('#tip');return{i:[...document.querySelectorAll('.plk')].indexOf(a),l:a.getAttribute('aria-label')||'',tip:t.hidden?'':t.innerText,tab:[...document.querySelectorAll('.plk')].filter(e=>e.tabIndex===0).length}});
  await p.evaluate(()=>{const F=[...document.querySelectorAll('#view .uu button')];F.at(-1).focus();/* Fokus kan rulle siden, og rulling lukker boksen. La den bli ferdig først. */return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,60))))});await p.keyboard.press('Tab');let r=await naa();ok('Tab går til denne uken ved '+w,n===7&&r.i===n-1&&/^This week/.test(r.l)&&/This week/.test(r.tip)&&r.tab===1,{n,...r});
  await p.keyboard.press('ArrowLeft');const v=await naa();ok('pil venstre går til uken før, og boksen følger med ved '+w,v.i===n-2&&v.tip&&v.tip!==r.tip&&S.some(x=>v.l.includes(x))&&v.tab===1,v);
  await p.keyboard.press('Home');r=await naa();await p.keyboard.press('ArrowLeft');ok('Home går til den første, og der stopper det ved '+w,r.i===0&&(await naa()).i===0,r);
  await p.evaluate(()=>__e('draw()'));r=await naa();ok('tegnes siden på nytt, står du på samme uke ved '+w,r.i===0,r);
  await p.keyboard.press('End');ok('End går til den siste ved '+w,(await naa()).i===n-1);await p.keyboard.press('Tab');r=await naa();ok('Tab går videre fra ukene ved '+w,r.i<0,r);
  ok('skjermlesere slipper inn i ukene ved '+w,await p.evaluate(()=>document.querySelector('.plass').getAttribute('role')==='group'&&[...document.querySelectorAll('.plk')].every(e=>e.getAttribute('role')==='img'&&!e.closest('[role=img] *'))));
  await p.context().close()}
 { // Sessions
  const p=await apne('okter',w);await p.waitForSelector('.urw');await p.waitForTimeout(400);
  ok('ingen knapp inni en knapp ved '+w,await p.evaluate(()=>document.querySelectorAll('.ur [role=button],.ur button,button button').length===0&&document.querySelectorAll('.urw').length>5));
  const f=await p.evaluate(()=>[...document.querySelectorAll('.urw')].map(e=>{const k=e.querySelector('.urn button').getBoundingClientRect(),n=e.querySelector('.ur>b>span'),q=document.createRange();q.selectNodeContents(n);const t=q.getBoundingClientRect(),r=e.getBoundingClientRect(),u=e.querySelector('.ur').getBoundingClientRect();return[k.left-t.left,k.right-t.right,(k.top+k.bottom-t.top-t.bottom)/2,r.height-50,r.width-u.width].map(v=>Math.abs(v)<1?0:Math.round(v*10)/10).join()}));ok('knappen ligger rett oppå navnet, og raden er like høy ved '+w,f.every(x=>x==='0,0,0,0,0'),[...new Set(f)]);
  const k=p.locator('button.ur').nth(1),dagen=await k.getAttribute('data-id');await k.focus();await p.keyboard.press('Tab');const l=await p.evaluate(()=>document.activeElement.getAttribute('aria-label')),her=await p.evaluate(()=>document.activeElement.closest('.urw')?.dataset.k);ok('Tab går fra dagen til Only … ved '+w,her===dagen&&/^(\w+), only \w+days$/.test(l),[l,her,dagen]);
  await p.keyboard.press('Enter');await p.waitForSelector('.okud');ok('Enter viser bare den ukedagen ved '+w,await p.evaluate(()=>new Set([...document.querySelectorAll('.okud .ur>b>span')].map(e=>e.textContent)).size===1));
  await p.locator('.okud .t [data-do=ukedag]').click();await p.waitForTimeout(500);
  const r=p.locator(`button.ur[data-id="${dagen}"]`),b0=await r.getAttribute('aria-expanded');await r.click({position:{x:Math.round(w*.4),y:3}});await p.waitForTimeout(500);ok('et trykk på raden åpner fortsatt dagen ved '+w,await r.getAttribute('aria-expanded')!==b0);
  if(w>600){await p.locator('.urn button').nth(2).hover();await p.waitForTimeout(200);ok('raden lyser også når musa er på navnet ved '+w,await p.evaluate(()=>{const e=document.querySelectorAll('.urw')[2],a=e.querySelector('.ur');return getComputedStyle(a).backgroundColor!=='rgba(0, 0, 0, 0)'}))}
  await p.context().close()}
}
{ // Your week: boksen med øktene kommer og går som de andre boksene ved en knapp
 const p=await apne('uka',1400);await p.locator('[data-do=ukesteg][data-id="-1"]').click();await p.waitForTimeout(600);await p.evaluate(()=>{const A=Element.prototype.animate;window.__AL=[];Element.prototype.animate=function(k,o){window.__AL.push([typeof this.className==='string'?this.className:'',o&&o.duration,Object.keys(k[0]).join()]);return A.call(this,k,o)}});
 const al=async f=>{await p.evaluate(()=>window.__AL.length=0);await f();await p.waitForTimeout(350);return(await p.evaluate(()=>window.__AL)).filter(x=>/ukp/.test(x[0])).map(x=>x[0].includes('glut')?'ut':'inn').sort().join()},d=p.locator('[data-do=ukdag]');
 const a=await al(()=>d.nth(0).click()),c=await al(()=>d.nth(5).click()),e=await al(()=>p.keyboard.press('Escape'));ok('boksen glir inn, bytter og toner ut',a==='inn'&&c==='inn,ut'&&e==='ut'&&!await p.locator('.ukp').count(),[a,c,e]);await p.context().close()}
ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0)})();
