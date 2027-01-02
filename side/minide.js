/* AI, Ideas: MAYA sin egen side. Én idé om gangen, og et felt for dine egne idéer. Det som er bestemt, står på Progress (fremdrift.js). Tegnet av Team Idé (skisser/ideas-2, A). Settes inn etter ideer.js av build.py.
   Alt ligger i et privat lager på GitHub som du kobler til én gang. Det hentes og sendes av program/src/minide.js. Alt i det er skrevet av andre: det vises som ren tekst. */
const MIFRA='0'.repeat(16);
// miVis: null til du velger selv. Da vises MAYA først når lageret er koblet til.
let MI=null,MIL=[],miVis=null,miListe='vent',miNr=0,miSiste=null,miOpp=false,miKob='',miKobler=false,miHentT=0,miSkriver=0,miT=0,miUtk='',miNyTekst='',miGml=false;
const miPaa=()=>pjsI()&&(aiValgt===APRMAYA||aprErMaya(pjsNavn())&&(miVis??MI?.st==='ok')),miVises=()=>ideVises()&&miPaa(),miI=l=>MIL.filter(x=>(x.s?x.s.v==='yes'||x.s.v==='no'||x.s.v==='later'?x.s.v:'no':'vent')===l),miVent=()=>MI?.st==='ok'?miI('vent').length:0;
// Det du har sagt ja til og skrevet selv, står øverst i Next på Progress (fremdrift.js) til det har fått sin egen linje i todo.json.
const miAlle=()=>{const T=MI?.T||[],har=new Set(T.map(x=>x.fra).filter(Boolean));return[...(MI?.E||[]).filter(x=>!har.has(x.id)).map(x=>({id:x.id,n:x.n,a:'From you',st:'new'})),...miI('yes').filter(x=>!har.has(x.id)).sort((a,b)=>b.s.t-a.s.t).map(x=>({id:x.id,n:x.n,a:x.a||'',st:'new'})),...T]};
/* ---------- Hente og sende ---------- */
// Det som ble lest sist, står der med en gang, også etter en omstart. Det som er ferdig, trengs bare for å vite hvilke idéer som er tatt inn.
function miSist(){if(MI||!own||demo)return;const v=sistTa('minliste');if(v?.a?.st!=='ok'||!Array.isArray(v.a.T)||!Array.isArray(v.a.E)||!Array.isArray(v.L))return;MI=v.a;MIL=v.L;miGml=true}
const miSe=()=>{miLes();if(Date.now()-miHentT>6e4)miHent()},miTegn=()=>{if(ideVises()||frVises())draw()};
async function miLes(){if(!own||demo||miSkriver||miOpp||playing())return;try{const[a,b]=await Promise.all([desk.fs.readFile('minliste:'),desk.fs.readFile('ideer:'+MIFRA)].map(p=>p.then(JSON.parse)));if(miSkriver||miOpp)return;const L=(Array.isArray(b.L)?b.L:[]).filter(x=>x&&x.id&&x.n),nytt=JSON.stringify([a,L])!==JSON.stringify([MI,MIL]);if(!nytt)return;const st=miGml?'':MI?.st;miGml=false;ideBilderBort();MI=a;MIL=L;if(a.st==='ok')sistGjem('minliste',{a:{...a,T:a.T.map(x=>x.st==='done'?{id:x.id,st:'done',fra:x.fra}:x)},L});else sistGlem('minliste');if(ideVises()||frVises())soft();if(st!=='ok'&&a.st==='ok')miHent()}catch(e){if(!MI&&!/EBUSY/.test(e?.message)){MI={st:'feil'};if(miVises()||frVises())soft()}}}
async function miHent(spor){if(!own||demo||MI?.st!=='ok'||playing())return;miHentT=Date.now();try{await desk.fs.writeFile('minhent:',spor?'1':'')}catch{}await miLes()}
const miSend=()=>{clearTimeout(miT);miT=setTimeout(()=>miHent(),3e3)};
setTimeout(miLes,4e3);
// Er noe ikke sendt, prøves det igjen hvert femte minutt. Ellers hentes det bare mens siden er åpen.
const miTikk=()=>{if(roBorte()&&!MI?.usendt)return;const ser=!roBorte()&&(miVises()||frVises());if(ser)miLes();if((ser||MI?.usendt)&&Date.now()-miHentT>3e5)miHent()};setInterval(miTikk,8e3);roNaar(miTikk);
/* ---------- Siden ---------- */
const miKn=x=>`<div class="mikn">${[['yes','Approve','Y'],['later','Maybe later','L'],['no','No','N']].map(([k,t,q])=>`<button class="bt${k==='yes'?' bk':''}" data-do="misvar" data-id="${k}" aria-keyshortcuts="${q}">${k==='yes'?ic('check'):''}${t}<kbd aria-hidden="true">${q}</kbd></button>`).join('')}${x.str?`<span class="m">${IDESTR[x.str]} to build</span>`:''}</div>`;
const miNaa=()=>{const L=miI('vent');if(miNr>=L.length)miNr=0;return L[miNr]||null};
const miBilde=x=>{const n=`${MIFRA}|${x.id}|a`;return x.B.includes('a')?`<button class="iqb" data-do="iqstor" data-id="${n}" data-iqb="${n}" aria-label="Show the picture in full size"></button>`:''};
const miKort=x=>`<article class="mik" data-mi="${esc(x.id)}">${miBilde(x)}<div class="mitx"><h3>${esc(x.n)}</h3>${x.b?`<p>${esc(x.b)}</p>`:''}</div>${miKn(x)}</article>`;
const miGamle=l=>{const L=miI(l);return L.length?`<ul class="migl">${L.map(x=>`<li><div><b>${esc(x.n)}</b>${x.b?`<p>${esc(x.b)}</p>`:''}</div><button class="bt" data-do="mitilbake" data-id="${esc(x.id)}">Move to Waiting</button></li>`).join('')}</ul>`:`<p class="mitom">${l==='no'?'Nothing you have said no to.':'Nothing for later.'}</p>`};
const miFeil=()=>{const f=MI.feil;if(f==='inn')return`<div class="iqj" role="status">${ic('git-branch')}<span>GitHub needs you to sign in again</span><button class="bt" data-do="milogg">Sign in</button></div>`;if(!f||!MI.usendt&&f!=='git')return'';return`<div class="iqj" role="status">${ic('git-branch')}<span>${f==='git'?'Git wasn’t found on this PC, so nothing is fetched or sent.':'Your last answers are saved here, but not sent yet. MAYA tries again by itself.'}</span></div>`};
const miKoble=()=>`<form class="iqbe" id="mikob"><h3>${pjsF()==='frem'?'Progress on MAYA':'Ideas for MAYA'}</h3><div><input class="in" id="milenke" placeholder="https://github.com/…" aria-label="Link to your private repository" value="${esc(miUtk)}" autocomplete="off" spellcheck="false" ${miKobler?'readonly':''}><button class="bt bk" ${miKobler?'disabled':''}>${miKobler?`${aySpinn}Connecting…`:'Connect'}</button></div><p class="m">Paste the link to your private repository on GitHub. You only do this once.</p><p class="er" role="alert">${esc(miKob)}</p></form>`;
// Det du har sagt ja til, ligger på Progress. Dette er den eneste veien dit herfra.
const miGodkjent=()=>{const n=frGodkjent();return n?`<button class="migk" data-do="frgaa">${nf(n)} approved on Progress${ic('arrow-right')}</button>`:''};
function miFane(){
  miSist();if(!MI)return'<div class="empty" aria-busy="true" aria-label="Ideas"></div>';if(MI.st==='feil')return tomSide('lightbulb','Couldn’t read the ideas','MAYA tries again by itself in a moment.');if(MI.st!=='ok')return miKoble();
  const x=miListe==='vent'?miNaa():null,S=miSiste;
  return`<div class="mide"><div class="miv"><form class="miel" id="mieg"><input class="in" id="miegen" maxlength="200" placeholder="Write your own idea" aria-label="Write your own idea" value="${esc(miNyTekst)}" autocomplete="off"><button class="bt">${ic('plus')}Add</button></form>${miFeil()}
   <div class="miln"><div class="ss" role="group" aria-label="Ideas">${[['vent','Waiting'],['later','Later'],['no','No']].map(([k,t])=>`<button data-do="miliste" data-id="${k}" aria-pressed="${miListe===k}">${t}<span class="iqn">${miI(k).length||''}</span></button>`).join('')}</div>${miGodkjent()}${x&&miI('vent').length>1?`<button class="bt" data-do="mihopp">Skip${ic('arrow-right')}</button>`:''}</div>
   ${miListe!=='vent'?miGamle(miListe):x?miKort(x):'<div class="mitom"><h3>No ideas waiting</h3></div>'}<p class="mian" role="status">${S?`<span>${esc(S.t)}</span><button data-do="miangre">Undo</button>`:''}</p></div></div>`;
}
/* ---------- Trykkene ---------- */
const miInn=(e,fra,ms=300)=>e&&!glRolig()&&e.animate([{opacity:0,transform:fra},{opacity:1,transform:'none'}],{duration:ms,easing:GLSTOR});
async function miLagre(x,v){const før=x.s;x.s=v?{v,k:'',t:Date.now()}:null;miSkriver++;let s='feil';try{s=await desk.fs.writeFile('ideesvar:',JSON.stringify({fra:MIFRA,id:x.id,v,k:'',nr:x.nr}))}catch{}finally{miSkriver--}
  if(s==='ok'){MI.usendt=true;miSend();return true}x.s=før;miSiste=null;if(ideVises())draw();say(ideGrunn(s));return false}
