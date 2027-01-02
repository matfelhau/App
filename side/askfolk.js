/* Ask Maya om karakterene dine: hvem slår hardest, hvem gjør mest skade, hvem bruker du mest, og nivået til en karakter. Valgt av Mathias 2.1.2027. Settes inn etter askmaya.js av build.py. */
// Tallene er de samme som på All stats (svData og gkData). Er et tall ikke lest fra opptakene, sier MAYA det. Kjenner den ikke hvem som slo, gjetter den ikke.
ASKMAL.push(...(()=>{
  const G=`(?: (?:in|i|on|på|from|fra) (?<navn>.+?))?`,HIT=`(?:hit|attack|strike|slag|slaget|angrep|angrepet)`,STERK=`(?:hardest|strongest|biggest|highest|hardeste|sterkeste|største|høyeste)`,KAR=`(?:character|karakter|karakteren)`;
  return[...askMal('hardest',`
    (?:who|(?:what|which)(?: ${KAR})?|which of my characters) (?:hit|hits|hitting|has hit|strikes|attacks)(?: the)? (?:hardest|strongest)${G}
    (?:what (?:is|was) |(?:hva|hvem) (?:er|var|har) )?(?:my |the |mitt |min |det |den )*${STERK} ${HIT}(?: mitt| min)?${G}
    (?:hvem|hvilken ${KAR}) (?:slår|slo|har slått|angriper)(?: det)? hardest${G}`),
  ...askMal('skade',`
    (?:who|(?:what|which)(?: ${KAR})?) (?:does|did|do|deals|dealt|has done|has dealt)(?: the)? most (?:damage|dmg)${G}
    (?:hvem|hvilken ${KAR}) (?:gjør|gjorde|har gjort) mest (?:skade|damage|dmg)${G}`),
  ...askMal('brukt',`
    (?:who|(?:what|which) ${KAR}) (?:do|did|have) i (?:use|used|play|played)(?: the)? most${G}
    (?:(?:what|who) is |hva er |hvem er )?(?:my |min |mitt |den |the )*(?:most used|most played|mest brukte|mest spilte) ${KAR}(?: min| mitt)?${G}
    (?:hvem|hvilken ${KAR}) (?:bruker|brukte|har|spiller|spilte)(?: jeg)?(?: brukt| spilt)? mest${G}`)]})());
// Nivået leses for seg, før tiden og spillet: «March 7th» er en karakter, ikke en dag.
const ASKNIV=askMal('nivaa',`
    (?:what|which) (?:level|lvl) (?:is|does|has)(?: my)? (?<navn>.+?)(?: have| at| on| now)?(?: in (?<spill>.+))?
    what is (?:the )?(?:level|lvl) (?:of|on)(?: my)? (?<navn>.+?)(?: in (?<spill>.+))?
    (?:hvilket|hva slags) (?:level|nivå|lvl) (?:har|er)(?: min)? (?<navn>.+?)(?: på| nå)?(?: i (?<spill>.+))?
    hva er (?:nivået|levelet|levelen) (?:til|på)(?: min)? (?<navn>.+?)(?: i (?<spill>.+))?`);
