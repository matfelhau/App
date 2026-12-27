/* Siden til en artist: tallene dine, grafen, sangene, hvor du hører dem, og albumene. Settes inn foran start.js av build.py. */
// Adressen er #musikk/<artisten>. Tallene regnes av din egen lytting i lytt.js. Bildet og teksten kommer fra artbilde.js.
let arPer='';const ARPER={mnd:'Month',aar:'Year',alt:'All'};
const msArtist=()=>{const[h,...R]=location.hash.slice(1).split('/');if(h!=='musikk'||!R.length)return'';try{return decodeURIComponent(R.join('/')).trim()}catch{return''}};
addEventListener('hashchange',()=>{arPer=''});
const artNavnet=a=>msAlle().findLast(x=>x.ar===sjNokkel(a))?.a||a;
function artistside(navn){
  const ar=sjNokkel(navn),alle=msAlle(),A=alle.filter(x=>x.ar===ar),n=A.at(-1)?.a||navn,f=artFarge(ar);
  const hode=(under,H='',x='')=>`<section class="arh" style="--f:${f}">${artBolge(ar,'stor')}<div><span>Artist</span><h1>${esc(n)}</h1><p>${under}</p>${H?`<div class="arg">${H}</div>`:''}</div>${x}</section>`;
  if(!A.length)return[esc(n),'','',hode('You have not heard them on this PC yet')+`<section>${lyPaa()?empty('Play one of their songs, and your numbers show up here.'):tomSide('music','Music is turned off','MAYA doesn’t remember what you listen to.','<button class="bt bk" data-do="lypaa">Turn on</button>')}</section>`,n];
  const nå=key(Date.now()),start=alle[0].k,ny=-until(start)<7,per=has(ARPER,arPer)?arPer:ny||-until(start)<60?'alt':'aar',p=msPeriode(per,0),I=msInni(p,A),alleI=msInni(p,alle),T=msSum(I),S=msSum(alleI),nr=S.A.findIndex(x=>x.k===ar)+1,g=sjFor(ar);
  const år=k=>k.startsWith(nå.slice(0,4))?{}:{year:'numeric'},dato=k=>fmt(from(k),{day:'numeric',month:'long',...år(k)}),iP=per==='alt'?'':per==='aar'?` in ${p.n}`:` in ${p.n}`,D=new Map;for(const x of I)D.set(x.k,(D.get(x.k)||0)+x.m);const topp=rank(D)[0],sist=A.at(-1),første=A[0];
  const under=[nr&&S.A.length>1?`Your number ${nr}${iP||' of all'}.`:'',første.k===start?`With you since MAYA started counting on ${dato(start)}.`:`First heard on ${dato(første.k)} with ${esc(første.t)}.`].filter(Boolean).join(' ');
  const velg=ny?'':`<div class="ss" role="group" aria-label="Period">${Object.entries(ARPER).map(([k,t])=>`<button data-do="arper" data-id="${k}" aria-pressed="${per===k}">${t}</button>`).join('')}</div>`;
  const tall=kpi([['clock','bl','Listened',msTid(T.m),'',`${msPst(T.m,S.m)} of all your music`],['music','li','Songs played',nf(T.n),'',fl(T.S.length,'different song')],['calendar','or','Days with them',nf(D.size),'',topp?`Most on ${dato(topp[0])}, ${msTid(topp[1])}`:'None in this period'],['history','gr','Last heard',near(-until(sist.k)),'',esc(sist.t)]]);
  const L=msPunkter(p,per),t=msFordel(L,I),mnd=L[0].k.length===7,graf=L.length>2&&T.m>=60?`<section class="mqg">${hdr(mnd?'Month by month':'Day by day',`Hours ${per==='alt'?'since you started':'in '+esc(p.n)}`)}${linjer([{n,f,D:L.map(x=>x.k<(mnd?p.f.slice(0,7):p.f)?null:t(x.k))}],L,{flate:true,ord:'Listened',tom:'Not counted yet'})}</section>`:'';
  const M=msImens(I),H=[...rank(M.G).map(([k,m])=>[ico(k),tilSpill(k),m]),[ic('terminal'),'While coding',M.kode],[ic('monitor'),'Everything else',M.annet]].filter(x=>x[2]>=60).sort((a,b)=>b[2]-a[2]).slice(0,6),mest=H[0]?.[2]||1;
  const B=new Map;for(const x of A)if(x.al){const r=B.get(x.al)||{n:x.al,S:new Set,m:0};r.S.add(x.t);r.m+=x.m;B.set(x.al,r)}const al=[...B.values()].sort((a,b)=>b.m-a.m).slice(0,10);
  // Andre du hører på med samme sjanger. Bare av din egen musikk.
  const likA=g.length?msSum(alle).A.filter(x=>x.k!==ar&&sjFor(x.k).some(q=>g.includes(q))).slice(0,6):[];
  return[esc(n),'','',hode(under,g.map(x=>`<span>${esc(sjNavn(x))}</span>`).join(''),velg)+tall+graf+artOm(ar)+
    `<div class="r lik"><section>${hdr('Your top songs','')}${T.S.length?msListe(T.S.slice(0,5).map((s,i)=>`<li><em>${i+1}</em><div><b class="el" title="${esc(s.t)}">${esc(s.t)}</b></div><span class="m">${fl(s.c,'time')}</span></li>`)):empty('No whole songs in this period.')}</section><section>${hdr('Where you hear them','')}${H.length?msListe(H.map(([i,t,m])=>`<li class="arw">${i}<div class="el">${t}</div><span class="bar" style="--f:${f}"><i style="width:${(m/mest*100).toFixed(1)}%"></i></span><span>${msTid(m)}</span></li>`)):empty('Nothing in this period.')}</section></div>`+
    (al.length?`<section>${hdr('Albums','What you have heard of each')}<div class="ara">${al.map(x=>`<div>${msBolge(ar+x.n,'plate')}<b class="el" title="${esc(x.n)}">${esc(x.n)}</b><span class="m">${fl(x.S.size,'song')} heard</span></div>`).join('')}</div></section>`:'')+
    (likA.length?`<section>${hdr('More like this in your music','Genres from MusicBrainz')}<div class="arl">${likA.map(x=>`<a class="bt" href="${artAdr(x.n)}">${artBolge(x.k)}<span class="el">${esc(x.n)}</span></a>`).join('')}</div></section>`:''),n];
}
const ARDO={arper:k=>{arPer=k;draw()},musartist:()=>{if(MUS?.a)location.hash=artAdr(MUS.a).slice(1)}};
// I søket: artistene du har hørt, de du hører mest på først.
const artTreff=m=>msSum(msAlle()).A.filter(x=>m(x.n)).slice(0,3).map(x=>[msBolge(x.k),x.n,msTid(x.m),gaaTil(artAdr(x.n).slice(1))]);
