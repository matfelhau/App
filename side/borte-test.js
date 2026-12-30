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
ok('framme går de',await til(3),await gaar());
await sett('1',false);await p.waitForTimeout(700);ok('bak et annet vindu, uten spill, går de',await gaar()===3,await gaar());
await sett('0',false);ok('lukket til skuffen står de',await til(0),await gaar());
ok('toppen i Library blar ikke, og ingenting glir',await p.evaluate(()=>__e('glRolig()===true&&osGaar()===false')));
await sett('2',true);ok('framme igjen går de',await til(3),await gaar());
await sett('0',false,false);ok('startet rett i skuffen, uten at vinduet har hatt fokus, står de',await til(0,7000),await gaar());
await sett('2',true);await til(3);
await p.evaluate(()=>__send({k:'t',n:'valheim',p:'',d:'Valheim',t:'',i:0}));await sett('1',false);ok('bak et spill står de',await til(0),await gaar());
await sett('2',true);ok('framme med et spill åpent går de',await til(3),await gaar());
ok('ingen feil på siden',!errs.length,errs);await b.close();process.exit(feil?1:0)})().catch(e=>{console.log(e.stack);process.exit(1)});
