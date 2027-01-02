/* Ett spill, ett navn. Det samme spillet kan hete forskjellig i butikken, i launcheren, i Windows og på programfilen. Settes inn foran start.js av build.py. */
// Navn som ikke kan regnes ut fra listene over kjente spill (EGNEKJENT og GSPILL).
const SPSNAVN=[['LoR','Legends of Runeterra'],['GF2','Girls’ Frontline 2: Exilium'],['GF2 Exilium','Girls’ Frontline 2: Exilium'],['Star Dive','MONGIL: STAR DIVE'],['Honkai Star Rail Global','Honkai: Star Rail']];
// Siste del av et kjent navn er nok når den er lang, som «Star Dive» eller «Endfield». Deler to kjente spill den samme delen, gjelder den ikke.
const SPSHALE=8;let spsK=null;
const spsKart=()=>{if(spsK)return spsK;const K=new Map,H=new Map;for(const[l,n]of EGNEKJENT)K.set(l,n);for(const g of GSPILL)for(const n of[g[0],...(g[4]||[])])if(!K.has(likt(n)))K.set(likt(n),K.get(likt(g[0]))||g[0]);for(const[a,n]of SPSNAVN)K.set(likt(a),n);
  for(const n of new Set(K.values())){const h=likt(n.split(/: | - /).slice(1).join(''));if(h.length>=SPSHALE)H.set(h,H.has(h)&&H.get(h)!==n?'':n)}for(const[h,n]of H)if(n&&!K.has(h))K.set(h,n);return spsK=K};
