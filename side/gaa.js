/* Go through: spill du har, men ikke har prøvd, ett om gangen. Settes inn foran start.js av build.py. */
// store.gaa={spill: {v:'nei' eller 'om', t}}. «nei» tar det bare ut av forslagene. «om» spør igjen etter en måned.
const GAAMIN=30,GAADAG=30*864e5;let gaaPaa=false,gaaI=0,gaaN=0,gaaNei=false,EIDE=[],eideT=0,EIDID=new Map;
function renskGaa(s){if(s.gaa!==undefined)s.gaa=s.gaa&&typeof s.gaa==='object'&&!Array.isArray(s.gaa)?Object.fromEntries(Object.entries(s.gaa).filter(([,o])=>o&&['nei','om'].includes(o.v)&&Number.isFinite(o.t)).map(([k,o])=>[k,{v:o.v,t:o.t,...(typeof o.n==='string'?{n:o.n}:{})}])):{};if(s.vgb!==undefined)s.vgb=s.vgb&&typeof s.vgb==='object'&&!Array.isArray(s.vgb)?Object.fromEntries(Object.entries(s.vgb).filter(([k,g])=>/^\d{1,10}$/.test(k)&&Number.isFinite(g)&&g>=0)):{};if(!['timer','linje'].includes(s.kosort))delete s.kosort}
// Med Steam-nøkkelen kommer også spillene du eier, men ikke har installert. Navn og id huskes på PC-en, så bildene kan vises med en gang neste gang.
async function hentEide(){
  if(!own||!loaded||demo||!sjekkNokkel())return;if(!EIDID.size)try{for(const[n,id]of JSON.parse(localStorage.getItem('altmulig-eide')))if(/^\d{1,10}$/.test(id))EIDID.set(String(n),id)}catch{}if(playing()||Date.now()-eideT<216e5)return;eideT=Date.now();
  try{const R=JSON.parse(await desk.fs.readFile('steameide:','utf8')).spill;if(!Array.isArray(R))return;EIDID=new Map(R.filter(r=>/^\d{1,10}$/.test(r?.[0])&&typeof r[1]==='string'&&r[1]).map(r=>[likt(r[1]),r[0]]));try{localStorage.setItem('altmulig-eide',JSON.stringify([...EIDID]))}catch{}EIDE=R.filter(r=>/^\d{1,10}$/.test(r?.[0])&&typeof r[1]==='string'&&r[1]&&r[2]<GAAMIN&&!r[4]);if(EIDID.size){bhVent=0;soft()}}catch{eideT=Date.now()-21e6}
}
function eideGlem(){EIDE=[];EIDID=new Map;eideT=0;try{localStorage.removeItem('altmulig-eide');for(const k of['bildenavn','bildenavn2','bildehent2','bildehent3'])localStorage.removeItem('altmulig-'+k);BNAVN.clear();BHHAR=null}catch{}}
function gaaListe(alle=false){
  const S=skjulteNavn(),F=new Set((store.fullfort||[]).map(f=>likt(f.n))),nå=Date.now(),V=store.gaa||{},B=bibliotek(),svar=N=>N.map(k=>V[k]).find(Boolean),opptatt=new Set([...(store.ko||[]),...(store.alltid||[])].map(likt));
  const med=N=>{const v=svar(N);return!N.some(k=>S.has(k)||F.has(k)||opptatt.has(k))&&(alle?v?.v==='nei':!v||v.v==='om'&&nå-v.t>GAADAG)};
  const L=B.filter(x=>x.min<GAAMIN&&x.k.length&&(x.s==='ok'&&x.v?.b||steamId(x))&&med(navnene(x))),har=new Set(B.flatMap(x=>[...navnene(x),...x.k.filter(e=>e.b==='Steam').map(e=>'#'+e.id)]));
  for(const[id,n,m]of EIDE)if(!har.has('#'+id)&&!har.has(likt(n))&&med([likt(n)]))L.push({id:'k:'+n,n,m:'',k:[],v:null,s:'ikke',gb:0,min:m,sist:0,sa:id});
  return L.sort((a,b)=>(b.s==='ok')-(a.s==='ok')||a.n.localeCompare(b.n,'en'));
}
function gaaFelt(){
  const L=gaaListe(),NEI=gaaListe(true);if(!L.length&&!NEI.length){gaaPaa=false;return''}gaaI=Math.max(0,Math.min(gaaI,L.length-1));const x=L[gaaI];for(const y of[...L.slice(Math.max(0,gaaI-1),gaaI+2),...NEI])VIST.set(y.id,y);if(x&&x.s!=='ok')hentVare([x]);
  const side=(y,d)=>y?`<button class="gas" data-do="gaabla" data-id="${d}" aria-label="${d<0?'Back to':'On to'} ${esc(visX(y))}">${spillPynt(y)}</button>`:'<span class="gas"></span>',g=x&&vareGb(x);
  return`<section>${hdr('Not played yet',x?`Game ${gaaN-L.length+gaaI+1} of ${gaaN}`:'That was all of them','<button class="bt" data-do="gaastopp">Stop here</button>')}${x?`<div class="gar">${side(L[gaaI-1],-1)}<article class="gab" data-spill="${esc(x.id)}">${spillPynt(x)}<div><h3 class="el">${esc(visX(x))}</h3><p>${[x.v?.b||'Steam',g?`${x.s==='ok'?'':'about '}${gbTekst(g).replace('Under','under')}`:'',x.s==='ok'?'installed and ready':'not installed'].filter(Boolean).join(', ')}${x.min>=1?`. Tried for ${dur(x.min)}`:''}</p></div></article>${side(L[gaaI+1],1)}</div><div class="gak"><button class="bt" data-do="gaanei" data-id="${esc(x.id)}">${ic('x')}Not for me</button><button class="bt" data-do="gaaom" data-id="${esc(x.id)}">${ic('history')}Ask me again</button>${x.s==='ok'?koStart(x):''}<button class="bt ba" data-do="gaaja" data-id="${esc(x.id)}">${ic('plus')}Add to queue</button></div>`:''}${NEI.length?`<button class="gan" data-do="gaaneiliste" aria-expanded="${gaaNei}">${nf(NEI.length)} not for you${ic('chevron-down')}</button>${gaaNei?`<div class="kql">${NEI.map(y=>`<div class="kq">${spillPynt(y)}<div><b class="el">${esc(visX(y))}</b><span class="m">Not suggested, still in Library</span></div><span class="kqk"><button class="bt" data-do="gaatilbake" data-id="${esc(y.id)}">Put back</button></span></div>`).join('')}</div>`:''}`:''}</section>`;
}
const gaaFinn=id=>[...gaaListe(),...gaaListe(true)].find(x=>x.id===id);
function gaaSvar(id,v,tekst){const x=gaaFinn(id);if(!x)return;const F=store.gaa;store.gaa={...utenNavn(F,x),[fastNavn(x)]:{v,t:Date.now()}};undone=()=>{store.gaa=F};save();draw();say(tekst(x),true)}
const GAADO={gaastart:()=>{if($('dlg').open)$('dlg').close();gaaPaa=true;gaaI=0;gaaN=gaaListe().length;gaaNei=!gaaN;draw();$('main')?.scrollTo?.(0,0)},gaastopp:()=>{gaaPaa=gaaNei=false;draw()},gaabla:d=>{gaaI+= +d;draw()},gaaneiliste:()=>{gaaNei=!gaaNei;draw()},
  gaanei:id=>gaaSvar(id,'nei',x=>`${visX(x)} is not suggested again. It is still in Library.`),gaaom:id=>gaaSvar(id,'om',x=>`MAYA asks about ${visX(x)} again in a month.`),
  gaaja:id=>{const x=gaaFinn(id);if(!x)return;const F=store.gaa;if(F)store.gaa=utenNavn(F,x);leggIKo(x.n,{s:x.sa});const u=undone;undone=()=>{store.gaa=F;u?.()}},
  gaatilbake:id=>{const x=gaaFinn(id);if(!x)return;const F=store.gaa;store.gaa=utenNavn(F,x);gaaN=Math.max(gaaN,gaaListe().length);undone=()=>{store.gaa=F};save();draw();say(`${visX(x)} can be suggested again.`,true)}};
addEventListener('hashchange',()=>{gaaPaa=gaaNei=false});
