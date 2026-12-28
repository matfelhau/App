// Øverste linje står likt på alle fanene på en side: samme plass, samme ikoner, og på AI-siden Claude og Codex på samme sted. Alt er oppdiktet. Kjør etter build.py: node side/aitopp-test.js
const fs=require('fs'),S=fs.readFileSync(__dirname+'/aisiden-test.js','utf8'),P=fs.readFileSync(__dirname+'/prosjektside-test.js','utf8');
// Øktene kommer fra aisiden-test, idéene og GitHub fra prosjektside-test. Her kommer grensene til Claude og Codex i tillegg.
const kjerne=P.slice(P.indexOf('const kjerne=')+13,P.indexOf('const kode=')).trim().replace(/;$/,'').replace("if(f.startsWith('ideer:'))","if(f==='aigrense:')return s(window.__AG);if(f.startsWith('ideer:'))");
if(!kjerne.includes('__AG'))throw Error('prosjektside-test har fått en annen form');
const kode=S.slice(S.indexOf('const{chromium}'),S.indexOf('await Promise.all([')).replaceAll('__dirname',JSON.stringify(__dirname)).replace("window.__les=[]`);","window.__les=[]`);await p.addInitScript(KJERNE);").replace("'/ai-'","'/topp-'");
const K=`
const{utenGlid}=require('./testhjelp.js');
// Alt i øverste linje, målt fra venstre kant av siden. Fanene får avvike med én piksel, fordi den valgte er litt tykkere.
const topp=p=>p.evaluate(()=>{const h=document.querySelector('#head'),v=h.getBoundingClientRect().left,X=e=>{const r=e.getBoundingClientRect();return r.width?+(r.left-v).toFixed(1):null},a=h.querySelector('#agl');return{h:h.offsetHeight,F:[...h.querySelectorAll('.fnr button')].map(X),i:[...h.querySelectorAll('.fnr button svg.i')].map(e=>!!X(e)),a:a?X(a):null,b:a?a.offsetWidth:null}});
// På de andre sidene kan knappene stå på en egen linje i et smalt vindu, så der er høyden ikke med.
const lik=(a,b,h)=>(!h||a.h===b.h)&&a.a===b.a&&a.b===b.b&&''+a.i===''+b.i&&a.F.length===b.F.length&&a.F.every((x,i)=>x===b.F[i]||Math.abs(x-b.F[i])<=1);
const faner=async(p,navn,hver)=>{const n=await p.locator('#head .fnr button').count();ok(navn+': har faner',n>1,n);let f=null,ulik=[];for(let i=0;i<n;i++){await p.locator('#head .fnr button').nth(i).click();await p.vent(700);await utenGlid(p);const t=await topp(p);f??=t;if(!lik(f,t,hver))ulik.push([i,f,t]);if(hver)await hver(await p.locator('#head .fnr [aria-pressed=true]').getAttribute('data-id'))}ok(navn+': øverste linje står likt på alle fanene',!ulik.length,ulik)};
const ANDRE=['challenges','stats','pc-tid','samlekort','spill'];
await Promise.all([
...[[1920,false],[1400,true],[1250,false],[1180,false],[1000,false],[820,true],[700,false]].map(([w,mork])=>async()=>{const p=await apne({w,mork});await p.evaluate(()=>document.fonts.ready);await p.vent(500);
 await faner(p,'AI ved '+w,async k=>{const r=await p.evaluate(()=>{const t=document.querySelector('#head'),K=document.querySelector('#view .aikn'),m=document.querySelector('#main').getBoundingClientRect(),B=K?[...K.querySelectorAll('.bt,.ss')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()):[];return{oppe:t.querySelectorAll('.bt').length,knapper:K?K.textContent.trim():'',inne:B.every(r=>r.left>=m.left&&r.right<=m.right+1),oppaa:B.some((r,i)=>B.some((q,j)=>j>i&&r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)),ut:document.querySelector('#main').scrollWidth-document.querySelector('#main').clientWidth}});
  ok(k+' ved '+w+': ingen knapper i øverste linje',!r.oppe,r);ok(k+' ved '+w+': knappene er på siden, og ikke oppå hverandre',r.inne&&!r.oppaa&&r.ut<=0,r);
  const V={ainaa:/Open ChatGPT.*Cloud sessions.*New session/,aipro:/New session.*New project/,aiide:/Ideas for MAYA.*Give me ideas/,aitid:/days|week/}[k];if(V)ok(k+' ved '+w+': knappene står på linjen under',V.test(r.knapper),r);await bilde(p,k+w+(mork?'m':''),false)});await p.context().close()}),
...[1920,1250,1160,1000,820].map(w=>async()=>{const p=await apne({w});for(const s of ANDRE){await p.evaluate(s=>location.hash=s,s);await p.vent(700);await faner(p,s+' ved '+w)}await p.context().close()})
].map(f=>f().catch(e=>{feil++;console.log('FAIL '+e.message.slice(0,600))})));await b.close();ok('ingen feil på siden',!errs.length,errs);console.log(pass+' ok, '+feil+' feil');process.exit(feil?1:0)})();`;
new Function('require','process','KJERNE','console',kode+K)(require,process,`window.__AG=(n=>({t:n,c:{st:'ok',w:[[300,20,n+36e5],[10080,12,n+36e7]]},x:{st:'ok',w:[[10080,61,n+36e7]]}}))(Date.now());(${kjerne})();`,console);
