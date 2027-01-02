/* AI: hopp til det du skrev i en chat, og kortet når du peker på et prosjekt i menyen (Mathias valgte A på begge 2.1.2027, natt-200: ai-hoppmeld og ai-pek). Settes inn foran start.js av build.py.
   Ingenting nytt leses eller lagres. Meldingene er de som alt står i panelet, og radene de samme som på Now. */
const CHPMIN=3,chpMine=()=>acFunn?[]:(acD?.S||[]).filter(m=>m[0]==='m'),chpKnapp=()=>{const n=chpMine().length;return n<CHPMIN?'':`<button class="bt chpk" data-do="chpvis" aria-haspopup="menu" aria-label="Your messages, ${n}">${ic('list')}<span>Your messages</span><small>${n}</small></button>`};
const chpLinje=t=>skIChat(t,acId).replace(/```[^\n]*\n?/g,' ').replace(/[*`#>]/g,'').replace(/\s+/g,' ').trim().slice(0,160)||'(a picture or a file)';
function chpTil(i){
  const R=document.querySelector('#aich .acr'),b=R&&[...R.querySelectorAll('.acb.ac-m:not(.acko)')][i];if(!b)return;const y=b.getBoundingClientRect().top-R.getBoundingClientRect().top+R.scrollTop-16;
  R.scrollTo({top:y,behavior:glRolig()?'auto':'smooth'});b.classList.remove('chpnaa');void b.offsetWidth;b.classList.add('chpnaa');setTimeout(()=>b.classList.remove('chpnaa'),1600);
}
const CHPDO={chpvis:()=>{
  const b=document.querySelector('#aich .chpk'),M=chpMine();if(!b||!M.length)return;const r=b.getBoundingClientRect(),mer=acD?.flere;
  meny([...(mer?[['arrow-up',`Show ${mer} earlier`,()=>{const k=document.querySelector('#aich [data-do=acalle]');k?.click()}],null]:[]),...M.map((m,i)=>['',chpLinje(m[1]),()=>chpTil(i),m[2]?{h:aiNaarT(m[2])}:{}])],r.right-430,r.bottom+6);$('smeny').classList.add('chpm');
}};
/* ---------- Kortet ved menyen ---------- */
// APK er {w: prosjektet, e: raden i menyen}. Det kommer etter et kort øyeblikk, og blir stående mens musa er på raden eller kortet.
let APK=null,apkVent=0,apkBort=0;const APKMAKS=4;
function apkRader(w){
  const L=(AINAA?.L||[]).filter(r=>aiW2(r.id)===w&&!r.fast&&!aiSkjult(r)&&!aiVekk(r)&&!beI(r.id)&&!ovsEr(r.id)),K=r=>rsAlle(r)||aiKol(r)==='vent'?0:aiKol(r)==='jobb'?1:2;return L.sort((a,b)=>K(a)-K(b)||(b.svart||b.e)-(a.svart||a.e)).map(r=>[r,K(r)]);
}
function apkHtml(w){
  let blaa=false;const L=apkRader(w);return L.slice(0,APKMAKS).map(([r,k])=>{const c=k?null:rsKort(r),u=k===1?`${aySpinn}<span class="el">${aiGjorNaa(r.naa)}</span>`:k?`<span class="el">${aiKol(r)==='tur'&&r.svart?`Answered ${lav0(aiNaarT(r.svart))}`:aiStatT(r,aiKol(r))}</span>`:`<span class="el">${c.html||rsVent(r)?c.q:esc(c.q)}</span>`,kn=k?'':`<em class="${blaa?'':'bk'}">Answer</em>`;if(!k)blaa=true;
    return`<button data-do="${!k&&r.fast?'aivindu':'acapne'}" data-id="${r.id}" tabindex="-1"><span><b class="el">${aiTit(r)}</b><small>${u}</small></span>${kn}</button>`}).join('')+(L.length>APKMAKS?`<p class="m">${L.length-APKMAKS} more</p>`:'');
}
function apkVis(e){
  const w=e.dataset.nk?.slice(3)||'',h=w&&!playing()?apkHtml(w):'';if(!h||$('smeny')||$('dlg').open||acId){apkLukk();return}
  let b=$('aipek');if(!b){b=document.createElement('div');b.id='aipek';b.setAttribute('role','group');document.body.append(b)}b.setAttribute('aria-label',aprNavn(w));b.innerHTML=h;APK={w,e,h};const r=e.getBoundingClientRect();b.style.left=Math.min(r.right+8,innerWidth-b.offsetWidth-8)+'px';b.style.top=Math.max(8,Math.min(r.top-14,innerHeight-b.offsetHeight-8))+'px';
}
function apkLukk(){clearTimeout(apkVent);clearTimeout(apkBort);apkVent=apkBort=0;APK=null;$('aipek')?.remove()}
document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;const rad=e.target.closest?.('#delmer .aprr'),inne=rad||e.target.closest?.('#aipek');if(!inne){if(APK&&!apkBort)apkBort=setTimeout(apkLukk,260);clearTimeout(apkVent);apkVent=0;return}
  clearTimeout(apkBort);apkBort=0;if(!rad||APK?.e===rad)return;clearTimeout(apkVent);apkVent=setTimeout(apkVis,APK?140:420,rad);
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('#aipek'))apkLukk()},true);document.addEventListener('click',e=>{if(e.target.closest?.('#aipek button'))setTimeout(apkLukk)},true);
document.addEventListener('keydown',apkLukk,true);document.addEventListener('scroll',e=>{if(APK&&!e.target.closest?.('#aipek'))apkLukk()},true);addEventListener('hashchange',apkLukk);addEventListener('blur',apkLukk);
// Kommer det noe nytt mens kortet er oppe, byttes innholdet på samme sted. En knapp musa er på, blir stående.
setInterval(()=>{if(!APK)return;if(!APK.e.isConnected){const e=[...document.querySelectorAll('#delmer .aprr')].find(e=>e.dataset.nk==='ai-'+APK.w);if(!e)return apkLukk();APK.e=e}const h=playing()?'':apkHtml(APK.w);if(!h)return apkLukk();if(h!==APK.h&&!document.querySelector('#aipek button:hover')){APK.h=h;$('aipek').innerHTML=h}},1500);
