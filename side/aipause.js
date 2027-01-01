/* Sette en AI-økt på pause, og huske hvilke svar du har lest. Settes inn foran start.js av build.py. */
// store.aipause={økt: tiden til det siste som var skjedd da du trykket}. store.aisett={økt: tiden til det siste svaret du har sett i MAYA}. Bare visningen endres, aldri loggene til Claude eller Codex.
// Pausen slutter når du skriver i økta igjen, når den svarer deg på nytt, eller når du trykker Continue. Det en fast jobb gjør, og linjene Claude Code skriver når du lukker vinduet, er ikke noe nytt til deg.
const aiNyT=(r,k)=>k==='vent'||r.galt?r.e:Math.max(r.svart||0,r.skrev||0)||(r.selv?0:r.e);
const aiPaaPause=(r,k)=>{const t=store.aipause?.[r.id];return!!t&&!acSpor(r.id).length&&(k!=='jobb'||!!r.selv)&&aiNyT(r,k)<=t};
// store.aivekk={økt: tiden til det siste som var skjedd da du tok den bort fra tavla}. Den kommer tilbake når du skriver til den, eller den svarer på nytt. Et spørsmål med Allow og Deny vises alltid.
const aiVekk=r=>{const t=store.aivekk?.[r.id];return!!t&&!acSpor(r.id).length&&aiNyT(r,aiKol0(r))<=t};
function aiTaVekk(id){
  const r=AINAA?.L.find(r=>r.id===id);if(!r||venterPåFil())return;const før=store.aivekk?.[id];aiMerkId('aivekk',id,Math.max(r.e,r.svart||0,r.skrev||0));
  undone=()=>{aiMerkId('aivekk',id,før);draw()};draw();say('Removed from the board. It comes back when there is something new.',true);
}
const aiVekkValg=id=>{const r=AINAA?.L.find(r=>r.id===id);return!r||!own||demo||ayFast(r)||acSpor(id).length?[]:aiVekk(r)?[['rotate-ccw','Put it back on the board',()=>{if(venterPåFil())return;aiMerkId('aivekk',id,0);draw()}]]:[['eye-off','Remove from the board',()=>aiTaVekk(id)]]};
// spm er false bare når det siste svaret helt klart ikke spør om noe. Linjen som avslutter runden, kommer rett etter svaret, derfor litt slingringsmonn.
const aiLest=r=>r.spm===false&&r.svart<=(store.aisett?.[r.id]||0)+15e3;
// Et spørsmål med Allow og Deny må du svare på, for økta står og venter på det.
const aiKanPause=(r,k)=>own&&!demo&&['vent','tur','stopp','selv','lest'].includes(k)&&!acSpor(r.id).length;
function aiMerkId(felt,id,t){const M=Object.fromEntries(Object.entries(store[felt]||{}).filter(([k,v])=>k!==id&&v>Date.now()-5184e6));if(t)M[id]=t;if(Object.keys(M).length)store[felt]=M;else delete store[felt];save()}
// Kalles når samtalen er tegnet. Svaret er lest når det står på skjermen, nederst i samtalen, i et vindu du bruker.
function aiSettLest(id,S,nede){const s=S.at(-1);if(!own||demo||!nede||s?.[0]!=='c'||!s[2]||document.hidden||!document.hasFocus()||(store.aisett?.[id]||0)>=s[2])return;aiMerkId('aisett',id,s[2]);if(page==='ai')soft()}
function aiPause(id){
  const r=AINAA?.L.find(r=>r.id===id);if(!r||venterPåFil())return;
  const før=store.aipause?.[id],stopp=store.aistopp?.find(s=>s.id===id),varsel=stopp&&store.varsler?.find(v=>v.id==='ai');
  if(stopp)aiRad(store.aistopp.filter(s=>s.id!==id));
  aiMerkId('aipause',id,Math.max(r.e,r.svart||0,r.skrev||0));
  undone=()=>{
    // Legg bare tilbake denne stoppen. Andre økter kan ha startet eller stoppet i mellomtiden.
    if(stopp){
      const nå=AINAA?.L.find(x=>x.id===id),L=store.aistopp||[];
      if(nå&&nå.e<=r.e&&aiKol0(nå)!=='jobb'&&!ais.some(x=>x.a+x.id===id&&x.t>stopp.t)&&!L.some(s=>s.id===id))
        aiRad([...L,stopp].sort((a,b)=>b.t-a.t).slice(0,20),false,varsel)
    }
    aiMerkId('aipause',id,før)
  };draw();say('Paused. It comes back when you write to it.',true);
}
const aiPauseAv=id=>{if(venterPåFil())return;aiMerkId('aipause',id,0);draw()};
const aiPauseKnapp=(r,k)=>aiKanPause(r,k)?`<button class="bt ikon aimr" data-do="aipause" data-id="${r.id}" aria-label="Pause this chat" title="Pause">${ic('pause')}</button>`:'';
const aiPauseValg=id=>{const r=AINAA?.L.find(r=>r.id===id),k=r&&aiKol(r);return!r?[]:k==='lagt'?[['rotate-ccw','Remove the pause',()=>aiPauseAv(id)]]:aiKanPause(r,k)?[['pause','Pause',()=>aiPause(id)]]:[]};
// Varselet om at en økt har stoppet, gjelder ikke det som er på pause, eller det en fast jobb gjør.
const aiStille=(id,t)=>{const r=AINAA?.L.find(r=>r.id===id);return t<=(store.aipause?.[id]||0)+6e4||!!r?.pro||!!r?.selv&&r.e>=t-6e4};
// Hva en økt er, sagt på ett sted: navnet, tegnet på merket og prikken i menyen. Blå jobber, oransje står fast til du svarer, og resten har ingen prikk. Et svar du ikke har lest, har mørk tittel, som ulest post.
const AIMERKE={vent:['Needs you','hand','tkpv'],jobb:['Working','','tkpj'],tur:['Your turn','message-circle','tkpu'],stopp:['No answer','circle-x',''],selv:['Checks by itself','clock',''],lest:['Done','check',''],lagt:['Paused','pause',''],ok:['Done','check','']};
// Venter økta på deg? Tallet i menyen, For you, Next og prosjektene spør her, så de alltid er like mange som de oransje prikkene.
const aiVenter=r=>aiKol(r)==='vent'||rsSpor(r);
const AIPADO={aipause:aiPause,aividere:id=>{aiPauseAv(id);acApne(id)}};
