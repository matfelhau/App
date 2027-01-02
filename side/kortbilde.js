/* Bildet på samlekortene, og oversikten over kort som mangler bilde. Settes inn foran start.js av build.py. */
// Kortet bruker det samme stående bildet og det samme utsnittet som Library: ditt eget først, så omslaget fra Steam, så det spillet ellers har.
// Et program har bare ikonet sitt, og slås aldri opp på Steam.
const erProgKort=n=>has(store.apps,n)&&catOf(n)!=='Spill';
function kortMotiv(n){const x=own&&!erProgKort(n)&&medNavn(n);if(!x)return null;const i=staaBilde(x);return i?{i,logo:i.naturalHeight>i.naturalWidth&&i===BIL.get('staa:'+bildeSteam(x)?.id),u:valgtFor(store.bildeform,x)?.s||hoyoUtsnitt(x,'s')||null}:null}
// Er omslaget på vei for første gang, er ruta tom så lenge, så ikonet ikke rekker å stå der først.
const kortVenter=n=>{const x=own&&!erProgKort(n)&&medNavn(n),s=x&&!kortMotiv(n)&&bildeSteam(x);return!!s&&BVENT.has('staa:'+s.id)};
// Noe som endrer seg når bildet eller utsnittet er nytt, så kortet tegnes på nytt.
const kortBildeNr=n=>{const b=kortMotiv(n);return b?b.i.src.length+'/'+(b.u||''):''};
// Fyller ruta uten å strekke bildet. Et stående bilde i en firkant vises litt over midten, der ansikter og navn er.
function kortFyll(c,{i,u},X,Y,W,H){
  const iw=i.naturalWidth,ih=i.naturalHeight,s=Math.max(W/iw,H/ih),[px,py,z]=u||[50,ih/iw>1.2*H/W?12:50,1],w=iw*s,h=ih*s,x=X+(W-w)*px/100,y=Y+(H-h)*py/100,ox=X+W*px/100,oy=Y+H*py/100;
  c.save();c.beginPath();c.rect(X,Y,W,H);c.clip();c.imageSmoothingQuality='high';c.drawImage(i,ox+(x-ox)*z,oy+(y-oy)*z,w*z,h*z);c.restore();
}
/* ---------- Kort uten bilde ---------- */
// kbGang er letingen som pågår: {i, n, t} er hvor langt den er kommet, hvor mange den har funnet, og hvor mange den startet med.
let kbGang=null,kbStans=false;
const kbKort=()=>kortSynlig(samling()).filter(x=>rang(x.m)!==TOM);
// Et kort venter når bildet er på vei, og mangler når ingen av kildene har noe.
const kbStand=x=>{if(kortMotiv(x.n))return'har';const y=medNavn(x.n),s=bildeSteam(y);bnLes();return s&&/^\d{1,10}$/.test(s.id)?BTOM.has('staa:'+s.id)?'tom':'venter':BNAVN.has(y.n)||nettSp(y.n)||y.k.some(e=>e.b&&e.b!=='Steam')?'ukjent':'venter'};
const kbMangler=()=>own&&!demo?kbKort().map(x=>[x,kbStand(x)]).filter(x=>x[1]!=='har'):[];
// Knappen over kortene. Den vises bare når noe faktisk mangler, ikke mens bildene er på vei.
function kbLinje(){const L=kbMangler().filter(x=>x[1]!=='venter');return L.length?`<button class="bt" data-do="kbvis">${fl(L.length,'card')} without a picture</button>`:''}
const KBHVORFOR={tom:'Steam has no picture of it',ukjent:'Not found on Steam',venter:'Not looked up yet'};
function kbTegn(){
  const e=$('kbv');if(!e)return;const L=kbMangler(),g=kbGang;for(const[x]of L){const y=medNavn(x.n);VIST.set(y.id,y)}
  const fokus=document.activeElement?.closest?.('#kbv [data-id]')?.dataset.id;
  e.innerHTML=`<div class="kbt"><p class="m" role="status">${g?`Looking, ${Math.min(g.i+1,g.t)} of ${g.t}`:playing()?'MAYA looks for pictures when you’re done playing':L.length?`${fl(L.length,'card')} without a picture`:'Every card has a picture'}</p>${L.length||g?`<button type="button" class="bt bk" data-do="${g?'kbstans':'kbfinn'}" ${!g&&playing()?'disabled':''}>${g?'Stop':'Find pictures'}</button>`:''}</div><div class="kbr">${L.map(([x,s])=>`<div>${ico(x.n)}<span><b class="el">${esc(vis(x.n))}</b><span class="m">${KBHVORFOR[s]}</span></span><button type="button" class="bt" data-do="kbvelg" data-id="${esc(medNavn(x.n).id)}" aria-label="Choose a picture for ${esc(vis(x.n))}">Choose picture</button></div>`).join('')}</div>`;
  if(fokus)e.querySelector(`[data-id="${CSS.escape(fokus)}"]`)?.focus({preventScroll:true});
}
function kbVindu(){
  $('dlg').innerHTML='<div class="f kbd"><h2>Cards without a picture</h2><div id="kbv"></div><div class="end"><button type="button" class="bt" data-do="close">Close</button></div></div>';kbTegn();if(!$('dlg').open)$('dlg').showModal();$('dlg').addEventListener('close',()=>{kbStans=true;draw()},{once:true});
}
// Glemmer det som ikke ble funnet, og prøver hvert spill på nytt, ett om gangen. Stopper når et spill er foran.
async function kbFinn(){
  if(kbGang||playing())return;const L=kbMangler().map(x=>medNavn(x[0].n));if(!L.length)return;kbGang={i:0,n:0,t:L.length};kbStans=false;bnLes();let feil=0;
  for(const x of L){if(kbStans||playing()||feil>=3)break;kbTegn();
    if(!BNAVN.get(x.n)?.[0]&&!bnNei(x.n))BNAVN.delete(x.n);BNFEIL.delete(x.n);const id=async()=>bildeSteam(x)?.id;let s=await id();if(!s){if(await bnSpor(x)===null)feil++;else feil=0;s=await id()}
    if(/^\d{1,10}$/.test(s||'')){for(const[k,slag]of[['staa:'+s,'/staa'],['steam:'+s,'']]){BTOM.delete(k);BIL.delete(k);let u='';try{u=await desk.fs.readFile(`steambilde:${s}${slag}`)||await desk.fs.readFile(`varebilde:${s}${slag}`)}catch{feil++}if(u){feil=0;kbGang.n++;break}}BHFEIL.delete(s)}
    kbGang.i++}
  const n=kbGang.n;kbGang=null;soft();if(feil>=3)say('No contact with Steam right now. MAYA tries again by itself.');else if(!kbStans)say(n?`Found ${fl(n,'picture')}.`:'No new pictures. You can choose one yourself.');
  for(const ms of[60,900,2500])setTimeout(kbTegn,ms);
}
const KBDO={kbvis:()=>medBuf(kbVindu),kbfinn:kbFinn,kbstans:()=>{kbStans=true},kbvelg:id=>{const x=finnSpill(id);if(!x||venterPåFil())return;velgBilde(x,()=>{soft();for(const ms of[60,600])setTimeout(kbTegn,ms)})}};
