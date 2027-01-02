/* Siden for et spill: fanen About, med bildene og teksten fra Steam, og de andre spillene dine som ligner. Settes inn foran start.js av build.py. */
// Hentes først når fanen åpnes, og aldri mens et spill er åpent (omspill.js i programmet). Der ligger også det som er hentet før, så fanen virker uten nett.
// OMV={Steam-id: svaret, eller {feil}}, OMB={bilde: det ferdige bildet, eller null når det ikke finnes}, OML={Steam-id: [utvikler, [typene], [kategoriene]]}.
const OMV=new Map,OMB=new Map,OML=new Map,OMIGJEN=6e5;let omBilde=0,omLikT=0;
// Spill i nettleseren finnes ikke på Steam. Det som står om dem, er skrevet her. Torn: en.wikipedia.org/wiki/Torn_(2004_video_game), sjekket 29.12.2026.
const OMNETT={Torn:{k:'A text-based crime game you play in the browser. You train, commit crimes, trade and fight other players in Torn City.',u:['Torn Ltd'],p:[],d:'15 Nov, 2004',j:['RPG','Massively Multiplayer'],s:[]},
  // Teksten i r krever Riot når tegningene deres brukes (developer.riotgames.com/policies/general, lest 30.12.2026).
  'League of Legends':{k:'Two teams of five each pick a champion, fight their way down three lanes, and win by destroying the other team’s Nexus.',u:['Riot Games'],p:[],d:'27 Oct, 2009',j:['Strategy','Action'],s:[],r:'The picture is made by Riot Games. MAYA isn’t endorsed by Riot Games and doesn’t reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games and all associated properties are trademarks or registered trademarks of Riot Games, Inc.'}},omNett=x=>has(OMNETT,x.n)&&!x.sa?OMNETT[x.n]:null;
