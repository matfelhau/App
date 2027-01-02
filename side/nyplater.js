/* Music, Overview: nye plater fra artistene du hører mest på. Valgt av Mathias 2.1.2027. Settes inn etter autoliste.js av build.py. */
// NYPL={t: når det ble spurt, L:[[nummeret på artisten, navnet, Album|Single|EP, dagen]]}, null før det er lest. Hovedprogrammet lagrer svaret på PC-en, så raden er der med en gang neste gang. Det spørres én gang i døgnet, aldri mens et spill er foran.
const NYPDAGER=30,NYPMEST=50;let NYPL=null,nypLest=false,nypGang=false,nypVent=0,nypPause=0,nypLaster='';
const nypSett=s=>{const x=s?JSON.parse(s):null;if(!x||!Array.isArray(x.L)||!Number.isFinite(x.t))return;NYPL={t:x.t,L:x.L.filter(q=>Array.isArray(q)&&q.length===4&&q.every(v=>typeof v==='string'&&v)&&feltDato(q[3]))};if(page==='musikk'&&muFane==='muover'&&!muDyp())soft()};
const nypArtister=()=>new Map(msSum(msAlle()).A.toSorted((a,b)=>b.m-a.m).slice(0,NYPMEST).map(x=>[artId(x.k),x.n]).filter(x=>x[0]));
async function nypHent(){
  if(nypGang||!own||demo||!loaded||!lyPaa()||!store.lytt?.length)return;if(!nypLest){nypLest=true;nypGang=true;try{nypSett(await desk.fs.readFile('nyplater:{"lager":true}','utf8'))}catch{}finally{nypGang=false}}
  if(playing()||iVente(nypVent,36e5)||NYPL&&alderNaa(NYPL.t)<864e5)return;const I=[...nypArtister().keys()];if(!I.length){nypVent=Date.now()+3e5;return}
  nypGang=true;const nå=key(Date.now());try{nypSett(await desk.fs.readFile('nyplater:'+JSON.stringify({I,a:pluss(nå,-NYPDAGER),b:nå}),'utf8'));nypPause=0;nypVent=Date.now()+36e5}catch{nypVent=Date.now()+(playing()?0:Math.min(36e5,nettPause(nypPause++)))}finally{nypGang=false}
}
// Den nyeste først. Samme plate i flere utgaver («piano version») står én gang, og én artist får høyst to av de fem plassene.
function nypListe(){
  if(!NYPL?.L.length||!lyPaa())return[];const nå=key(Date.now()),fra=pluss(nå,-NYPDAGER),A=nypArtister(),N=new Map,ant=new Map,ut=[];
  for(const[id,n,slag,d]of NYPL.L){const a=A.get(id);if(!a||d<fra||d>nå)continue;const k=sjNokkel(a)+'\n'+likN(n.replace(/\s*[([][^)\]]*[)\]]\s*$/,'')||n),x=N.get(k);if(!x||n.length<x.n.length)N.set(k,{k,a,n,slag,d})}
  for(const x of[...N.values()].sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0)){const c=ant.get(x.a)||0;if(c<2){ant.set(x.a,c+1);ut.push(x)}if(ut.length===5)break}return ut;
}
const nypDag=d=>{const n=dagerSiden(d);return n===0?'today':n===1?'yesterday':fmt(from(d),{day:'numeric',month:'short'})},nypId=x=>'ny:'+x.k;
function nypRad(p){
  const nå=key(Date.now());if(!nypLest)queueMicrotask(nypHent);if(p.a>nå||p.b<nå)return'';const L=nypListe();if(!L.length)return'';
  return`<section>${hdr('New from your artists','')}${msListe(L.map(x=>{
    const g=LSTS.id===nypId(x)&&lstGaar(),v=nypLaster===x.k||g&&['finner','aapnet'].includes(LSTS.s),sp=g&&!v&&MUS?.s==='spiller',t=sp?'Pause':'Play',b=omsl(x.a,x.n);
    return`<li class="npr">${lstKan()?`<button class="igb${g||v?' paa':''}" data-do="${g&&!v?'lstpause':'npspill'}" data-id="${esc(x.k)}" aria-label="${t} ${esc(x.n)}" title="${t}"${v?' aria-busy="true"':''}>${b}<i>${v?aySpinn:ic(sp?'pause':'play')}</i></button>`:b}<div><a class="el" href="${albAdr(x.a,x.n)}" title="${esc(x.n)}"><b>${esc(x.n)}</b></a><small>${artLenke(x.a)}</small></div><span class="m" data-tip="Out ${nypDag(x.d)}" tabindex="0">${x.slag}</span></li>`}))}</section>`;
}
// Sangene på platen slås opp når du trykker. En singel uten liste er sangen med samme navn.
async function nypSpill(k){
  const x=nypListe().find(x=>x.k===k);if(!x||nypLaster)return;if(lstForan())return say(LSTORD.spill());nypLaster=k;soft();let A=albInfo(x.a,x.n);
  try{if(!A?.T)A=await albLes(x.a,x.n)}catch{}const nr=nypLaster===k;nypLaster='';if(!nr)return;
  const S=A?.T?.length?A.T.map(([t,s])=>[t,x.a,A.n||x.n,s]):x.slag==='Single'?[[x.n,x.a,x.n,0]]:[];if(!S.length){soft();return say(`Couldn’t find the songs on ${x.n}`)}return lstSpill(S,0,nypId(x));
}
const NYPDO={npspill:nypSpill};
