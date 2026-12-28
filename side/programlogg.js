/* Når programmer ble installert og fjernet. Bare lagring, ingenting vises her. Settes inn foran start.js av build.py.
   store.installert = [[navn, dagen det kom, dagen det ble borte]], uten den siste så lenge det står. Dagen er tom for det som lå der da lagringen begynte.
   Listen er den MAYA leser fra Windows hver time fra før: installerte programmer og apper fra Microsoft Store. Bare navnet og datoen lagres. Var MAYA lukket, er datoen den dagen MAYA så det. */
// Utgaven og biter er ikke en del av navnet, ellers så hver oppdatering ut som et nytt program. Deler som andre programmer tar med seg, er ikke med.
const PLDEL=/redistributable|\bruntime\b|\bhotfix\b|\bKB\d{5,}|security update|update for |language pack|targeting pack|webview2/i;
const plNavn=v=>String(v||'').replace(/\((?:[^()]*\b(?:x64|x86|arm64|\d\d[- ]bit|user|[a-z]{2}-[A-Z]{2})\b[^()]*)\)/gi,' ').replace(/\s(?:version|v)?\s*\d+(?:\.\d+)+\S*/gi,' ').replace(/\b(?:x64|x86|arm64|\d\d-bit)\b/gi,' ').replace(/\s+/g,' ').replace(/[\s\-–,:]+$/,'').trim().slice(0,120);
function plMaal(I,nå=Date.now()){
  if(!Array.isArray(I)||!I.length)return;const skjult=new Set(Object.keys(store.apps).filter(n=>catOf(n)===HIDE).map(likt)),M=new Map;
  for(const x of I){if(PLDEL.test(x))continue;const n=plNavn(x),l=likt(n);if(n&&l&&!skjult.has(l)&&!M.has(l))M.set(l,n)}
  const L=store.installert,d=key(nå),i=pluss(d,-1);if(!M.size)return;if(!L){store.installert=[...M.values()].map(n=>[n,'']);dirty=true;return}
  // Et program du skjuler, er fortsatt installert. Raden blir stående som den er til du viser det igjen.
  const S=new Map(L.map(r=>[likt(r[0]),r])),staar=[...S.values()].filter(r=>!r[2]&&!skjult.has(likt(r[0]))),borte=staar.filter(r=>!M.has(likt(r[0])));
  // Er halve listen borte på én gang, fikk ikke MAYA lest den. Da endres ingenting.
  if(borte.length>5&&borte.length>staar.length/2)return;for(const r of borte){r[2]=d;dirty=true}
  for(const[l,n]of M){const r=S.get(l);if(!r)L.push([n,d]);else if(!r[2])continue;else if(r[2]>=i)r.length=2;/* borte et øyeblikk mens det ble oppdatert */else L.push([n,d]);dirty=true}
}
const plOk=r=>Array.isArray(r)&&typeof r[0]==='string'&&!!r[0]&&(r[1]===''||pzErDag(r[1]))&&(r[2]===undefined||pzErDag(r[2]));
const plRens=s=>{if(s.installert===undefined)return;if(!Array.isArray(s.installert)){delete s.installert;return}s.installert=s.installert.filter(plOk);if(!s.installert.length)delete s.installert};
// Slettes tallene til et program, går det som er borte, og det som står, begynner på nytt uten dato.
const plSlett=(s,N)=>{if(!Array.isArray(s.installert))return;const B=new Set(N.map(likt));s.installert=s.installert.filter(r=>!B.has(likt(r?.[0]||''))||!r[2]).map(r=>B.has(likt(r?.[0]||''))?[r[0],'']:r)};
