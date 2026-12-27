/* Tokens, agenter og filer per økt og dag, og øktene fra før MAYA kom på PC-en. Settes inn foran start.js av build.py.
   Claude Code og Codex sletter loggene sine etter omtrent en måned, så tallene lagres med en gang. core.js teller (ailogg:), og sender bare tall og navnet på mappen. */
// days[dato].ax[økt] = [tokens skrevet, lest første gang, lest på nytt, agenter, sekundene de jobbet, filer endret]. Bare for økter MAYA alt har på den dagen.
// store.aifor = {til: dato, d: {dato: {ak, akt, ax}}} er øktene fra før MAYA målte dem. De ligger for seg, så ingen andre tall endres, ingen dag telles to ganger, og de kan tas bort igjen.
// store.ailest er hvor langt i loggene vi har lest. store.aiforav = 1 når de gamle øktene er slått av.
const aiForDag=n=>{const F=store.aifor;return F&&!store.aiforav&&n<F.til&&F.d&&has(F.d,n)?F.d[n]:null},aiDag=k=>{const n=key(dayAt(k)),d=store.days[n],f=aiForDag(n);return f?{...(d||{}),...f}:d};
// Så mange dager tilbake det finnes noe om AI.
const aiAlder=()=>{const F=store.aiforav?null:store.aifor;let m=age();if(F?.d)for(const n in F.d)if(n<F.til)m=Math.max(m,-until(n));return m};
let aiTeller=false,aiTeltT=0;
function aiTaTelling(o){
  const nr=v=>Number.isFinite(v)&&v>=0,F=store.aifor,ny=!store.fra&&!store.aiforav;let endret=false;
  // Grensen settes én gang: den første dagen MAYA selv målte når øktene jobbet. Dagene før den hentes, dagene etter er MAYA sine egne.
  const til=F?.til||Object.keys(store.days).filter(n=>Object.keys(store.days[n]?.akt||{}).length).sort()[0]||key(Date.now());
  for(const x of o.L||[]){if(!/^[cx][0-9a-f]{12}$/.test(x?.id)||!loggObj(x.D))continue;for(const n in x.D){const r=x.D[n];if(!/^\d{4}-\d\d-\d\d$/.test(n)||!Array.isArray(r)||!Array.isArray(r[0])||r[0].length%2||!r[0].every(nr)||!Array.isArray(r[1])||r[1].length!==3||![...r[1],...r.slice(2,7)].every(nr)||r.length!==7)continue;
    const ax=[...r[1],r[2],r[3],r[4]];let d;
    if(n>=til){d=store.days[n];if(!d?.ak||!has(d.ak,x.id))continue}
    else{if(!ny||!r[0].length)continue;const G=(store.aifor||={til,d:{}}).d;d=G[n]||={ak:{},akt:{},ax:{}};d.ak[x.id]=[x.id[0],String(x.w||'').slice(0,200),r[5],r[6]];d.akt[x.id]=r[0]}
    const g=d.ax?.[x.id];if(g&&x.kuttet&&g[0]>=ax[0])continue;if(JSON.stringify(g)!==JSON.stringify(ax)){(d.ax||={})[x.id]=ax;endret=true}}}
  return endret;
}
// Første gang leses alt som finnes, noen sekunder om gangen. Etterpå bare det som er nytt, hvert tiende minutt. core.js gir seg med en gang et spill er foran.
async function aiTell(){
  if(aiTeller||!own||demo||!loaded||playing())return;aiTeller=true;aiTeltT=Date.now();let mer=false;const st=store;
  try{const o=JSON.parse(await desk.fs.readFile('ailogg:'+(store.ailest||'')));if(st===store&&o.st==='ok'){const e=aiTaTelling(o);if(Number.isSafeInteger(o.til)&&o.til>(store.ailest||0)){store.ailest=o.til;dirty=true}if(e){dirty=true;if(page==='ai')soft()}mer=o.mer===true&&(o.L||[]).length>0}}catch{}finally{aiTeller=false}
  if(mer)setTimeout(aiTell,3e3);
}
setTimeout(aiTell,45e3);setInterval(()=>{if(Date.now()-aiTeltT>=6e5)aiTell()},6e4);
// Bryteren i Settings. Av sletter de gamle øktene, på henter dem på nytt så langt loggene finnes.
function aiForBryter(paa){store.aifor=undefined;store.ailest=undefined;store.aiforav=paa?undefined:1;aiFargeM=null;save();draw();if(paa)aiTell()}
// Rydder felt som ikke er slik de skal, og tar bort øktene til et program du sletter.
function aiForRens(s){
  const ax=o=>{if(o!==undefined)for(const id in o)if(!Array.isArray(o[id])||o[id].length!==6||!o[id].every(v=>Number.isFinite(v)&&v>=0))delete o[id]};for(const d of Object.values(s.days||{}))if(loggObj(d)&&d.ax!==undefined){if(loggObj(d.ax))ax(d.ax);else delete d.ax}
  if(s.ailest!==undefined&&!(Number.isSafeInteger(s.ailest)&&s.ailest>0))delete s.ailest;const F=s.aifor;if(F===undefined)return;if(!loggObj(F)||!/^\d{4}-\d\d-\d\d$/.test(F.til)||!loggObj(F.d)){delete s.aifor;return}
  for(const n in F.d){const d=F.d[n];if(!/^\d{4}-\d\d-\d\d$/.test(n)||!loggObj(d)||!loggObj(d.ak)||!loggObj(d.akt)){delete F.d[n];continue}if(!loggObj(d.ax))d.ax={};ax(d.ax);for(const id in d.ak){const a=d.ak[id],t=d.akt[id];if(!/^[cx]$/.test(a?.[0])||typeof a[1]!=='string'||!(a[2]>0)||!(a[3]>0)||!Array.isArray(t)||t.length%2||!t.every(v=>Number.isFinite(v)&&v>=0)){delete d.ak[id];delete d.akt[id];delete d.ax[id]}}}
}
const aiForSlett=(s,t)=>{for(const D of[s.days,s.aifor?.d])for(const d of Object.values(D||{}))for(const f of['ak','akt','ax'])for(const id in d?.[f]||{})if(id[0]===t)delete d[f][id]};
