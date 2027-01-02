/* Stopp beskjeder fra ett spill: menyen på raden i bjella, og listen i Settings der spillet slås på igjen. Settes inn foran start.js av build.py. */
// store.varselav=[spill] er spillene MAYA ikke skal si fra om. Er noe galt med målingen eller opptaket, sies det alltid.
const vsListe=()=>Array.isArray(store.varselav)?store.varselav:[],vsNavn=n=>{const x=medNavn(n);return x.m||x.n};
const vsAv=n=>{if(nettSp(n))return true;if(!n||!vsListe().length)return false;const N=[likt(n),...navnene(medNavn(n))];return vsListe().some(y=>N.includes(likt(y)))};
const vsPaa=n=>{const N=[likt(n),...navnene(medNavn(n))],L=vsListe().filter(y=>!N.includes(likt(y)));if(L.length)store.varselav=L;else delete store.varselav};
const vsRensk=s=>{if(s.varselav===undefined)return;s.varselav=[...new Set((Array.isArray(s.varselav)?s.varselav:[]).filter(n=>typeof n==='string'&&n.trim()))];if(!s.varselav.length)delete s.varselav};
const vsBytt=(s,g,n)=>{if(Array.isArray(s.varselav))s.varselav=[...new Set(s.varselav.map(x=>x===g?n:x))]};
const vsLagre=()=>{if(loaded)save();draw();tegnVarsler()};
// Radene tas bort, og Undo setter dem tilbake der de sto. Det som er kommet imens, blir stående.
function vsBort(f,tekst,angre){
  const B=(store.varsler||[]).filter(f);bansNull();varselBorte(id=>B.some(v=>v.id===id));vsLagre();
  undone=()=>{angre?.();const I=new Set((store.varsler||[]).map(v=>v.id));store.varsler=[...(store.varsler||[]),...B.filter(v=>!I.has(v.id))].sort((a,b)=>b.at-a.at).slice(0,VMAKS)};say(tekst,true);
}
const vsStopp=n=>{const navn=vsNavn(n);store.varselav=[...vsListe(),navn];vsBort(v=>v.t!=='feil'&&vsAv(v.n),`No more notifications from ${vis(navn)}.`,()=>vsPaa(navn))};
const vsSlaaPaa=n=>{vsPaa(n);vsLagre();undone=()=>{store.varselav=[...vsListe(),vsNavn(n)]};say(`Notifications from ${vis(n)} are back on.`,true)};
// Bare et spill kan slås av herfra. Claude og ChatGPT er programmer, og slås av under Notifications.
const vsSpill=v=>!!v?.n&&v.t!=='feil'&&(catOf(v.n)==='Spill'||medNavn(v.n).k.length>0||v.t==='slipp');
const vsMed=(v,rad)=>vsSpill(v)||vseKan(v)?`<div class="vsr" data-vs="${esc(v.id)}">${rad}<button class="bt liten ikon" data-do="vsmeny" data-id="${esc(v.id)}" aria-haspopup="menu" aria-label="More for ${esc(v.T)}">${ic('ellipsis')}</button></div>`:rad;
function vsMeny(id,X,Y){
  const v=(store.varsler||[]).find(x=>x.id===id);if(!vsSpill(v)&&!vseKan(v)||venterPåFil())return;const n=v.n;
  meny([...vseValg(v),...(vsSpill(v)?[['bell-off',`No more from ${vis(n)}`,()=>vsStopp(n)]]:[]),['eye-off','Only hide this one',()=>vsBort(x=>x.id===id,'The notification is hidden.')]],X,Y);
}
// Nederst under Notifications. Et spill som er skjult, nevnes ikke her heller.
const vsRader=()=>{const S=skjulteNavn(),L=vsListe().filter(n=>!S.has(likt(n)));return L.map((n,i)=>`<div class="var vav vsp" ${i?'':'data-forst'}>${ico(n)}<div><b class="el">${esc(vis(n))}</b><span class="m">No notifications from this game</span></div><button class="bt liten" data-do="vspaa" data-id="${esc(n)}">Turn on</button></div>`)};
Object.assign(VARDO,{vsmeny:id=>{const r=document.querySelector(`.vsr[data-vs="${CSS.escape(id)}"]>[data-do=vsmeny]`)?.getBoundingClientRect();if(r)vsMeny(id,r.right-210,r.bottom+4)},vspaa:n=>vsSlaaPaa(n)});
document.addEventListener('contextmenu',e=>{const r=e.target.closest?.('.vsr');if(!r)return;e.preventDefault();e.stopImmediatePropagation();const q=r.getBoundingClientRect();vsMeny(r.dataset.vs,e.clientX||q.x+20,e.clientY||q.y+20)},true);
// Escape lukker bare menyen, ikke listen bak.
document.addEventListener('keydown',e=>{const m=$('smeny');if(e.key!=='Escape'||!m||!vApen)return;e.preventDefault();e.stopImmediatePropagation();const f=m.fra;m.remove();(f?.isConnected?f:$('vp').querySelector('button'))?.focus({preventScroll:true})},true);
