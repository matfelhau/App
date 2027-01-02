/* AI-siden, fanen Issues, Pull requests: om testene gikk bra, rett på raden (valgt av Mathias 2.1.2027, ai-prsjekk). Settes inn foran start.js av build.py.
   Svaret leses av program/src/saker.js, og ligger sammen med listen, så det står der med en gang. MAYA leser bare, og slår aldri sammen noe. */
// prov: {nr: {k: 'ok', 'gaar', 'feil' eller 'stopp', n: hvor mange, F: [navnene]}}. Alt annet, også ingen tester, gir ingen merkelapp.
const PSJT={ok:['check','ok',()=>'Tests passed'],gaar:['','jobb',()=>'Testing'],feil:['x','feil',n=>`${n} failed`],stopp:['x','stopp',n=>`${n} cancelled`]};
const psjRens=o=>{const P={};if(loggObj(o))for(const n of Object.keys(o).slice(0,200)){const x=o[n];if(/^\d{1,7}$/.test(n)&&loggObj(x)&&has(PSJT,x.k))P[n]={k:x.k,n:Math.max(1,Math.min(100,Math.round(+x.n)||1)),F:(Array.isArray(x.F)?x.F:[]).filter(t=>typeof t==='string').slice(0,20).map(t=>t.slice(0,80))}}return P};
const psjAv=(x,r)=>!x.pr||x.lukket?null:SKD.get(r)?.prov?.[x.nr]||null;
// Merkelappen. Er noe galt, er den en egen knapp ved siden av raden, for den viser hvilke tester det er.
function psjMerke(x,r,knapp=false){
  const p=psjAv(x,r);if(!p)return'';const[i,k,t]=PSJT[p.k],gal=p.k==='feil'||p.k==='stopp',s=`${i?ic(i):aySpinn}${t(p.n)}`;if(gal!==knapp)return'';
  return gal?`<button class="ayp ay-${k} psjk" data-do="psjvis" data-id="${x.nr}" aria-haspopup="menu" aria-label="${t(p.n)} in #${x.nr}. Show which">${s}</button>`:`<span class="ayp ay-${k}">${s}</span>`;
}
// Leses bare når Pull requests vises for prosjektet, rett etter listen. Programmet bestemmer selv om GitHub må spørres.
async function psjLes(r){
  if(!SKD.get(r)?.L.some(x=>x.pr&&!x.lukket))return;let P;try{P=psjRens(JSON.parse(await desk.fs.readFile('aiprov:'+r)))}catch{return}
  const D=SKD.get(r);if(!D||JSON.stringify(D.prov)===JSON.stringify(P))return;D.prov=P;skHusk(r);if(page==='ai'&&skVises())soft();
}
const psjUt=u=>{if(demo)return;desk.childProcess.spawn('rundll32.exe',['url.dll,FileProtocolHandler',u]).on('error',f=>say('Couldn’t open GitHub: '+grunn(f)))};
function psjVis(nr,e){
  const r=skVelg()?.r,x=SKD.get(r)?.L.find(x=>x.nr===+nr),p=x&&psjAv(x,r);if(!p||!e)return;const b=e.getBoundingClientRect(),ut=()=>psjUt(`https://github.com/${r}/pull/${x.nr}/checks`);
  meny([...p.F.map(t=>['x',t||'A test',ut]),...(p.n>p.F.length?[['x',`${p.n-p.F.length} more`,ut]]:[])],b.left,b.bottom+6);
}
const PSJDO={psjvis:nr=>psjVis(nr,trykket)};
