/* Sanglistene, omslagene, det store bildet av artisten og teksten til én sang. Settes inn foran start.js av build.py. */
// Hovedprogrammet henter fra MusicBrainz, Cover Art Archive, Wikimedia og LRCLIB, og lagrer alt utenom teksten på PC-en. Navnene sendes, aldri når du hørte på dem. Aldri mens du spiller.
// Samme navn uten «(Deluxe)», «- 2011 Remaster» og tegn. «(Taylor’s Version)» og «(Live)» er noe annet, og beholdes. Består navnet bare av tegn, brukes det som det er. Lik albnavn i core.js.
// Navnene går igjen i tusenvis av avspillinger, så svarene huskes.
// Samme navn uten «(Deluxe)», «Remastered» og gjestene: «(feat. …)», «(ft. …)», «feat. …» og «(with …)». Live, remiks og «Part 2» er egne. «ft.» kan også være fot («6 ft. Under») og Fort («Ft. Worth»), og da blir det stående. Game Market husker sanger på dette navnet, så regelen kan ikke endres etter at artister og sanger har fått pris.
const LIKN=new Map,likN=s=>{const h=LIKN.get(s);if(h!==undefined)return h;if(LIKN.size>4e4)LIKN.clear();const v=likNy(s);LIKN.set(s,v);return v},likNy=s=>{const t=String(s||'').normalize('NFKD').toLowerCase().trim(),k=t.replace(/[([][^)\]]*(deluxe|bonus|remaster|expanded|edition)[^)\]]*[)\]]|[([]\s*(feat|ft|featuring|with)\b[^)\]]*[)\]]|\s([-–]\s)?(feat\.|featuring|(?<!^\d+\s)ft\.(?!\s(worth|lauderdale|knox|myers|bragg|benning|sumter)\b)(?!(?<=\b(to|in|from|at|near|of|leaving|outside)\sft\.)\s(wayne|collins|smith|hood|lee)\b)(?!(?<=\d\sft\.)\s(under|above|below|over|deep|down|tall|high|long|wide|away|apart|from|of)\b))\s((?!\s[-–]\s)[^()[\]])+|(\s[-–]|:)\s(deluxe|[^-–:]*\b(remaster|edition)|single$|ep$).*$/g,'').trim();return k.replace(/[^\p{L}\p{N}]+/gu,'')||k||t};
// ALBUM={artisten og albumet: {n, d: utgitt, T: [[sang, sekunder]], b: omslag, i: ferdig Image}}, {} når det ikke finnes, og null når det ikke er hentet ennå.
const ALBUM=new Map,ALBKO=[],albKey=(a,al)=>sjNokkel(a)+'\n'+likN(al),albInfo=(a,al)=>al&&ALBUM.get(albKey(a,al))||null;let albGang=false,albVent=0,albPause=0,albLedig=false;const ALBFEIL=new Map;const albVekk=()=>{if(albLedig){albLedig=false;albVent=0}};
const albMed=(ar,lik)=>{for(const[k,x]of ALBUM)if(x?.T&&k.startsWith(ar+'\n')&&x.T.some(q=>likN(q[0])===lik))return x.n;return''};
// Omslaget settes inn etterpå av settAlbum. Til det er her, og når det ikke finnes, står lydbølgen til artisten.
const omsl=(a,al,c='')=>msBolge(sjNokkel(a)+(c==='plate'?al:''),c).replace(/--f:[^"]+/,'--f:'+artFarge(sjNokkel(a))).replace('<span ',a&&al?`<span data-omsl="${esc(a+'\n'+al)}" `:'<span ');
async function albLes(a,al,lager){
  const id=artId(sjNokkel(a)),k=albKey(a,al);if(!id)return false;const S=lager?[]:[...new Set(msAlle().filter(x=>x.al&&x.ar===sjNokkel(a)&&likN(x.al)===likN(al)).map(x=>x.t))].slice(0,8);
  const r=JSON.parse(await desk.fs.readFile('album:'+[id+(lager?'|lager':''),al,...S].map(x=>x.replace(/[\r\n]+/g,' ')).join('\n'),'utf8')||'null');if(!r)return false;
  const T=Array.isArray(r.T)?r.T.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&x[0]).map(x=>[x[0],+x[1]>0?+x[1]:0]):[],x=T.length?{n:String(r.n||al),d:/^\d{4}/.test(r.d)?r.d:'',T,...(r.u?{u:1}:{})}:{};
  if(/^data:image\/jpeg;base64,/.test(r.b)){const i=new Image;await new Promise(ja=>{i.onload=i.onerror=ja;i.src=r.b});if(i.naturalWidth)x.i=i}ALBUM.set(k,x);bildeSnart();return x;
}
const albNy=()=>{if(page==='musikk'&&['album','song'].includes(muAdr().hva)||page==='musikk'&&arFane!=='s'&&msArtist())soft()};
// Omslagene Windows viste mens sangen spilte. KOPI={artisten og albumet: ferdig Image}, og null når det ikke finnes.
const KOPI=new Map,omsSett=(e,b)=>{const i=new Image;i.src=b.src;i.alt='';i.draggable=false;e.classList.add('mqf2','omsl');e.replaceChildren(i);delete e.dataset.omsl;return i};
async function kopiLes(a,al){const k=albKey(a,al);KOPI.set(k,null);const b=await desk.fs.readFile('omslagkopi:'+a+'\n'+al);if(!/^data:image\/jpeg;base64,/.test(b))return;const i=new Image;i.src=b;await i.decode();KOPI.set(k,i);bildeSnart()}
// Kalles når bildet av sangen som spiller, er her. Albumet er kjent fra målingen, og kommer ofte litt etter. Oppgir ikke appen noe album, ligger omslaget under navnet på sangen.
async function kopiTa(){
  if(!own||demo||!lyPaa()||!MUS?.nr||!MUS.bilde?.naturalWidth)return;const t=lyRen(MUS.t),a=lyRen(MUS.a),nr=MUS.nr,al=store.lytt?.findLast(s=>s[0]===t&&s[1]===a)?.[3]||lyRen(MUS.al)||t;if(!t||!a)return;if(KOPI.get(albKey(a,al)))return omsRad(t,a,al);
  try{if(await desk.fs.writeFile('omslagkopi:',[a,al,nr].join('\n'),'utf8')==='ok'){await kopiLes(a,al);omsRad(t,a,al)}}catch{}
}
// En sang du fant med «Find more songs», kan ha et kortere albumnavn enn Spotify bruker («Armageddon» og «Armageddon - The 1st Album»). Mangler raden cover, får den albumet Spotify oppgir, og dermed coveret.
const omsHar=(a,al)=>{const k=albKey(a,al);return!!(KOPI.get(k)||ALBUM.get(k)?.i||mbBilde('b|'+k))};
function omsRad(t,a,al){
  const k=lstNk([t,a]),lt=likN(t);let ny=false;if(!KOPI.get(albKey(a,al)))return;
  for(const l of store.lister||[])for(const x of l.s)if(x[0]&&likN(x[0])===lt&&lstNk(x)===k&&likN(x[2]||x[0])!==likN(al)&&KOPI.get(albKey(x[1],x[2]||x[0]))!==undefined&&!omsHar(x[1],x[2]||x[0])){x[2]=al;ny=true}
  if(ny){dirty=true;if(page==='musikk')soft()}
}
// Cover til sanger i spillelistene som aldri er spilt her. Bare for det du ser på, og én sang om gangen. Først det som ligger på PC-en, så MusicBrainz og Cover Art Archive.
// Radene i store.lytt med samme sang, så ikke hele listen må letes gjennom for hver rad uten cover.
let omsH=[];const omsHort=x=>{const S=store.lytt||[];if(omsH[0]!==S||omsH[1]>S.length)omsH=[S,0,new Map];for(;omsH[1]<S.length;omsH[1]++){const s=S[omsH[1]];if(!s?.[0])continue;const k=lstNk(s),L=omsH[2].get(k);if(L)L.push(omsH[1]);else omsH[2].set(k,[omsH[1]])}return(omsH[2].get(lstNk(x))||[]).map(i=>S[i])};
const omsLett=new Set,OMSFEIL=new Map;let omsGang=false,omsVent=0,omsPause=0;
async function omsLet(){
  if(omsGang||page!=='musikk'||!own||demo||!loaded||!lyPaa()||playing()||roBorte()||iVente(omsVent,3e5)||['finner','aapnet'].includes(LSTS.s))return;const l=lstSide(),S=l?l.s.slice(0,LSTVIS*msAntall):[...alLister(),...lfAlle.slice(0,lstFVis)].flatMap(l=>l.s.slice(0,8));omsGang=true;let nå='';
  try{for(const x of S){
    if(!x[0]||!x[1])continue;const a=x[1],al=x[2]||x[0],k=albKey(a,al);if(omsLett.has(k)||omsHar(a,al)||koVenter(OMSFEIL,k))continue;nå=k;if(KOPI.get(k)===undefined)await kopiLes(a,al);if(omsHar(a,al))continue;
    const h=omsHort(x).find(s=>s?.[3]&&likN(s[3])!==likN(al)&&lstNk(s)===lstNk(x));if(h){if(KOPI.get(albKey(h[1],h[3]))===undefined)await kopiLes(h[1],h[3]);omsRad(h[0],h[1],h[3]);if(x[2]===h[3])continue}
    if(x[2]&&!ALBUM.get(k)&&artId(sjNokkel(a)))await albLes(a,al,true);if(omsHar(a,al)){settAlbum();continue}
    if(playing())return;const b=await desk.fs.readFile('sangomslag:'+[a,al,x[0]].join('\n'),'utf8');omsLett.add(k);OMSFEIL.delete(k);omsPause=0;if(b)await kopiLes(a,al);return}
  }catch{/* Den som feilet, venter for seg, så de andre i lista får sitt cover. */if(!playing()&&nå)koFeil(OMSFEIL,nå);omsVent=Date.now()+(playing()?0:Math.min(3e5,nettPause(omsPause++)))}finally{omsGang=false}
}
setInterval(omsLet,1500);
// Med en gang en ny sang er her, så raden i listen får coveret samtidig med linjen nederst, og ellers av og til, for det som blir kjent senere.
const omsStraks=()=>{if(lstFyll()&&lstHer())soft();if(!roBorte()&&!playing())kopiTa()};setInterval(omsStraks,15e3);
const albFra=(a,al,k)=>{ALBUM.set(k,null);return albLes(a,al,true).catch(()=>null).then(x=>{if(x)albNy();if(x&&!x.u)return;albVekk();ALBKO.some(q=>albKey(...q)===k)||ALBKO.push([a,al])}).catch(()=>{})};
function settAlbum(sent=false){const N=[];lbSett();
  for(const e of document.querySelectorAll('[data-omsl]')){const[a,al]=e.dataset.omsl.split('\n'),k=albKey(a,al),eg=mbBilde('b|'+k);if(eg!==undefined){if(eg){mbInn(e,eg);delete e.dataset.omsl}continue}if(!own||demo)continue;const b=KOPI.get(k);if(b){N.push(omsSett(e,b));continue}if(b===undefined)kopiLes(a,al).catch(()=>{});if(!artId(sjNokkel(a)))continue;
    if(!ALBUM.has(k)){albFra(a,al,k);continue}
    const x=ALBUM.get(k);if(x?.i)N.push(omsSett(e,x.i))}
  if(sent)bildeInn(N);
}
// Først det du ser på nå, så det du har hørt mest på. Ett om gangen.
function albNeste(){
  for(let i;(i=ALBKO.findIndex(q=>!koVenter(ALBFEIL,albKey(...q))))>=0;){const q=ALBKO.splice(i,1)[0];const x=ALBUM.get(albKey(...q));if(!x||x.u)return q}
  for(const[k,r]of[...msAlbum(msAlle())].filter(x=>x[1].ar).sort((a,b)=>b[1].m-a[1].m).slice(0,300))if(!ALBUM.has(k)&&artId(r.ar)&&!koVenter(ALBFEIL,k))return[r.a,r.al];
}
async function hentAlbum(q){
  if(albGang||!own||demo||!loaded||!lyPaa()||playing()||!store.lytt?.length||iVente(albVent,3e5))return;q||=albNeste();if(!q){albVent=Date.now()+6e4;albLedig=true;return}albLedig=false;const k=albKey(...q);albGang=true;if(!ALBUM.has(k))ALBUM.set(k,null);
  try{const f=await albLes(...q,true);if(!f||f.u){await albLes(...q);albVent=Date.now()+3e3}ALBFEIL.delete(k);albPause=0;albNy()}catch{if(!ALBUM.get(k)?.T)ALBUM.delete(k);if(!playing())koFeil(ALBFEIL,k);albVent=Date.now()+(playing()?0:Math.min(3e5,nettPause(albPause++)));albNy()}finally{albGang=false}
}
// Linjen under overskriften når sanglisten mangler. Siden som er åpen, går foran i køen.
function albStatus(a,al){
  const k=albKey(a,al),x=ALBUM.get(k),ar=sjNokkel(a);if(x||!own||demo||!lyPaa())return'';
  if(!artId(ar))return sjTrengs(ar,Date.now())?'Finding the full list':'';
  if(koVenter(ALBFEIL,k))return'MusicBrainz didn’t answer. MAYA tries again later';const i=ALBKO.findIndex(q=>albKey(...q)===k);if(i>0)ALBKO.unshift(...ALBKO.splice(i,1));if(!albGang&&i<0&&!ALBUM.has(k))queueMicrotask(()=>{albVekk();hentAlbum([a,al])});return'Finding the full list';
}
/* ---------- Det store bildet av artisten ---------- */
// Hentes bare når siden er åpen. Til det er her, vises det lille. Bare de fire siste beholdes i minnet.
const FOTO=new Map;
function artFoto(ar){
  const eg=mbBilde('a|'+ar);if(eg===null)return null;if(eg)return{b:eg.src,id:'eget',m:[eg.naturalWidth,eg.naturalHeight]};
  const x=artInfo(ar),id=artId(ar);if(!x?.i)return null;
  if(!FOTO.has(id)&&own&&!demo&&!playing()){FOTO.set(id,'');if(FOTO.size>4)FOTO.delete(FOTO.keys().next().value);desk.fs.readFile('artistfoto:'+id,'utf8').then(async b=>{if(!/^data:image\/jpeg;base64,/.test(b))return;const i=new Image;i.src=b;await i.decode();if(!FOTO.has(id))return;b=FOTO.set(id,{b,m:[i.naturalWidth,i.naturalHeight]}).get(id);for(const e of document.querySelectorAll(`.arbn img[data-foto="${id}"]`)){e.src=b.b;Object.assign(e.closest('.arbn').dataset,{m:b.m.join(),n:arbN(ar,{...b,id})})}arbPass()}).catch(()=>setTimeout(()=>{if(FOTO.get(id)==='')FOTO.delete(id);if(page==='musikk'&&artId(sjNokkel(msArtist()))===id)soft()},6e4))}
  return{...FOTO.get(id)||{b:x.i.src,m:[x.i.naturalWidth,x.i.naturalHeight]},id};
}
/* ---------- Teksten til sangen siden handler om ---------- */
// Hentes når fanen er åpen, og ligger bare i minnet til du går videre. Spilles sangen nå, følger linjene med. SANGX={k, h: 'henter'|'klar'|'ingen'|'feil', L, R, instr}.
let SANGX=null,sangFri=false,sangT=0,sangI=-2,sangY=0;
const sangGlem=()=>{SANGX=null;sangFri=false;sangI=-2;sangY=0;clearTimeout(sangT)};
async function sangHent(a,t,d){
  const x=SANGX={k:t+'\n'+a,h:'henter',fra:Date.now(),L:[],R:[]};setTimeout(()=>{if(x.h==='henter')vis()},TEKSTVENT+1);
  const vis=()=>{if(SANGX!==x||page!=='musikk')return;if(sipI())return setTimeout(vis,Math.max(30,sipBeveger-Date.now()+30));soft()};
  try{const v=await desk.fs.readFile('sangtekst:'+[t,a,Math.round(d)||''].map(x=>String(x).replace(/[\r\n]+/g,' ')).join('\n'),'utf8'),o=v?JSON.parse(v):null;if(SANGX!==x)return;if(!o){SANGX=null;return}x.L=lesLrc(o.synk);x.R=x.L.length?[]:String(o.tekst||'').split(/\r?\n/).map(q=>q.trim());if(!x.R.some(Boolean))x.R=[];x.instr=!!o.instr;x.h=x.L.length||x.R.length||x.instr?'klar':'ingen'}
  catch{if(SANGX===x)x.h='feil'}vis(); // mens panelet glir, tegnes ikke siden, så da vises teksten rett etterpå
}
function sangTekst(a,t,d,nå){
  if(!own||demo)return lyrTom('mic-vocal','Lyrics','The words show up here in the app.');if(SANGX?.k!==t+'\n'+a){if(playing())return lyrTom('gamepad-2','Lyrics wait until you are done playing','MAYA fetches nothing while a game is open.');sangHent(a,t,d)}
  const x=SANGX;if(x.h==='henter')return lyrVent(x.fra);if(x.h==='feil')return lyrTom('wifi-off','No contact right now','','<button class="bt" data-do="sangigjen">Try again</button>');
  if(x.h==='ingen')return lyrTom('search','No lyrics for this song','They may show up later.');if(x.instr&&!x.L.length&&!x.R.length)return lyrTom('music','Just music','This one has no words.');
  const med=nå&&x.L.length>0,kilde=`<p class="m snk"><span data-tip="MAYA sends the song and the artist to lrclib.net\nThe lyrics are never saved, only which words are in the songs you play, so you can search for a line">Lyrics from LRCLIB. They are never saved.</span></p>`;
  return`<div class="snlt ${med?'med':''}" ${med?'tabindex="0" role="region" aria-label="Lyrics"':''}>${(x.L.length?x.L.map(q=>q[1]):x.R).map(l=>`<p>${l?esc(l):med?LYRPAUSE:'&nbsp;'}</p>`).join('')}</div>${med?'<button class="bt bk snfo" data-do="sangfolg" hidden>Back to the song</button>':''}${kilde}`;
}
// Neste linje venter akkurat så lenge som den skal, men aldri over et halvt sekund, som i lyrics.js.
function sangTakt(straks=false){
  clearTimeout(sangT);const e=document.querySelector('.snlt.med'),L=SANGX?.L;if(!e||!MUS||!L?.length)return;const nå=musTid(),i=linjeNaa(L,nå);
  e.toggleAttribute('data-fri',sangFri);if(i!==sangI||straks){const første=sangI===-2||straks&&sangI!==i;sangI=i;lyrFokus(e,i,første,sangFri?0:.32)}if(i>=0)lyrPause(e.children[i],L[i][0],L[i+1]?.[0]??MUS.d,nå);
  const b=document.querySelector('.snfo');if(b)b.hidden=!sangFri;const n=L[i+1]?.[0];sangT=setTimeout(sangTakt,MUS.s==='spiller'&&n?Math.max(30,Math.min(500,(n-nå)*1e3+15)):500);
}
// Etter hver tegning: linjen står der den var, uten å rulle fra toppen.
function sangEtter(){const e=document.querySelector('.snlt.med');if(!e){clearTimeout(sangT);return}const y=sangY;sangI=-2;if(sangFri)e.scrollTop=y;sangTakt()}
// Begynner eller stopper sangen på siden, tegnes toppen på nytt.
let sangListe='';
const sangSjekk=()=>{if(page!=='musikk')return;const q=muAdr();if(!q.a&&(lstSide()?!lstKo():sgHer()||['musang','muart','mualb','muhist','muover'].includes(muFane))&&sangListe!==sangMusNk())return soft();if(q.a&&!q.hva&&artSpilte!==artNaa(sjNokkel(q.a)))return soft();if(q.hva==='song'&&(sangNaa(q.a,q.n)!==sangSpilte||sangSpilte))soft()};
for(const t of['wheel','touchmove'])document.addEventListener(t,e=>{const s=e.target.closest?.('.snlt.med');if(s&&!sangFri){sangFri=true;s.scrollTo({top:s.scrollTop,behavior:'instant'});sangTakt()}},{passive:true});
document.addEventListener('keydown',e=>{if(e.target.matches?.('.snlt.med')&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(e.key)&&!sangFri){sangFri=true;sangTakt()}});
document.addEventListener('scroll',e=>{if(sangFri&&e.target.matches?.('.snlt.med'))sangY=e.target.scrollTop},true);
