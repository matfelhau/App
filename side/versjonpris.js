/* Game Market: en ny versjon av et spill flytter prisen når du spiller i dagene etter den. Settes inn etter retning.js av build.py. */
// store.nykurs.v er dagen regelen kom. Bare versjoner som kommer etter den, teller. store.nykurs.vl={spill:[['7.3', første dag]]} er versjonene prisene bygger på.
// Første dag skrives ned før den begynner, og står så snart den er begynt. Kommer datoen for sent eller blir rettet, gjelder det fra neste midnatt, så en dag som er over, aldri flytter seg.
// Det er et tillegg oppå grunnverdien: det vokser mens du spiller, litt hver dag, og er borte igjen etter noen uker. Uten spilling skjer det ingenting, så ingen tjener på å kjøpe og vente.
const VR={DAGER:4,DAG:.0225,MIN:60, // så mange dager, hvor mye en dag kan gi, og minuttene som gir alt
  HALV:10,                          // etter dagene er halvparten borte på så mange døgn
  SENT:7};                          // en versjon som er eldre enn dette når MAYA hører om den, teller ikke
const vrDato=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d),vrListe=g=>{const L=store.nykurs?.vl;return typeof store.nykurs?.v==='string'&&L&&has(L,g)?L[g]:[]};
// Dagene prisen til et spill kan løfte seg, eller null for alle som ikke har noen versjoner.
function vrDager(g){const L=vrListe(g);if(!L.length)return null;const S=new Set;for(const[,f]of L)if(f>store.nykurs.v)for(let i=0;i<VR.DAGER;i++)S.add(pluss(f,i));return S}
const vrLoft=m=>VR.DAG*Math.min(1,Math.max(0,m)/VR.MIN);
// Tillegget når f av dagen er gått og du har spilt m minutter. s.v er det som var der da dagen begynte, og s.vd sier om dagen er en av dem.
const vrNaa=(s,m,f)=>s.vd?(s.v||0)+vrLoft(m):s.v?s.v*2**(-f/VR.HALV):0;
// Det prisene før plass m bygger på, for det som huskes i markedet.js: versjonene som var begynt, og minuttene de dagene.
function vrNk(g,M,m,dag0){
  let s='';for(const[n,f]of vrListe(g)){const i=m-1+(Math.round((from(f)-from(dag0))/864e5)-(m-M.length));if(i<m)s+='|'+n+f+M.slice(Math.max(0,i),Math.min(m,i+VR.DAGER)).map(x=>x.toFixed(2)).join()}return s;
}
/* ---------- Sjekken ---------- */
function vrStart(nå=Date.now()){if(demo||!loaded||!store.nykurs?.p||store.nykurs.v)return;store.nykurs={...store.nykurs,v:key(nå)};dirty=true}
let vrSist=null;
function vrSjekk(nå=Date.now()){
  const V=store.nykurs?.v,E=evlL();if(demo||!loaded||!V||!E.length)return;const i=key(nå);if(vrSist?.E===E&&vrSist.i===i&&vrSist.s===store.nykurs)return;if(klBak(nå))return;
  const vl={...store.nykurs.vl};let ny=false;
  for(const g of gqSpill()){const k=EVLK[gachaInfo(g)?.[0]];if(!k)continue;
    for(const x of E){const n=x.k===k&&x.y==='v'&&/^Version (\d+\.\d+)$/.exec(x.n)?.[1];if(!n)continue;const d=key(evlMs(x.a,g)),L=has(vl,g)?vl[g]:[],r=L.find(r=>r[0]===n);
      if(r?r[1]<=i:d<=V||d<pluss(i,-VR.SENT))continue;const f=d>i?d:pluss(i,1);if(r?.[1]===f)continue;vl[g]=[...L.filter(q=>q!==r),[n,f]].sort((a,b)=>a[1]<b[1]?-1:a[1]>b[1]?1:0);ny=true}}
  if(ny){store.nykurs={...store.nykurs,vl};dirty=true}vrSist={E,i,s:store.nykurs};
}
const vrRensk=o=>({...(vrDato(o.v)?{v:o.v}:{}),...(erObj(o.vl)?(N=>N.length?{vl:Object.fromEntries(N)}:{})(Object.entries(o.vl).map(([g,L])=>[g,(Array.isArray(L)?L:[]).filter(r=>Array.isArray(r)&&typeof r[0]==='string'&&/^\d+\.\d+$/.test(r[0])&&vrDato(r[1])).map(r=>r.slice(0,2))]).filter(x=>x[0]&&x[1].length)):{})});
// Får spillet et nytt navn, følger versjonene med.
const vrFlytt=(o,g,n)=>{if(!o.vl||!has(o.vl,g)||has(o.vl,n))return;const{[g]:L,...vl}=o.vl;o.vl={...vl,[n]:L}};
/* ---------- Flagget i grafen ---------- */
// Vises når versjonen har løftet prisen. Prosenten er det du har løftet den til sammen. Den nyeste får navnet først når det er trangt.
function vrFlagg(K,g,R,V){
  if(R.type==='h'||mkSkjult(g))return'';const M=K.min.get(g),n=M?.length,w=100/V.length,bred=$('bsg')?.clientWidth||($('main').clientWidth||900)*.5,nå=Date.now(),X=t=>{if(t>=Math.min(nå,R.L.at(-1)[1]))t=Math.min(nå,R.L.at(-1)[1])-1;const i=R.L.findIndex(([a,b])=>t>=a&&t<b);return i<0?null:(i+(t-R.L[i][0])/(R.L[i][1]-R.L[i][0]))*w};
  const ut=[];let fri=Infinity;for(const[v,f]of[...vrListe(g)].reverse()){const t=+from(f);if(f<=store.nykurs.v||t>nå)continue;const i=n-1-dgSiden(f),p=Math.round((Math.exp(add(M.slice(Math.max(0,i),i+VR.DAGER).map(vrLoft)))-1)*100);if(p<1)continue;
    const a=X(t),b=X(+from(pluss(f,VR.DAGER)));if(a===null||b===null)continue;const px=a/100*bred,LAPP=128,h=px<LAPP,fra=h?px:px-LAPP,plass=fra+LAPP<=fri;if(plass)fri=fra;
    ut.push(`<div class="vrbn" style="left:${nf2(a)}%;width:${nf2(Math.max(0,b-a))}%"></div><div class="vrfl${h?' h':''}" style="left:${nf2(a)}%">${plass?`<span>Version ${v}<b>+${p}%</b></span>`:''}</div>`)}
  return ut.join('');
}
