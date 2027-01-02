/* Det lille vinduet ved klokka: snarveiene, de siste spillene og søket. Tegnes her og vises av skallet. Settes inn foran start.js av build.py. */
// Skallet sender {q} når noe skrives og {i} når noe velges. Her lages innholdet, så det alltid er det samme som i appen.
let lite=[],liteNr=0,liteTil=0,liteSok='';
// Går noe galt etter et trykk i det lille vinduet, står beskjeden i MAYA. Da må MAYA fram, ellers ser det ut som om ingenting skjedde.
const liteFeil=t=>{if(Date.now()<liteTil&&/can’t|n’t (open|find|start|be)|isn’t/.test(t)){liteTil=0;desk?.window?.show()}};
const TASTER=[['Control+Space','Ctrl Space'],['Control+Shift+Space','Ctrl Shift Space'],['Control+Shift+M','Ctrl Shift M'],['Control+Shift+K','Ctrl Shift K']],tasten=()=>store.tast===undefined?TASTER[0][0]:store.tast;
const liteRad=(b,n,x,f,vindu,enter='')=>{lite.push([f,vindu]);return`<button data-hit="${lite.length-1}">${b}<b class="el">${esc(n)}</b>${enter?`<kbd>${enter}</kbd>`:x?`<span class="m">${esc(x)}</span>`:''}</button>`},litIko=i=>`<span class="sy">${ic(i)}</span>`;
function liteTom(){
  const F=festede(),G=grpNavn(),A=synlige().filter(x=>x.s==='ok'&&x.sist).sort(BIBSORT.sist).slice(0,3);
  return ltaiDel()+liteNytt()+(F.length?`<section><header><b>Pinned</b></header><div class="lgr">${F.map(l=>{lite.push([()=>launch(l),erSide(l)||gjrFram(l)]);return`<button data-hit="${lite.length-1}">${lenkeIko(l)}<span class="el">${esc(snNavn(l))}</span></button>`}).join('')}</div></section>`:'')+(G.length?`<section><h6>Open together</h6>${G.map(g=>liteRad(litIko('layers'),navnEkte(g),fl(aapnes(g).length,'program'),()=>openAll(g))).join('')}</section>`:'')+
    (A.length?`<section><h6>Played lately</h6>${A.map(x=>liteRad(spillIko(x),x.n,x.v?.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x))).join('')}</section>`:'')+
    (F.length||G.length?'':`<section>${liteRad(litIko('zap'),'Add shortcuts','They show up here',()=>location.hash='snarveier',true)}</section>`);
}
function liteSpill(x){
  const n=x.m||x.n,k=x.m&&aaretsKort(x.m),uke=x.m?[0,1,2,3,4,5,6].reduce((s,i)=>s+mins(i,'a:'+x.m),0):0,idag=x.m?mins(0,'a:'+x.m):0,ø=maalteOkter().filter(s=>s.n===x.m&&s.s>=+dayAt(6)).length,gå=h=>()=>{location.hash=h;draw()};
  return`<header class="lsp">${spillIko(x)}<div><b class="el">${esc(visX(x))}</b><span class="m">${x.min>=1?timerTekst(x.min):'No time yet'}${idag>=1?`, ${dur(idag)} today`:''}</span></div></header>`+
    (x.v&&x.s==='ok'?liteRad(ic('play'),x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play','',()=>startSpill(x),false,'Enter'):'')+(x.m||x.min>=1?liteRad(ic('chart-line'),'See its stats',uke>=1?`${dur(uke)} this week`:'',gå(sideAdr(n).slice(1)),true):'')+
    (k?liteRad(ic('layers'),'Open its card',rang(k.m)[0],()=>{motN='';VDO.tilkort(k.n);draw()},true):'')+(ø?liteRad(ic('history'),'See its sessions',`${ø} this week`,gå('okter'),true):'');
}
/* ---------- Spørsmål ---------- */
// De samme svarene som i søket (askmaya.js). En rad som er et nytt spørsmål, svarer i det lille vinduet og lar det stå åpent (bli).
const liteBli=(b,n,x,f)=>{lite.push([f,false]);return`<button data-hit="${lite.length-1}" data-bli="1">${b}<b class="el">${esc(n)}</b>${x?`<span class="m">${esc(x)}</span>`:''}</button>`},liteSpm=(n,q,b=litIko('message-circle'),x='')=>liteBli(b,n,x,()=>liteVis(q,q));
// Det du ofte spør om etterpå: den samme tiden før, og alle spillene. Bare det MAYA har tall for.
function liteMer({k,n,t}){
  const L=[],før=t.slag==='alt'?null:{dag:()=>['day',pluss(t.a,-1),pluss(t.a,-1)],kuke:()=>t.b>=key(Date.now())?['week',pluss(t.a,-7),pluss(t.a,-1)]:null,mnd:()=>{const m=mndFlytt(t.m,-1);return['month',m+'-01',pluss(t.a,-1)]},aar:()=>['year',+t.a.slice(0,4)-1+'-01-01',pluss(t.a,-1)]}[t.slag]?.();
  if(før&&dagerSiden(før[2])<=age()){const d=from(før[1]),naar={day:()=>'on '+fmt(d,{day:'numeric',month:'long',year:'numeric'}),week:()=>'last week',month:()=>'in '+fmt(d,{month:'long',year:'numeric'}),year:()=>'in '+d.getFullYear()}[før[0]]();L.push([`The ${før[0]} before`,askSpm(k,n,naar)])}
  if(n&&k==='spilt'&&t.slag!=='alt'){const naar=askNaar(t).replace(/^on \w+ /,'on ');L.push([`All games ${naar}`,askSpm(k,'',naar)])}
  return L;
}
function liteSvar(a){
  const hode=`<header class="lsv">${a.bilde?ico(a.bilde):''}<div><b class="${/\d/.test(a.stor)?'':'lsvt'}">${esc(a.stor)}</b>${a.p?`<p>${esc(a.p)}</p>`:''}</div></header>`;
  if(a.valg)return`<section>${hode}</section><section>${a.valg.map(([n,v,s,x])=>liteSpm(v,s,n?ico(n):litIko('calendar-days'),x)).join('')}</section>`;
  const R=(a.knapp?liteRad(litIko('chart-line'),a.knapp[0],'',a.knapp[1],true,'Enter'):'')+(a.om?liteMer(a.om).map(x=>liteSpm(...x)).join(''):'');
  return`<section>${hode}${a.side||a.fig?`<div class="ltsg">${a.side||''}${a.fig||''}</div>`:''}</section>${R?`<section>${R}</section>`:''}`;
}
/* ---------- Sangen som spilles ---------- */
// Raden nederst har de samme knappene som musikklinjen (MUSDO). Den vises når noe spiller, og blir stående hvis du setter den på pause her. Skallet sier fra så lenge vinduet er framme, og bare da hentes sangen uten at MAYA er åpen.
let liteMusT=0,liteMusH='',liteSpilt=false,liteSa='',liteSaT=0,liteVelg=null;
const litePaa=()=>!!own&&!demo&&store.musikk!==false,liteSer=()=>Date.now()-liteMusT<4e3&&litePaa()&&(musApen()||musIdag());
function liteMus(){
  const M=litePaa()?MUS:null;if(M?.s==='spiller')liteSpilt=true;if(!M||!liteSpilt||musGammel())return'';
  const k=(m,i,t,kan=true,c='')=>`<button class="mzk ${c}" data-mus="${m}" aria-label="${t}" title="${t}"${kan?'':' disabled'}>${ic(i)}</button>`,sp=M.s==='spiller',a=Date.now()<liteSaT?liteSa:M.a;
  return`<div class="lmu" role="group" aria-label="Playing now">${M.bilde?.src?`<img src="${esc(M.bilde.src)}" alt="">`:msBolge(sjNokkel(M.a||M.t))}<div><b class="el" title="${esc(M.t)}">${esc(M.t)}</b><span class="m el" title="${esc(a)}">${esc(a)}</span></div>${M.a?k('liste','plus','Add to playlist'):''}${k('forrige','skip-back','Previous song',M.k[0])}${k('pause',sp?'pause':'play',sp?'Pause':'Play',M.k[1],'stor')}${k('neste','skip-forward','Next song',M.k[2])}</div>`;
}
const liteSang=()=>{if(!liteSer())return;const h=liteMus();if(h!==liteMusH)skall('panel',JSON.stringify(['',null,0,liteMusH=h]))};
// Har du én liste, legges sangen rett i den. Har du flere, velger du her, og det du skriver, søker i listene.
function liteTilListe(l,S){
  if(venterPåFil())return;const n=l.s.length;lstTil(l,S);liteSa=l.s.length>n?`Added to ${l.n}`:n>=LSTMAKS?`${l.n} is full`:`Already in ${l.n}`;liteSaT=Date.now()+5e3;setTimeout(liteSang,5100);
}
const liteLister=q=>{const S=liteVelg,L=lstRekke().filter(l=>l.n.toLowerCase().includes(q)).slice(0,8);return`<section><h6>Add ${esc(S[0][0])} to</h6>${L.map(l=>liteBli(litIko('music'),l.n,fl(l.s.length,'song'),()=>{liteVelg=null;liteTilListe(l,S);liteVis('','',liteMusH=liteMus())})).join('')}${q?L.length?'':'<p class="m">No matches</p>':liteRad(litIko('plus'),'New playlist','',()=>{liteVelg=null;lstNy(S)},true)}</section>`};
const LITEMUS={forrige:()=>MUS.k[0]&&MUSDO.musforrige(),pause:()=>MUS.k[1]&&MUSDO.muspause(),neste:()=>MUS.k[2]&&MUSDO.musneste(),liste:()=>{
  if(!MUS.a)return;const S=[lstRad({t:lyRen(MUS.t),a:lyRen(MUS.a),al:lyRen(MUS.al),d:Math.round(MUS.d)||0})],L=store.lister||[];if(L.length===1){liteTilListe(L[0],S);return liteSang()}if(L.length){liteVelg=S;return void liteVis('','')}if($('dlg').open)$('dlg').close();lstNy(S);desk.window.show()}};
function liteTegn(q){
  lite=[];liteNr++;if(liteVelg)return liteLister(q.trim().toLowerCase());const ord=q.trim();q=ord.toLowerCase();if(!q)return liteTom();
  const G=treff(q),svar=askGjelder(ord,G)?.a;if(svar)return liteSvar(svar);
  const jobb=ogTegn(ord);if(jobb)return jobb;
  const spill=G.find(g=>g[0]==='Games')?.[1][0]?.[1],B=synlige(),x=spill&&B.find(x=>navnene(x).includes(likt(spill)))||B.find(x=>x.n.toLowerCase().startsWith(q)),topp=x?`<section>${liteSpill(x)}</section>`:'';
  const rest=G.flatMap(([g,H])=>H.filter(h=>!x||!h[4]?.under&&!navnene(x).includes(likt(h[1]))).map(h=>[...h.slice(0,2),h[2]||h[4]?.litt||'',h[3],!h[4]?.bryter&&(g==='Games'||/^Pages/.test(g)||SALVINDU.includes(g))])).slice(0,x?4:8);
  return topp+(rest.length?`<section>${x?'<h6>Also</h6>':''}${rest.map((h,i)=>liteRad(h[0],h[1],h[2],h[3],h[4],!x&&!i?'Enter':'')).join('')}</section>`:'')||'<p class="m">No matches</p>';
}
// [navnet på tasten, innholdet]. Uten data ennå er det bedre å si det enn å vise et tomt vindu.
// sok er teksten i feltet når det er MAYA som spør, som etter et trykk på «The month before».
const liteVis=(q,sok=null,mus=null)=>{liteSok=q.trim();if(OGST&&OGST.q!==liteSok&&OGST.st!=='start')OGST=null;const h=loaded?liteTegn(q):'<p class="m">Loading your numbers</p>';return skall('panel',JSON.stringify([TASTER.find(t=>t[0]===tasten())?.[1]||'',h,liteNr,mus,sok]))};
function liteKall(v){let o;try{o=JSON.parse(v)}catch{return}ltaiKall(o);if(o.mus){liteMusT=Date.now();musHent();return liteSang()}if(o.m)return void(MUS&&litePaa()&&Object.hasOwn(LITEMUS,o.m)&&LITEMUS[o.m]());
  if(typeof o.q==='string'){if(!o.ny)return liteVis(o.q);liteVelg=null;liteSpilt=false;liteSaT=0;if(LKS?.st!=='jobb')LKS=null;setTimeout(lkHent,0);return liteVis(o.q,null,liteMusH=liteMus())}
  const h=o.g===liteNr&&lite[o.i];if(!h)return;if(h[1]&&$('dlg').open)$('dlg').close();liteTil=Date.now()+1e4;h[0]();if(h[1])desk.window.show()}
/* Tasten som åpner vinduet fra hvor som helst. Den er borte mens et spill er foran, med mindre du har slått det på. */
let tastFeil=false;
const settTast=async()=>{if(!own)return;try{await desk.fs.writeFile('tast:',tasten()+(store.tastspill?'|1':''));tastFeil=false}catch{tastFeil=true}if(page==='innstillinger')soft()};
const tastRad=(row,sw)=>own?row('Open the small window from anywhere',tastFeil&&tasten()?'That shortcut is taken by another program. Pick another one':'',(tasten()?sel('tastvalg',tasten(),TASTER,'Keyboard shortcut')+sel('tastspill',store.tastspill?'1':'',[['','Not while I play'],['1','Also while I play']],'When the shortcut works'):'')+sw('tastpaa',!!tasten()),'tastpaa'):'';
document.addEventListener('change',e=>{const t=e.target;if(!['tastpaa','tastvalg','tastspill'].includes(t.id))return;if(venterPåFil())return draw();if(t.id==='tastspill')store.tastspill=!!t.value;else store.tast=t.id==='tastvalg'?t.value:t.checked?TASTER[0][0]:'';save();draw();settTast()});
function renskLite(s){if(s.tast!==undefined&&s.tast!==''&&!TASTER.some(t=>t[0]===s.tast))delete s.tast}
