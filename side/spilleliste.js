/* Spilleliste under Music, og knappene for å starte og legge til en sang. Settes inn foran start.js av build.py. */
// store.lister=[{id, n: navn, s: [[sang, artist, album, sekunder, lenken du limte inn selv]], sp: lista i Spotify, spn: sangene da den ble kopiert dit}]. Listene lages i MAYA, og hentes aldri fra Spotify.
// Avspillingen ligger i sangko.js i hovedprogrammet. Den åpner sangene i Spotify og går videre i lista når en sang er ferdig, bare når ingen spill er foran.
// Har MAYA tastaturet, er ikke spillet foran, også før målingen har rukket å se det.
const lstForan=()=>!document.hasFocus()&&playing();
const LSTMAKS=1000,LSTVIS=60;let LSTS={s:''},lstNr0=0,lstSpurt=false,lstT=0,lstSist='',lstDra=null,lstLandet=[];
const lstHer=()=>{const m=page==='musikk'&&/^#musikk\/\/([a-z0-9]{1,20})$/.exec(location.hash);return m&&(store.lister||[]).find(l=>l.id===m[1])||null},lstAdr=l=>'#musikk//'+l.id;
const lstKan=()=>!!own&&!demo,lstNk=x=>x[0]?sjNokkel(x[1])+'\n'+likN(x[0]):'id\n'+x[4],lstNavn=(x,i)=>x[0]||`Song ${i+1}`,lstTid=S=>{const s=add(S.map(x=>x[3]||0));return s>=60&&S.filter(x=>x[3]).length>=S.length*.8?dur(Math.round(s/60)):''},lstMerke=S=>String(msTall(S.map(x=>x[0]+'\n'+x[1]).join('\n')));
function renskLister(s){
  if(s.lister===undefined)return;if(!Array.isArray(s.lister)){delete s.lister;return}const sett=new Set;
  s.lister=s.lister.filter(l=>l&&typeof l==='object'&&/^[a-z0-9]{1,20}$/.test(l.id)&&!sett.has(l.id)&&sett.add(l.id)).map(l=>({id:l.id,...(Number.isFinite(l.at)&&l.at>0&&l.at<=Date.now()?{at:l.at}:{}),...(Number.isFinite(l.hoert)&&l.hoert>0&&l.hoert<=Date.now()?{hoert:l.hoert}:{}),n:typeof l.n==='string'&&l.n.trim()?l.n:'Playlist',s:(Array.isArray(l.s)?l.s:[]).filter(helSang).filter(x=>x[0]&&x[1]||!x[0]&&!x[1]&&/^[A-Za-z0-9]{22}$/.test(x[4])).slice(0,LSTMAKS).map(x=>[lyHel(x[0]),lyHel(x[1]),typeof x[2]==='string'?lyHel(x[2]):'',x[3]>0?+x[3]:0,...(/^[A-Za-z0-9]{22}$/.test(x[4])?[x[4]]:[])]),...(/^[A-Za-z0-9]{22}$/.test(l.sp)?{sp:l.sp}:{}),...(typeof l.spn==='string'?{spn:l.spn}:{}),...(typeof l.m==='string'&&l.m.trim()?{m:l.m.trim().slice(0,40)}:{}),...(Array.isArray(l.sto)&&typeof l.sto[0]==='string'&&l.sto[0]&&typeof l.sto[1]==='string'&&Number.isInteger(l.sto[2])&&l.sto[2]>=0?{sto:l.sto.slice(0,3)}:{}),...(Array.isArray(l.be)&&l.be.some(k=>typeof k==='string')?{be:l.be.filter(k=>typeof k==='string').slice(0,LSTMAKS)}:{})}));
}
// Raden til en sang slik den lagres i en liste. Lengden er kjent når du har hørt den.
const lstRad=x=>{const t=x.t,a=x.a,s=(store.lytt||[]).find(q=>q[0]===t&&q[1]===a);return[t,a,x.al||s?.[3]||'',x.d||s?.[2]||0]};
// Legger du til en sang med en gang den begynner, er ikke albumet og lengden målt ennå. De settes inn når de er kjent, også i rader fra før.
function lstFyll(){
  const T=(store.lister||[]).flatMap(l=>l.s.filter(x=>!x[2]||!x[3]));if(!T.length)return false;const M=new Map,ta=(k,al,d)=>{const r=M.get(k);if(!r)M.set(k,[al,d]);else{r[0]||=al;r[1]||=d}};
  if(MUS?.t&&MUS.a)ta(lstNk([MUS.t,MUS.a]),lyRen(MUS.al),Math.round(MUS.d)||0);for(const s of store.lytt||[])if(s?.[0])ta(lstNk(s),s[3]||'',s[2]||0);
  let ny=false;for(const x of T){const r=M.get(lstNk(x));if(!r)continue;if(!x[2]&&r[0]){x[2]=r[0];ny=true}if(!x[3]&&r[1]){x[3]=r[1];ny=true}}if(ny)dirty=true;return ny;
}
/* ---------- Knappene på hver sang ---------- */
// Pluss ligger ytterst til høyre ved navnet. Knappene vises når du peker på raden eller går dit med tastaturet.
// Sangen du trykket på, viser at den er på vei med en gang, helt til Windows sier at den spiller.
const lstPaaVei=(s,i)=>['finner','aapnet'].includes(LSTS.s)&&LSTS.t===s.t&&LSTS.a===s.a&&(!!s.t||LSTS.i===i&&LSTS.id===lstSide()?.id),lstIk=(s,i)=>lstPaaVei(s,i)?aySpinn:ic('play');
// Lenkene til sangene på siden finnes på forhånd, så et trykk slipper å vente på oppslaget.
let lstFor='';function lstForhand(S){if(!lstKan()||lstForan())return;const L=[...new Map(S.filter(s=>s.t&&s.a).map(s=>[s.a+'\n'+s.t,[s.t,s.a,s.al||'']])).values()].slice(0,150),k=JSON.stringify(L);if(!L.length||k===lstFor)return;lstFor=k;desk.fs.writeFile('sangforhand:',k,'utf8').catch(()=>false).then(r=>{if(r===false&&lstFor===k)lstFor=''})}
// Under Artists står det ingen sanger. Peker du på en artist, slås den første sangen til den opp, og så til de andre på siden.
let lstArtH=[];const lstArtForste=k=>{const P=msAlle();if(lstArtH[0]!==P){const M=new Map;for(const s of msSum(P).S){const a=s.t&&s.a&&sjNokkel(s.a);if(a&&!M.has(a))M.set(a,s)}lstArtH=[P,M]}return lstArtH[1].get(k)};
document.addEventListener('pointerover',e=>{const k=e.target.closest?.('.abk,.abl>li'),b=k?.querySelector('[data-do=abspill]');if(!b||k.contains(e.relatedTarget)||!lstKan())return;lstForhand([b,...document.querySelectorAll('.abv [data-do=abspill]')].map(x=>lstArtForste(x.dataset.id)).filter((s,i,L)=>s&&L.indexOf(s)===i))},{passive:true});
let lstRader=[],lstRT=0;const lstData=x=>esc(JSON.stringify([x.t,x.a,x.al||'']));
const lstKn=x=>{if(!x.a||!x.t)return'';lstRader.push(x);clearTimeout(lstRT);lstRT=setTimeout(()=>{const L=lstRader;lstRader=[];if(page==='musikk')lstForhand(L)},800);return`<span class="lstk"><button data-do="lstpluss" data-id="${lstData(x)}" aria-label="Add ${esc(x.t)} to a playlist" title="Add to playlist" aria-haspopup="menu">${lstI([x.t,x.a]).length?lstHakeI():ic('plus')}</button></span>`};
// Raden musa sist kom inn på. Siden tegnes på nytt hvert femte sekund, og da er raden under musa en ny, men musa kom ikke inn på nytt.
let lstPek='',lstPekLi=null;document.addEventListener('pointerover',e=>{const li=e.target.closest?.('.mql>li'),k=li?.querySelector('.lspk'),id=k?k.dataset.id+'|'+[...li.parentNode.children].indexOf(li)+location.hash:'';if(li===lstPekLi&&id===lstPek)return;lstPekLi?.classList.remove('inn');if(id&&id!==lstPek)li.classList.add('inn');lstPek=id;lstPekLi=li},{passive:true});
// Play ligger der nummeret står, og tar plassen når du peker på raden. Uten nummer ligger den på bildet. fra er plassen i en spilleliste, som da spiller videre derfra.
const lstPlay=(x,fra)=>(!x.a||!x.t)&&!x.id||!lstKan()?'':`<button class="lspk" ${fra===undefined?`data-do="lstsang" data-id="${lstData(x)}" aria-label="Play ${esc(x.t)}" title="Play"`:`data-do="lstfra" data-id="${fra}" aria-label="Play from ${esc(x.t||`Song ${fra+1}`)}" title="Play from here"`}>${lstIk(x,fra)}</button>`;
const lstNr=(x,nr,fra)=>{const k=lstPlay(x,fra);return k?`<em class="lsnr"><span>${nr}</span>${k}</em>`:`<em>${nr}</em>`},lstGaaNaa=x=>MUS?.s==='spiller'&&!!MUS.k[1]&&!!x.t&&sangNaa(x.a,x.t),lstBi=x=>{let k=lstPlay(x);const g=k&&lstGaaNaa(x);if(g&&!k.includes('aysp'))k=k.replace(/<svg.*<\/svg>/s,ic('pause')).replace('aria-label="Play ','aria-label="Pause ').replace('title="Play"','title="Pause"');return k?`<span class="lsbi${g?' lsgaa':''}">${omsl(x.a,x.al||x.t)}${k}</span>`:omsl(x.a,x.al||x.t)};
// Mange på en gang: albumet, stunden eller listen over sangene til en artist. Sangene hentes først når du trykker.
const LSTMANGE=new Map,lstAlle=(id,L,n)=>{LSTMANGE.set(id,L);return`<button class="bt" data-do="lstalle" data-id="${esc(id)}" aria-haspopup="menu">${ic('plus')}${n===1?'Add':`Add all ${n?nf(n)+' ':''}`.trim()} to playlist</button>`};
function lstTil(l,S){
  const har0=new Set(l.s.map(lstNk)),har=new Set(har0),nye=S.filter(x=>!har.has(lstNk(x))&&har.add(lstNk(x))),plass=LSTMAKS-l.s.length,forMange=nye.length-plass,der=S.filter(x=>har0.has(lstNk(x))).length;nye.length=Math.min(nye.length,plass);if(!nye.length)return say(l.s.length>=LSTMAKS?`${l.n} is full.`:S.length===1?`Already in ${l.n}.`:`They are all in ${l.n} already.`);
  // Både lstFyll og et sent navneoppslag kan endre gamle rader etter at lenken er lagt til.
  // Et navn som kom til en rad uten navn, blir stående når du angrer.
  const før=l.s.map(x=>x.slice()),at=l.at,angret=x=>{const g=gml.get(x);return g&&!(!g[0]&&x[0])?g:x};l.s=[...l.s,...nye];l.at=Date.now();lstFyll();lstLenker(true);if(nye.some(x=>!x[0]))lstNavnHent();const gml=new Map(l.s.slice(0,før.length).map((x,i)=>[x,før[i]])),lagt=new Set(nye);undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(q){q.s=q.s.some(x=>lagt.has(x))?q.s.filter(x=>!lagt.has(x)).map(angret):før;if(at===undefined)delete q.at;else q.at=at}};save();if(page==='musikk')draw();const også=(der===1?' 1 was already there.':der?' '+nf(der)+' were already there.':'')+(forMange>0?` The playlist is full now, so ${nf(forMange)} didn’t fit.`:'');say(`${nye.length===1&&nye[0][0]||fl(nye.length,'song')} added to ${l.n}.${også}`,true);if(S===lvgPaaVei)lvgTom();
}
// Listene, den du sist la noe i først.
const lstRekke=()=>[...(store.lister||[])].sort((a,b)=>(b.at||0)-(a.at||0));
function lstMeny(S){
  const r=trykket?.getBoundingClientRect?.();if(!S.length||venterPåFil())return;const ko=lstKo()?[['corner-down-right','Play next',()=>lstIKo(S,r,0)],['list','Add to queue',()=>lstIKo(S,r)],null]:[],L=lstRekke(),ny=['plus','New playlist',()=>lstNy(S)],V=S.length===1&&S[0][0]?lstHakeV(S[0]):L.map(l=>['music',l.n,()=>lstTil(l,S),{h:String(l.s.length)}]);
  // Med mange lister vises de ti siste, og resten finnes med søk, som i de andre lange menyene.
  if(V.length)menySok(V,[ny],r?.left??200,(r?.bottom??200)+6,'playlists',ko);else meny([...ko,ny],r?.left??200,(r?.bottom??200)+6);
  if(r&&trykket.closest?.('#lvgb'))$('smeny').style.top=Math.max(8,$('lvgb').getBoundingClientRect().top-$('smeny').offsetHeight-6)+'px';
  // Fra musikklinjen står den rett over linjen, så plusset og sangen synes.
  if(r&&trykket.closest?.('#slin'))$('smeny').style.top=Math.max(8,$('slin').getBoundingClientRect().top-$('smeny').offsetHeight-8)+'px';
  // Fra plusset til høyre i en rad henger menyen rett under det, og ikke ut over boksen ved siden av.
  if(r&&trykket.closest?.('.lstk')){const m=$('smeny');m.style.left=Math.max(8,r.right-m.offsetWidth)+'px'}
}
// En ny liste uten sanger er den MAYA kan fylle (lstlaget.js). Resten, og «Empty playlist», er bare navnet.
function lstNy(S=[],l=null,gaa=false){if(S.length||l||venterPåFil()||!llgApne())lstNyTom(S,l,gaa)}
function lstNyTom(S=[],l=null,gaa=false,navn=''){
  if(venterPåFil())return;skjema(l?'Rename playlist':'New playlist',`<label><input class="in" id="lstn" maxlength="60" autocomplete="off" placeholder="Name" aria-label="Name" required value="${esc(l?.n||'')}"></label>`,l?'Save':'Create',()=>{
    const n=$('lstn').value.trim();if(!n)return;$('dlg').close();if(l){l.n=n;save();draw();return document.querySelector('[data-do=lstmer]')?.focus({preventScroll:true})}
    const ny={id:Date.now().toString(36),n,s:[],at:Date.now()};store.lister=[...(store.lister||[]),ny];if(S.length)lstTil(ny,S);else save();if(page==='musikk'&&(gaa||!S.length))location.hash=lstAdr(ny).slice(1);else draw()});
  if(navn){$('lstn').value=navn;$('dlg').querySelector('form').requestSubmit()}
}
/* ---------- Lenkene ---------- */
// Lenkene til sangene i listene letes opp når de legges til, og det som ikke ble funnet, prøves igjen i ro. Lenkene ligger i sangko.js og glemmes ikke.
let lstLT=0;function lstLenker(straks=false){clearTimeout(lstLT);lstLT=setTimeout(()=>{lstLenker();if(!lstKan()||lstForan())return;if(!straks)lstSpurte.clear();lstNavnHent();const L=(store.lister||[]).flatMap(l=>l.s);if(L.length)desk.fs.writeFile('sanglister:',JSON.stringify(L.slice(-5000)),'utf8').catch(()=>{})},straks?1500:6e5)}
setTimeout(()=>lstLenker(true),2e4);
// Sangene i listen du ser på som ikke ble funnet noe sted. De får en knapp der du kan lime inn lenken selv.
let lstMgl=new Set,lstMglT=0,lstMglL='';async function lstSjekkL(l){
  if(!lstKan()||!l.s.length||lstMglL===l.id+l.s.length&&Date.now()<lstMglT)return;lstMglL=l.id+l.s.length;lstMglT=Date.now()+8e3;const S=l.s.slice();
  try{const I=JSON.parse(await desk.fs.readFile('sanglenker:'+JSON.stringify(S.map(x=>x.slice(0,3))),'utf8')),M=new Set(S.filter((_,i)=>I[i]==='').map(lstNk));if([...M].join('|')!==[...lstMgl].join('|')){lstMgl=M;if(lstHer()===l)soft()}}catch{}
}
// Limte du inn feil, kan lenken byttes, eller tømmes så MAYA leter selv igjen.
function lstLimInn(l,i){
  const x=l.s[i],før=x?.[4]||'';if(!x||venterPåFil())return;skjema(`Spotify link to ${esc(x[0])}`,`<label><input class="in" id="lsti" autocomplete="off" spellcheck="false" placeholder="Paste the song link from Spotify" aria-label="Song link from Spotify" ${før?`value="https://open.spotify.com/track/${før}"`:'required'}></label>`,'Save',()=>{
    const f=$('lsti'),v=f.value.trim(),m=/^(?:https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/|spotify:track:)([A-Za-z0-9]{22})(?:[?#].*)?$/.exec(v);if(v&&!m){f.setCustomValidity('This isn’t a link to a song on Spotify.');f.reportValidity();return}
    const sett=id=>{if(id)x[4]=id;else x.length=4;lstMgl.delete(lstNk(x));lstMglL='';desk.fs.writeFile('sanglenke:',JSON.stringify([x[0],x[1],id]),'utf8').catch(()=>{})};$('dlg').close();sett(m?.[1]||'');undone=()=>sett(før);save();draw();say(m?`The link to ${x[0]} is saved.`:`The link to ${x[0]} is removed.`,true)});
  $('lsti').oninput=()=>$('lsti').setCustomValidity('');$('lsti').select();
}
/* ---------- Sanger limt inn fra Spotify ---------- */
// Merker du sangene i en spilleliste i Spotify og kopierer dem, er utklippet én lenke per sang. Limer du dem inn i en liste, legges de til der, og ellers lages en ny liste.
const LSTSPOR=/(?:https?:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/|spotify:track:)([A-Za-z0-9]{22})(?![A-Za-z0-9])/g,lstLimt=t=>[...new Set([...String(t||'').matchAll(LSTSPOR)].map(m=>m[1]))];
let lstVindu=null;
// Navnene hentes av sangko.js, og kommer etter hvert. En rad uten navn er ['', '', '', 0, lenken].
// lstNvH er hvorfor det venter, og lstNvM er lenkene ingen kjente.
let lstNvT=0,lstLeter=false,lstNvH='',lstNvM=new Set,lstNvA=0;const lstSpurte=new Set;const lstUten=()=>[...new Set((store.lister||[]).flatMap(l=>l.s).filter(x=>!x[0]).map(x=>x[4]))].slice(0,5000);
const lstNvTekst=i=>lstNvM.has(i)?'Name not found. It comes when you play it':lstNvH==='spill'?'Paused while a game is open':lstNvH==='nett'?'No answer right now. Trying again soon':'Looking up the name…';
// To lenker kan være den samme sangen, for eksempel fra singelen og fra albumet. Det vises først når navnene er kjent. Den øverste blir stående.
// En liste som er sett på, ses på igjen først når den er en annen eller flere navn er kjent.
const LSTEN=new WeakMap;
function lstEn(L=store.lister||[]){
  if(lstDra)return 0;let bort=0;for(const l of L){const uten=l.s.reduce((n,x)=>n+!x[0],0);if(LSTEN.get(l.s)===uten+'|'+l.s.length)continue;const M=new Map,S=[];for(const x of l.s){const k=lstNk(x),q=M.get(k);if(!q){M.set(k,x);S.push(x);continue}if(x[4]&&!q[4])q[4]=x[4];q[2]||=x[2];q[3]||=x[3];bort++}if(S.length<l.s.length)l.s=S;LSTEN.set(l.s,S.reduce((n,x)=>n+!x[0],0)+'|'+S.length)}return bort;
}
// Sangene MAYA alt kjenner: spillelistene først, så én gang hver av dem du har hørt mest.
const lstKjente=()=>{const M=new Map,ta=(t,a,al,d)=>{const k=t&&a&&lstNk([t,a]);if(k&&!M.has(k))M.set(k,[t,a,al||'',d||0])},N=new Map;for(const l of store.lister||[])for(const x of l.s)ta(x[0],x[1],x[2],x[3]);for(const x of msAlle())N.set(x.ar,(N.get(x.ar)||0)+1);const L=(store.lytt||[]).filter(s=>s?.[0]).map(s=>[s,N.get(sjNokkel(s[1]))||0]).sort((x,y)=>y[1]-x[1]);for(const[s]of L)ta(s[0],s[1],s[3],s[2]);return[...M.values()].slice(0,8000)};
async function lstNavnHent(){
  clearTimeout(lstNvT);if(!lstKan())return;lstNvA=Date.now();if(lstEn()){dirty=true;if(page==='musikk')soft()}const st=store,I=lstUten(),h0=lstNvH,m0=lstNvM.size,før=lstLeter;if(!I.length){lstLeter=false;return}
  if(lstForan()){lstNvH='spill';lstNvT=setTimeout(lstNavnHent,1e4);if(h0!==lstNvH&&page==='musikk')soft();return}
  let o;try{o=JSON.parse(await desk.fs.readFile('sangnavn:'+JSON.stringify(I),'utf8'))}catch{lstNvT=setTimeout(lstNavnHent,3e4);return}if(st!==store)return;
  let ny=false;for(const l of store.lister||[])for(const x of l.s){const v=!x[0]&&o.N?.[x[4]];if(!v?.[0]||!v[1])continue;[x[0],x[1]]=[lyHel(v[0]),lyHel(v[1])];x[2]=lyHel(v[2]||'');x[3]=v[3]>0?+v[3]:0;ny=true}if(ny)lstHakeNy();
  if(ny){lstEn();lstFyll();dirty=true}lstLeter=!!o.gaar;lstNvH=o.h||'';lstNvM=new Set(o.M||[]);const U=lstUten().filter(i=>!lstSpurte.has(i)&&!lstNvM.has(i));if(U.length&&!lstForan()){for(const i of U)lstSpurte.add(i);if(await desk.fs.writeFile('sangnavn:',JSON.stringify({I:U,K:lstKjente()}),'utf8').catch(()=>false)===true){lstLeter=true;lstNvH=''}else for(const i of U)lstSpurte.delete(i)}
  if((ny||før!==lstLeter||h0!==lstNvH||m0!==lstNvM.size)&&page==='musikk')soft();clearTimeout(lstNvT);if(lstUten().some(i=>!lstNvM.has(i)))lstNvT=setTimeout(lstNavnHent,lstLeter&&!lstNvH?2500:1e4);
}
setTimeout(()=>lstNavnHent(),12e3);
// Før det ses listene på litt om gangen, så mange lister ikke gir et rykk.
setTimeout(async()=>{let t=performance.now(),bort=0;const st=store;if(lstKan())for(const l of[...(st?.lister||[])]){bort+=lstEn([l]);if(performance.now()-t>12){await new Promise(r=>setTimeout(r,20));t=performance.now();if(st!==store)break}}if(bort){dirty=true;if(page==='musikk')soft()}},9e3);
function lstLim(l,I,med=[]){
  const har=new Set(l?.s.map(x=>x[4]).filter(Boolean)),S=[...med,...I.filter(i=>!har.has(i)).map(i=>['','','',0,i])];if(!l)return lstNy(S,null,true);if(!S.length)return say(I.length===1?`Already in ${l.n}.`:`They are all in ${l.n} already.`);lstTil(l,S);
}
// Lenken til selve listen gir ikke sangene uten innlogging, så da vises de to trinnene. Innlimingen virker også her.
let lstVeiL=null;function lstVei(l){
  if(venterPåFil())return;lstVeiL=l;$('dlg').innerHTML=`<div class="f" id="lstvei"><h2>Songs from Spotify</h2><ol class="lsts"><li><span>Open the playlist in Spotify on this PC and press one of the songs</span></li><li><span>Press Ctrl + A, then Ctrl + C</span></li><li><span>Come back here and press Ctrl + V</span></li></ol><p class="er" role="alert" id="lstve"></p>${kryss}</div>`;if(!$('dlg').open)$('dlg').showModal();
}
document.addEventListener('paste',e=>{
  if(!lstKan()||page!=='musikk'||e.defaultPrevented)return;const t=e.clipboardData?.getData('text/plain')||'',I=lstLimt(t),liste=/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?playlist\/|spotify:playlist:)[A-Za-z0-9]{22}/.test(t),D=$('dlg'),vei=D.open&&!!$('lstvei'),vindu=D.open&&!!$('lstq')&&lstVindu;
  if(vei){e.preventDefault();if(!I.length){$('lstve').textContent=liste?'That is the link to the playlist. Copy the songs in it instead.':'There are no songs from Spotify in what you copied.';return}D.close();return lstLim(lstVeiL,I)}
  if(vindu){if(I.length){e.preventDefault();vindu(I)}else if(liste){e.preventDefault();const l=lstHer();D.close();lstVei(l)}return}
  if(D.open||$('smeny')||e.target.closest?.('input,textarea,select,[contenteditable]'))return;const l=lstHer();if(!l&&(muFane!=='mulister'||location.hash.startsWith('#musikk/')))return;
  if(!I.length&&!liste)return;e.preventDefault();if(venterPåFil())return;I.length?lstLim(l,I):lstVei(l)});
/* ---------- Avspillingen ---------- */
const lstDen=s=>s.t||'the song';
// Beskjeden når en sang startes: coveret, og en grønn linje til den spiller. Så står det Playing et øyeblikk.
const lstBesk=(t,x,l)=>TLK?.venter?0:say(t,false,'Undo',{s:x.t||'the song',b:x.a?omsl(x.a,x.al||x.t,'stor'):ic('music'),laster:l,...(l===2?{tid:2100}:{})});
const LSTORD={trykk:s=>`Spotify opened ${lstDen(s)}. Press Play there.`,ukjent:s=>s.n>1?'None of these songs were found on Spotify.':`${s.t||'The song'} wasn’t found on Spotify.`,nett:s=>`Couldn’t check ${lstDen(s)} right now. Try again in a moment.`,spill:()=>'Songs can’t be started while a game is in front.'};
// Tar det tid før sangen er i gang, står det hva MAYA venter på til den spiller, så det aldri ser ut som om trykket ikke ble tatt imot.
let lstVK='',lstVT=0;function lstVenter(s){const k=['finner','aapnet'].includes(s.s)?[s.id,s.i,s.t].join('\n'):'';if(k!==lstVK){lstVK=k;lstVT=Date.now()+4e3}if(!k||Date.now()<lstVT)return;lstVT=Date.now()+4500;say(s.s==='finner'?`Still looking for ${lstDen(s)} on Spotify…`:`Waiting for Spotify to start ${lstDen(s)}…`)}
// Flytter, legger til eller fjerner du sanger i lista som spiller, følger køen den nye rekkefølgen. lstSendt er lista slik køen har den.
let lstSendt=null;function lstEndret(){
  const l=LSTS.paa&&lstSendt&&store.lister?.find(l=>l.id===lstSendt.id);if(l&&l.s!==lstSendt.s){lstSendt.s=l.s;desk.fs.writeFile('sangkostyr:','liste '+JSON.stringify({id:l.id,L:l.s.map(x=>x.slice(0,5))}),'utf8').catch(()=>{})}
}
// Plassen i lista huskes i l.sto=[sang, artist, nummeret fra 0] mens den spiller, så Continue fortsetter der. Er lista ferdig, og MAYA spiller videre med sanger du liker, begynner den på toppen neste gang. Med shuffle er det ingen plass å fortsette fra.
let lstIdSist='';function lstStopp(s,før){
  // Mens Spotify starter den neste sangen, er lista alt borte fra svaret. Den som nettopp ble ferdig, huskes til den spiller.
  if(s.id)lstIdSist=s.id;else if(!s.paa)lstIdSist='';
  const l=s.paa&&!s.sh&&s.s==='spiller'&&store.lister?.find(l=>l.id===(s.id||før.id||lstIdSist));if(!l)return;if(!s.id)lstIdSist='';
  if(!s.id){if(l.sto&&l.s.length&&lstNk(l.sto)===lstNk(l.s.at(-1))&&!(LSTS.ko||[]).length&&s.i>=(s.egne??1e9)){delete l.sto;dirty=true}return}
  const x=l.s[s.i];if(!x?.[0]||s.t&&lstNk(x)!==lstNk([s.t,s.a])||l.sto&&l.sto[2]===s.i&&lstNk(l.sto)===lstNk(x))return;l.sto=[x[0],x[1],s.i];dirty=true;
}
// Hvor lista fortsetter, eller 0. Er sangen flyttet, følger plassen med, og er den tatt ut, begynner lista på toppen.
const lstHvor=l=>{if(!l.sto)return 0;const k=lstNk(l.sto),x=l.s[l.sto[2]];return x&&lstNk(x)===k?l.sto[2]:Math.max(0,l.s.findIndex(x=>lstNk(x)===k))};
// Lista du startet med Continue eller From the top. Der blir knappen stående mens den spiller, så ingenting flytter seg.
let lstTopp='';
// Et svar som var på vei da du trykket på noe nytt, gjelder det forrige, og brukes ikke.
async function lstSjekk(){
  clearTimeout(lstT);const nr=lstNr0;let s;try{s=JSON.parse(await desk.fs.readFile('sangko:','utf8'))}catch{return}if(nr!==lstNr0)return;const før=LSTS;LSTS=s;hjHusk(s);if(før.t===s.t)s.al??=før.al;if(s.s==='spiller'&&(før.s!=='spiller'||før.i!==s.i)&&lstUten().length)lstNavnHent();
  if(s.s==='aapnet'&&s.kald&&før.s!=='aapnet')say(`Opening Spotify, then ${lstDen(s)} starts…`);if(has(LSTORD,s.s))say(LSTORD[s.s](s));else if(s.s==='spiller'&&['finner','aapnet'].includes(før.s))lstBesk('Playing',{t:s.t||før.t,a:s.a||før.a,al:før.al},2);
  lstStopp(s,før);lstVenter(s);if(s.hopp&&s.hopp!==før.hopp)say(`${fl(s.hopp,'song')} skipped, not found on Spotify.`);if(s.nett&&s.nett!==før.nett)say(`Couldn’t check ${fl(s.nett,'song')} right now. The rest plays on.`);
  if(page==='musikk'&&(før.s!==s.s||før.i!==s.i||før.id!==s.id||lstNx(før)!==lstNx(s)))spOpp(før,soft);if(før.paa!==s.paa||før.sh!==s.sh||før.re!==s.re)lstLinje();kviTegn();lstEndret();if(lstGaar())lstT=setTimeout(lstSjekk,s.s==='spiller'?1500:250);
}
const lstGaar=()=>['finner','aapnet'].includes(LSTS.s)||LSTS.s==='spiller'&&(LSTS.paa??LSTS.n>1);
// Mens MAYA spiller en liste, gjelder shuffle, repeat, neste og forrige i musikklinjen den. Ellers går de til Spotify.
const lstKo=()=>LSTS.paa===true&&lstGaar(),lstLinje=()=>{if(MUS&&lstKo())Object.assign(MUS,lstOver(MUS));tegnStatus()},lstOver=m=>({sh:!!LSTS.sh,re:LSTS.re,k:[true,m.k[1],true,m.k[3],true,true]});
async function lstStyr(c,o){
  if(!lstKo())return false;lstNr0++;Object.assign(LSTS,o);if(o)lstLinje();else musBytt();try{const r=await desk.fs.writeFile('sangkostyr:',c,'utf8');clearTimeout(lstT);lstT=setTimeout(lstSjekk,150);if(r===false&&c==='neste')musTrykk('next')}catch{clearTimeout(lstT);lstT=setTimeout(lstSjekk,1500)}return true;
}
/* ---------- Køen ---------- */
// «Play next» legger sangen fremst og «Add to queue» bakerst, bare når MAYA har lista. Køen ligger i sangko.js og varer så lenge lista spiller. LSTS.ko er [id, sang, artist, album], og LSTS.nx er det som kommer fra lista etterpå. Er den femte verdien 1, er sangen flyttet opp fra lista, og går tilbake dit når den tas ut. Er den 0, følger lengden og lenken etter, for en sang uten navn finnes bare ved lenken.
const lstNx=s=>JSON.stringify([s.ko||[],s.nx||[]]);let lstQNr=0;
async function lstKoEndre(o,ko,nx=LSTS.nx){lstNr0++;LSTS={...LSTS,ko,nx};kviTegn();if(page==='musikk')draw();let r=false;try{r=await desk.fs.writeFile('sangkostyr:','ko '+JSON.stringify(o),'utf8')}catch{}clearTimeout(lstT);lstT=setTimeout(lstSjekk,150);return r!==false}
const lstKoInn=(N,i)=>{const ko=[...(LSTS.ko||[])];ko.splice(i??ko.length,0,...N.map(x=>[x.q,...x.s.slice(0,3),...(x.s[4]?[0,x.s[3]||0,x.s[4]]:[])]));return lstKoEndre({inn:N,...(i===undefined?{}:{i})},ko)},lstKoUt=Q=>lstKoEndre({ut:Q},(LSTS.ko||[]).filter(x=>!Q.includes(x[0])));
async function lstIKo(S,r,i){
  if(!lstKo())return say('Nothing is playing from MAYA any more.');if(lstForan())return say('The queue can’t be changed while a game is in front.');
  const b=r&&document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('li')?.querySelector('.omsl img'),fra=b?.getBoundingClientRect(),N=S.slice(0,200-(LSTS.ko||[]).length).map(x=>({q:'q'+Date.now().toString(36)+(lstQNr++).toString(36),s:x.slice(0,5)})),n=(LSTS.ko||[]).length;if(!N.length)return say('The queue is full.');
  // Lista kan ha tatt slutt akkurat nå. Da er ingenting lagt til.
  if(!await lstKoInn(N,i))return say('The queue just ended, so nothing was added.');undone=()=>{if(lstKo())lstKoUt(N.map(x=>x.q))};const x=S[0],nr=i===0||!n;say(N.length>1?fl(N.length,'song'):x[0]||'Song from Spotify',true,'Undo',{s:nr?N.length>1?'Play next':'Plays next':N.length>1?'Added to the queue':`Number ${n+1} in the queue`,b:x[1]?omsl(x[1],x[2]||x[0],'stor'):ic('music')});if(S===lvgPaaVei)lvgTom();
  const til=document.querySelector(`.spnx [data-kq="${N[0].q}"] .omsl`)?.getBoundingClientRect();if(b&&til?.width&&!glRolig())glReise(b,fra,til,{tid:420});
}
// Det som kommer, i panelet til sangen som spiller.
const lstKoRad=([t,a,al],k,q,bak='')=>`<li data-kq="${esc(k)}">${omsl(a,al||t)}<div>${t?sangL({t,a,al},true):'<b class="el">Song from Spotify</b>'}<small class="el">${artLenke(a)}</small></div>${q?`<button class="bt ikon" data-do="lstkobort" data-id="${q}" aria-label="Remove ${esc(t||'the song')} from the queue" title="Remove">${ic('x')}</button>`:''}${bak}</li>`;
function lstNeste(){
  if(!lstKo())return'';const ko=LSTS.ko||[],N=LSTS.nx||[],e=N[0]?.[3]?1:0,nx=N.filter(x=>!!x[3]===!!e).slice(0,Math.max(1,4-ko.length)),l=lstMed(LSTS.liste),rad=lstKoRad;
  if(!ko.length&&!nx.length)return'';
  return`<div class="spnx"><h3>Next</h3>${ko.length?`<ul>${ko.map(([q,...x])=>rad(x,q,q)).join('')}</ul>`:''}${nx.length&&(ko.length||e)?`<h4 class="el">${e?'Keep playing':l?'From '+esc(l.n):'After that'}</h4>`:''}${nx.length?`<ul>${nx.map(x=>rad(x,'n'+lstNk(x))).join('')}</ul>`:''}</div>`;
}
// Når lista er slutt og repeat er av, fortsetter det med sanger du liker: tilfeldig valgt, der de du hører mest på nå, kommer oftest. Ikke noe fra lista, og ikke det du nettopp hørte.
function lstLiker(S,n=60){
  if(store.lstetter===false)return[];const P=msAlle(),nå=Date.now(),V=new Map,nei=new Set(S.map(lstNk));for(const x of P.slice(-15))nei.add(x.ar+'\n'+likN(x.t));
  // x.i er det samme for alle avspillingene av en sang, så navnet slås opp én gang.
  const N=[];let dag='',vekt=0;for(const x of P){if(x.m<MSFULL||!x.t||!x.a||(N[x.i]??=nei.has(x.ar+'\n'+likN(x.t))))continue;if(x.k!==dag){dag=x.k;vekt=.15+Math.exp((new Date(x.k)-nå)/864e5/45)}const v=V.get(x.i)||V.set(x.i,{x,v:0,c:0}).get(x.i);v.x=x;v.c++;v.v+=vekt}
  let L=[...V.values()];if(L.filter(q=>q.c>1).length>=20)L=L.filter(q=>q.c>1);return L.map(q=>[q,Math.random()**(1/q.v)]).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([q])=>[q.x.t,q.x.a,q.x.al||'']);
}
// «Keep playing»: sangene du pleier å høre i samme stund som dem i lista, mest det du hører oftest sammen med dem. Aldri en du nesten alltid hopper over, og ikke det du nettopp hørte. Er det få av dem, fylles det på med sanger du liker (Mathias valgte A 2.1.2027, mu-videre).
function lstEtter(S){
  if(store.lstetter===false)return[];const H=lvHopp(),nei=new Set(msAlle().slice(-15).map(x=>x.ar+'\n'+likN(x.t))),gml=psH,V=psRegn({id:'etter',s:S}).filter(c=>c.n&&!H.has(c.k)&&!nei.has(c.k)).sort((a,b)=>b.n/Math.sqrt(b.c+3)-a.n/Math.sqrt(a.c+3)).slice(0,40);psH=gml;
  const L=V.map((c,i)=>[c,Math.random()**(1+i/8)]).sort((a,b)=>b[1]-a[1]).map(([c])=>[c.x.t,c.x.a,c.x.al||'']);if(L.length>=40)return L;const T=new Set(L.map(lstNk));return[...L,...lstLiker(S).filter(x=>!T.has(lstNk(x))&&!H.has(lstNk(x)))].slice(0,60);
}
// fritt: er shuffle på, kan den begynne hvor som helst i lista. Da vet ikke siden hvilken sang det blir før sangko.js svarer.
async function lstSpill(S,i=0,id='',fritt=false){
  if(!lstKan())return;if(lstForan())return say(LSTORD.spill());lstSendt=id?{id,s:S}:null;const egen=id&&store.lister?.find(l=>l.id===id);if(egen){egen.hoert=Date.now();dirty=true}const x=S[i],sh=!!MUS?.sh,re=MUS?.re||'None';try{lstNr0++;clearTimeout(lstT);const hvor=fritt&&sh&&S.length>1;LSTS={s:'finner',i:hvor?-1:i,n:S.length,id,t:hvor?'':x[0],a:x[1],al:x[2],sh,re};if(!fritt||!sh)lstBesk('Starting',{t:x[0],a:x[1],al:x[2]},1);soft();if(await desk.fs.writeFile('sangko:',JSON.stringify({L:S.map(x=>x.slice(0,5)),i,id,sh,re,fritt,etter:lstEtter(S)}),'utf8')===false){LSTS={s:'',i:-1};soft();say(LSTORD.spill())}else{clearTimeout(lstT);lstT=setTimeout(lstSjekk,150)}}catch(e){LSTS={s:'',i:-1};soft();say('Couldn’t start the song: '+grunn(e))}
}
const lstId=()=>{const b=trykket?.closest?.('[data-l]')?.dataset.l;return b&&lstMed(b)||lstSide()};
/* ---------- Sidene ---------- */
const lstBilde=(l,c='')=>{if(lbHar(l))return`<span class="lstb n1 ${c}"><span class="mqb" data-lstb="${esc(lbNk(l))}"></span></span>`;const M=[],N=new Set;for(const x of l.s){if(!x[0])continue;const k=sjNokkel(x[1])+'\n'+likN(x[2]||x[0]);if(!N.has(k)&&N.add(k))M.push(x);if(M.length===4)break}const V=M.length<4?M.slice(0,1):M;return`<span class="lstb n${V.length} ${c}">${V.length?V.map(x=>omsl(x[1],x[2]||x[0],'stor')).join(''):ic('music')}</span>`};
const lstUnder=l=>[fl(l.s.length,'song'),lstTid(l.s)].filter(Boolean).join(', ');
// Play på coveret til en liste. Den snurrer mens første sang finnes, og blir pause mens listen spiller.
const lstCov=l=>{if(!lstKan()||!l.s.length)return'';const g=LSTS.id===l.id&&lstGaar(),v=g&&['finner','aapnet'].includes(LSTS.s),p=g&&!v&&MUS?.s==='spiller',t=p?'Pause':'Play';return`<button class="lstp" data-do="${g&&!v&&LSTS.s==='spiller'?'lstpause':'lstspill'}" aria-label="${t} ${esc(l.n)}" title="${t}"${v?' aria-busy="true"':''}>${v?aySpinn:ic(p?'pause':'play')}</button>`};
// Resten av listene settes inn når du ruller, som artistene (abLegg). Hvor mange som er framme, huskes mens du er i Music.
const LSTFMER=48;let lstFVis=LSTFMER,lstFSe=null;const lstKort=l=>`<div data-l="${l.id}"><a href="${lstAdr(l)}">${lstBilde(l)}<b class="el">${esc(l.n)}</b><span class="m">${lstUnder(l)}</span></a>${lstCov(l)}</div>`;
function lstFEtter(){lstFSe?.disconnect();lstFSe=null;const e=$('lstmere');if(!e)return;const r=faRuller();lstFSe=new IntersectionObserver(E=>{if(E.some(x=>x.isIntersecting))lstFLegg()},{root:r===document.scrollingElement?null:r,rootMargin:'900px 0px'});lstFSe.observe(e)}
function lstFLegg(){const e=$('lstmere');if(!e)return;const L=lfAlle,N=L.slice(lstFVis,lstFVis+LSTFMER);lstFVis+=LSTFMER;document.querySelector('.lfl').insertAdjacentHTML('beforeend',N.map(lfVis).join(''));settAlbum();if(lstFVis>=L.length)e.remove();else{lstFSe?.unobserve(e);lstFSe?.observe(e)}}
function lstFane(){
  const L=lstRekke(),A=alFane();lstForhand([...alLister(),...L].filter(l=>l.s.length).map(l=>({t:l.s[0][0],a:l.s[0][1],al:l.s[0][2]})));const ny=`<span class="lstto">${L.length>1?lfVerktoy():''}${lstKan()?`<button class="bt" data-do="lstvei">From Spotify</button>`:''}<button class="bt bk" data-do="lstny">${ic('plus')}New playlist</button></span>`;
  if(!L.length)return`${A}<section>${tomSide('list','No playlists yet','',ny)}</section>`;
  queueMicrotask(lstFEtter);// Med mapper vises de fem sist brukte, til du søker, velger en annen rekkefølge eller trykker Show all.
  const D=mpMapper(),kort=L.length>MPSISTE&&mpAlle().length>0&&!mpAlleV&&!lfQ.trim()&&lfSort==='sist',U=kort?lfAlle=[...L].sort((a,b)=>mpBrukt(b)-mpBrukt(a)).slice(0,MPSISTE):lfUtvalg(),V=U.slice(0,lstFVis).map(lfVis).join('');return`${A}${D}<section class="lfs">${hdr(kort?'Last used':'Your playlists',lfQ.trim()?`${nf(U.length)} of ${fl(L.length,'playlist')}`:fl(L.length,'playlist'),ny)}${!U.length?tomSide('search','No playlists fit','','<button class="bt bk" data-do="lfnull">Show all</button>'):lfForm==='liste'?`<ol class="mql lfl">${V}</ol>`:`<div class="ara lstg lfl">${V}</div>`}${U.length>lstFVis?'<i id="lstmere"></i>':''}${kort?`<button class="bt mpsa" data-do="mpalle">Show all ${fl(L.length,'playlist')}</button>`:''}</section>`;
}
function listeside(l){
  if(Date.now()-lstNvA>3e4&&l.s.some(x=>!x[0]&&!lstNvM.has(x[4]))){lstNvA=Date.now();setTimeout(lstNavnHent)}lstFyll();lstTegnes();lstForhand(l.s.map(x=>({t:x[0],a:x[1],al:x[2]})));lstSjekkL(l);sangListe=sangMusNk();const gaar=LSTS.id===l.id&&lstGaar(),kan=lstKan(),før1=l.s.find(x=>x[1]),f=før1?artFarge(sjNokkel(før1[1])):'var(--acc)',UT=lvUtvalg(l),søk=UT.length<l.s.length||!!lvQ.trim(),vis=UT.slice(0,LSTVIS*msAntall),F=lvForslag(l);
  const sto=kan&&!MUS?.sh?lstHvor(l):0,topp=gaar?lstTopp===l.id&&!LSTS.sh:sto>0,under=esc(lstUnder(l))+(sto&&topp?`<span class="lstst">${gaar?'Playing':'Stopped at'} song ${nf(sto+1)}, ${esc(l.s[sto][0])}</span>`:''),kn=`<div class="albk lstkn">${l.s.length&&kan?`<button class="bt bk mutpl lstsp" data-do="${gaar?'lstpause':topp?'lstvidere':'lstspill'}">${gaar&&(LSTS.s!=='spiller'||MUS?.s!=='pause')?ic('pause')+'Pause':ic('play')+(topp?'Continue':'Play')}</button>${topp?`<button class="bt" data-do="lsttopp">${ic('skip-back')}From the top</button>`:''}`:''}<button class="bt" data-do="lstflere">${ic('plus')}Add songs</button><button class="bt ikon" data-do="lstmer" aria-label="More" title="More" aria-haspopup="menu">${ic('ellipsis')}</button></div>`;
  return[esc(l.n),'','',muTopp(f,lstBilde(l,'stor'),'Playlist',l.n,under,'','lsth',kn)+
    `<section>${l.s.length?`${lvLinje(F)}${lvFelt()}${lvHode(l)}${vis.length?'':`<p class="m lvi">No songs match.</p>`}<ol class="mql lstl">${vis.map(i=>{const x=l.s[i],s={t:x[0],a:x[1],al:x[2],id:x[4]},naa=x[0]&&MUS&&sangNaa(x[1],x[0]);return`<li data-lst="${i}" class="${naa?'lsnaa':''}">${søk?'<i class="lstd"></i>':`<button class="lstd" data-lstd="${i}" data-do="lstflytt" data-id="${i}" aria-label="Move ${esc(lstNavn(x,i))}" title="Drag to move">${ic('grip-vertical')}</button>`}${lstNr(s,naa&&MUS.s==='spiller'?'<span class="snnaa"><i></i><i></i><i></i></span>':i+1,i)}${omsl(x[1],x[2]||x[0])}<div${x[0]?'':' class="lsutn"'}>${x[0]?`${sangL(s,true)}<small>${artLenke(x[1])}</small>`:`<b class="el">${lstNavn(x,i)}</b><small>${lstNvTekst(x[4])}</small>`}</div>${lvMerke(F.get(i))}${kan&&x[0]&&(x[4]||lstMgl.has(lstNk(x)))?`<button class="bt lstmg ${x[4]?'har':''}" data-do="lstlenke" data-id="${i}" aria-label="${x[4]?'Change':'Add'} the Spotify link to ${esc(x[0])}" ${x[4]?'':'title="Not found on Spotify"'}>${x[4]?'Change':'Add'} link</button>`:''}<span class="m lstal el">${albL(x[1],x[2])}</span><span class="m sndt">${x[3]?musKlokke(x[3]):''}</span><button class="bt ikon lstx" data-do="lstbort" data-id="${i}" aria-label="Remove ${esc(lstNavn(x,i))}" title="Remove">${ic('x')}</button></li>`}).join('')}</ol>${msMer(vis.length,UT.length,LSTVIS)}`:tomSide('music','No songs yet','Copy songs in Spotify, and paste them here with Ctrl + V.')}</section>`+psDel(l)];
}
/* ---------- Hele lista i Spotify, så den går videre også mens du spiller ---------- */
// Ligger foreløpig utenfor menyen: lenken til en spilleliste starter den ikke. Prøvd mot ekte Spotify 28.12.2026, og da dukket Spotify opp i stedet. Play spiller derfor alltid sangene én og én.
function lstKoble(l){
  if(venterPåFil())return;skjema('Keep it playing in games',`<ol class="lsts"><li><span>Copy the songs</span><button type="button" class="bt" id="lstc">${ic('copy')}Copy ${fl(l.s.length,'song')}</button></li><li><span>Open ${l.sp?'the playlist in Spotify, empty it,':'a new, empty playlist in Spotify'} and press Ctrl + V in it</span></li><li><span>In Spotify, choose Share, then Copy link to playlist, and paste it here</span><input class="in" id="lsto" autocomplete="off" spellcheck="false" placeholder="https://open.spotify.com/playlist/…" aria-label="Link to the playlist" value="${l.sp?'https://open.spotify.com/playlist/'+l.sp:''}"></li></ol>`,'Save',()=>{
    const v=$('lsto').value.trim(),m=/^(?:https:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?playlist\/|spotify:playlist:)([A-Za-z0-9]{22})(?:\?.*)?$/.exec(v);if(v&&!m){$('lsto').setCustomValidity('This isn’t a link to a Spotify playlist.');$('lsto').reportValidity();return}
    if(m){l.sp=m[1];l.spn=kopiert||l.spn||lstMerke(l.s)}else{delete l.sp;delete l.spn}$('dlg').close();save();draw();say(m?`Play now starts ${l.n} in Spotify.`:'The link is removed.')});
  let kopiert='',bestilling=0;$('lsto').oninput=()=>$('lsto').setCustomValidity('');
  $('lstc').onclick=async e=>{
    const b=e.currentTarget,før=b.innerHTML,nr=++bestilling,S=l.s.map(x=>x.slice(0,3)),gjelder=()=>nr===bestilling&&b.isConnected&&$('dlg').open&&$('lstc')===b;
    b.disabled=true;let I=[],mangler=0;try{I=JSON.parse(await desk.fs.readFile('sanglenker:'+JSON.stringify(S),'utf8'));for(let i=0;i<S.length;i++){if(!gjelder())return;if(I[i]===null){b.textContent=`Finding ${i+1} of ${S.length}`;I[i]=await desk.fs.readFile('sanglenke:'+JSON.stringify(S[i]),'utf8')}if(!I[i])mangler++}
      if(!gjelder())return;if(S.length!==l.s.length||S.some((x,i)=>x.some((v,j)=>v!==l.s[i][j]))){b.innerHTML=før;return}
      const U=I.filter(Boolean).map(i=>'https://open.spotify.com/track/'+i);if(!U.length){b.textContent='None were found on Spotify';return}
      await navigator.clipboard.writeText(U.join('\n'));if(!gjelder())return;kopiert=lstMerke(S);b.innerHTML=`${ic('check')}Copied ${fl(U.length,'song')}${mangler?`, ${mangler} not found`:''}`}
    catch{if(gjelder())b.textContent='Couldn’t copy. Try again'}finally{if(nr===bestilling)b.disabled=false}};
}
/* ---------- Flytt en sang ---------- */
function lstFlytt(l,fra,til){if(til<0||til>=l.s.length||fra===til)return;const S=[...l.s];S.splice(til,0,...S.splice(fra,1));l.s=S;save();draw()}
// Fra menyen: markøren følger sangen ett hakk opp eller ned, og blir ellers på plassen den sto på.
const lstMenyFlytt=(l,i,til)=>{lstFlytt(l,i,til);const q=k=>document.querySelector(`[data-lstd="${k}"]`);(Math.abs(til-i)===1&&q(til)||q(i))?.focus({preventScroll:true})};
// Drar du en av flere valgte sanger, går alle samlet, i den rekkefølgen de står. Plassen er mellomrommet du slipper i.
function lstFlyttFlere(l,I,plass){
  const V=new Set(I),S=l.s.filter((_,i)=>!V.has(i));S.splice(plass-I.filter(i=>i<plass).length,0,...I.map(i=>l.s[i]));if(S.every((x,i)=>x===l.s[i]))return;const før=l.s;l.s=S;
  undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(q){/* Navnene kan ha kommet imens, så radene selv huskes. */const P=new Map(før.flatMap((x,i)=>[[x,i],[lstNk(x),i]])),p=x=>P.get(x)??P.get(lstNk(x))??1e9;q.s=[...q.s].sort((a,b)=>p(a)-p(b))}};save();draw();say(`${fl(I.length,'song')} moved.`,true);
}
// Plassene leses slik radene ligger i lista, ikke der de er skjøvet mens du drar.
const lstMaal=y=>{const o=document.querySelector('.lstl'),R=o?[...o.children]:[],t=R.length?o.getBoundingClientRect().top-R[0].offsetTop:0;let a=0,b=R.length;while(a<b){const m=a+b>>1;if(y<t+R[m].offsetTop+R[m].offsetHeight/2)b=m;else a=m+1}return{R,i:a,o,t}};
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-lstd]');if(!b||e.button||!lstHer()||venterPåFil())return;lstSist='';const I=lvgHer();lstDra={fra:+b.dataset.lstd,med:I.length>1&&I.includes(+b.dataset.lstd)?I:null,y:e.clientY,nå:e.clientY,i:null,id:e.pointerId};b.setPointerCapture(e.pointerId)});
// Sangen følger musa, og de andre gjør plass. Bare på skjermen: lista endres først når du slipper. Med mindre bevegelse viser en strek hvor den havner.
function lstMerkes(){
  const d=lstDra,{R,i,o,t}=lstMaal(d.nå),forst=d.i===null,nytt=d.o!==o,I=d.med||[d.fra];d.i=i;d.ro??=glRolig();
  if(d.ro)return R.forEach((r,j)=>{r.classList.toggle('dras',I.includes(j));r.classList.toggle('her',j===i);r.classList.toggle('sist',i===R.length&&j===i-1)});
  if(!R[d.fra])return;d.t0??=t;if(nytt){d.o=o;d.F=[];d.P=I.filter(k=>R[k]).map(k=>[R[k],k,R[k].offsetTop,R[k].offsetHeight]);d.H=add(d.P.map(p=>p[3]))}
  // Ble siden tegnet på nytt imens, står radene der de var, uten å gli dit en gang til.
  if(nytt&&!forst)o.classList.add('lstro');o.classList.add('lstgp');
  if(nytt||i!==d.pi){const V=new Map(d.P.map(p=>[p[1],p[3]]));let f=0;R.forEach((r,j)=>{if(V.has(j)){f+=V.get(j);return}const y=(j>=i?d.H:0)-f;if(y!==(d.F[j]||0)){r.style.translate=y?`0 ${y}px`:'';d.F[j]=y}});d.pi=i}
  // Flere valgte samler seg rundt den du holder i. Aldri utenfor lista, ellers blir siden lengre mens du drar.
  let y=d.P.find(p=>p[1]===d.fra)[2]+d.nå-d.y+d.t0-t;for(const p of d.P)if(p[1]<d.fra)y-=p[3];y=Math.max(R[0].offsetTop,Math.min(R[0].offsetTop+o.offsetHeight-d.H,y));
  d.P.forEach(([r,k,t,h],n)=>{const x=y-t;y+=h;r.style.translate=`0 ${x}px`;if(!nytt)return;r.classList.add('dras');if(d.P.length>1)r.classList.add(n?n<d.P.length-1?'lstmd':'lstsi':'lstfo');if(forst&&k!==d.fra)glSpill(r,[{translate:`0 ${Math.max(-innerHeight,Math.min(innerHeight,-x))}px`,composite:'add'},{translate:'0 0',composite:'add'}])});
  if(nytt&&!forst){o.getBoundingClientRect();o.classList.remove('lstro');try{R[d.fra].querySelector('.lstd').setPointerCapture(d.id)}catch{}}
}
// Kalles når lista tegnes: det du drar, og det som er på vei til plassen sin, fortsetter på de nye radene.
function lstTegnes(){
  if(lstDra&&lstDra.i!==null)queueMicrotask(()=>{if(lstDra&&lstDra.i!==null)lstMerkes()});
  const G=lstLandet.map(([x,e])=>[x,e,glGaar(e)]).filter(g=>g[2].length);lstLandet=[];if(G.length)queueMicrotask(()=>{const N=new Map(lstRadene());for(const[x,e,A]of G){const r=N.get(x);if(!r)continue;if(r!==e)glVidere(r,A);lstLandet.push([x,r])}});
}
const lstRadene=()=>{const S=lstHer()?.s||[];return[...document.querySelectorAll('.lstl>li')].map(r=>[S[+r.dataset.lst],r])};
// Det du slapp, legger seg på plass derfra det var, og en rad som ikke rakk fram, går resten av veien.
function lstLegg(M){
  const L=lstRadene().filter(([x])=>M.has(x)).map(([x,r])=>{const[y,d]=M.get(x);return[x,r,y-r.getBoundingClientRect().top,d,d&&getComputedStyle(r).boxShadow]}).filter(q=>q[3]||Math.abs(q[2])>1);
  for(const[,r,y,d,s]of L){const a={translate:`0 ${y}px`,composite:'add'},b={translate:'0 0',composite:'add'};if(d){const z={position:'relative',zIndex:3,borderRadius:'6px',...(r.matches('.lvgv')?{}:{background:'var(--card)'})};glSpill(r,[{...a,...z},{...b,...z}],{duration:240});glSpill(r,[{boxShadow:(s==='none'?'':s+',')+'0 8px 26px #0000002e'},{boxShadow:s==='none'?'0 0 0 #0000':s}],{duration:240})}else glSpill(r,[a,b])}
  lstLandet=L.map(([x,r])=>[x,r]);
}
// Nær kanten ruller listen av seg selv, fortere jo nærmere, men bare den veien du har dratt.
function lstKant(){
  const d=lstDra;if(!d||d.i===null)return;const b=$('main').getBoundingClientRect(),ned=d.nå-Math.min(b.bottom,innerHeight)+60,opp=b.top+60-d.nå,v=ned>0&&d.nå>d.y?ned:opp>0&&d.nå<d.y?-opp:0;if(v){$('main').scrollTop+=Math.sign(v)*Math.ceil(Math.min(60,Math.abs(v))/4);/* Med en gang, ellers henger sangen et bilde etter. */lstMerkes()}d.takt=requestAnimationFrame(lstKant);
}
document.addEventListener('pointermove',e=>{if(!lstDra)return;lstDra.nå=e.clientY;if(lstDra.i===null&&Math.abs(e.clientY-lstDra.y)<5)return;lstMerkes();if(!lstDra.takt)lstDra.takt=requestAnimationFrame(lstKant)});
// Ruller siden mens du holder en sang, står musa over en annen rad.
document.addEventListener('scroll',()=>{if(lstDra&&lstDra.i!==null)lstMerkes()},{capture:true,passive:true});
function lstSlipp(e){
  const d=lstDra,opp=e.type==='pointerup';if(!d){if(lstSist!=='')setTimeout(()=>lstSist='',0);return}lstDra=null;if(d.i===null)return;cancelAnimationFrame(d.takt);if(opp)d.i=lstMaal(e.clientY).i;
  const M=new Map;if(!d.ro)for(const[x,r]of lstRadene()){const b=r.getBoundingClientRect(),v=r.matches('.dras');if(x&&(v||b.bottom>0&&b.top<innerHeight))M.set(x,[b.top,v])}
  d.o?.classList.remove('lstgp','lstro');for(const r of document.querySelectorAll('.lstl>li')){r.classList.remove('dras','her','sist','lstfo','lstmd','lstsi');if(r.style.translate)r.style.translate=''}lstLandet=[];
  // Trykket som følger når du slipper, skal ikke åpne menyen. Etter Escape holder du fortsatt knappen nede.
  lstSist=d.fra;if(e.type!=='keydown')setTimeout(()=>lstSist='',0);const l=lstHer();if(l&&opp)d.med?lstFlyttFlere(l,d.med,d.i):lstFlytt(l,d.fra,d.i>d.fra?d.i-1:d.i);if(M.size&&!glRolig())lstLegg(M);
}
document.addEventListener('pointerup',lstSlipp);document.addEventListener('pointercancel',lstSlipp);
// Escape: sangen går tilbake dit den sto. På window, så det valgte ikke tømmes av det samme trykket.
addEventListener('keydown',e=>{if(e.key!=='Escape'||!lstDra||lstDra.i===null)return;e.preventDefault();e.stopImmediatePropagation();lstSlipp(e)},true);
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-lstd]'),l=b&&lstHer(),d={ArrowUp:-1,ArrowDown:1}[e.key];if(!l||!d||venterPåFil()||$('smeny'))return;e.preventDefault();const i=+b.dataset.lstd;if(i+d===LSTVIS*msAntall&&i+d<l.s.length)msAntall++;lstFlytt(l,i,i+d);document.querySelector(`[data-lstd="${Math.max(0,Math.min(l.s.length-1,i+d))}"]`)?.focus()});

