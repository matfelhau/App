/* Svar på akkurat den setningen (valgt av Mathias 2.1.2027, t-svardel). Merk tekst i et svar i samtalen, og trykk «Reply to this». Sitatet står over det du skriver, og sendes som linjer med > foran. Settes inn foran start.js av build.py. */
// acSit er sitatet per samtale. Det ligger bare i minnet.
const acSit=new Map,ACSITM=1200;let svdNed=false;
const svdMed=(id,t)=>{const s=acSit.get(id);return s&&t?s.split('\n').map(l=>'> '+l).join('\n')+'\n\n'+t:t};
// Kom meldingen ikke fram, kommer sitatet tilbake på plassen sin, og resten i feltet.
const svdUt=(id,t)=>{const m=/^((?:> .*\n)+)\n([\s\S]+)$/.exec(t||'');if(!m||acSit.has(id)||(acUtk.get(id)||'').trim())return t;acSit.set(id,m[1].trim().split('\n').map(l=>l.slice(2)).join('\n'));return m[2]};
const svdBort=()=>$('sdk')?.remove();
// Merket tekst i ett svar fra AI-en. Går merket over flere meldinger, er det ikke ett sted å svare på.
function svdValg(){
  const s=getSelection(),R=document.querySelector('#aich .acr');if(!R||!acId||!s||s.isCollapsed||!s.rangeCount||acFunn)return null;const el=n=>(n?.nodeType===1?n:n?.parentElement)?.closest?.('.acb'),r=s.getRangeAt(0),a=el(r.startContainer);let b=el(r.endContainer);
  // Et trippelklikk merker til begynnelsen av det neste, uten at noe av det er med.
  if(b!==a&&r.endOffset===0)b=a;if(!a||a!==b||!a.classList.contains('ac-c')||!R.contains(a))return null;
  const t=s.toString().split('\n').map(l=>l.replace(/\s+/g,' ').trim()).filter(l=>l&&!/^(?:•|\d{1,3}\.)$/.test(l)).join('\n');if(t.length<2)return null;
  const K=[...r.getClientRects()].filter(k=>k.width>1&&k.height>1),sist=K.at(-1);return sist?{t:t.length>ACSITM?t.slice(0,ACSITM).trimEnd()+'…':t,sist}:null;
}
function svdVis(){
  const v=svdNed?null:svdValg(),E=$('aich'),f=$('acf');if(!v||!f||f.readOnly)return svdBort();const P=E.getBoundingClientRect(),R=E.querySelector('.acr').getBoundingClientRect();if(v.sist.bottom<R.top+4||v.sist.top>R.bottom-4)return svdBort();
  let k=$('sdk');if(!k){k=document.createElement('button');k.id='sdk';k.className='bt';k.dataset.do='svdsvar';k.innerHTML=ic('message-circle')+'Reply to this';E.insertBefore(k,E.querySelector(':scope>footer'))}
  // Til høyre for det du merket, ellers rett under det, og aldri utenfor samtalen.
  const b=k.offsetWidth,h=k.offsetHeight;let x=v.sist.right+12,y=v.sist.top+v.sist.height/2-h/2;if(x+b>R.right-14){x=Math.min(v.sist.right,R.right-14)-b;y=v.sist.bottom+8;if(y+h>R.bottom-6)y=v.sist.top-h-8}
  k.style.left=Math.max(12,x-P.left)+'px';k.style.top=Math.max(R.top-P.top+6,Math.min(y,R.bottom-h-6)-P.top)+'px';
}
// Sitatet over feltet. Tegnes bare når det er et nytt.
function svdTegn(){
  const B=document.querySelector('#aich .sfe'),s=acId&&acSit.get(acId)||'',e=$('sds');if(!B||(e?.svdT||'')===s)return;e?.remove();if(!s)return;const n=document.createElement('div');n.id='sds';n.svdT=s;n.innerHTML=`<p>${esc(s).replace(/\n/g,'<br>')}</p><button type="button" data-do="svdbort" aria-label="Remove the quote" title="Remove the quote">${ic('x')}</button>`;B.prepend(n);
}
document.addEventListener('pointerdown',e=>{if(!acId||e.target.closest?.('#sdk'))return;svdNed=e.button===0;if(svdNed)svdBort()},true);
addEventListener('pointerup',()=>{if(!svdNed)return;svdNed=false;setTimeout(svdVis)},true);addEventListener('pointercancel',()=>{svdNed=false},true);addEventListener('blur',()=>{svdNed=false});
document.addEventListener('selectionchange',()=>{if(acId&&!svdNed)svdVis()});document.addEventListener('scroll',e=>{if($('sdk')&&e.target.closest?.('#aich'))svdVis()},true);addEventListener('resize',svdBort);
// Trykket skal ikke ta bort merket før teksten er lest.
document.addEventListener('mousedown',e=>{if(e.target.closest?.('#sdk'))e.preventDefault()},true);
const SVDDO={svdsvar:()=>{const v=svdValg();if(!v||!acId)return svdBort();acSit.set(acId,v.t);getSelection().removeAllRanges();svdBort();const R=document.querySelector('#aich .acr'),ned=acNede(R);svdTegn();if(ned)R.scrollTop=R.scrollHeight;$('acf').focus({preventScroll:true})},svdbort:()=>{acSit.delete(acId);svdTegn();$('acf')?.focus({preventScroll:true})}};
