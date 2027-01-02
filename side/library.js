/* Library: siden, raden på Overview og valgene i Settings. */
let STIER=[],VINDU=new Set,bvalg='inst',bsort='sist',alleBib=false,sfane='';try{sfane=localStorage.getItem('altmulig-spillfane')||'';const[a,b]=(localStorage.getItem('altmulig-bibvalg')||'').split(' ');if(has(BIBSORT,b||''))bsort=b}catch{}
const START=new Map; // spillet du trykket Play på, og når
const bibHusk=(k,v)=>{if(k==='bsort')bsort=has(BIBSORT,v)?v:'sist';else bvalg=v;try{localStorage.setItem('altmulig-bibvalg',bvalg+' '+bsort)}catch{}};
const synlige=()=>{const S=new Set((store.skjulte||[]).map(likt));return bibliotek().filter(x=>!navnene(x).some(n=>S.has(n)))};
const spillFane=()=>['bib','ko','tid'].includes(sfane)?sfane:BIB.length?'bib':'tid';
const spillFaner=()=>sideFaner('Games','sfane',spillFane(),UNDER.spill.L());
// Programfilen til spillet: den som er målt, ellers en Windows kjenner fra før i samme mappe.
// Spill med juksevern lar ikke Windows si hvor programfilen ligger. Da brukes navnet på prosessen, og mappen HoYoPlay oppgir.
// Veien til et spill er den samme gjennom hele tegningen, og regnes ut én gang i hver (bibBuf i ko.js).
let prosKart=null,stiLiten=[null];const prosNavn=n=>{if(!prosKart){prosKart=new Map;for(const k in GAMES){const l=likt(GAMES[k]);prosKart.has(l)?prosKart.get(l).push(k):prosKart.set(l,[k])}}return prosKart.get(likt(n))||[]};
const prosess=x=>store.apps[x.m]?.f||(L=>L.find(k=>VINDU.has(k))||L[0])(prosNavn(x.n))||'';
const stierSmaa=()=>stiLiten[0]===STIER?stiLiten[1]:(stiLiten=[STIER,STIER.map(p=>p.toLowerCase())])[1];
const spillSti=x=>{const M=bibBuf&&(bibBuf.STI||=new Map);if(M?.has(x))return M.get(x);const p=spillStiLag(x);M?.set(x,p);return p};
// Spillene med en kjent programfil, slått opp på navnet. Å gå gjennom alle programmene for hvert spill tok 90 ms med 1000 spill. Står flere av navnene der, gjelder det som kom først.
const stiNavn=N=>{let M=bibBuf?.STN;if(!M){M=new Map;let i=0;for(const n of Object.keys(store.apps))if(store.apps[n]?.p&&!M.has(likt(n))&&catOf(n)==='Spill')M.set(likt(n),[i++,store.apps[n].p]);if(bibBuf)bibBuf.STN=M}let f;for(const n of N){const r=M.get(n);if(r&&(!f||r[0]<f[0]))f=r}return f?f[1]:''};
const spillStiLag=x=>store.apps[x.m]?.p||(has(store.apps,x.n)&&store.apps[x.n].p)||stiNavn(navnene(x))||x.v?.d&&(d=>STIER.find((p,i)=>stierSmaa()[i].startsWith(d)&&!/unins|crash|setup|install|launcher|helper|report/i.test(p.split('\\').pop())))(x.v.d.toLowerCase().replace(/\\+$/,'')+'\\')||(p=>p&&x.k.map(e=>e.b==='HoYoPlay'&&e.d?e.d.replace(/\\+$/,'')+'\\'+p+'.exe':'').find(Boolean))(prosess(x))||'';
const spillIko=(x,c='')=>ico(x.m||x.n,c,spillSti(x),true);
const egetBilde=x=>valgtFor(store.bilder,x);
// Spillet på Steam, også når det ikke er installert: da kjennes det igjen på navnet blant spillene du eier.
const steamPaa=x=>{const s=x.k.find(e=>e.b==='Steam'&&e.s!=='borte');if(s||!EIDID.size||x.k.some(e=>e.b&&e.b!=='Steam'))return s;const n=navnene(x).find(n=>EIDID.has(n));return n&&{id:EIDID.get(n)}};
// Steam har bare bildene av spillene du har sett på der, liggende på PC-en. Mangler det, hentes det fra butikken, men aldri mens du spiller. BTOM er dem som ikke finnes noe sted.
const BTOM=new Set;
function steamBildet(k,id,slag=''){return bilde(k,async()=>{
  const senere=()=>{BTOM.add(k);setTimeout(()=>{BIL.delete(k);BTOM.delete(k)},18e5);return''};
  try{const u=await desk.fs.readFile(`steambilde:${id}${slag}`);if(u)return u;if(!/^\d{1,10}$/.test(id))return senere();if(playing()){setTimeout(()=>BIL.delete(k),6e4);return''}return await desk.fs.readFile(`varebilde:${id}${slag}`)||senere()}catch{return senere()}})}
