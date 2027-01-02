/* Hva du gjorde i programmet, når du åpner det i Most used på Overview: sangene i en musikkapp, prosjektene i Claude og ChatGPT (ho-inni A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// De tre øverste den dagen, [navn, under, verdi]. Andre programmer har ingen liste, for MAYA leser ikke hva som står i dem.
function miiSanger(k,app){
  const M=new Map;for(const x of lyDag(key(dayAt(k)))){const s=store.lytt[x.opprinnelig];if(x.m<MSFULL||lyAppen({ap:s[4]})!==app)continue;const r=M.get(x.i)||{s:store.lytt[x.i],c:0,m:0};r.c++;r.m+=x.m;M.set(x.i,r)}
  return[...M.values()].sort((a,b)=>b.c-a.c||b.m-a.m).slice(0,3).map(r=>[r.s[0],r.s[1],fl(r.c,'play')]);
}
// Jobber to chatter samtidig i det samme prosjektet, teller tiden én gang, som på AI-siden.
function miiProsjekter(k,a){
  const d=aiDag(k),P=new Map;for(const id in d?.akt||{}){const w=aiS(d.ak?.[id]?.[1]);if(id[0]!==a||w===undefined||aiBorte(w)||!Array.isArray(d.akt[id]))continue;P.set(w,[...(P.get(w)||[]),...d.akt[id]])}
  return[...P].map(([w,L])=>[w,aiMin(loggSlaaI(L,1))]).filter(x=>x[1]>=1).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([w,m])=>[aprNavn(w),'',dur(m)]).filter(([w])=>!nevnerSkjult(w));
}
function miiListe(k,n){
  const e=navnEkte(n);if(['Spotify','Apple Music','TIDAL','YouTube Music'].includes(e))return miiSanger(k,e);
  return catOf(n)!=='AI'?[]:/^claude/i.test(e)?miiProsjekter(k,'c'):/^(chatgpt|codex)/i.test(e)?miiProsjekter(k,'x'):[];
}
const miiDel=L=>`<ul class="mii">${L.map(([t,u,v])=>`<li><b class="el" title="${esc(t)}">${esc(t)}</b>${u?`<span class="el" title="${esc(u)}">${esc(u)}</span>`:''}<em>${v}</em></li>`).join('')}</ul>`;