const ASKFOLK=new Set(['hardest','skade','brukt']),ASKH={hardest:'Hits hardest',skade:'Most damage',brukt:'Used the most'},askKar=(x,n)=>`<span class="askk">${n?gkBilde(x):svBilde(x.id,56)}</span>`;
// Opptaket slaget er fra, med tiden i hjørnet. Finnes det ikke lenger, er det verken bilde eller knapp. Er listen over opptak ikke lest, leses den én gang.
let askLest=false;const askKlipp=a=>{if(!OQL&&!askLest&&own&&!demo){askLest=true;oqLes().then(()=>{if(document.querySelector('#hits .askv'))find()}).catch(()=>{})}return OQL&&!OQL.some(x=>x.id===a.k.id)?'':`${a.k.id}|${Math.round(a.t*10)/10||0}`};
function askKlippBilde(a,K){const id=a.k.id;setTimeout(()=>{const e=document.querySelector('#hits .askv');if(e&&e.dataset.oq===id&&!OQB.has(id)&&!OQK.includes(id)){OQK.push(id);oqKjor()}});return`<button type="button" class="oqb askv" data-do="askse" data-id="${esc(K)}" data-oq="${esc(id)}" aria-label="Watch the hit">${OQB.get(id)?`<img src="${OQB.get(id)}" alt="">`:`<i>${ic('video')}</i>`}<span>${oqLen(a.t)}</span></button>`}
const askSe=k=>{sokStort(false);DO.oqfra(k)},ASKDO={askse:askSe};
const askFolkListe=(L,tall)=>L.length?`<div class="askf">${L.map(x=>`<div>${svBilde(x.id,34)}<span class="el">${esc(svFolk(x.id))}</span><u><i style="width:${(x.v/L.maks*100).toFixed(1)}%"></i></u><b>${tall(x.v)}</b></div>`).join('')}</div>`:'';
// Spillene MAYA har lest kamper i. Et skjult spill er ikke med.
const askKampSpill=()=>askSpill().filter(n=>SVSPILL.test(n)&&svData(n)?.K.length);
function askFolk(S,L){
  let n=L.n;
  const H=askKampSpill();if(n&&!SVSPILL.test(n))return{stor:'Not read',bilde:n,p:`MAYA doesn’t read the fights in ${vis(n)}.`,vet:true,knapp:askSiden(n)};n||=H[0];
  const D=n&&H.includes(n)&&svData(n),t=L.t&&L.t.slag!=='alt'?L.t:null,naar=t?' '+askNaar(t):'';if(!D)return{stor:'Nothing read yet',p:'MAYA finds this in your recordings of Honkai: Star Rail.',vet:true};
  const inne=k=>!t||key(k.s)>=t.a&&key(k.s)<=t.b,K=D.K.filter(inne),tom={stor:t?'Nothing read':'Nothing read yet',p:`MAYA hasn’t read any ${S.k==='brukt'?'teams':'attacks'} in ${vis(n)}${naar}.`,vet:true,knapp:['Open '+vis(n),gaaTil(svAdr(n))]},siden=(del,id)=>gaaTil(svAdr(n,del,...(id?[id]:[])));
  const rekke=M=>[...M].map(([id,v])=>({id,v})).sort((a,b)=>b.v-a.v),svar=(R,p,tall,mer)=>{const V=R.slice(1,5);V.maks=R[0].v;return{stor:svFolk(R[0].id),h:ASKH[S.k],ikon:askKar(R[0]),p,fig:askFolkListe(V,tall),...mer}};
  if(S.k==='hardest'){
    const A=D.A.filter(a=>inne(a.k));if(!A.length)return tom;const a=A[0],kl=askKlipp(a),dag=askNaar({slag:'dag',a:key(a.k.s)}).replace(/^on \w+ /,'on '),mer={...(kl?{side:askKlippBilde(a,kl),knapp:['Watch the hit',()=>askSe(kl),'play']}:{knapp:['Open Damage',siden('damage')]})},M=new Map;for(const x of A)if(x.hvem&&!M.has(x.hvem))M.set(x.hvem,x.v);
    const R=rekke(M);if(!a.hvem){const V=R.slice(0,4);V.maks=a.v;return{stor:nf(a.v),h:ASKH.hardest,p:`The hardest hit, ${dag}. MAYA couldn’t read who it was.`,fig:askFolkListe(V,nf),...mer}}
    return svar(R,`${nf(a.v)} in one hit, ${dag}.`,nf,mer);
  }
  const M=new Map;if(S.k==='skade'){for(const k of K)for(const a of k.angrep)if(a.hvem)M.set(a.hvem,(M.get(a.hvem)||0)+a.v)}else for(const k of K)for(const x of k.lag)if(x.id)M.set(x.id,(M.get(x.id)||0)+1);
  const R=rekke(M);if(!R.length)return tom;const r=R[0],lik=R.filter(x=>x.v===r.v),ant=v=>fl(v,'fight'),med=`In ${ant(r.v)} MAYA has read${naar}`;
  if(S.k==='skade')return svar(R,`${nf(r.v)} damage in the fights MAYA has read${naar}.`,svKort,{knapp:['Open '+svFolk(r.id),siden('characters',r.id)]});
  return svar(R,lik.length>1?`${med}. ${lik.length===2?`So is ${svFolk(lik[1].id)}`:`${lik.length-1} others are as well`}.`:`${med}.`,ant,{knapp:['Open '+svFolk(r.id),siden('characters',r.id)]});
}
// Nivået til en karakter, med dagen det ble lest. Samme navn i to spill gir et valg.
function askNivaa(tekst){
  const r=askRen(tekst).replace(ASKFORAN,'').replace(ASKBAK,''),m=ASKNIV.map(([,re])=>re.exec(r)).find(Boolean);if(!m)return null;
  const s=m.groups.navn,S=askSpill(),G=m.groups.spill?askHelt(m.groups.spill,S)?.n||askLikt(m.groups.spill,S):null,N=!G?S:typeof G==='string'?[G]:G.L,T=[];
  for(const n of N)if(SVSPILL.test(n))for(const x of svData(n)?.P||[]){const k=x.bygg?.karakter;if(svFolk(x.id))T.push({n,navn:svFolk(x.id),id:x.id,niva:k?.niva,kl:k?.kl,ikon:askKar(x)})}else if(gkSpill(n))for(const x of gkData(n)?.P||[])T.push({n,navn:x.navn,id:x.id,niva:x.niva,kl:x.karakter?.kl,ikon:askKar(x,n)});
  const R=T.map(x=>[askRen(x.navn),x]);let L=[];for(const f of[a=>a===s,a=>s.length>1&&(' '+a+' ').includes(' '+s+' '),a=>s.length>3&&nesten(s,a)])if(!L.length)L=R.filter(([a])=>f(a)).map(x=>x[1]);if(!L.length)return null;
  if(L.length>1)return askValg('Which one?','',L.slice(0,6).map(x=>[x.n,x.navn,`What level is ${x.navn} in ${vis(x.n)}?`,vis(x.n)]));
  const x=L[0],sikker=(' '+askRen(x.navn)+' ').includes(' '+s+' '),knapp=['Open '+x.navn,gaaTil(svAdr(x.n,'characters',x.id))];if(!sikker)return askValg('Is it this one?','',[[x.n,x.navn,`What level is ${x.navn} in ${vis(x.n)}?`,vis(x.n)]]);
  return x.niva>0?{stor:'Level '+nf(x.niva),h:x.navn,ikon:x.ikon,p:`${x.navn} in ${vis(x.n)}${x.kl?`, read on ${askDato(key(x.kl))}`:''}.`,knapp}:{stor:'Not read yet',ikon:x.ikon,p:`MAYA hasn’t read the level of ${x.navn}.`,vet:true,knapp};
}
