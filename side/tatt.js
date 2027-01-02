/* Screenshots: bildene MAYA tar for deg fra ferdige opptak (Mathias valgte bi-autobilde A 2.1.2027). Settes inn etter skjermmer.js av build.py. */
// Bare det som er helt sikkert: en karakter med dagens dato som den du fikk den, et slag som er hardere enn alle før det, den beste poengsummen, og en achievement med tiden fra Steam.
// Programmet henter ruten ut av opptaket (tabilde i opptak.js), aldri mens et spill er åpent eller noe tas opp. Bryteren er store.opptak.utatt, som er true når det er av.
const TGUDAGER=14,TGUPER=3,TGURUNDE=8,tguPaa=()=>store.opptak?.utatt!==true;let TGU=new Map,tguGaar=false,tguSist=0;
// Alt som skjedde i opptakene, det nyeste først: {k, id, t: sekundet i opptaket, h, kl}.
function tguFunn(){
  const fra=Date.now()-TGUDAGER*864e5,ser=oqSkjult(),skj=nSkjult(),R=(OQL||[]).filter(x=>x.type!=='bilde'&&x.l>0&&x.s+x.l*1e3>fra&&ser(x)&&!skj(x.n)),V=new Map(R.map(x=>[x.id,x])),ut=[],ta=(k,id,t,h)=>{const x=V.get(id);if(x&&Number.isFinite(t)&&t>=0&&t<=x.l)ut.push({k,id,t:Math.round(t*100)/100,h,kl:x.s+t*1e3})};
  for(const e of gkL)if(e.type==='fikk'&&e.d.dag===key(e.kl))ta(`fikk|${likt(e.spill)}|${e.k}`,e.id,e.t,'New character');
  // Det første slaget MAYA leser, er ikke en rekord. Derfor må det ha vært noen før.
  const K=[...svK].sort((a,b)=>a.s-b.s),topp=new Map,best=new Map;let n=0,maks=0;
  for(const k of K){for(const a of[...k.angrep].sort((a,b)=>a.t-b.t)){if(a.v>maks){if(n>=20)topp.set(k.id,a);maks=a.v}n++}
    const p=k.res?.poeng,m=(k.modus||k.res?.modus||'')+'|'+(k.grad||k.res?.grad||'');if(p>0&&m!=='|'){const f=best.get(m);if(f!==undefined&&p>f)ta(`poeng|${m}|${p}`,k.id,k.res.t,'Best score yet');best.set(m,Math.max(f||0,p))}}
  for(const[id,a]of topp)ta(`slag|${a.v}`,id,a.t,'Hardest hit yet');
  const S=new Map;for(const x of R)S.has(x.n)?S.get(x.n).push(x):S.set(x.n,[x]);
  // Steam viser merket i noen sekunder etter tiden. En hel økt går foran et klipp av det samme.
  for(const[navn,L]of S){const g=PR?.[prId(medNavn(navn))];if(!prHar(g))continue;L.sort((a,b)=>(b.type==='okt')-(a.type==='okt'));for(const o of prFaatt(g))if(o.t>fra){const x=L.find(x=>o.t>=x.s&&o.t+2e3<=x.s+x.l*1e3);if(x)ta(`pr|${likt(navn)}|${o.id}`,x.id,(o.t-x.s)/1e3+2,'Achievement')}}
  // Høyst tre fra hvert opptak, og ikke to av det samme øyeblikket.
  const N=new Map;return ut.sort((a,b)=>b.kl-a.kl).filter(x=>{const q=N.get(x.id)||N.set(x.id,[]).get(x.id);if(q.length>=TGUPER||q.some(t=>Math.abs(t-x.t)<20))return false;q.push(x.t);return true});
}
async function tguLes(){const o=JSON.parse(await desk.fs.readFile('opptaktatt:','utf8'));TGU=new Map((Array.isArray(o?.B)?o.B:[]).filter(x=>Array.isArray(x)&&/^[0-9a-f]{16}$/.test(x[0])&&typeof x[1]==='string'));return new Set(Array.isArray(o?.K)?o.K:[])}
const tguLedig=()=>!playing()&&!OQ?.tar&&!OQ?.venter;
async function tguSe(){
  if(tguGaar||!own||demo||!loaded||!tguLedig()||Math.abs(Date.now()-tguSist)<6e4)return;tguGaar=true;tguSist=Date.now();const før=TGU.size;let ny=0;
  try{if(!OQL)await oqLes();const har=await tguLes();if(tguPaa()&&OQL)for(const x of tguFunn().filter(x=>!har.has(x.k)).slice(0,TGURUNDE)){if(!tguLedig()||!tguPaa())break;try{if(await desk.fs.writeFile('opptaktabilde:',JSON.stringify({k:x.k,id:x.id,t:x.t,h:x.h}))!==false)ny++}catch(e){console.warn(e);if(/BUSY|DISK|NETT/.test(e.message))break}}if(ny)await tguLes()}
  catch(e){console.warn(e)}finally{tguGaar=false}
  if(ny){sbSist=0;await hentSkjerm(0)}if((ny||TGU.size!==før)&&clBilder()){sbNr++;soft()}
}
// Et par minutter etter start, og så hvert kvarter. Når du åpner Screenshots, sjekkes det også.
setTimeout(tguSe,12e4);setInterval(tguSe,9e5);addEventListener('hashchange',()=>{if(clBilder())setTimeout(tguSe,1500)});setTimeout(()=>{if(clBilder())tguSe()},4e3);
/* ---------- Øverst på siden ---------- */
function tguDel(k){
  if(!TGU.size)return'';const L=SBV.filter(x=>TGU.has(x.id));if(!L.length)return'';const alle=sbAlle.has('tatt'),V=alle?L:L.slice(0,k);
  return`<section id="sb-tatt">${hdr('Taken for you',`${fl(L.length,'picture')} from your recordings`,L.length>k?`<button class="bt" data-do="tgualle">${alle?'Show fewer':'See all'}</button>`:'')}<div class="sbg">${V.map(x=>`<div class="sbt" data-rute="t${x.id}">${sbRute({id:'t'+x.id,L:[x]},{ring:false})}<button class="sbc" data-do="sbapne" data-id="${x.id}" tabindex="-1">${spillIko(medNavn(x.n))}<span><b class="el">${esc(TGU.get(x.id))}</b><span class="m el">${esc(visX(x))}</span></span><span class="m">${key(x.t)===key(Date.now())?sbKlokke(x.t):stor1(sbDag(x.t))}</span></button></div>`).join('')}</div></section>`;
}
document.addEventListener('change',e=>{if(e.target.id!=='tguv')return;if(venterPåFil())return draw();const o={...oq()};if(e.target.checked)delete o.utatt;else o.utatt=true;if(Object.keys(o).length)store.opptak=o;else delete store.opptak;save();draw();if(tguPaa()){tguSist=0;setTimeout(tguSe,500)}});
const TGUDO={tgualle:()=>{sbAlle.has('tatt')?sbAlle.delete('tatt'):sbAlle.add('tatt');sbGli(draw)}};
