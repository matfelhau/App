/* Hva et event gir, og hva som trengs for å være med (ga-gave, natt-200). Settes inn foran start.js av build.py. Radene står i panelet på Events (events.js). */
// Det som koster penger, er ikke med.
// Bare det nyheten selv skriver med faste ord, aldri noe gjettet. x.gv={g: det du får, gu: resten, k: nivået, ku: det andre som trengs}, og bare det som står der.
const EVGF=['g','gu','k','ku'],evgKort=t=>{t=evlRent(t||'').replace(/[“”]/g,'"').replace(/,"/g,'",').replace(/[.!,;\s]+$/,'');return t.length<=90?t:''},evgStor=t=>t&&t[0].toUpperCase()+t.slice(1);
// Det som ligger i store, kan være rørt utenfra. Alt annet enn korte tekster blir borte.
const evgRens=v=>{if(!erObj(v)||!pzTekst(v.g,90)&&!pzTekst(v.k,90))return null;return Object.fromEntries(EVGF.filter(f=>pzTekst(v[f],90)).map(f=>[f,v[f]]))};
// Delt ved komma, men ikke komma inne i anførselstegn eller i et tall som 1,600.
const evgDel=t=>t.split(/,(?!\d)\s*(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(s=>s.trim()).filter(Boolean);
const EVGTALL={one:'Once',1:'Once',two:'Twice',2:'Twice',three:'Three times',3:'Three times',four:'Four times',4:'Four times',five:'Five times',5:'Five times'};
function evgKrav(L){
  for(const[i,l]of L.entries()){
    const m=/^[〓\[●•\s]*(?:Event )?(?:Eligibility|Requirements?|Participation Requirements?|Eligible Players)[〓\]]*\s*(?::\s*(.*))?$/i.exec(l);if(!m)continue;const t=m[1]||L[i+1]||'';
    const r=/(Adventure Rank|Trailblaze Level|Inter-Knot (?:Level|Lv\.?))\s*(?:≥\s*)?(\d{1,3})/i.exec(t);if(!r)continue;
    const q=/complete[sd]? (?:the )?((?:Main Story|Trailblaze Mission|Archon Quest|Reputation)[^",]*(?:"[^"]*")?)/i.exec(t.replace(/[“”]/g,'"')),ku=q&&evgKort(q[1].replace(/\s+to (?:participate|unlock|join|take part)\b.*$/i,'').replace(/\s+-\s+/g,' – '));
    return+r[2]>1||ku?{k:`${r[1].replace(/Lv\.?$/i,'Level')} ${+r[2]}`,...(ku?{ku}:{})}:{}}
  return{};
}
function evgFaar(L){
  for(const rå of L){
    if(/^[※*]/.test(rå)||/purchase|top-up|Growth Plan|Battle Pass/i.test(rå))continue;const l=rå.replace(/[“”]/g,'"');
    // Dobbelt av noe. Genshin skriver hvor mange ganger om dagen.
    if(/\b(?:double (?:the )?(?:rewards?|drops?)|(?:rewards?|drops?) (?:will be|are) doubled|double (?:Planar|Relic|Talent|Weapon|Character|Trailblaze))/i.test(l)){
      const s=/Domains? of Mastery|Talent Level-Up Material/i.test(l)?'talent books':/Domains? of Forgery|Weapon Ascension Material/i.test(l)?'weapon materials':/Planar Ornament/i.test(l)?'Planar Ornaments':/Cavern|Relic/i.test(l)?'Relics':/Ley Line/i.test(l)?'Ley Line rewards':'rewards';
      const d=/\b(one|two|three|four|five|[1-5]) times?(?: each| per| a|,? every) day/i.exec(l)||/\b(one|two|three|four|five|[1-5]) times? daily/i.exec(l),hvor=/\b(Area Patrol|Combat Simulation|Expert Challenge|Routine Cleanup)\b/.exec(l.replace(/"[^"]*"/g,''));
      return{g:'Double '+s,...(d?{gu:EVGTALL[d[1].toLowerCase()]+' a day'}:hvor?{gu:hvor[1]}:{})}}
    const m=/\b(?:obtain|receive|earn|claim|win)\s+(?:rewards including\s+|the event-exclusive\s+|the crossover-exclusive\s+|the\s+|an?\s+)?((?:namecard |weapon |title )?["A-Z0-9].*)$/.exec(l.replace(/\b(?:obtain|receive|earn|claim) (?:check-in |random |the event currency |event )[^.!]*/gi,' '));if(!m||!/×\s?\d|,| and /.test(m[1]))continue;
    const t=m[1].replace(/\s+(?:after|upon|by|when|during|as rewards?)\b(?=(?:[^"]*"[^"]*")*[^"]*$).*$/,'').replace(/[.!](?:\s.*)?$/,'').replace(/,"/g,'",'),D=evgDel(t).map(s=>s.replace(/^(?:and|along with)\s+/i,''));
    if(D.length===1){const e=/^(.*?) and (.+)$/.exec(D[0]);if(e)D.splice(0,1,e[1],e[2])}
    const g=evgKort(D[0]?.replace(/^(?:the |event-exclusive )+/i,''));if(!g)continue;const R=D.slice(1).map(s=>s.replace(/^the /i,'').replace(/^(?:event|crossover)-exclusive /i,''));let gu='';
    // Uten et antall må det være en liste med ting. Ellers er det ofte noe annet enn det du får.
    if(!/×\s?\d/.test(t)&&!R.length||D.some(s=>/^(?:gain|claim|expand|earn|receive|unlock|use|take)\b/i.test(s)))continue;
    // Resten så langt det er plass, og aldri et halvt navn.
    for(let n=R.length;n&&!gu;n--)gu=evgKort(n<R.length||/^(?:more|various|other)/.test(R.at(-1))?R.slice(0,n).filter(s=>!/^(?:more|various|other)/.test(s)).join(', ')+' and more':evlOg(R));
    if(/^ and more/.test(gu)||gu==='and more')gu='And more';return{g:evgStor(g),...(gu?{gu:evgStor(gu)}:{})}}
  return{};
}
// Linjene til ett event gir feltet som lagres. Står det ikke noe, blir det ikke noe felt.
const evgLes=L=>{const v={...evgFaar(L),...evgKrav(L)};return Object.keys(v).length?v:null};
// I nyheten om hele versjonen er det bare linjene under navnet til eventet.
const evgBlokk=(L,i,hode)=>{let a=i,b=i+1;while(a>0&&!hode.test(L[a]))a--;while(b<L.length&&!hode.test(L[b])&&!/^\d+\. /.test(L[b]))b++;return L.slice(a+1,b)};
const evgPanel=x=>{const v=x.gv;if(!v||x.y!=='e')return'';const rad=(i,b,s)=>b?`<li>${ic(i)}<div><b>${esc(b)}</b>${s?`<span class="m">${esc(s)}</span>`:''}</div></li>`:'';return`<ul class="evgav">${rad('gift',v.g,v.gu)}${rad('user',v.k,v.k&&(v.ku?'And '+v.ku:'Needed to join'))}</ul>`};
