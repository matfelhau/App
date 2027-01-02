/* Det felles skrivefeltet i AI-øktene og New session. Tegnet av Team Idé (skisser/skrivefelt-1). Settes inn foran aichat.js av build.py.
   Teksten står øverst. Under står alltid den samme linjen: tilstanden til venstre, mikrofonen og send til høyre. Feltet vokser oppover, så knappene står stille. */
// f er id-en til tekstfeltet, gjor er det send-knappen gjør.
const sfHtml=(f,gjor,merke)=>`<div class="sfe"><textarea id="${f}" rows="1" maxlength="20000" aria-label="${merke}"></textarea><div class="sfr"><div class="sfv" role="status"></div>${taKnapp(f)}<button class="sfs" data-do="${gjor}"></button></div></div>`;
const sfHoyde=(f,maks)=>{const e=$(f);if(!e)return;e.style.height='auto';e.style.height=Math.min(maks,e.scrollHeight)+'px'};
const sfSist=new Map;let sfGalt=null; // sfGalt={f,t,h}: noe mikrofonen ikke fikk til, til neste trykk
const sfV=(i,t,o={})=>({i,t,...o}); // tilstanden: ikon, tekst, kort: det samme i et smalt felt, k: en knapp, h: hele forklaringen ved peking
/* o={v: tilstanden, t: teksten på knappen, i: ikonet, av: kan ikke sendes, lik: uten farge, spill: et spill er foran} */
function sfTegn(f,o=sfSist.get(f)){
  const e=$(f)?.closest('.sfe');if(!e||!o)return;sfSist.set(f,o);const T=TA?.f===f&&taHer()?TA:null,galt=sfGalt?.f===f?sfGalt:null;
  const v=T?.st==='skriver'?sfV(aySpinn,'Writing it down'):T?null:galt?sfV(ic('triangle-alert'),galt.t,{h:galt.h,adv:true}):o.v,V=e.querySelector('.sfv'),h=v?`${v.i||''}${v.t?`<span${v.h?` title="${esc(v.h)}"`:''}>${v.kort?`<span class="sfl">${v.t}</span><span class="sfk">${v.kort}</span>`:v.t}</span>`:''}${v.k||''}`:'';
  // Fokus på en knapp til venstre skal ikke forsvinne når linjen tegnes på nytt.
  if(V.sfH!==h){const d=V.contains(document.activeElement)&&document.activeElement.dataset.do;V.sfH=h;V.innerHTML=h;if(d)(V.querySelector(`[data-do=${d}]`)||$(f)).focus({preventScroll:true})}V.classList.toggle('adv',!!v?.adv);
  const S=e.querySelector('.sfs'),s=`${ic(o.i||'arrow-up')}${o.t}`;if(S.sfH!==s){S.sfH=s;S.innerHTML=s}S.classList.toggle('lik',!!o.lik);S.disabled=!!(o.av||T);
  const M=e.querySelector('.tak');M.disabled=!!o.spill||T?.st==='skriver'||T?.st==='aapner';
}
// Mikrofonen sier fra i feltet når det er framme, ellers i en beskjed.
function sfFeil(f,t,h){if(f===FMEF&&$(f))return fmeSi(h);if(!$(f))return say(h);sfGalt={f,t,h};sfTegn(f)}
for(const n of['pointerdown','keydown'])addEventListener(n,()=>{if(!sfGalt)return;const{f}=sfGalt;sfGalt=null;sfTegn(f)},true);
/* ---------- Spørsmålet over knappen ---------- */
// Cancel har fokus, så Enter to ganger aldri sender.
function sfSporr(f,tittel,tekst,ja,gjor){
  sfLukk();const e=$(f).closest('.sfe'),b=document.createElement('div');b.className='sfp';b.setAttribute('role','alertdialog');b.setAttribute('aria-labelledby','sfpt');b.setAttribute('aria-describedby','sfpm');b.innerHTML=`<b id="sfpt">${tittel}</b><span id="sfpm">${tekst}</span><div><button class="bt" data-do="sfnei">Cancel</button><button class="bt bk" data-do="${gjor}">${ja}</button></div>`;e.append(b);b.querySelector('button').focus({preventScroll:true});
}
function sfLukk(fokus){const b=document.querySelector('.sfp');if(!b)return false;const f=b.closest('.sfe').querySelector('textarea');b.remove();if(fokus)f.focus({preventScroll:true});return true}
addEventListener('pointerdown',e=>{if(!e.target.closest?.('.sfp'))sfLukk()},true);
addEventListener('keydown',e=>{const b=document.querySelector('.sfp');if(!b)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();sfLukk(true)}else if(e.key==='Enter'&&e.repeat)e.preventDefault();
  else if(e.key==='Tab'){const K=[...b.querySelectorAll('button')],i=K.indexOf(document.activeElement);e.preventDefault();K[(i+(e.shiftKey?-1:1)+K.length)%K.length].focus()}},true);
const SFDO={sfnei:()=>sfLukk(true)};
// Et spill foran stenger for sending, også mens panelet står åpent på en annen skjerm.
let sfSpill=false;setInterval(()=>{if(sfSpill!==!!playing()){sfSpill=!sfSpill;if(acId)acTegn();if(NY)nyTegn();aflTegn()}},1000);
const sfForst=k=>localStorage.getItem('maya-acsendt')?null:sfV('',k==='b'?'Counts towards both your plans':`Counts towards your ${k==='x'?'ChatGPT':'Claude'} plan`,{kort:k==='b'?'Uses both plans':`Uses your ${k==='x'?'ChatGPT':'Claude'} plan`});