// Et spill i nettleseren har en tegning vi har laget selv (side/nettbilder), aldri noe fra spillet. Ditt eget bilde går foran, og mens det hentes, vises ikke tegningen.
function nettBilde(x,eget=egetBilde(x),form='l'){
  if(x.sa||!nettSp(x.n)||!has(NETTBILDER,nettNavn(x.n)))return;const u=NETTBILDER[nettNavn(x.n)][form];return eget&&BVENT.has('eget:'+eget)?null:bilde(`nett:${nettNavn(x.n)}/${form}`,async()=>u);
}
function spillBilde(x){
  if(!own||skjultX(x))return null;const e=egetBilde(x);if(e){const i=bilde('eget:'+e,()=>desk.fs.readFile(`${DIR}/${e}`,'utf8'));if(i)return i}
  const nb=nettBilde(x,e);if(nb!==undefined)return nb;
  if(x.sa)return bilde('vare:'+x.sa,()=>desk.fs.readFile('varebilde:'+x.sa),1);const ulest=bilUlest,s=bildeSteam(x),t=s&&valgtFor(store.bildetype,x),v=t&&bilde(`steam:${s.id}/${t}`,()=>desk.fs.readFile(`steambilde:${s.id}/${t}`));if(v)return v;if(bilUlest>ulest)return null;if(s)return steamBildet('steam:'+s.id,s.id)||(BTOM.has('steam:'+s.id)?bhSkjerm(x):null);for(const f of[hoyoBilde,epicBilde,butikkBilde,bhSkjerm,appBilde]){const i=f(x);if(i||bilUlest>ulest)return i}return null;
}
// Der bildet er stort, brukes scenen uten logo, så ikke logoen kuttes eller havner under teksten. Har du valgt bilde eller utsnitt selv, gjelder det.
const BREDT=700;
function stortBilde(x){const s=own&&!x.sa&&!egetBilde(x)&&!valgtFor(store.bildetype,x)&&!valgtFor(store.bildeform,x)?.l&&bildeSteam(x);return s&&steamBildet(`steam:${s.id}/scene`,s.id,'/scene')||own&&!x.sa&&!nettSp(x.n)&&!egetBilde(x)&&!bildeSteam(x)&&!hoyoBilde(x)&&!epicBilde(x)&&!butikkBilde(x)&&bhSkjerm(x,true)||spillBilde(x)}
// Fargen hentes fra ikonet, og gjøres så mørk at hvit tekst alltid kan leses.
const TON=new Map;
function spillTone(x){
  const v=sFarge(x.m||x.n);if(v)return v;
  const[i,ekte]=motiv(x.m||x.n,spillSti(x)),k=x.m||x.n;if(!i||!ekte)return has(GLYPH,k)?GLYPH[k][1]:ekte?'#59626f':has(GLYPH,x.n)?GLYPH[x.n][1]:farge(k);
  if(!TON.has(i.src)){let f=[89,98,111];try{const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=24;g.drawImage(i,0,0,24,24);const D=g.getImageData(0,0,24,24).data;let w=0,s=[0,0,0];for(let j=0;j<D.length;j+=4){const h=Math.max(D[j],D[j+1],D[j+2]),l=Math.min(D[j],D[j+1],D[j+2]),v=D[j+3]/255*((h-l)/255+.02);w+=v;for(let q=0;q<3;q++)s[q]+=D[j+q]*v}if(w>0)f=s.map(q=>q/w)}catch{}
    const lys=()=>add(f.map((v,q)=>(v/255)**2.2*[.21,.72,.07][q]));while(lys()>.2)f=f.map(v=>v*.93);TON.set(i.src,`rgb(${f.map(Math.round).join()})`)}
  return TON.get(i.src);
}
const spillPynt=x=>spillBilde(x)?`<span class="bi" data-pic="${esc(x.id)}"></span>`:`<span class="bi uten" style="--t:${spillTone(x)}">${storIko(x)}</span>`;
// Uten bilde: spillets eget ikon, stort og uskarpt, som farge bak navnet.
const ikonBak=x=>motiv(x.m||x.n,spillSti(x))[1]?`<i class="ikb" data-ikn="${esc(x.id)}"></i>`:'';
const storIko=x=>{if(skjultX(x))return skjultIko('stor');const[i,ekte]=motiv(x.m||x.n,spillSti(x));return ekte?`<i class="stor" data-ikn="${esc(x.id)}"></i>`:spillIko(x,'stor')};
let VIST=new Map;
// Bildene er store, så de settes inn som ferdige bilder etter hver tegning i stedet for å ligge i teksten til siden.
function settBilder(rot=document){
  // Breddene leses før det første bildet settes inn. Ellers regner nettleseren ut siden på nytt for hvert av dem. Hyllene og panelet er aldri så brede, så der måles det ikke.
  const E=[...rot.querySelectorAll('[data-pic],[data-stp],[data-ikn]')],stor=new Set(E.filter(e=>e.dataset.pic&&!e.closest(innerWidth>1100?'.hff,.bpb':'.hff')&&(e.closest('.plb,.uvb,.pekb,.cdu,.mmbi')||e.clientWidth>BREDT)));
  for(const e of E){const x=VIST.get(e.dataset.pic||e.dataset.stp||e.dataset.ikn),i=x&&(e.dataset.stp?staaBilde(x):e.dataset.pic?(stor.has(e)?stortBilde:spillBilde)(x):motiv(x.m||x.n,spillSti(x))[0]);if(!i)continue;const k=new Image;k.decoding='sync';k.src=i.src;k.alt='';k.draggable=false;const f=e.dataset.stp?'s':'l',u=htUtsnitt(e,i,x,valgtFor(store.bildeform,x)?.[f]||hoyoUtsnitt(x,f));if(u&&!e.dataset.ikn)k.style.cssText=utsnitt(u);e.replaceChildren(k)}
}
const spillVises=x=>playing()?.n===x.m&&!!x.m,exe=x=>spillSti(x).split('\\').pop().replace(/\.exe$/i,'').toLowerCase()||prosess(x);
const kjorer=x=>spillVises(x)||!!child&&!!exe(x)&&!/^javaw?$/.test(exe(x))&&VINDU.has(exe(x));
const HJEM={Steam:/^steam$/i,Epic:/^epic games launcher$/i,Xbox:/^xbox$/i};
// Hvorfor et spill ikke kan startes nå.
const diskBorte=x=>x.s==='borte'&&diskMangler(x.v?.d),ikkeT=x=>x.s==='venter'?'Not ready':diskBorte(x)?'Drive not connected':'Not installed',ikkeSi=x=>x.s==='venter'?`${visX(x)} isn’t ready. It may be updating.`:diskBorte(x)?`The drive with ${visX(x)} isn’t connected.`:`${visX(x)} isn’t installed.`;
function spillKnapp(x,stor=false){
  const b=(k,t,o='')=>`<button class="bt spb ${stor?'ba':''}" data-do="${k}" data-id="${esc(x.id)}" ${o}>${t}</button>`,ro=t=>`<span class="m nst">${t}</span>`,H=launcherFor(x);
  if(steamId(x)&&(!x.v?.d||info?.disks?.some(d=>x.v.d.toLowerCase().startsWith(String(d[0]).toLowerCase()))))return b('installer',ic('download')+'Install',`aria-label="Install ${esc(visX(x))} from Steam"`);if(x.s!=='ok')return ro(ikkeT(x));
  const t=START.get(x.id),s=t?(Date.now()-t)/1e3:1e9;if(kjorer(x)){if(START.delete(x.id))stFerdig.set(x.id,Date.now());return ro('Running')}
  if(x.v&&!x.v.b&&!x.v.u&&!startKommando(x.v))return''; // lagt til for hånd eller funnet på navnet, uten noe å starte
  if(H){if(s<5)return b('spillstart','Opening','disabled');return b('spillstart',stor?H.startsWith('the ')?'Open launcher':'Open '+H:ic('play')+'Play',`aria-label="Open ${H} for ${esc(visX(x))}" title="Opens ${H}, where you start the game"`)}
  if(s<(child?30:10))return b('spillstart','Starting','disabled');
  if(child&&s<120&&has(HJEM,x.v.b)&&start.some(a=>HJEM[x.v.b].test(a.n)))return b('butikk',`Check ${x.v.b}`,`title="Still starting. ${x.v.b} may be updating the game, or Windows may be asking for permission."`);
  return b('spillstart',ic('play')+'Play',`aria-label="Play ${esc(visX(x))}"`);
}
// Knappen på kortene: ett rundt tegn, alltid like stort og på samme plass, så ingenting flytter seg når du peker bortover en rad.
const kortStand=x=>{const h=spillKnapp(x);return h.startsWith('<button')?'':h.replace(/<[^>]+>/g,'')};
// data-eget: navnet for skjermlesere sier hvilket spill det er, og byttes ikke ut med tipset (tegning.js).
function kortKnapp(x){
  const h=spillKnapp(x);if(!h.startsWith('<button'))return'';const t=h.replace(/<[^>]+>/g,''),k=/data-do="(\w+)"/.exec(h)[1],av=/^<button[^>]* disabled/.test(h),hva=k==='butikk'?t:av?`${t} ${visX(x)}`:/aria-label="([^"]*)"/.exec(h)?.[1]||esc(t);
  return`<button class="bt spb rund" data-eget data-do="${k}" data-id="${esc(x.id)}" ${av?'disabled':''} aria-label="${av||k==='butikk'?esc(hva):hva}" data-tip="${launcherFor(x)&&!av?`Opens ${launcherFor(x)}`:k==='butikk'?esc(t):av?'Starting':k==='installer'?'Install':'Play'}">${ic(k==='installer'?'download':k==='butikk'?'triangle-alert':av?'hourglass':'play')}</button>`;
}
const spillDag=x=>{const i=x.m?mins(0,'a:'+x.m):0;if(i>=1)return`${dur(i)} today`;if(!x.sist)return x.min>=1?'Played before MAYA':'No time yet';const k=-until(key(x.sist));return k<=0?'Played today':k===1?'Played yesterday':k<30?`${k} days ago`:near(k)};
const spillTid=x=>x.min>=1?x.min<600?dur(x.min):heleTimer(x.min):x.min>0?'Under 1 min':'No time yet',spillTimer=x=>[spillTid(x),x.v?.b].filter(Boolean).join(', ');
// Ikonet står bare én gang: på flaten når spillet ikke har bilde, ellers ved navnet. Et spill du ikke har prøvd, er dempet.
const spillKort=(x,under,knapp=kortKnapp(x))=>`<article class="spk${x.min<1&&!x.sist&&!kjorer(x)?' usp':''}" data-spill="${esc(x.id)}">${spillPynt(x)}<div>${spillBilde(x)?spillIko(x):''}<div><b class="el" title="${esc(visX(x))}">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m el">${kortStand(x)||under}</span></div>${knapp}</div></article>`;
const bibButikker=(row,sw)=>own?Object.keys(BUTIKK).filter(b=>BIB.some(e=>e.b===b)).map(b=>row(b,'',sw('bu-'+b,!(store.butikkerAv||[]).includes(b)).replace('<input',`<input data-butikk="${b}"`),'bu-'+b)).join(''):'';
const butikkAv=(b,av)=>{if(venterPåFil())return draw();const S=new Set(store.butikkerAv||[]);av?S.add(b):S.delete(b);store.butikkerAv=[...S];save();draw()};
const utenNavn=(o,x)=>{const N=navnene(x);return Object.fromEntries(Object.entries(o||{}).filter(([k])=>!N.includes(k)))};
const finnSpill=id=>bibliotek().find(x=>x.id===id)||(String(id).startsWith('k:')?medNavn(id.slice(2)):undefined);
// Svaret er false når spillet ikke startes, og nei kalles når Windows ikke fikk åpnet det.
function startSpill(x,e=x.v,nei){
  if(demo)return say(e.b==='HoYoPlay'?'In the app on your PC, HoYoPlay would open now.':`In the app on your PC, ${visX(x)} would start now.`),true;
  if(!e.u&&kjorer(x))return say(`${visX(x)} is already running.`),false;if(START.has(x.id)&&Date.now()-START.get(x.id)<(launcherFor(x,e)?5e3:child?3e4:1e4))return true;
  if(e.u){START.set(x.id,Date.now());setTimeout(soft,10100);const g=launch({n:x.n,u:e.u},true,()=>{START.delete(x.id);nei?.();soft()});if(!g)START.delete(x.id);draw();return g}const c=startKommando(e);if(!c)return say(e.b==='HoYoPlay'?'Couldn’t find HoYoPlay in the Start menu.':`${visX(x)} can’t be started from here.`),false;
  startetHer(x);START.set(x.id,Date.now());setTimeout(soft,launcherFor(x,e)?5100:child?30100:10100);
  desk.childProcess.spawn(...c).on('error',f=>{START.delete(x.id);say(lnFeil(visX(x),f,c[1].at(-1)));nei?.();soft()});{const l=launcherFor(x,e);if(l&&l!=='HoYoPlay'&&!drnGaar())say(`Press Start in ${l}.`)}draw();return true;
}
// Et eget bilde gjøres mindre før det lagres i datamappen. Originalen røres ikke.
function velgBilde(x,etter){
  const st=store,f=document.createElement('input');f.type='file';f.accept='image/png,image/jpeg,image/webp';
  f.onchange=async()=>{try{const u=await new Promise((r,j)=>{const l=new FileReader;l.onload=()=>r(l.result);l.onerror=()=>j(Error('rart'));l.readAsDataURL(f.files[0])});if(st===store&&loaded&&await settSpillbilde(x,u))etter?.()}catch{say('That file isn’t a picture MAYA can read.')}};f.click();
}
// Velges to bilder raskt etter hverandre, gjelder det siste, uansett hvilken fil som er skrevet først. EBSATT er nummeret på det siste valget som er tatt i bruk, også når bildet er tatt bort.
let ebNr=0;const EBSATT=new Map,tomFil=n=>desk.fs.writeFile(`${DIR}/${n}`,'','utf8').catch(()=>{}),utenEget=x=>{EBSATT.set(x.id,++ebNr);const f=egetBilde(x);if(!f)return false;store.bilder=utenNavn(store.bilder,x);tomFil(f);return true};
async function settSpillbilde(x,u,tillegg){
  const nr=++ebNr,S=store;try{const i=new Image;i.src=u;await i.decode().catch(()=>{throw Error('bilde')});
    const s=Math.min(1,1280/i.naturalWidth),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*s);c.height=Math.round(i.naturalHeight*s);c.getContext('2d').drawImage(i,0,0,c.width,c.height);const n=`spillbilde-${uid()}.txt`;
    await desk.fs.writeFile(`${DIR}/${n}`,c.toDataURL('image/jpeg',.86),'utf8');if(store!==S||tillegg?.avbrutt||nr<EBSATT.get(x.id)){tomFil(n);return false}EBSATT.set(x.id,nr);const gml=egetBilde(x),sn=sideFor(x);
    if(tillegg){
      // Add a game kan angres også etter skrivingen. Ta bare med nøklene dette spillet bruker.
      const N=navnene(x),før=['bilder','bildetype','bildeform','spillik','sider'].map(k=>[k,store[k],k==='sider'?[sn]:N]);
      tillegg.angre=()=>{if(store!==S||egetBilde(x)!==n)return;
        for(const[k,o,L]of før){const v={...store[k]};for(const l of L)if(has(o||{},l))v[l]=o[l];else delete v[l];if(o||Object.keys(v).length)store[k]=v;else delete store[k]}
        tomFil(n)
      };
      store.spillik={...store.spillik,[fastNavn(x)]:tillegg.ikon};
      if(gml){ // Undo vises i 12 sekunder. Ikke tøm filen mens valget ennå kan angres.
        const angre=undone;setTimeout(()=>{if(store===S&&(!angre||angre!==undone)&&!tillegg.avbrutt&&!Object.values(store.bilder||{}).includes(gml))tomFil(gml)},13000)
      }
    }else if(gml)tomFil(gml);
    store.bilder={...utenNavn(store.bilder,x),[fastNavn(x)]:n};store.bildetype=utenNavn(store.bildetype,x);store.bildeform=utenNavn(store.bildeform,x);if(sgInfo(sn).skift)store.sider={...store.sider,[sn]:{...sgInfo(sn),skift:undefined}};save();draw();return true}catch(e){if(!tillegg?.avbrutt)say(e.message==='bilde'?'That file isn’t a picture MAYA can read.':'Couldn’t save the picture: '+grunn(e));return false}
}
// Den samme menyen på alle spill og programmer, uansett hvilken side de står på.
function menyValg(x,rad=[]){
  const klar=x.v&&x.s==='ok'&&!kjorer(x),H=e=>e.b==='HoYoPlay',andre=x.k.filter(e=>e.s==='ok'&&e!==x.v&&e.b),målt=x.m&&samling().some(g=>g.n===x.m&&g.m>=1);
  return[...rad.map(([t,f])=>[/left/.test(t)?'chevron-left':/right/.test(t)?'chevron-right':'pin',t,f]),...(klar?[['play',H(x.v)?'Open HoYoPlay':andre.length&&x.v.b?`Play from ${x.v.b}`:'Play',()=>startSpill(x)]]:[]),
    ...andre.map(e=>['play',H(e)?'Open HoYoPlay':`Play from ${e.b}`,()=>{store.butikk={...utenNavn(store.butikk,x),[fastNavn(x)]:e.b};save();startSpill(x,e)}]),
    ...(x.min>=1?[['trending-up','See its stats',()=>{location.hash=sideAdr(sideFor(x))},{g:'aapne',k:'Its page'}]]:[]),...(målt?[['layers','Open its card',()=>VDO.tilkort(x.m),{g:'aapne',k:'Its card'}]]:[]),...(målt&&store.sess.some(s=>s.n===x.m)?[['history','See its sessions',()=>BDO.spillokt(x.id),{g:'aapne',k:'Its sessions'}]]:[]),
    ...((x.k.length||x.m)&&!rad.length?[festPlass(x)>=0?['pin','Unpin',()=>losne(x)]:['pin','Pin it first in Library',()=>{fest(x);say(`${visX(x)} is pinned in Library.`)}]]:[]),
    ...(x.k.length||x.m?[['layers','Shelf',()=>{hyMeny(x,smSist.left,smSist.top)},{g:'plan',h:hyFor(x).map(h=>h.n).join(', ')}]]:[]),iKo(x)>=0?['list','Remove from your queue',()=>utAvKo(x),{g:'plan'}]:['list','Add to your queue',()=>leggIKo(x.n),{g:'plan'}],iAlltid(x)>=0?['infinity','Take out of Always playing',()=>alltidUt(x),{g:'plan'}]:['infinity','Always playing',()=>alltidInn(x),{g:'plan'}],['trophy','Mark as finished',()=>ferdigSkjema(x.n)],
    ...(spillMappe(x)?[['folder','Open game folder',()=>aapneMappe(x),{g:'aapne',k:'Game folder'}]]:[]),['image','Picture and colour',()=>bvVindu(x.id)],...(x.s==='ok'?[['plus','Create shortcut',()=>lsMeny(x),{g:'aapne'}]]:[]),...(vsAv(x.m||x.n)?[['bell','Turn its notifications back on',()=>vsSlaaPaa(x.m||x.n)]]:[]),...(egneHar(x)&&x.min<1?[['trash-2','Remove from Library',()=>egneBort(x)]]:[]),['tag',vokEr(x)?'Not mature':'Mark as mature',()=>vokBytt(x.id),{g:'vok'}],['eye-off','Hide from Library',()=>BDO.bskjul(navnEkte(x.m||x.n))]];
}
const progValg=n=>[...(pcProg()===n?[]:[['timer','See its page',()=>PPDO.progapne(n)]]),...(catOf(n)==='Spill'?[]:[['pencil','Name and icon',()=>pcNavn(n)]]),['layers','Change its type',typene],...nsValg(n),['eye-off','Stop counting it',()=>{const a=store.apps[n];store.apps[n]={...a,c:HIDE,u:1};angreType(n,()=>store.apps[n]=a);save();draw();say(`${vis(n)} is no longer counted.`,true)}]];
// Escape gir fokus tilbake til knappen som åpnet menyen.
let smSist={left:200,top:200};
// Haken på det valgte står til høyre, som i nedtrekkslistene. Plassen til den er der på alle valgene, så tallene foran står under hverandre. luft er plassen til ikonet, når noen av radene har et.
function menyRader(m,V,rot){
  const luft=V.some(v=>Array.isArray(v)&&v[0])?'<i></i>':'';
  for(const v of V){if(!v){m.append(document.createElement('hr'));continue}if(typeof v==='string'){m.append(Object.assign(document.createElement('h6'),{textContent:v}));continue}const[i,t,f,o={}]=v,b=document.createElement('button'),s=document.createElement('span');b.innerHTML=i[0]==='<'?i:i?ic(i):luft;s.className='el';s.textContent=t;b.append(s);b.setAttribute('role',o.paa===undefined?'menuitem':'menuitemcheckbox');if(o.tip)b.title=o.tip;if(o.h)b.insertAdjacentHTML('beforeend',`<span class="m">${esc(o.h)}</span>`);if('valgt'in o)b.classList.add('smv');if(o.valgt)b.setAttribute('aria-current','true');if(o.paa!==undefined){b.setAttribute('aria-checked',o.paa);b.insertAdjacentHTML('beforeend',o.rund?`<i class="smb smr">${ic('check')}</i>`:'<i class="smb"></i>')}if(o.fare)b.classList.add('fare');if(o.av){b.disabled=true;if(o.av!==true)b.insertAdjacentHTML('beforeend',`<small>${esc(o.av)}</small>`)}if(o.under){b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');b.insertAdjacentHTML('beforeend',ic('chevron-right'));b.onclick=()=>smUnder(m,b,o.under,true);b.onpointermove=e=>{if(smRad(e,b))smTid=setTimeout(()=>b.isConnected&&smUnder(m,b,o.under,false),90)}}else{b.onpointermove=e=>{if(smRad(e,b)&&m===rot)smTid=setTimeout(()=>smLukkUnder(m),220)};b.onclick=()=>{clearTimeout(smTid);if(o.bli){b.setAttribute('aria-checked',o.bli());return}smSist=rot.getBoundingClientRect();rot.remove();f()}};m.append(b)}
}
function meny(V,X,Y){
  const fra=$('smeny')?.fra||document.activeElement;$('smeny')?.remove();const m=document.createElement('div');m.id='smeny';m.fra=fra;m.setAttribute('role','menu');
  menyRader(m,V,m);
  document.body.append(m);m.style.left=Math.max(8,Math.min(X,innerWidth-m.offsetWidth-8))+'px';m.style.top=Math.max(8,Math.min(Y,innerHeight-m.offsetHeight-8))+'px';m.querySelector('button')?.focus();
}
// En meny med spill å velge mellom. De ti første vises, og resten finnes med søk. Menyen har samme høyde mens du skriver.
function menySok(V,hale,X,Y,hva='games',foran=[]){
  const slutt=hale.length?[null,...hale]:[];meny([...foran,...V.slice(0,10),...slutt],X,Y);if(V.length<=10)return;const m=$('smeny'),l=document.createElement('label');l.className='vsq';l.innerHTML=`${ic('search')}<input type="text" class="in" id="smsok" autocomplete="off" spellcheck="false" placeholder="Search ${hva}" aria-label="Search ${hva}">`;m.prepend(l);
  m.style.width=m.offsetWidth+'px';m.style.minHeight=m.offsetHeight+'px';m.style.alignContent='start';m.style.top=Math.max(8,Math.min(Y,innerHeight-m.offsetHeight-8))+'px';const inn=l.querySelector('input');inn.focus({preventScroll:true});
  inn.oninput=()=>{const k=inn.value.trim().toLowerCase(),T=k?V.map((v,i)=>[vsRang(v[1],k),i,v]).filter(r=>r[0]<9).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(r=>r[2]):V;while(l.nextSibling)l.nextSibling.remove();menyRader(m,T.length?[...(k?[]:foran),...T.slice(0,10),...slutt]:[`Nothing matches “${inn.value.trim()}”.`,...slutt],m);m.treff=k&&T.length?l.nextElementSibling:null};
  inn.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();m.treff?.click()}};
}
// Hva det ble høyreklikket på: et spill, et kort, eller en rad med et spill eller program i.
function menyFor(e){
  const sn=e?.closest?.('[data-sn]');if(sn)return snValg(sn.dataset.sn);const sb=e&&sbMeny(e);if(sb)return sb;
  if(!e?.closest||!e.closest('#view')||e.closest('input,textarea'))return null;const lm=lbMeny(e);if(lm)return lm;const kø=koMeny(e)||slippMeny(e)||planMeny(e);if(kø)return kø;const om=oktMeny(e);if(om)return om;const pm=parMeny(e);if(pm)return pm;const kt=kortVedMus(e);if(kt)return kt;const k=e.closest('[data-do=kort],[data-do=tilkort]'),d=k||e.closest('[data-spill],[data-prog]')||e.closest('tr,.pr.ik,.n,.mu>div,.hl,.vei,li')?.querySelector('[data-spill],[data-prog]');if(!d)return null;
  if(!k&&d.dataset.prog!==undefined)return progValg(d.dataset.prog);const id=k?k.dataset.id:d.dataset.spill,x=finnSpill(id)||medNavn(id);return x.k.length||x.m||/^k:/.test(id)?menyDelt(menyValg(x,radMeny(e)),x):null;
}
document.addEventListener('contextmenu',e=>{let V=medBuf(()=>tsMeny(e.target,mestMeny(e.target,menyFor(e.target))));if(!V&&page==='oversikt'&&!oppRed&&e.target.closest?.('#view,.hd')&&!e.target.closest('input,textarea'))V=[['pencil','Edit Overview',OPPDO.oppred]];if(!V)return;e.preventDefault();const r=e.target.getBoundingClientRect();if(!venterPåFil())meny(V,e.clientX||r.x+20,e.clientY||r.y+20)});
addEventListener('hashchange',()=>$('smeny')?.remove());
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('#smeny'))$('smeny')?.remove()});
document.addEventListener('keydown',e=>{const m=$('smeny');if(!m)return;const u=document.activeElement?.closest?.('.smu')||m,K=[...u.querySelectorAll(':scope>button')],i=K.indexOf(document.activeElement),rad=m.querySelector(':scope>[aria-expanded=true]');if(e.key==='ArrowRight'&&u===m&&K[i]?.getAttribute('aria-haspopup')){e.preventDefault();K[i].click()}else if(u!==m&&(e.key==='ArrowLeft'||e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();smLukkUnder(m);rad?.focus()}else if(e.key==='Escape'||e.key==='Tab'){/* Escape lukker bare menyen, ikke panelet den ble åpnet fra. */if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation()}m.remove();if(e.key==='Escape'&&m.fra?.isConnected)m.fra.focus({preventScroll:true})}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();K[(i+(e.key==='ArrowDown'?1:K.length-1))%K.length].focus()}});
const BDO={btell:()=>toggle(),
  sfane:k=>{if(!clFane(k))return;sfane=k;koInne=false;stedAapen='';if(koVis!==uvFast){koVis=uvFast;kalNullstill()}try{localStorage.setItem('altmulig-spillfane',k)}catch{}if(page==='spill'&&!sideNavn)draw();else location.hash='spill'},alespill:()=>{BDO.sfane('bib');location.hash='spill'},allebib:()=>{alleBib=!alleBib;bibAnt=BIBMER;draw()},
  spillstart:id=>{const x=finnSpill(id);if(x?.v)startSpill(x)},butikk:id=>{const b=finnSpill(id)?.v?.b,a=has(HJEM,b||'')&&start.find(a=>HJEM[b].test(a.n));if(a)launch({n:b,u:'app:'+a.id})},
  spillokt:id=>{const x=finnSpill(id);if(!x)return;velgSpill(x.m);location.hash='okter'},bbilde:id=>{const x=finnSpill(id);if(x&&!venterPåFil())velgBilde(x)},
  bbildevekk:id=>{const x=finnSpill(id);if(!x||!utenEget(x))return;store.bildeform=utenNavn(store.bildeform,x);save();draw()},
  bskjul:n=>{store.skjulte=[...new Set([...(store.skjulte||[]),n])];undone=()=>store.skjulte=store.skjulte.filter(x=>x!==n);save();draw();say(`${n} is hidden from Library. Find it again in Settings.`,true)},
  bvis:n=>{store.skjulte=(store.skjulte||[]).filter(x=>x!==n);save();draw();if($('dlg').open&&document.querySelector('.tre'))typene()}};