// Det kjente navnet på et spill, eller navnet slik det er. «Petit Planet Game» og «Petit Planet Global» er Petit Planet, for det er et kjent spill.
const spsNavn=n=>{const K=spsKart(),l=likt(String(n));if(!l||nettSp(n))return n;let t=K.get(l);if(!t){const b=String(n).replace(/[\s_-]+(?:game|games|client|global|launcher game|pc)$/i,'');if(b!==n)t=K.get(likt(b))}return t&&likt(t)!==l?t:n};
// Det du selv har slått sammen, går foran.
const spsFelles=n=>{const s=sammeSom(n);return s!==n?s:spsNavn(n)};
// Likt for alle navnene til det samme spillet. Huskes, for listen i Library spør om hvert navn for hver tegning.
const spsM=new Map,spsNok=n=>{let l=spsM.get(n);if(l===undefined){l=likt(spsNavn(n));if(spsM.size>5e3)spsM.clear();spsM.set(n,l)}return l};
// Navnet tiden føres på. Er spillet målt før under et av de andre navnene («The Sims™ 4»), fortsetter det der.
const spsMaalt=n=>{if(has(store.apps,n)||has(store.samme||{},n))return n;const t=spsNavn(n);if(has(store.apps,t))return t;const l=likt(t);return l&&Object.keys(store.apps).find(k=>store.apps[k]?.c==='Spill'&&spsNok(k)===l)||t};
// Har du skjult spillet under det gamle navnet før det er målt, skjules det under det nye i stedet, så det gjelder overalt, også når du spiller det. Er et av navnene målt, står begge som de er (spsRydd).
const spsSkjul=(g,n)=>{
  if(!loaded||demo||!store.skjulte?.length)return;const a=likt(g),b=likt(n),S=store.skjulte;if(a===b||!S.some(x=>likt(x)===a)||Object.keys(store.apps).some(k=>likt(k)===a||spsNok(k)===b))return;
  store.skjulte=[...new Set(S.map(x=>likt(x)!==a?x:x===a?b:n))];dirty=true;
};
// Mappen over et spill laget med Unreal heter ofte bare «Windows» eller «p1». Da er det mappen til selve spillet som har navnet.
const SPSSVAK=/^(?:windows(?:noeditor|client)?|win(?:32|64)?|builds?|dist|release|shipping|output|p?\d{1,2}|v?\d+(?:[._-]\d+)+)$/i,spsMappe=(a,b)=>SPSSVAK.test(a)&&b&&!SPSSVAK.test(b)&&!/^(?:game|client|project|engine)$/i.test(b)?b:a;
// Det samme når spillet ikke er laget med Unreal: den nærmeste mappen over som har et ordentlig navn. Spill i mappene til butikkene har alltid det.
const spsSti=(n,p)=>{if(!SPSSVAK.test(n)||!p||FOLD.test(p))return n;const M=p.split('\\').slice(1,-1);while(M.length){const m=M.pop();if(!SPSSVAK.test(m)&&!/^(?:bin|binaries|x64|x86|game|games|client|program files.*|users|desktop|downloads|documents)$/i.test(m))return m}return n};
// Det som alt er lagret på to navn, blir ett når MAYA lastes. Alt følger med (slaaInn i sammen.js), og ingenting telles to ganger. Er bare det ene skjult, står begge som de er, ellers ble hele spillet borte fra Library. Svarer med parene som ble slått sammen.
function spsRydd(){
  if(!loaded||demo)return[];const A=store.apps,S=nSkjult(),ut=[],sp=n=>A[n]?.c==='Spill'&&!nettSp(n),inn=(g,n,husk)=>{slaaInn(store,{m:g,n:g,k:[],b:g},n,husk);ut.push([g,n])};
  const vekt=n=>(has(store.foer||{},n)?8:0)+(bidAv(n).length?4:0)+(spsNavn(n)===n?2:0)+(A[n].u||A[n].navn?1:0),L=new Map;
  for(const g of Object.keys(A))if(sp(g)){const n=spsNok(g),l=n&&n+(S(g)?'|':''),f=L.get(l);if(!l||f===undefined){L.set(l,g);continue}const[a,b]=vekt(g)>vekt(f)?[f,g]:[g,f];inn(a,b,true);L.set(l,b)}
  // Et hjelpevindu i mappen til spillet, som innloggingen til Endfield, er ikke et eget spill.
  const mappe=n=>String(A[n]?.p||'').toLowerCase().replace(/\\[^\\]*$/,''),fil=n=>String(A[n]?.p||'').split('\\').pop().replace(/\.exe$/i,'').toLowerCase();
  for(const g of Object.keys(A))if(sp(g)&&!A[g].u&&A[g].p&&fil(g)&&FORAN.test(fil(g))&&likt(g)===likt(fil(g))){const n=Object.keys(A).find(k=>k!==g&&sp(k)&&S(k)===S(g)&&mappe(k)===mappe(g)&&!FORAN.test(fil(k)));if(n)inn(g,n,false)}
  if(ut.length){bibGlemTid();dirty=true}return ut;
}
// Er MAYA usikker, spør den. Bare når minst ett av de to er uten butikk, for to spill i den samme butikken er to spill. To kjente spill er heller aldri det samme.
// Svaret «Not the same» ligger i store.settnei som «=|a|b», ved siden av de andre parene som ikke skal foreslås igjen.
const spsPar=(a,b)=>'=|'+[fastNavn(a),fastNavn(b)].sort().join('|'),spsOM=new Map,spsOrd=n=>{let o=spsOM.get(n);if(!o){o=String(n).toLowerCase().replace(/[™®©’']/g,'').split(/[^\p{L}\p{N}]+/u).filter(Boolean);if(spsOM.size>5e3)spsOM.clear();spsOM.set(n,o)}return o};
const spsIligner=(kort,lang)=>{
  const a=spsOrd(kort),b=spsOrd(lang),k=a.join('');if(!a.length||k===b.join(''))return false;
  if(a.length<b.length&&k.length>=5&&a.every((o,i)=>o===b[b.length-a.length+i]))return true;
  if(k.length>=5&&/[:–]| - /.test(lang)&&likt(lang.split(/:|–| - /)[0])===k)return true;
  return a.length===1&&k.length>=3&&k.length<=6&&b.length>=3&&b.map(o=>/^\d+$/.test(o)?o:o[0]).join('')===k;
};
function spsForslag(B){
  const butikk=x=>x.k.some(e=>e.b)||x.k.some(e=>e.u)||(store.steam||[]).some(n=>n===x.m||n===x.n),kjent=x=>spsKart().has(likt(x.n)),nei=new Set(store.settnei||[]),uten=B.filter(x=>!butikk(x)&&!nettSp(x.n)),ut=[];
  for(const x of uten)for(const y of B){if(x===y)continue;const k=x.n.length<=y.n.length;if(!spsIligner(k?x.n:y.n,k?y.n:x.n)||nettSp(y.n)||kjent(x)&&kjent(y)||nei.has(spsPar(x,y)))continue;
    // Butikken har det riktige navnet. Ellers er det det lengste som sier mest.
    const[a,b]=butikk(y)||k?[x,y]:[y,x];if(!ut.some(p=>p.includes(a)||p.includes(b)))ut.push([a,b])}
  return ut;
}
let spsV=[];
function spsFelt(B){
  spsV=demo||!loaded?[]:spsForslag(B).slice(0,1);if(!spsV.length)return'';const[a,b]=spsV[0],en=x=>`<span class="spsen">${spillIko(x)}<span><b>${esc(visX(x))}</b><small>${x.min>=1?timerTekst(x.min):'Never played'}</small></span></span>`;
  return`<section class="spsfel" aria-label="Same game?"><h3>Same game?</h3>${en(a)}${en(b)}<span class="spskn"><button class="bt" data-do="spsnei">Not the same</button><button class="bt bk" data-do="spsja">Merge</button></span></section>`;
}
const SPSDO={
  spsja:()=>{const p=spsV[0];if(!p||venterPåFil())return;const[a,b]=p.map(x=>finnSpill(x.id));if(kanSlaas(a,b))slaaSammen(a,b)},
  spsnei:()=>{const p=spsV[0];if(!p||venterPåFil())return;const før=store.settnei;store.settnei=[...(før||[]).slice(-199),spsPar(...p)];undone=tilFør({settnei:før});save();draw();say('MAYA won’t ask about these two again.',true)}};
