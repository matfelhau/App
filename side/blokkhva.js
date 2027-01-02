/* Hva du gjorde i blokkene i PC time, Calendar (Mathias valgte A 2.1.2027, natt-300: ti-hvablokk). Settes inn foran start.js av build.py.
   Alt er fra før: prosjektet fra loggene til Claude Code og Codex, artisten fra sangene, og spillet fra merkelappen din og kampene MAYA har lest i opptaket. Ingenting måles eller lagres her. */
const PHVMIN=300,phvMest=M=>[...M].filter(([t])=>t).sort((a,b)=>b[1]-a[1])[0]?.[0]||'',phvLegg=(M,t,v)=>{if(t&&v>0)M.set(t,(M.get(t)||0)+v)};
// Hvilken AI programmet er. Codex ligger i ChatGPT-appen på Windows.
const phvAi=n=>/claude/i.test(n)?'c':/codex|chatgpt/i.test(n)?'x':'';
// Sekundene a til b fra midnatt på dagen k. Prosjektet den AI-en jobbet mest i, når den jobbet i minst fem minutter av blokka.
function phvProsjekt(k,b){
  const q=phvAi(b.n),d=q&&aiDag(-until(k)),M=new Map,t0=+from(k),a=(b.s-t0)/1e3,e=(b.e-t0)/1e3;if(!d)return'';for(const[id,L]of Object.entries(d.akt||{})){if(id[0]!==q)continue;const w=aiW2(id)||d.ak?.[id]?.[1]||'';if(!w||aiBorte(w))continue;for(let i=0;i+1<L.length;i+=2)phvLegg(M,w,Math.min(e,L[i+1])-Math.max(a,L[i]))}
  const w=phvMest(M);return w&&M.get(w)>=PHVMIN&&!nevnerSkjult(aprNavn(w))?aprNavn(w):'';
}
function phvArtist(k,b){const M=new Map;for(const x of msInni({a:k,b:k}))phvLegg(M,x.a,Math.min(b.e/1e3,x.s+x.m)-Math.max(b.s/1e3,x.s));return phvMest(M)}
// Merkelappen din går foran. Så det du kjempet mest i, så om det var en runde med dailies, og til slutt hvor mange kamper som er lest.
function phvSpill(k,b){
  if(skjultSpill(b.n))return'';const o=pkOkt(k,b);if(o?.k)return o.k;const M=new Map;let n=0;const inn=(s,e)=>{const v=Math.min(b.e,e)-Math.max(b.s,s);return v>0?v:0};
  for(const x of svData(b.n)?.K||[])if(x.n===b.n){const v=inn(x.s,x.e);if(v){n++;const t=svSlagKamp(x);phvLegg(M,t==='Other fights'?'':t,v)}}const t=phvMest(M);if(t)return t;
  const r=(store.dagrunde?.h||[]).find(r=>(r[2]||[]).some(x=>x[0]===b.n&&x[1]>0)&&inn(r[0],r[1])>(b.e-b.s)*.6);if(r)return'Dailies';
  for(const x of gkL)if(x.type==='kamp'&&x.spill===gkSpill(b.n)&&x.kl>=b.s&&x.kl<=b.e)n++;return n?fl(n,'fight'):'';
}
// [hva det er, teksten], eller null. Vet vi bare minuttene i timen, vet vi ikke hva du gjorde.
function pkHva(k,b){if(b.g||b.natt||!b.s)return null;const c=catOf(b.n),t=c==='Spill'?phvSpill(k,b):phvAi(b.n)?phvProsjekt(k,b):/^spotify$/i.test(b.n)?phvArtist(k,b):'';return t?[c==='Spill'?'What you did':phvAi(b.n)?'Project':'Most heard',t]:null}
