// Når MAYA er lukket til skuffen, minimert eller bak et spill, skal ingenting gå i ring. document.hidden er false hele tiden i appen, så her svarer skallet, slik det gjør på PC-en. Kjør etter build.py: node side/borte-test.js
const{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{SIDE,FILER,LS,mock}=require('./bevegelse-test.js');
let feil=0;const ok=(n,c,x='')=>{if(!c)feil++;console.log((c?'ok   ':'FAIL ')+n,c?'':JSON.stringify(x))};
(async()=>{const b=await chromium.launch(),p=await(await b.newContext({viewport:{width:1400,height:940}})).newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(`(${mock})(${JSON.stringify({...FILER,'synlig:':'2'})});for(const[k,v]of Object.entries(${JSON.stringify(LS)}))localStorage.setItem(k,v);window.__fok=true;document.hasFocus=()=>window.__fok`);
await p.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:SIDE}));await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(1200);
const sett=async(v,fok,hendelse=true)=>{await p.evaluate(([v,fok,h])=>{window.__F['synlig:']=v;window.__fok=fok;if(h)dispatchEvent(new Event(fok?'focus':'blur'))},[v,fok,hendelse])},
gaar=()=>p.evaluate(()=>document.getAnimations().filter(a=>a.effect.getTiming().iterations===Infinity&&a.playState==='running').length),
til=(n,ms=1500)=>p.waitForFunction(n=>document.getAnimations().filter(a=>a.effect.getTiming().iterations===Infinity&&a.playState==='running').length===n,n,{timeout:ms}).then(()=>true,()=>false);
await p.evaluate(()=>{const e=document.createElement('div');e.innerHTML='<i class="aysp" style="display:block;width:20px;height:20px;animation:aysp 1.2s linear infinite"></i>'.repeat(3);document.body.append(e)});
await p.evaluate(()=>{const e=document.createElement('div');e.innerHTML='<b class="lvt" style="--fra:10">x</b><style>@keyframes prtone{from{opacity:0}}</style><u id="prinn"></u>';document.body.append(e)});
const klokke=()=>p.evaluate(()=>+getComputedStyle(document.querySelector('body>div>.lvt')).getPropertyValue('--ls')),
// Finner alle bevegelser med infinite i stilen, og prøver hver av dem i et element som passer til velgeren.
glemt=()=>p.evaluate(()=>{const L=[],gaa=R=>{for(const r of R){if(r.style?.animationIterationCount?.includes('infinite'))for(const s of r.selectorText.split(/,(?![^(]*\))/))L.push(s.trim());else if(r.cssRules?.length)gaa(r.cssRules)}};for(const a of document.styleSheets)gaa(a.cssRules);
 const ut=[];for(const s of L){let rot=null,e=null;for(const d of s.split(/[\s>]+/)){const n=document.createElement(d.match(/^[a-z]+/)?.[0]||'i');n.className=[...d.matchAll(/\.([\w-]+)/g)].map(m=>m[1]).join(' ');if(e)e.append(n);else rot=n;e=n}document.body.append(rot);const c=getComputedStyle(e);if(c.animationPlayState!=='paused')ut.push(s+' '+c.animationName);rot.remove()}return{n:L.length,ut}});
ok('framme går de',await til(3),await gaar());
await sett('1',false);await p.waitForTimeout(700);ok('bak et annet vindu, uten spill, går de',await gaar()===3,await gaar());
await sett('0',false);ok('lukket til skuffen står de',await til(0),await gaar());
ok('toppen i Library blar ikke, og ingenting glir',await p.evaluate(()=>__e('glRolig()===true&&osGaar()===false')));
await sett('2',true);ok('framme igjen går de',await til(3),await gaar());
await sett('0',false,false);ok('startet rett i skuffen, uten at vinduet har hatt fokus, står de',await til(0,7000),await gaar());
await sett('2',true);await til(3);
await p.evaluate(()=>__send({k:'t',n:'valheim',p:'',d:'Valheim',t:'',i:0}));await sett('1',false);ok('bak et spill står de',await til(0),await gaar());
const k0=await klokke();await p.waitForTimeout(2300);ok('klokka går videre på en annen skjerm',await klokke()>=k0+2,[k0,await klokke()]);
await p.evaluate(()=>{const u=document.getElementById('prinn');u.style.cssText='display:block;animation:prtone .2s .1s backwards'});await p.waitForTimeout(600);ok('det som toner inn, blir synlig',await p.evaluate(()=>getComputedStyle(document.getElementById('prinn')).opacity)==='1');
const g=await glemt();ok('alle bevegelser som går i ring, står bak et spill',g.n>=12&&!g.ut.length,g);
await sett('2',true);ok('framme med et spill åpent går de',await til(3),await gaar());
ok('ingen feil på siden',!errs.length,errs);await b.close();process.exit(feil?1:0)})().catch(e=>{console.log(e.stack);process.exit(1)});
