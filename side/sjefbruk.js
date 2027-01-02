/* Hvor mye AI-sjefen får bruke (valgt av Mathias 1.1.2027, alt-mulig/skisser/ai-forbruk-1). Øverst i Settings, AI, og i smått i panelet til sjefen på Team. Settes inn foran start.js av build.py.
   Grensene ligger i sjef.json, og håndheves i program/src/sjef.js. Prosentene er de samme som ved fanene på AI-siden (aigrense.js). Kan de ikke leses, vises ingen måler. */
// SJFB={W: {c|x: {h: prosent som spares til deg, d: oppgaver om dagen}}, f: fortsetter av seg selv, N: gitt i dag, H: venter på deg, S: {c|x: null eller {t, til}}, I: chattene som fikk en oppgave i dag}.
let SJFB=null,sjfbDrar='',sjfbHenter=false,sjfbVent=0;
const SJFBNIV={Save:[50,4],Normal:[20,10],'Full speed':[5,25]},SJFBNAVN={c:'Claude Code',x:'Codex'},sjfbNivaa=k=>Object.keys(SJFBNIV).find(n=>SJFBNIV[n][0]===SJFB.W[k].h&&SJFBNIV[n][1]===SJFB.W[k].d)||'';
const sjfbAI=()=>['c','x'].filter(k=>agSt[k]!=='uten');
// Begge vinduene, uka først. Den med minst igjen over streken bestemmer.
// Svarte ikke programmet på en halvtime, er tallet for gammelt til å stole på.
const sjfbVindu=k=>agSt[k]==='?'&&Date.now()-(store.aigrense?.[k]?.t||0)>18e5?[]:[agUke(k),agKort(k)].filter(Boolean),sjfbFri=(k,v)=>Math.max(0,agIgjen(v)-SJFB.W[k].h),sjfbNede=k=>sjfbVindu(k).filter(v=>agIgjen(v)<=SJFB.W[k].h),sjfbMill=n=>n>=1e6?`${(n/1e6).toFixed(1)}M`:n>=1e3?`${Math.round(n/1e3)}K`:nf(n);
const sjfbTil=k=>{const L=sjfbNede(k);return L.length&&L.every(v=>v[2])?Math.max(...L.map(v=>v[2])):0};
// «Full speed tonight»: F er det du selv har valgt, og det kommer tilbake når natten er over.
const sjfbTbake=k=>{const w=SJFB.F[k];if(!w||w.h===SJFB.W[k].h&&w.d===SJFB.W[k].d)return'';return`, back to ${Object.keys(SJFBNIV).find(n=>SJFBNIV[n][0]===w.h&&SJFBNIV[n][1]===w.d)||'your own'} at ${sjfbKl(SJFB.kl)}`},sjfbKl=n=>String(n).padStart(2,'0')+':00',sjfbNatt=()=>`<div class="sjfbna" data-paa="${!!SJFB.natt}"><label for="sjfbn">Full speed tonight</label><button class="bt" id="sjfbnk" data-do="sjfbnkl" aria-haspopup="menu">Until ${sjfbKl(SJFB.kl)}${ic('chevron-down')}</button><input type="checkbox" class="sw" role="switch" id="sjfbn" ${SJFB.natt?'checked':''}></div>`;
function sjfbNattTegn(){const e=document.querySelector('.sjfbna');if(!e)return;e.dataset.paa=!!SJFB.natt;$('sjfbn').checked=!!SJFB.natt;$('sjfbnk').firstChild.data='Until '+sjfbKl(SJFB.kl);for(const k of'cx')sjfbTegn(k)}
const sjfbNattSett=(paa,t)=>sjfbSkriv({gjor:'natt',paa,kl:t}).then(sjfbNattTegn);
function sjfbStatus(k){
  const V=sjfbVindu(k);if(!V.length)return`<span class="sjfbst sjfbav">${agSt[k]==='ingen'?'Paid for each use here, so the boss never uses it':agSt[k]==='ut'?`Sign in to ${AGPR[k]}. The boss waits`:agHvorfor(k)?`${esc(agHvorfor(k))}. The boss waits`:'Can’t see how much is left, so the boss waits'}</span>`;
  if(sjfbNede(k).length){const t=sjfbTil(k);return`<span class="sjfbst sjfbav">${ic('pause')}${t?`Waits until ${agNaar(t)}`:'Waits, the rest is kept for you'}</span>`}
  if(SJFB.H[k])return`<span class="sjfbst sjfbav">${ic('pause')}Waits for you</span>`;
  return`<span class="sjfbst">${Math.min(...V.map(v=>sjfbFri(k,v)))}% left for the boss${sjfbTbake(k)}</span>`;
}
const sjfbGaa=k=>SJFB.H[k]&&sjfbVindu(k).length&&!sjfbNede(k).length?`<button class="bt" data-do="sjfbgaa" data-id="${k}">Go on</button>`:'';
const sjfbBar=(k,v,dra)=>{const h=SJFB.W[k].h,b=Math.min(100,100-agIgjen(v));return`<div class="sjfbba"${dra?` data-sjfb="${k}"`:''}><i class="sjfbbr" style="width:${b}%"></i><i class="sjfbfr" style="left:${b}%;width:${Math.max(0,100-b-h)}%"></i><i class="sjfbmi" style="width:${h}%"></i>${dra?`<button type="button" class="sjfbhd" id="sjfbhd${k}" data-sjfbh="${k}" style="right:${h}%" role="slider" aria-label="Kept for you, ${SJFBNAVN[k]}" aria-valuemin="0" aria-valuemax="90" aria-valuenow="${h}" aria-valuetext="${h}%"></button>`:''}</div>`};
const sjfbTok=k=>{const d=aiDag(0)?.ax||{};return SJFB.I.filter(i=>i[0]===k).reduce((a,i)=>a+(d[i]?d[i][0]+d[i][1]:0),0)},sjfbGitt=k=>{const n=SJFB.N[k],t=sjfbTok(k);return n?`${nf(n)} today${!SJFB.F[k]&&SJFB.M[k]?`, ${nf(SJFB.M[k])} at full speed`:''}${t?`, ${sjfbMill(t)} tokens in those chats`:''}`:'None today'};
function sjfbKort(k){
  // Betales den per bruk, går sjefen aldri, og da er det ingenting å velge.
  const V=sjfbVindu(k),l=sjfbNivaa(k),w=SJFB.W[k],per=!V.length&&agSt[k]==='ingen';
  return`<section class="sjfbai" data-sjfbk="${k}" aria-label="${SJFBNAVN[k]}"><header>${ico(k==='c'?'Claude':'ChatGPT')}<div><h3>${SJFBNAVN[k]}</h3>${sjfbStatus(k)}</div>${sjfbGaa(k)}${per?'':`<div class="ss" role="group" aria-label="How much, ${SJFBNAVN[k]}">${Object.keys(SJFBNIV).map(n=>`<button data-do="sjfbniv" data-id="${k}${n}" aria-pressed="${n===l}">${n}</button>`).join('')}</div>`}</header>${V.map((v,i)=>`<div class="sjfbml${i?'':' sjfbstor'}"><span>${v[0]===10080?'This week':agStor(agLengde(v[0]))}</span>${sjfbBar(k,v,!i)}</div>`).join('')}${V.length?`<div class="sjfbfo"><span><i class="sjfbbr"></i>Used</span><span><i class="sjfbfr"></i>For the boss</span><span><i class="sjfbmi"></i>Kept for you<b>${w.h}%</b></span></div>`:''}${per?'':`<div class="sjfbra"><span>Tasks a day<em>${sjfbGitt(k)}</em></span><span class="sjfbtl"><button data-do="sjfbtak" data-id="${k}-1" aria-label="Fewer tasks for ${SJFBNAVN[k]}"${w.d<=1?' disabled':''}>${ic('minus')}</button><b>${w.d}</b><button data-do="sjfbtak" data-id="${k}1" aria-label="More tasks for ${SJFBNAVN[k]}"${w.d>=50?' disabled':''}>${ic('plus')}</button></span></div>`}</section>`;
}
// Øverst i Settings, AI. Er programmet eldre enn siden, finnes ikke grensene, og da vises ingenting.
function sjfbInnst(row,sw){
  if(Date.now()-sjfbVent>2e3){sjfbVent=Date.now();setTimeout(()=>{sjfbHent();agHent()})}const A=SJFB?sjfbAI():[];if(!A.length)return[];
  return[`<div class="sjfb"><h3>How much the boss can use</h3>${SJFB.kl===null?'':sjfbNatt()}${A.map(sjfbKort).join('')}</div>`,row('Go on by itself when the limit resets','',sw('sjfbf',SJFB.f),'sjfbf'),row('Tell me when the boss stops','',sw('sjfbs',vValg('sjefstopp').m),'sjfbs')];
}
// I panelet på Team. Merkene ~ holder klassene utenfor navnebyttet der.
const sjfbLite=()=>!SJFB||!sjfbAI().length?'':`<h3>How much it can use</h3>${sjfbAI().map(k=>`<div class="sjfbli"><div>${ico(k==='c'?'Claude':'ChatGPT')}<b>${SJFBNAVN[k]}</b><span>${sjfbNivaa(k)||'Your own'}</span></div>${sjfbVindu(k).length?sjfbBar(k,sjfbVindu(k).reduce((a,b)=>agIgjen(b)<agIgjen(a)?b:a),false):''}<div>${sjfbStatus(k)}${sjfbGaa(k)}</div><small>${nf(SJFB.N[k]-(SJFB.F[k]?0:SJFB.M[k]))} of ${nf(SJFB.W[k].d)} tasks today</small></div>`).join('')}<button class="bt" data-do="sjfbvis">${ic('settings')}Change how much</button>`.replace(/class="([^"]*)"/g,(m,c)=>`class="${c.split(' ').map(x=>x==='i'?x:'~'+x).join(' ')}"`);
/* Bare kortet som er endret, tegnes på nytt, så ingenting annet rører seg. */
function sjfbTegn(k){
  const e=document.querySelector(`[data-sjfbk="${k}"]`);if(!e)return;const t=document.createElement('template');t.innerHTML=sjfbKort(k);const n=t.content.firstElementChild,A=[...e.querySelectorAll('.sjfbba')],B=[...n.querySelectorAll('.sjfbba')];e.classList.toggle('sjfbdrar',sjfbDrar===k);
  if(A.length!==B.length||!!e.querySelector('.ss')!==!!n.querySelector('.ss')||!!e.querySelector('header>.bt')!==!!n.querySelector('header>.bt'))return e.replaceWith(n);
  A.forEach((b,i)=>[...b.children].forEach((x,j)=>{x.style.cssText=B[i].children[j].style.cssText}));for(const s of['.sjfbst','.sjfbra em'])e.querySelector(s).replaceWith(n.querySelector(s));const s=(q,f)=>{const a=e.querySelector(q),b=n.querySelector(q);if(a&&b)f(a,b)};
  s('.sjfbfo b',(a,b)=>{a.textContent=b.textContent});s('.sjfbtl b',(a,b)=>{a.textContent=b.textContent});s('.sjfbhd',(a,b)=>{for(const x of['aria-valuenow','aria-valuetext'])a.setAttribute(x,b.getAttribute(x))});
  const P=[...n.querySelectorAll('button[data-do]')];[...e.querySelectorAll('button[data-do]')].forEach((x,i)=>{if(P[i].hasAttribute('aria-pressed'))x.setAttribute('aria-pressed',P[i].getAttribute('aria-pressed'));x.disabled=P[i].disabled});
}
const sjfbRen=o=>{const t=x=>Number.isFinite(x)?x:0,f=(x,a,b,ny)=>Number.isInteger(x)&&x>=a&&x<=b?x:ny,W=k=>({h:f(o.W?.[k]?.h,0,90,20),d:f(o.W?.[k]?.d,1,50,10)}),F=k=>o.F?.[k]&&agTid(o.natt)?{h:f(o.F[k].h,0,90,20),d:f(o.F[k].d,1,50,10)}:null,S=k=>o.S?.[k]?{t:t(o.S[k].t),til:agTid(o.S[k].til)?o.S[k].til:0}:null;return o?.W?{W:{c:W('c'),x:W('x')},kl:f(o.kl,0,23,null),natt:agTid(o.natt)?o.natt:0,F:{c:F('c'),x:F('x')},M:{c:t(o.M?.c),x:t(o.M?.x)},f:o.f!==false,N:{c:t(o.N?.c),x:t(o.N?.x)},H:{c:o.H?.c===true,x:o.H?.x===true},S:{c:S('c'),x:S('x')},I:(Array.isArray(o.I)?o.I:[]).filter(i=>/^[cx][0-9a-f]{12}$/.test(i))}:null};
async function sjfbHent(){
  if(!own||demo||!loaded||sjfbHenter||sjfbDrar||playing())return;sjfbHenter=true;const før=JSON.stringify(SJFB);
  try{const o=sjfbRen(JSON.parse(await desk.fs.readFile('sjefbruk:')));if(!sjfbDrar&&o){const ny=!SJFB;SJFB=o;sjfbVarsle();if(ny&&page==='innstillinger')draw();else if(document.querySelector('.sjfbna'))sjfbNattTegn();else for(const k of'cx')sjfbTegn(k);if(JSON.stringify(SJFB)!==før)LT.panel()}}catch{}finally{sjfbHenter=false}
}
async function sjfbSkriv(o){let s='';try{s=await desk.fs.writeFile('sjefbruk:',JSON.stringify(o))}catch{}if(s!=='ok')say('That didn’t work. Try again in a moment.');await sjfbHent();if(s!=='ok')for(const k of'cx')sjfbTegn(k)}
const sjfbSett=(k,h,d)=>{SJFB.W[k]={h,d};sjfbTegn(k);return sjfbSkriv({k,h,d})};
// Ett varsel for hver gang den stopper ved streken.
function sjfbVarsle(){
  for(const k of'cx'){const s=SJFB.S[k],m='sjs'+k,M=store.varselMinne||{};if(!s){if(m in M&&sjfbVindu(k).length&&!sjfbNede(k).length){const{[m]:_,...R}=M;store.varselMinne=R;dirty=true;varselBorte(id=>id.startsWith('sjefstopp'+k))}continue}
    const r=Math.round((s.til||s.t)/36e5);if(m in M&&(Math.abs(M[m]-r)<=2||!s.til))continue;store.varselMinne={...M,[m]:r};dirty=true;varsle('sjefstopp',{id:'sjefstopp'+k+r,T:`Your AI boss has used its part of ${AGN[k]}`,s:!SJFB.f?'It waits for you to press Go on.':s.til?`It goes on ${agNaar(s.til)}.`:'It goes on when the limit resets.',k:['Show','sjefvis']})}
}
const SJFBDO={sjfbnkl:(_,b)=>{const r=(b||$('sjfbnk')).getBoundingClientRect();meny([5,6,7,8,9,10,11,12].map(n=>['clock','Until '+sjfbKl(n),()=>{SJFB.kl=n;sjfbNattTegn();sjfbNattSett(!!SJFB.natt,n)},{valgt:n===SJFB.kl}]),r.left,r.bottom+6)},sjfbniv:i=>{const[h,d]=SJFBNIV[i.slice(1)];return sjfbSett(i[0],h,d)},sjfbtak:i=>{const k=i[0],w=SJFB.W[k];return sjfbSett(k,w.h,Math.max(1,Math.min(50,w.d+ +i.slice(1))))},sjfbgaa:async k=>{SJFB.H[k]=false;sjfbTegn(k);LT.panel();await sjfbSkriv({gjor:'videre',k})},sjfbvis:()=>{LT.lukk();velgDel('AI');location.hash='innstillinger'}};
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-sjfb]');if(!b||e.button||!SJFB)return;const k=b.dataset.sjfb,før=SJFB.W[k].h;e.preventDefault();sjfbDrar=k;$('sjfbhd'+k)?.focus({preventScroll:true});
  // Siden kan tegnes på nytt mens du drar, så linjen finnes fram hver gang.
  const til=m=>{const r=document.querySelector(`[data-sjfb="${k}"]`)?.getBoundingClientRect();if(r?.width){SJFB.W[k].h=Math.max(0,Math.min(90,Math.round((r.right-m.clientX)/r.width*20)*5));sjfbTegn(k)}},slutt=m=>{removeEventListener('pointermove',til);removeEventListener('pointerup',slutt);removeEventListener('pointercancel',slutt);sjfbDrar='';if(m.type==='pointercancel')SJFB.W[k].h=før;sjfbTegn(k);if(SJFB.W[k].h!==før)sjfbSett(k,SJFB.W[k].h,SJFB.W[k].d)};
  addEventListener('pointermove',til);addEventListener('pointerup',slutt);addEventListener('pointercancel',slutt);til(e)});
document.addEventListener('keydown',e=>{const k=e.target.dataset?.sjfbh;if(!k||!SJFB)return;const h=SJFB.W[k].h,n={ArrowLeft:h+5,ArrowUp:h+5,ArrowRight:h-5,ArrowDown:h-5,Home:0,End:90}[e.key];if(n===undefined)return;e.preventDefault();const v=Math.max(0,Math.min(90,n));if(v!==h)sjfbSett(k,v,SJFB.W[k].d)});
document.addEventListener('change',e=>{const i=e.target.id,v=e.target.checked;if(i==='sjfbn'&&SJFB)sjfbNattSett(v,SJFB.kl);else if(i==='sjfbf'&&SJFB){SJFB.f=v;sjfbSkriv({gjor:'fortsett',f:v})}else if(i==='sjfbs'&&!venterPåFil()){store.varsel={...store.varsel,sjefstopp:{m:v,w:v}};save()}});
setInterval(()=>{if(document.hidden)return;if(document.querySelector('.sjfb'))agHent().then(sjfbHent);else sjfbHent()},2e4);
