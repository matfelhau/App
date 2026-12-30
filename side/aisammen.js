/* To mapper som ett prosjekt på AI-siden, og prosjektene under Claude i Shortcuts. Settes inn foran start.js av build.py. */
// store.aisam={mappe: prosjektet den hører til}. Bare visningen slås sammen. Dagene beholder navnet på mappen, så mappen kan tas ut igjen uten at noe er borte.
const aiS=w=>w&&store.aisam&&has(store.aisam,w)?store.aisam[w]:w;
// Dagen slik AI-siden leser den. Navnet på mappen blir med som det femte feltet, så vi vet hvilke økter som er fra selve prosjektet. Dager uten slike mapper er urørt.
function aiSamDag(d){
  const N=d?.ak?aiNyttNavn():null;if(!d?.ak||!store.aisam&&!N.size)return d;let ak=null;for(const id in d.ak){const o=d.ak[id],n=N.get(id)??o[1],w=aiS(n);if(w!==o[1]){ak||={...d.ak};ak[id]=w===n?[o[0],w,o[2],o[3]]:[o[0],w,o[2],o[3],n]}}return ak?{...d,ak}:d;
}
// Fikk mappen nytt navn midt i en økt, har dagene hvert sitt navn på den. Da gjelder det nyeste for hele økta, ellers telles den i ett prosjekt og tiden i et annet. Dagene endres ikke. Svaret gjelder i høyst et halvt minutt.
let aiNN=new Map,aiNNT=0,aiNNF=[];
function aiNyttNavn(){
  const nå=Date.now(),F=[store.days,store.aifor,store.aiforav];if(nå-aiNNT>=0&&nå-aiNNT<3e4&&F.every((x,i)=>x===aiNNF[i]))return aiNN;aiNNT=nå;aiNNF=F;
  const S=new Map,flere=new Set,G=store.aiforav?{}:store.aifor?.d||{};for(const n of[...new Set([...Object.keys(G),...Object.keys(store.days)])].sort()){const ak=aiForDag(n)?.ak||store.days[n]?.ak||{};for(const id in ak){const w=ak[id][1],f=S.get(id);if(f!==undefined&&f!==w)flere.add(id);S.set(id,w)}}
  return aiNN=new Map([...flere].map(id=>[id,S.get(id)]));
}
const aiDeler=w=>Object.keys(store.aisam||{}).filter(k=>store.aisam[k]===w).sort((a,b)=>a.localeCompare(b));
// Øktene fra selve mappen til prosjektet. Nye økter, Open folder, idéer og endringer hører til der, ikke i den gamle mappen.
const aiEgne=O=>{const L=O.filter(o=>!o.r);return L.length?L:O},aiHjemOkt=p=>aiSisteOkt(aiEgne(p.O));
function renskAisam(s){
  if(s.aisam===undefined)return;if(!loggObj(s.aisam)){delete s.aisam;return}
  const S=s.aisam;for(const w in S)if(!w||typeof S[w]!=='string'||!S[w]||S[w]===w)delete S[w];for(const w in S)if(has(S,S[w]))delete S[w];if(!Object.keys(S).length)delete s.aisam;
}
function aiSamLagre(S,t,til){
  const før=store.aisam,bort=store.aibort,valgt=aiValgt;if(Object.keys(S).length)store.aisam=S;else delete store.aisam;if(aiValgt&&til)aiValgt=til;
  undone=()=>{if(før)store.aisam=før;else delete store.aisam;if(bort)store.aibort=bort;else delete store.aibort;aiValgt=valgt};save();draw();say(t,true);
}
// w legges under til. Det som alt lå under w, følger med, så ingen mappe peker på en mappe som peker videre.
function aiSamle(w,til){
  if(venterPåFil()||!w||!til||w===til||aiS(til)!==til)return;const S={...store.aisam};for(const k in S)if(S[k]===w)S[k]=til;S[w]=til;
  const B={...store.aibort},nyB=has(B,w);delete B[w];const bort=store.aibort;if(nyB){if(Object.keys(B).length)store.aibort=B;else delete store.aibort}
  aiSamLagre(S,`${w} is part of ${til} now.`,til);if(nyB){const u=undone;undone=()=>{u();store.aibort=bort}}
}
function aiTaUt(w){if(venterPåFil())return;const S={...store.aisam},til=S[w];delete S[w];aiSamLagre(S,`${w} is its own project again.`,til)}
// Menyen med prosjektene. t er overskriften, og f får prosjektet du valgte.
function aiProMeny(t,P,f,X,Y){
  menySok(P.map(p=>[aiMerke(p.w),p.w,()=>f(p),p.h?{h:p.h}:{}]),[],X,Y,'projects');const h=document.createElement('h6');h.textContent=t;$('smeny').prepend(h);
}
const aiAndre=w=>aiProsjekter(Math.max(0,aiAlder()),0,aiAlleOkter()).filter(p=>p.w&&p.w!==w&&!aiBorte(p.w)).sort((a,b)=>b.e-a.e);
function aiSamValg(w){
  const A=aiAndre(w),D=aiDeler(w);
  return[...(A.length?[['layers','Put together with…',()=>aiProMeny(`Put ${w} together with`,A,p=>aiSamle(w,p.w),smSist.left,smSist.top)]]:[]),
    ...(D.length===1?[['arrow-up-right',`Take ${D[0]} out again`,()=>aiTaUt(D[0])]]:D.length?[['arrow-up-right','Take a folder out again',null,{under:D.map(k=>['folder',k,()=>aiTaUt(k)])}]]:[])];
}
/* ---------- Shortcuts ---------- */
// Prosjektene under Claude. Siden sender bare id-en til en økt, og programmet finner mappen selv.
const snAi=l=>own&&!demo&&snProg(l)==='Claude'&&nyProsjekter().some(p=>!aiBorte(p.w));
function snAiMeny(X,Y){
  const I=new Map(aiProsjekter(0,0,aiOkter(0,0)).map(p=>[p.w,p.m]));
  aiProMeny('Open Claude Code in',nyProsjekter().filter(p=>!aiBorte(p.w)).map(p=>({...p,h:I.get(p.w)>=1?dur(I.get(p.w)):''})),p=>aiGjor(p.id,'nyc'),X,Y);
}
