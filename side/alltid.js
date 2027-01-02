/* «Always»: si ja én gang til akkurat den kommandoen i det prosjektet (Mathias valgte A 2.1.2027, natt-100: ai-alltid). Settes inn foran start.js av build.py.
   Programmet (alltid.js) bestemmer når knappen kan vises: aldri når det som kan leses av kommandoen, sletter, koster penger eller sender noe ut. Filene med prøver leses ikke, og det står i Settings. Er noe av det som ble lest, endret, blir du spurt igjen. */
// ALTL er listen fra programmet, [{id, c: kommandoen, w: mappen, n: ganger brukt}], eller null før den er hentet.
let ALTL=null,altHenter=false,altT=0;
const altHvor=q=>{const w=q&&aiW2r(q.id);return w&&!nevnerSkjult(w)?aprNavn(w):'this project'},altKnapp=q=>q.al&&!q.lang&&!q.V?`<button class="bt altk" data-do="acalltid" data-id="${q.nr}|${q.h}" title="Always in ${esc(altHvor(q))}"><span class="el">Always in ${esc(altHvor(q))}</span></button>`:'';
// Rett etter trykket: hva som gjelder nå, og Undo.
function altSagt(id,q){const k=(q?.L?.[0]?.[1]||'').slice(0,60);undone=async()=>{if(!await altBort(id))say('Couldn’t undo it. You can remove it in Settings, AI.')};say(`“${k}” runs without asking in ${altHvor(q)}.`,true);altHent()}
async function altHent(){if(!own||demo||altHenter||playing())return;altHenter=true;altT=Date.now();try{const L=JSON.parse(await desk.fs.readFile('aialltid:'));if(Array.isArray(L)){const ny=JSON.stringify(ALTL)!==JSON.stringify(L);ALTL=L.filter(x=>x&&/^[0-9a-f]{12}$/.test(x.id)&&typeof x.c==='string'&&typeof x.w==='string');if(ny&&page==='innstillinger')draw()}}catch{}finally{altHenter=false}}
async function altBort(id){let s='feil';try{s=await desk.fs.writeFile('aialltid:',id)}catch{}altHenter=false;await altHent();return s==='ok'||s==='borte'}
function altInnst(row){
  if(Date.now()-altT>3e3)setTimeout(altHent);if(!ALTL?.length)return'';const L=ALTL.filter(x=>!nevnerSkjult(x.w)&&!nevnerSkjult(x.c)).toReversed();if(!L.length)return'';
  return row('Claude Code never asks about these','MAYA asks again if the script changes, but it doesn’t read the test files',L.length>1?'<button class="bt" data-do="alttom">Remove all</button>':'')+`<ul class="altl">${L.map(x=>`<li><code>${esc(x.c)}</code><span>${esc(aprNavn(x.w))}${x.n?`, used ${x.n===1?'once':`${nf(x.n)} times`}`:''}</span><button class="bt ikon" data-do="altbort" data-id="${x.id}" aria-label="Ask about “${esc(x.c)}” again" title="Ask again">${ic('x')}</button></li>`).join('')}</ul>`;
}
const ALTDO={acalltid:v=>acSvar(v,true,true),altbort:async id=>{const x=ALTL?.find(x=>x.id===id);if(!await altBort(id))return say('Couldn’t remove it. Try again.');if(x)say(`Claude Code asks about “${x.c.slice(0,60)}” again.`)},alttom:async()=>{if(!await altBort('alle'))return say('Couldn’t remove them. Try again.');say('Claude Code asks about all of them again.')}};
