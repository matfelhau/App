/* Dager på rad tåler at du reiser: en tur over flere dager i Google-kalenderen settes på pause av seg selv. Settes inn foran start.js av build.py. */
// Valgt av Mathias 2.1.2027 (ho-reise). store.rpreise={'første|siste dag': [dagene MAYA satte på pause]}, og en tom liste når du har tatt den bort eller endret den. Da settes den ikke på pause igjen.
// Navnet på turen leses fra kalenderen når det trengs, og lagres aldri.
const RTNR=/^\d{4}-\d\d-\d\d\|\d{4}-\d\d-\d\d$/;
function renskReise(s){if(s.rpreise===undefined)return;const R=upObj(s.rpreise)?Object.fromEntries(Object.entries(s.rpreise).filter(([k,L])=>RTNR.test(k)&&Array.isArray(L)).map(([k,L])=>[k,L.filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)).slice(0,14)])):{};if(Object.keys(R).length)s.rpreise=R;else delete s.rpreise}
// Turene som ikke var over for mer enn to uker siden: avtaler over minst to hele dager. Vakter og fridager fra jobben er ikke turer.
const rtTurer=()=>AV.E.filter(x=>x.d&&!x.s&&pluss(x.a,1)<x.b&&x.b>key(dayAt(RPMAKS))).map(x=>({x,id:x.a+'|'+pluss(x.b,-1)}));
function reiseSjekk(){
  if(!loaded||demo||venterPåFil()||!avLest||avFeil||$('dlg').open&&$('rpk'))return;const nå=key(Date.now()),T=new Map(rtTurer().map(t=>[t.id,t])),R={...store.rpreise},andre=k=>Object.values(R).some(L=>L.includes(k));let P=[...(store.rekkepause||[])],ny=false;
  // Overlapper to turer, eier begge dagene, og en dag går først tilbake når ingen av dem har den. Dager du selv har satt på pause, eies av ingen.
  // Er turen flyttet eller slettet i kalenderen, går dagene som ikke har vært, tilbake.
  for(const[id,L]of Object.entries(R)){if(T.has(id))continue;const over=id.slice(11)<nå;if(over&&id.slice(11)>=key(dayAt(RPMAKS)))continue;delete R[id];ny=true;if(!over)P=P.filter(k=>k<nå||!L.includes(k)||andre(k))}
  for(const[id]of T)if(!has(R,id)){const[a,b]=id.split('|'),L=rpDager(a,b).slice(0,RPMAKS).filter(k=>!P.includes(k)||andre(k));R[id]=L;P.push(...L);ny=true}
  if(!ny)return;store.rekkepause=P.length?[...new Set(P)].sort().slice(-9999):undefined;store.rpreise=Object.keys(R).length?R:undefined;save();if(page==='oversikt')soft();
}
// Turen som står bak den neste pausen, eller undefined.
const rtTur=N=>N&&rtTurer().find(({id,x})=>{const L=store.rpreise?.[id];return L?.length&&L.includes(N[1])&&(x.a===N[0]||L.includes(N[0]))});
// «22 to 25 January», eller begge månedene når de er forskjellige.
const rtSpenn=(a,b)=>a.slice(0,7)===b.slice(0,7)&&a!==b?`${+a.slice(8)} to ${rpDag(b)}`:rpSpenn(a,b);
// Tatt bort eller endret for hånd: turene som har en av dagene, settes ikke på pause igjen.
const rtNei=D=>{const R={...store.rpreise};for(const id in R)if(R[id].some(k=>D.includes(k)))R[id]=[];return Object.keys(R).length?R:undefined};