async function miSvar(v){
  const x=miNaa();if(miOpp||miListe!=='vent'||!x)return;miOpp=true;const k=document.querySelector('.mik');
  try{if(k&&!glRolig())await k.animate([{transform:'none',opacity:1},{transform:v==='yes'?'translateX(60px)':v==='no'?'translateX(-60px)':'translateY(26px)',opacity:0}],{duration:220,easing:GLSTOR,fill:'forwards'}).finished}catch{}
  miOpp=false;miSiste={x,t:v==='yes'?`${x.n} is in Next on Progress.`:v==='no'?`${x.n} will not be suggested again.`:`${x.n} is under Later.`};const l=miLagre(x,v);draw();miInn(document.querySelector('.mik'),'translateX(36px)');await l;
}
async function miEgen(id,n){miSkriver++;let s='feil';try{s=await desk.fs.writeFile('minegen:',JSON.stringify({id,n}))}catch{}finally{miSkriver--}if(s==='ok'){MI.usendt=true;miSend();return true}return false}
async function miLegg(){
  const f=$('miegen'),n=f.value.replace(/\s+/g,' ').trim();if(!n||MI?.st!=='ok')return;const e={id:'e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),n,t:Date.now()};f.value=miNyTekst='';MI.E.unshift(e);miSiste={e,t:`${n} is in Next on Progress.`};draw();$('miegen')?.focus({preventScroll:true});
  if(!await miEgen(e.id,n)){MI.E=MI.E.filter(x=>x!==e);miSiste=null;miNyTekst||=n;draw();say('Couldn’t save your idea. The disk may be full, or the folder is locked.')}
}
const MIFEIL={lenke:'That isn’t a link to a repository on GitHub.',aapent:'That repository is open to everyone. Make it private on GitHub first.',git:'Git wasn’t found on this PC.',nett:'Couldn’t reach GitHub. Check that you are online.',inn:'GitHub didn’t let MAYA in. Check the link, and that you signed in with the right account.',spill:'Close the game first, and try again.'};
document.addEventListener('submit',async e=>{if(e.target.id==='mieg'){e.preventDefault();return miLegg()}if(e.target.id!=='mikob')return;e.preventDefault();if(miKobler)return;miUtk=$('milenke').value.trim();miVis=true;miKobler=true;miKob='';draw();let s='feil';try{s=await desk.fs.writeFile('minkoble:',miUtk)}catch{}miKobler=false;miKob=s==='ok'?'':MIFEIL[s]||'Couldn’t connect. Try again.';if(s==='ok'){miUtk='';await miLes()}miTegn()});
document.addEventListener('input',e=>{if(e.target.id==='milenke')miUtk=e.target.value;if(e.target.id==='miegen')miNyTekst=e.target.value});
Object.assign(IDEDO,{iqhvor:k=>{if(miPaa()===!!k)return;miVis=!!k;miSiste=null;draw();if(!k)return ideHent();miSe()},misvar:miSvar,miliste:k=>{miListe=k;miSiste=null;draw()},mihopp:()=>{miNr++;miSiste=null;draw();miInn(document.querySelector('.mik'),'translateX(36px)')},milogg:()=>miHent(true),
  mitilbake:id=>{const x=MIL.find(x=>x.id===id);if(x){miLagre(x,'');draw()}},miangre:()=>{const S=miSiste;if(!S)return;miSiste=null;if(S.e){MI.E=MI.E.filter(x=>x.id!==S.e.id);miEgen(S.e.id,'')}else{const x=MIL.find(x=>x.id===S.x.id);if(x){miLagre(x,'');miListe='vent';miNr=Math.max(0,miI('vent').indexOf(x))}}draw();if(S.x)miInn(document.querySelector('.mik'),'translateX(-36px)')}});
document.addEventListener('keydown',e=>{if(!miVises()||e.repeat||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||$('dlg').open||$('smeny')||e.target.closest?.('input,textarea,select,aside,#top,#meny')||!document.querySelector('.mik'))return;const v={y:'yes',l:'later',n:'no'}[e.key.toLowerCase()];if(v){e.preventDefault();miSvar(v)}});
