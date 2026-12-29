// Lenker og bilder kan ikke dras ut av MAYA, og en side i menyen flyttes med raden som bilde, ikke adressen. Kjør etter build.py: node side/dralenke-test.js
const {chromium}=require('playwright');let pass=0,feil=0;const ok=(n,b,d='')=>{b?pass++:feil++;console.log((b?'ok   ':'FAIL ')+n,b?'':JSON.stringify(d))};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1440,height:900}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+__dirname+'/index.html');await p.waitForTimeout(600);
  await p.evaluate(()=>{window.__b=[];DataTransfer.prototype.setDragImage=function(n){window.__b.push(n)};window.__dra=s=>{const n=typeof s==='string'?document.querySelector(s):s,e=new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer:new DataTransfer()});window.__b=[];const gikk=n.dispatchEvent(e),r={gikk,bilde:window.__b.at(-1)?.outerHTML.slice(0,60)||'',selv:window.__b.at(-1)===n,uri:e.dataTransfer.types.includes('text/uri-list')};n.dispatchEvent(new DragEvent('dragend',{bubbles:true}));return r}});
  let r=await p.evaluate(()=>__dra('#nav a[data-nk=next]'));ok('en side i menyen flyttes med raden som bilde',r.gikk&&r.selv&&!r.uri,r);
  r=await p.evaluate(()=>{const a=document.createElement('a');a.href='#gacha';a.textContent='x';document.querySelector('#view').append(a);const q=__dra(a);a.remove();return q});ok('en vanlig lenke i MAYA kan ikke dras',!r.gikk,r);
  r=await p.evaluate(()=>{const a=document.createElement('img');document.querySelector('#view').append(a);const q=__dra(a);a.remove();return q});ok('et bilde kan ikke dras',!r.gikk,r);
  r=await p.evaluate(()=>{const d=document.createElement('div');d.draggable=true;d.innerHTML='<a href="#spill">x</a>';document.querySelector('#view').append(d);const q=__dra(d.firstChild);d.remove();return q});ok('en lenke inni noe som kan flyttes, tar med hele raden',r.gikk&&/^<div draggable/.test(r.bilde),r);
  // Med ekte mus: rekkefølgen kan fortsatt endres.
  const før=await p.locator('#nav a[data-nk]').evaluateAll(L=>L.map(e=>e.dataset.nk));await p.locator('#nav a[data-nk=next]').dragTo(p.locator('#nav a[data-nk=uka]'),{targetPosition:{x:20,y:28}});await p.waitForTimeout(300);
  const nå=await p.locator('#nav a[data-nk]').evaluateAll(L=>L.map(e=>e.dataset.nk));ok('sidene kan fortsatt flyttes',nå.indexOf('uka')<nå.indexOf('next')&&før.indexOf('uka')>før.indexOf('next'),[før,nå]);
  ok('ingen feil på siden',!errs.length,errs);await b.close();console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0)})();
