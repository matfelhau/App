/* Hvem du har i gacha-spillene, til Gacha og Events: det spillet selv viste i opptakene, på sidene for karakterene, i listen over dem og i listen over trekk. Settes inn foran start.js av build.py. */
// Lånte karakterer og Trial er tatt ut av programmet før det kommer hit (utenLaan i sider.js). Laget i en kamp kan ha noen på lån, så kampene sier aldri at du har en karakter.
const GEIEROM=['karakter','constellation','affinitiv','talenter','vaapen','relikk','artifakter','forsvar','stats','eier','fikk'];
let geL=[],geM=null;
// Kalles når tallene fra opptakene leses. Siden tegnes på nytt bare når noe her er nytt.
function geTa(L){
  const l=(Array.isArray(L)?L:[]).filter(e=>erObj(e)&&erObj(e.d)&&typeof e.k==='string'&&typeof e.spill==='string'&&Number.isFinite(e.kl)&&(GEIEROM.includes(e.type)||e.type==='kast'&&e.d.slag==='karakter'&&pzErDag(e.d.dag)||e.type==='samling'&&Number.isInteger(e.d.v)));
  if(JSON.stringify(l)===JSON.stringify(geL))return;geL=l;geM=null;if(['gacha','events'].includes(page))setTimeout(soft);
}
const geHvem=e=>gkLik(e.type==='relikk'?String(e.d.hvem||''):e.k);
/* ---------- Har du karakteren alt (ga-har A, valgt av Mathias 2.1.2027) ---------- */
// Listen over karakterer i spillet sier hvem du ikke har. Den gjelder i to uker, og bare når hele ble lest: i Star Rail står tallet øverst, i Genshin må alle MAYA ellers vet om, være med.
const GELISTE={'Honkai: Star Rail':'E','Genshin Impact':'C'},GEKOPI={...GELISTE,'Neverness to Everness':'C'},GEGAMMEL=14*864e5;
function geData(){
  if(geM)return geM;geM=new Map;
  for(const e of geL){
    const D=geM.get(e.spill)||geM.set(e.spill,{folk:new Map,lest:new Map,antall:new Map}).get(e.spill);if(e.type==='samling'){if(e.k==='Characters')D.antall.set(e.id,e.d.v);continue}
    const l=geHvem(e);if(!l)continue;const x=D.folk.get(l)||D.folk.set(l,{}).get(l);if(['karakter','constellation'].includes(e.type)&&!(x[e.type]?.kl>e.kl))x[e.type]={...e.d,kl:e.kl};
    if(e.type==='eier'){const r=D.lest.get(e.id)||D.lest.set(e.id,{kl:0,S:new Set}).get(e.id);r.S.add(l);r.kl=Math.max(r.kl,e.kl)}
  }
  return geM;
}
const geSpill=n=>[...geData().keys()].find(s=>gsSamme(s,n))||'';
function geListe(s){
  const D=geData().get(s);if(!has(GELISTE,s)||!D)return false;
  return[...D.lest].some(([id,r])=>Date.now()-r.kl<GEGAMMEL&&(D.antall.has(id)?r.S.size>=D.antall.get(id):s==='Genshin Impact'&&r.S.size>3&&[...D.folk.keys()].every(l=>r.S.has(l))));
}
// {har, t: det som står under navnet}, eller null når MAYA ikke har lest noe om karakterer i spillet.
function geEier(n,navn){
  const s=!own||demo?'':geSpill(n);if(!s)return null;const x=geData().get(s).folk.get(gkLik(navn));if(!x)return{har:false,t:geListe(s)?'New for you':'Not seen yet'};
  const c=x.constellation?.v;return{har:true,t:[x.karakter?.niva>0?`Level ${nf(x.karakter.niva)}`:'',Number.isInteger(c)&&has(GEKOPI,s)?GEKOPI[s]+c:''].filter(Boolean).join(', ')||'Yours'};
}
// Karakterene på et banner. Er hele navnet en karakter MAYA kjenner, er det én, også når det står «and» i det.
const geBanner=x=>x.y!=='b'?[]:evlKar(x.g,x.n)||evlFHusk(x.g,x.n)||geEier(x.g,x.n)?.har?[x.n]:x.n.split(/, | and /).map(t=>t.trim()).filter(Boolean);
function gePanel(x){
  const L=geBanner(x).map(navn=>({navn,id:evlKar(x.g,navn),e:geEier(x.g,navn)}));if(!L.length||!L[0].e)return'';
  return`<ul class="gehar">${L.map(({navn,id,e})=>`<li>${evlFj({navn,id:id&&svB[id]?id:''},SVLAG)}<div><b>${esc(navn)}</b><span class="m">${esc(e.t)}</span></div>${e.har?`<i role="img" aria-label="Yours">${ic('check')}</i>`:''}</li>`).join('')}</ul>`;
}
