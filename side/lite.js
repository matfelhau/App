/* Det lille vinduet ved klokka: snarveiene, de siste spillene og søket. Tegnes her og vises av skallet. Settes inn foran start.js av build.py. */
// Skallet sender {q} når noe skrives og {i} når noe velges. Her lages innholdet, så det alltid er det samme som i appen.
let lite=[],liteNr=0,liteTil=0;
// Går noe galt etter et trykk i det lille vinduet, står beskjeden i MAYA. Da må MAYA fram, ellers ser det ut som om ingenting skjedde.
const liteFeil=t=>{if(Date.now()<liteTil&&/can’t|n’t (open|find|start|be)|isn’t/.test(t)){liteTil=0;desk?.window?.show()}};
const TASTER=[['Control+Space','Ctrl Space'],['Control+Shift+Space','Ctrl Shift Space'],['Control+Shift+M','Ctrl Shift M'],['Control+Shift+K','Ctrl Shift K']],tasten=()=>store.tast===undefined?TASTER[0][0]:store.tast;
const liteRad=(b,n,x,f,vindu,enter='')=>{lite.push([f,vindu]);return`<button data-hit="${lite.length-1}">${b}<b class="el">${esc(n)}</b>${enter?`<kbd>${enter}</kbd>`:x?`<span class="m">${esc(x)}</span>`:''}</button>`},litIko=i=>`<span class="sy">${ic(i)}</span>`;
function liteTom(){
  const G=[...new Set(store.links.map(l=>l.g))].sort((a,b)=>(b===night())-(a===night())),A=synlige().filter(x=>x.s==='ok'&&x.sist).sort(BIBSORT.sist).slice(0,3);
  return G.map(g=>{const L=store.links.filter(l=>l.g===g);let h='';if(L.length>1){lite.push([()=>openAll(g)]);h=`<button class="bt" data-hit="${lite.length-1}">${ic('play')}Open all ${L.length}</button>`}
    return`<section><header><b class="el">${esc(vis(g||'')||'Shortcuts')}</b>${h}</header><div class="lgr">${L.map(l=>{lite.push([()=>launch(l)]);return`<button data-hit="${lite.length-1}">${/^spill:/.test(l.u)?spillIko(medNavn(l.u.slice(6))):ico(l.n)}<span class="el">${esc(l.n)}</span></button>`}).join('')}</div></section>`}).join('')+
    (A.length?`<section><h6>Played lately</h6>${A.map(x=>liteRad(spillIko(x),x.n,x.v?.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x))).join('')}</section>`:'')+
    (G.length?'':`<section>${liteRad(litIko('zap'),'Add shortcuts','They show up here',()=>location.hash='snarveier',true)}</section>`);
}
function liteSpill(x){
  const n=x.m||x.n,k=samling().find(y=>y.n===x.m),uke=x.m?[0,1,2,3,4,5,6].reduce((s,i)=>s+mins(i,'a:'+x.m),0):0,idag=x.m?mins(0,'a:'+x.m):0,ø=store.sess.filter(s=>s.n===x.m&&s.s>=+dayAt(6)).length,gå=h=>()=>{location.hash=h;draw()};
  return`<header class="lsp">${spillIko(x)}<div><b class="el">${esc(x.n)}</b><span class="m">${x.min>=1?timerTekst(x.min):'No time yet'}${idag>=1?`, ${dur(idag)} today`:''}</span></div></header>`+
    (x.v&&x.s==='ok'?liteRad(ic('play'),x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play','',()=>startSpill(x),false,'Enter'):'')+(x.m||x.min>=1?liteRad(ic('chart-line'),'See its stats',uke>=1?`${dur(uke)} this week`:'',gå(sideAdr(n).slice(1)),true):'')+
    (k&&k.m>=600?liteRad(ic('layers'),'Open its card',rang(k.m)[0],()=>{valgt=k.n;motN='';location.hash='samlekort';draw()},true):'')+(ø?liteRad(ic('history'),'See its sessions',`${ø} this week`,gå('okter'),true):'');
}
function liteTegn(q){
  lite=[];liteNr++;q=q.trim().toLowerCase();if(!q)return liteTom();
  const G=treff(q),spill=G.find(g=>g[0]==='Games')?.[1][0]?.[1],B=synlige(),x=spill&&B.find(x=>navnene(x).includes(likt(spill)))||B.find(x=>x.n.toLowerCase().startsWith(q)),topp=x?`<section>${liteSpill(x)}</section>`:'';
  const rest=G.flatMap(([g,H])=>H.filter(h=>!x||!navnene(x).includes(likt(h[1]))).map(h=>[...h.slice(0,4),g==='Games'||/^Pages/.test(g)])).slice(0,x?4:8);
  return topp+(rest.length?`<section>${x?'<h6>Also</h6>':''}${rest.map((h,i)=>liteRad(h[0],h[1],h[2],h[3],h[4],!x&&!i?'Enter':'')).join('')}</section>`:'')||'<p class="m">No matches</p>';
}
// [navnet på tasten, innholdet]. Uten data ennå er det bedre å si det enn å vise et tomt vindu.
const liteVis=q=>{const h=loaded?liteTegn(q):'<p class="m">Loading your numbers</p>';return skall('panel',JSON.stringify([TASTER.find(t=>t[0]===tasten())?.[1]||'',h,liteNr]))};
function liteKall(v){let o;try{o=JSON.parse(v)}catch{return}if(typeof o.q==='string')return liteVis(o.q);const h=o.g===liteNr&&lite[o.i];if(!h)return;if(h[1]&&$('dlg').open)$('dlg').close();liteTil=Date.now()+1e4;h[0]();if(h[1])desk.window.show()}
/* Tasten som åpner vinduet fra hvor som helst. Den er borte mens et spill er foran, med mindre du har slått det på. */
let tastFeil=false;
const settTast=async()=>{if(!own)return;try{await desk.fs.writeFile('tast:',tasten()+(store.tastspill?'|1':''));tastFeil=false}catch{tastFeil=true}if(page==='innstillinger')soft()};
const tastRad=(row,sw)=>own?row('Open the small window from anywhere',tastFeil&&tasten()?'That shortcut is taken by another program. Pick another one':'Shortcuts and search next to the clock, without opening MAYA',(tasten()?sel('tastvalg',tasten(),TASTER,'Keyboard shortcut'):'')+sw('tastpaa',!!tasten()),'tastpaa')+(tasten()?row('Also while I play','Off, so the shortcut never gets in the way of a game',sw('tastspill',!!store.tastspill),'tastspill'):''):'';
document.addEventListener('change',e=>{const t=e.target;if(!['tastpaa','tastvalg','tastspill'].includes(t.id))return;if(venterPåFil())return draw();if(t.id==='tastspill')store.tastspill=t.checked;else store.tast=t.id==='tastvalg'?t.value:t.checked?TASTER[0][0]:'';save();draw();settTast()});
function renskLite(s){if(s.tast!==undefined&&s.tast!==''&&!TASTER.some(t=>t[0]===s.tast))delete s.tast}