const lstLes=t=>{try{const x=JSON.parse(t);return helSang(x)?lstRad({t:x[0],a:x[1],al:x[2]}):null}catch{return null}};
// Hele raden starter sangen. Navnet, artisten, albumet og knappene har sine egne trykk, og det teller ikke når du merker tekst eller slipper noe du dro.
let lstNed=null;const LSTEGET='a,button,input,label,[role=button]';document.addEventListener('pointerdown',e=>{lstNed=e.target},true);
document.addEventListener('click',e=>{const r=e.target.closest?.('.mql>li'),k=r?.querySelector('.lspk');if(!k||e.detail>1||e.target.closest(LSTEGET)||lstNed?.isConnected&&(lstNed.closest(LSTEGET)||!r.contains(lstNed))||getSelection()?.toString())return;k.click()});
// Sangen du trykket på, og listen den står i: den spilles først, og så resten nedover. Den samme sangen flere ganger tas med én gang.
function lstRundt(x){
  const b=trykket?.closest?.('.mql>li')?.querySelector('[data-do=lstsang]')||trykket?.closest?.('[data-do=lstsang]'),B=[...(b?.closest('.mql')?.querySelectorAll('[data-do=lstsang]')||[])],i=B.indexOf(b);if(i<0)return[[x]];
  const sett=new Set,ta=L=>L.map(e=>lstLes(e.dataset.id)).filter(s=>s&&!sett.has(lstNk(s))&&sett.add(lstNk(s))),ned=ta(B.slice(i)),opp=ta(B.slice(0,i));return ned.length?[[...opp,...ned],opp.length]:[[x]];
}
const LSTDO={lstkobort:q=>{const i=(LSTS.ko||[]).findIndex(x=>x[0]===q);if(i<0)return;const[,...s]=LSTS.ko[i],[fra,lengde,lenke]=s.splice(3);if(lenke)s.push(lengde,lenke);fra?lstKoEndre({ut:[q]},LSTS.ko.filter(x=>x[0]!==q),[s,...(LSTS.nx||[])]):lstKoUt([q]);undone=()=>{if(!lstKo())return;const K=LSTS.ko||[],n=Math.min(i,K.length);if(!fra)return lstKoInn([{q,s}],n);const N=LSTS.nx||[],j=N.findIndex(x=>lstNk(x)===lstNk(s));if(j>=0)lstKoEndre({flytt:j,til:n,ko:1,q,n:N[j][0]+'\n'+N[j][1]},[...K.slice(0,n),[q,...s,1],...K.slice(n)],N.filter((_,k)=>k!==j))};say(`${s[0]||'The song'} is out of the queue.`,true)},lstny:()=>lstNy(),lstvei:()=>lstVei(null),lstsang:t=>{const x=lstLes(t);if(trykket?.closest?.('.lsgaa')&&x&&lstGaaNaa({t:x[0],a:x[1]}))return MUSDO.muspause();if(x)lstSpill(...lstRundt(x))},lstpluss:t=>{const x=lstLes(t);if(x)lstMeny([x])},lstnaa:()=>{if(MUS?.t&&MUS.a)lstMeny([lstRad({t:lyRen(MUS.t),a:lyRen(MUS.a),al:lyRen(MUS.al),d:Math.round(MUS.d)||0})])},lstalle:id=>{const L=LSTMANGE.get(id);if(L)lstMeny(L().filter(x=>x.t&&x.a).map(lstRad))},
  lstspill:async()=>{const l=lstId();if(!l?.s.length)return;lstTopp='';if(lstForan())return say(LSTORD.spill());return lstSpill(l.s,0,l.id,true)},
  lstvidere:()=>{const l=lstHer(),i=l?lstHvor(l):0;if(!l?.s.length)return;lstTopp=l.id;return lstSpill(l.s,i,l.id)},lsttopp:()=>{const l=lstHer();if(!l?.s.length)return;lstTopp=l.id;return lstSpill(l.s,0,l.id)},
  lstfra:i=>{const l=lstSide();if(l?.s[+i])lstSpill(l.s,+i,l.id)},lstlenke:i=>{const l=lstHer();if(l)lstLimInn(l,+i)},lstpause:()=>{if(LSTS.s==='spiller'){MUSDO.muspause();return soft()}return desk.fs.writeFile('sangko:','','utf8').then(lstSjekk).catch(()=>{})},lstkopi:()=>{const l=lstHer();if(l)lstKoble(l)},lstflere:()=>{const l=lstHer();if(l)lstVelger(l)},
  lstmer:()=>{const l=lstHer(),r=trykket.getBoundingClientRect();if(l)meny([['copy','Paste from Spotify',()=>lstVei(l)],...lbPunkter(l),...mpPunkter(l,r.left,r.bottom+6),['pencil','Rename',()=>lstNy([],l)],['trash','Delete playlist',()=>{const i=store.lister.indexOf(l);if(i<0||venterPåFil())return;store.lister.splice(i,1);undone=()=>store.lister.splice(i,0,l);save();muFane='mulister';location.hash='musikk';draw();say(`${l.n} is deleted.`,true)}]],r.left,r.bottom+6)},
  lstflytt:i=>{const l=lstHer();if(!l||lstSist!=='')return;i=+i;const r=trykket.getBoundingClientRect();meny([...(i?[['arrow-up','Move up',()=>lstMenyFlytt(l,i,i-1)],['arrow-up','Move to the top',()=>lstMenyFlytt(l,i,0)]]:[]),...(i<l.s.length-1?[['arrow-down','Move down',()=>lstMenyFlytt(l,i,i+1)],['arrow-down','Move to the end',()=>lstMenyFlytt(l,i,l.s.length-1)]]:[])],r.left,r.bottom+6)},
  lstbort:i=>{const l=lstHer(),x=l?.s[+i];if(!x)return;l.s=l.s.filter((_,j)=>j!==+i);undone=()=>{const q=store.lister?.find(q=>q.id===l.id);if(q)q.s=[...q.s.slice(0,+i),x,...q.s.slice(+i)]};save();draw();say(`${lstNavn(x,+i)} is removed from ${l.n}.`,true)}};
