/* Alt artisten har gitt ut, under Albums på siden til artisten. Platene du ikke har hørt, står blekere på riktig år. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
// DISKO={nummeret hos MusicBrainz: {t, L:[[navnet, Album|EP, [live, samling …], datoen]]}}, og null mens det leses. Hentes bare når fanen er åpen, lagres på PC-en, og ses etter på nytt etter en måned mens det gamle står.
const DISKO=new Map,DKFEIL=new Map,DKALDER=30*864e5;let dkGang='',dkVis='alle',dkMer='',dkLaster='';
const dkSett=(id,s)=>{const x=s?JSON.parse(s):null;if(!x||!Array.isArray(x.L)||!Number.isFinite(x.t))return false;DISKO.set(id,{t:x.t,L:x.L.filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&q[0]&&Array.isArray(q[2])&&typeof q[3]==='string')});return true};
const dkApen=id=>page==='musikk'&&arFane==='a'&&artId(sjNokkel(msArtist()))===id;
async function dkHent(id){
  if(dkGang||!own||demo||!lyPaa())return;const x=DISKO.get(id);if(x&&alderNaa(x.t)<DKALDER||koVenter(DKFEIL,id)||x!==undefined&&playing())return;dkGang=id;
  try{
    if(x===undefined){DISKO.set(id,null);let s='';try{s=await desk.fs.readFile('artistplater:'+id+'|lager','utf8')}catch{}if(dkSett(id,s)){if(dkApen(id))soft();if(alderNaa(DISKO.get(id).t)<DKALDER)return}}
    if(playing())return;if(!dkSett(id,await desk.fs.readFile('artistplater:'+id,'utf8')))throw Error('svar');DKFEIL.delete(id);
  }catch{if(!playing())koFeil(DKFEIL,id)}finally{dkGang='';if(dkApen(id))soft()}
}
const dkAar=d=>d.slice(0,4),dkStatus=id=>!id||!own||demo||!lyPaa()?'':koVenter(DKFEIL,id)?'MusicBrainz didn’t answer. MAYA tries again later':dkGang===id||!DISKO.get(id)&&!playing()?'Finding the rest':'';
// al er platene du har hørt noe fra: [{n, S: sangene, m}]. Den nyeste står først, og de uten år sist.
function dkRader(ar,n,al,A){
  const x=DISKO.get(artId(ar));if(!x)return null;const egne=new Set(A.filter(q=>q.m>=MSFULL).map(q=>likN(q.t))),H=new Map(al.map(q=>[likN(q.n),q])),sett=new Set,alle=[],mer=[];
  for(const[navn,slag,sek,d]of x.L){const k=likN(navn);if(sett.has(k))continue;sett.add(k);const h=H.get(k),T=albInfo(n,navn)?.T,c=T?T.filter(q=>egne.has(likN(q[0]))).length:h?.S.size||0,r={n:h?.n||navn,d,c,T:T?.length||0,m:h?.m||0,slag:sek[0]||slag};(slag==='Album'&&!sek.length||h&&slag==='Album'?alle:mer).push(r);H.delete(k)}
  const ned=(a,b)=>!a.d-!b.d||(a.d<b.d?1:a.d>b.d?-1:0)||a.n.localeCompare(b.n,'en');return{alle:alle.sort(ned),mer:mer.sort(ned),egne:[...H.values()]};
}
const dkKort=(a,r)=>{const tekst=r.T&&r.c?`${nf(r.c)} of ${nf(r.T)} heard`:r.c?`${fl(r.c,'song')} heard`:'not heard yet',t=[dkAar(r.d),tekst].filter(Boolean).join(', ');return`<div class="${r.c?'':'dkny'}"><a href="${albAdr(a,r.n)}" title="${esc(r.n)}">${omsl(a,r.n,'plate')}<b class="el">${esc(r.n)}</b><span class="m">${askStor(t)}</span></a>${dkPlay(a,r)}</div>`};
function dkPlay(a,r){if(!lstKan())return'';const id=a+'\n'+r.n,naa=albNaa(a,r.n),v=!naa&&(dkLaster===id||['finner','aapnet'].includes(LSTS.s)&&albPaaVei===id),t=naa&&MUS.s==='spiller'?'Pause':'Play';return`<button class="lstp" ${naa?'data-do="muspause"':`data-do="dkspill" data-id="${esc(id)}"`} aria-label="${t} ${esc(r.n)}" title="${t}"${v?' aria-busy="true"':''}>${v?aySpinn:ic(t==='Pause'?'pause':'play')}</button>`}
function dkDel(ar,n,al,A,plater){
  const id=artId(ar);if(id&&own&&!demo&&!dkGang)queueMicrotask(()=>dkHent(id));const R=dkRader(ar,n,al,A),st=dkStatus(id);
  if(!R||!R.alle.length&&!R.mer.length)return`<section>${al.length?hdr(fl(al.length,'album'),st)+plater(al,A):tomSide('music',st?'Looking for the albums':'No albums found',st&&st!=='Finding the rest'?st+'.':'')}</section>`;
  const hoert=R.alle.filter(r=>r.c).length,nye=dkVis==='nye',V=nye?R.alle.filter(r=>!r.c):R.alle,apen=dkMer===ar;
  return`<section>${hdr(R.alle.length?hoert===R.alle.length?`You have heard ${hoert===1?'the only album':`all ${nf(hoert)} albums`}`:`You have heard ${nf(hoert)} of ${fl(R.alle.length,'album')}`:'No full albums',st==='Finding the rest'?'':st,hoert&&hoert<R.alle.length?`<div class="ss" role="group" aria-label="Show">${[['alle','All'],['nye','Not heard yet']].map(([k,t])=>`<button data-do="dkvis" data-id="${k}" aria-pressed="${dkVis===k}">${t}</button>`).join('')}</div>`:'')}${V.length?`<div class="ara lstg dkg">${V.map(r=>dkKort(n,r)).join('')}</div>`:R.alle.length?empty('You have heard something from all of them.'):''}</section>`+
    (R.egne.length?`<section>${hdr('Also heard','')}${plater(R.egne,A)}</section>`:'')+
    (R.mer.length?`<section>${hdr('EPs, live and collections','',`<button class="bt" data-do="dkmer" data-id="${esc(ar)}" aria-expanded="${apen}">${apen?'Hide':`Show ${nf(R.mer.length)}`}</button>`)}${apen?`<div class="ara lstg dkg">${R.mer.map(r=>dkKort(n,r)).join('')}</div>`:''}</section>`:'');
}
// En plate du ikke har hørt, har kanskje ingen sangliste ennå. Den hentes når du trykker.
async function dkSpill(id){
  const[a,al]=id.split('\n');if(dkLaster)return;if(lstForan())return say(LSTORD.spill());if(!albInfo(a,al)?.T&&!albSpor(a,al)[0].length){dkLaster=id;soft();try{await albLes(a,al)}catch{}const min=dkLaster===id;dkLaster='';if(!min)return;if(!albSpor(a,al)[0].length){soft();return say(`Couldn’t find the songs on ${al}.`)}}
  albStart(id,0);
}
const DKDO={dkvis:k=>{dkVis=k;draw()},dkmer:k=>{dkMer=dkMer===k?'':k;draw()},dkspill:dkSpill};
addEventListener('hashchange',()=>{dkVis='alle';dkMer=''});