const omSteam=x=>{const i=sgErSpill(x)?String(bildeSteam(x)?.id||prId(x)||''):'';return/^\d{1,10}$/.test(i)?i:''};const omEgne=()=>SBV.filter(b=>!b.sky&&b.k!=='Windows'&&b.k!=='Game Bar'),omHar=x=>!!omNett(x)||!!omSteam(x)||sgErSpill(x)&&omEgne().length>0||!sgDato&&shrKj(x).length>0;
const omAapen=()=>page==='spill'&&!!sideNavn&&sgFane==='om';
// Det som ligger på PC-en, leses alt når siden for spillet åpnes, så teksten står der når du trykker på About. Ingenting hentes fra nettet her.
const OMLES=new Map,omLager=id=>{if(!OMLES.has(id))OMLES.set(id,(async()=>{try{const g=JSON.parse(await desk.fs.readFile(`omspill:${id}|lager`,'utf8')),h=OMV.get(id);if(g&&g.t>0&&!g.tom&&(!h||h.venter))OMV.set(id,{...g,lager:1})}catch{}})());return OMLES.get(id)},omKlar=x=>{const id=own&&!demo&&omSteam(x);if(id&&!omNett(x))omLager(id)};
async function omHent(id){
  const h=OMV.get(id);if(!own||demo||h&&!h.lager&&!(h.feil&&Date.now()-h.t>OMIGJEN))return;OMV.set(id,h?.lager?{...h,lager:0}:{venter:1});
  // Det som ligger på PC-en, vises med en gang, også når det er så gammelt at det hentes på nytt.
  if(!h?.lager){await omLager(id);const g=OMV.get(id);if(g?.lager){OMV.set(id,{...g,lager:0});if(omAapen())soft()}}
  try{const r=JSON.parse(await desk.fs.readFile('omspill:'+id,'utf8'));OMV.set(id,r&&typeof r==='object'?r:{tom:1})}catch(e){const spill=/NETT: spill/.test(e?.message);OMV.set(id,{feil:spill?'spill':'nett',t:Date.now()-(spill?OMIGJEN-6e4:0)})}if(omAapen())soft();
}
async function omHentLik(I){
  const M=I.filter(i=>!OML.has(i));if(!own||demo||!M.length||alderNaa(omLikT)<6e4)return;omLikT=Date.now();
  try{const r=JSON.parse(await desk.fs.readFile('omlik:'+M.slice(0,1000).join(),'utf8'));let ny=0;for(const i of M)if(Array.isArray(r?.[i])&&Array.isArray(r[i][1])){OML.set(i,r[i]);ny++}if(ny&&(omAapen()||page==='spill'&&!sideNavn&&spillFane()==='bib')){soft();bfTegn()}}catch{omLikT=Date.now()+OMIGJEN}
}
/* ---------- De som ligner ---------- */
// Samme utvikler først, så den smaleste typen de har felles. Alt annet Steam vet, er merker fra brukere, og brukes ikke.
const OMTYPE=['RPG','Strategy','Simulation','Racing','Sports','Adventure','Action'];
function omLike(x,v){
  const id=omSteam(x),A=synlige().filter(y=>y.id!==x.id&&sgErSpill(y)).map(y=>[y,omSteam(y),omNett(y)]).filter(([,i,o])=>o||i&&i!==id);if(!v||!(v.u?.length||v.j?.length))return[];omHentLik(A.map(a=>a[1]).filter(Boolean));
  return A.map(([y,i,o])=>{const[u,T]=o?[o.u[0],o.j]:OML.get(i)||['',[]],s=u&&v.u?.some(q=>likt(q)===likt(u)),t=OMTYPE.findIndex(n=>v.j?.includes(n)&&T.includes(n));return[y,s?-1:t<0?99:t,s?omKnapp('utv',u):t<0?'':omKnapp('type',OMTYPE[t]),s?likt(u):'']}).filter(a=>a[1]<99).sort((a,b)=>a[1]-b[1]||b[0].min-a[0].min||a[0].n.localeCompare(b[0].n,'en')).slice(0,5);
}
/* ---------- Kategoriene i Library ---------- */
// Et trykk på «Action» eller på utvikleren åpner Library med bare de spillene. bfFra er spillet du kom fra. Filteret ligger i bibfilter.js.
const omKnapp=(slag,t)=>`<button class="omkn" data-do="om${slag}" data-id="${esc(t)}">${esc(t)}</button>`;
const omTyper=x=>{const o=omNett(x),i=omSteam(x);return o?o.j: i?OMV.get(i)?.j||OML.get(i)?.[2]||OML.get(i)?.[1]||[]:[]},omLaget=x=>{const o=omNett(x),i=omSteam(x);return o?o.u: i?[...OMV.get(i)?.u||[],OML.get(i)?.[0]].filter(Boolean):[]};
const omAlle=()=>omHentLik(synlige().map(omSteam).filter(Boolean));
function omTilBib(o){const n=sideNavn;bfV={...BFTOM(),...o};bsok='';bfNr=0;bpan='';if(bvalg==='skjult')bibHusk('bvalg','inst');bfFra=n;omEtterBytte(()=>document.querySelector('.bib')?.scrollIntoView({block:'start',behavior:'instant'}));DO.undertil('bib')}
// Tilbake til About på spillet, og Library er som før.
function omTilbake(){const n=bfFra;if(!n)return;bfV=BFTOM();bfFra='';omEtterBytte(()=>{if(page==='spill'&&sideNavn){sgFane='om';draw()}});location.hash=sideAdr(n)}
// Kjører når den nye siden er tegnet.
function omEtterBytte(f){addEventListener('hashchange',f,{once:true})}
/* ---------- Bildene ---------- */
// Det ene er stort, og et trykk på et av de små bytter dem. Elementet flyttes med fra tegning til tegning, så bildet aldri blinker.
const omBildene=(x,v)=>v?.s?.length?v.s.map(s=>['s:'+s,'from Steam']):omEgne().slice(0,3).map(b=>['e:'+b.id,'you took '+sbDag(b.t,true)]);
async function omLes(k){
  if(OMB.has(k))return;OMB.set(k,0);let e=null;
  try{if(k.startsWith('e:')){const b=SBV.find(b=>b.id===k.slice(2)),c=b&&await skBilde(b);if(c){e=document.createElement('canvas');e.width=c.width;e.height=c.height;e.getContext('2d').drawImage(c,0,0)}}
    else{const u=await desk.fs.readFile('ombilde:'+k.slice(2),'utf8');if(/^data:image\/jpeg;base64,/.test(u)){e=new Image;e.alt='';e.src=u;await e.decode()}}}catch{e=null;setTimeout(()=>OMB.get(k)===null&&OMB.delete(k),OMIGJEN)}
  OMB.set(k,e);if(OMB.size>24){const g=[...OMB.keys()].find(q=>q!==k&&!document.querySelector(`[data-omb="${CSS.escape(q)}"]`));if(g)OMB.delete(g)}if(omAapen())omEtter();
}
function omEtter(){
  if(!omAapen())return;for(const e of document.querySelectorAll('#view [data-omb]')){const k=e.dataset.omb,b=OMB.get(k);if(b){if(b.parentElement!==e)e.replaceChildren(b)}else if(b===null)e.innerHTML=ic('image');else omLes(k)}
}
/* ---------- Fanen ---------- */
const omDato=d=>{const m=/^\d{1,2} [A-Z][a-z]{2},? \d{4}$/.test(d)&&Date.parse(d.replace(',','')+' 12:00');return m?fmt(m,{day:'numeric',month:'long',year:'numeric'}):d};
function sgOm(x){
  const id=omSteam(x),v0=id?OMV.get(id):null;if(id)omHent(id);const v=omNett(x)||(v0&&!v0.venter&&!v0.feil&&!v0.tom?v0:null),venter=id&&!demo&&(!v0||v0.venter),n=sideFor(x),f=sgForst(n),B=venter?[]:omBildene(x,v),i=omBilde<B.length?omBilde:0,disk=/^[a-z]:/i.exec(x.v?.d||'')?.[0].toUpperCase(),like=v?omLike(x,v):[];
  const R=[v?.u?.length&&['Made by',v.u.map(u=>like.some(l=>l[3]===likt(u))?omKnapp('utv',u):esc(u)).join(', ')],v?.p?.length&&v.p.join()!==v.u?.join()&&['Published by',v.p.map(esc).join(', ')],v?.d&&[v.snart?'Comes out':'Came out',esc(omDato(v.d))],f&&['Started',fmt(dayAt(f),{day:'numeric',month:'long',year:'numeric'})],x.s==='ok'&&x.gb>0&&['On your PC',gbTekst(x.gb)+(disk?` on ${disk}`:'')],x.min>=1&&['Played',tt(x.min)]].filter(Boolean);
  const bilder=venter?`<section><div class="omb omn3 v" aria-hidden="true">${'<span class="omf"></span>'.repeat(3)}</div></section>`:B.length?`<section><div class="omb omn${B.length}">${[B[i],...B.filter((_,j)=>j!==i)].map(([k,t],j)=>j?`<button class="omf" data-do="ombilde" data-id="${B.findIndex(b=>b[0]===k)}" data-omb="${esc(k)}" aria-label="Show this picture large, ${t}"></button>`:`<span class="omf" role="img" aria-label="Picture ${t}" data-omb="${esc(k)}"></span>`).join('')}</div></section>`:'';
  const hvorfor=v0?.feil==='spill'?'The text and pictures from Steam come when you close the game you have open.':v0?.feil?'Steam didn’t answer. MAYA tries again when you come back here in a while.':v0?.tom?'Steam has no page for this game any more.':'';
  const tekst=v?.k?`<h2>${esc(visX(x))}</h2><p class="omk">${esc(v.k)}</p>${v.j?.length?`<p class="omj">${v.j.map(j=>omKnapp('type',j)).join('')}</p>`:''}${id&&bnGjett(x)===id?`<p class="omnp"><button class="bt liten" data-do="omnei">Not this game</button></p>`:''}${v.gml?`<p class="m">Steam, ${fmt(v.t,{day:'numeric',month:'long',year:'numeric'})}</p>`:''}${v.r?`<p class="m">${esc(v.r)}</p>`:''}`:hvorfor?`<h2>${esc(visX(x))}</h2><p class="omk m">${hvorfor}</p>`:'';
  for(const[y]of like)VIST.set(y.id,y);
  // Mens svaret er på vei, holdes plassen av til teksten og de tre øverste linjene (Made by, Published by og Came out), så det som står der, ikke flytter seg.
  return bilder+`<div class="r omr${tekst||venter?'':' en'}">${tekst||venter?`<section>${tekst}</section>`:''}<section><dl class="oml">${venter?'<div aria-hidden="true"><dt>&nbsp;</dt></div>'.repeat(3):''}${R.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section></div>`+shrKjop(x)
    +(like.length?`<section>${hdr('Others like it','')}<div class="lg3 osl" style="--n:5">${like.map(([y,,t])=>`<article class="spk os" data-spill="${esc(y.id)}"><div class="osb">${osBilde(y)}</div><div><div><b class="el" title="${esc(visX(y))}">${tilSpill(sideFor(y),esc(visX(y)))}</b><span class="m omkv">${t}</span><span class="m el">${y.min>=1?tt(y.min):'Not played'}</span></div></div></article>`).join('')}</div></section>`:'');
}
// Spillet på Steam heter det samme, men er et annet: bildene og teksten derfra tas bort, og navnet slås ikke opp igjen.
function omNei(){const x=sideNavn&&medNavn(sideNavn),id=x&&bnGjett(x);if(!id)return;const f=BNAVN.get(x.n),sett=v=>{BNAVN.set(x.n,v);bnHusk();ikNok=''};sett(['',Date.now(),1]);undone=()=>{sett(f);if(sideNavn===x.n||sideNavn===x.m)sgFane='om'};draw();say(`Pictures and text from Steam are removed from ${visX(x)}.`,true)}
const SGOMDO={omnei:omNei,omtype:t=>omTilBib({type:t}),omutv:u=>omTilBib({utv:u}),omtilbake:omTilbake,ombilde:i=>{omBilde=+i||0;draw();document.querySelector('.omb button')?.focus({preventScroll:true})}};
