/* Lim inn et bilde i en melding (ai-bilde B), og den samme oppgaven i flere prosjekter (ai-fler A). Mathias valgte dem 2.1.2027. Settes inn foran start.js av build.py. */
/* ---------- Bildene over teksten ---------- */
// CBL er bildene som venter i et felt: 'ny' for New chat, ellers id-en til chatten. Hvert er {id fra programmet (tom til det er lagret), url, t: type}. Bare i minnet.
const CBL=new Map,cblSendt=new Map,CBLMAKS=4;
const cblNokkel=f=>f==='nyf'?'ny':f==='acf'?acId:'',cblFelt=k=>k==='ny'?'nyf':'acf',cblL=k=>CBL.get(k)||[],cblIds=k=>cblL(k).map(b=>b.id).filter(Boolean),cblVent=k=>cblL(k).some(b=>!b.id);
function cblTegn(f){
  const e=$(f)?.closest('.sfe');if(!e)return;let r=e.querySelector(':scope>.cblr');const L=cblL(cblNokkel(f)),h=L.map((b,i)=>`<li class="${b.id?'':'cblv'}"><img src="${b.url}" alt="Picture ${i+1}"><button data-do="cblbort" data-id="${f}|${i}" aria-label="Remove picture ${i+1}" title="Remove">${ic('x')}</button></li>`).join('');
  if(!h)return r?.remove();if(!r){r=document.createElement('ul');r.className='cblr';r.setAttribute('aria-label','Pictures');e.prepend(r)}if(r.cblH!==h){r.cblH=h;r.innerHTML=h}
}
const cblNytt=k=>{k==='ny'?nyTegn():k===acId&&acTegn()};
const cblLes=fil=>new Promise((ja,nei)=>{const r=new FileReader;r.onload=()=>ja(r.result);r.onerror=nei;r.readAsDataURL(fil)});
async function cblLegg(k,filer){
  if(!own||demo)return;if(playing())return void say(ACNEI.spill);
  for(const fil of filer){
    if(cblL(k).length>=CBLMAKS)return void say('Four pictures fit in one message.',false,'',{slag:'info'});if(fil.size>4e7)return void say('That picture is too big. Try a smaller one.');
    const b={id:'',url:''};try{b.url=await cblLes(fil)}catch{return void say('MAYA couldn’t read that picture.')}if(cblL(k).length>=CBLMAKS)return;CBL.set(k,[...cblL(k),b]);cblNytt(k);let id='';try{id=await desk.fs.writeFile('aibilde:',b.url)}catch{}
    if(/^[0-9a-f]{24}$/.test(id))b.id=id;else{CBL.set(k,cblL(k).filter(x=>x!==b));say('MAYA couldn’t read that picture.')}cblNytt(k);
  }
}
// Er det tekst på utklippstavlen også, for eksempel fra et regneark, er det teksten du vil ha.
document.addEventListener('paste',e=>{const k=['nyf','acf'].includes(e.target.id)&&cblNokkel(e.target.id),D=e.clipboardData;if(!k||!D||D.getData('text/plain'))return;const F=[...D.items].filter(x=>x.kind==='file'&&/^image\//.test(x.type)).map(x=>x.getAsFile()).filter(Boolean);if(!F.length)return;e.preventDefault();cblLegg(k,F)});
// Sendt: bildene huskes til vi vet at meldingen kom fram. Kommer den tilbake i feltet, gjør bildene det også.
const cblHusk=(L,id,t)=>{if(L.length){cblSendt.set(id+'\n'+t,L);if(cblSendt.size>20)cblSendt.delete(cblSendt.keys().next().value)}};
function cblTatt(k,id,t){cblHusk(cblL(k),id,t);CBL.delete(k)}
// Filen kan være ryddet bort siden sist. Bildet ligger fortsatt her, så det lagres på nytt, og Send venter til det er gjort. Svaret er id-ene, eller null når det ikke gikk.
async function cblNyFil(L){const ut=[];for(const b of L){let id='';try{id=await desk.fs.writeFile('aibilde:',b.url)}catch{}if(!/^[0-9a-f]{24}$/.test(id))return null;ut.push(id)}return ut}
function cblIgjen(k){const L=cblL(k).map(b=>({...b,id:''}));if(!L.length)return;CBL.set(k,L);cblNyFil(L).then(I=>{if(cblL(k).some(b=>L.includes(b))){if(I)L.forEach((b,i)=>{b.id=I[i]});else{CBL.set(k,cblL(k).filter(b=>!L.includes(b)));say('The picture is gone. Paste it again.')}cblNytt(k)}})}
function cblTilbake(id,t,k=id){const n=id+'\n'+t,L=cblSendt.get(n);if(!L)return;cblSendt.delete(n);CBL.set(k,[...L,...cblL(k)].slice(0,CBLMAKS));cblIgjen(k)}
/* ---------- Flere prosjekter ---------- */
// NY.fler er prosjektene du har lagt til med haken, [{fra, w}], ved siden av det som er valgt med et vanlig trykk.
const FLRMAKS=4,flrAlle=N=>[{fra:N.fra,w:N.w},...(N.k==='b'?[]:N.fler||[])],flrN=()=>NY&&NY.k!=='b'&&NY.fra?flrAlle(NY).length:1;
function flrHak(p){
  if(NY.k==='b')return'';const A=flrAlle(NY),paa=A.some(x=>x.w===p.w),full=!paa&&A.length>=FLRMAKS;
  return`<button class="flrh" role="checkbox" data-do="flrhak" data-id="${esc(p.id)}" aria-checked="${paa}" aria-label="Also in ${esc(aprNavn(p.w))}"${full?' disabled title="Four projects at most"':''}>${paa?ic('check'):''}</button>`;
}
function flrVelg(id){
  if(!NY||NY.sender)return;const p=nyProsjekter().find(p=>p.id===id);if(!p)return;const F=NY.fler||[];NY.feil='';
  if(p.w===NY.w){if(F.length){[{fra:NY.fra,w:NY.w}]=F;NY.fler=F.slice(1)}}else if(F.some(x=>x.w===p.w))NY.fler=F.filter(x=>x.w!==p.w);else if(!NY.fra){NY.fra=p.id;NY.w=p.w}else if(F.length<FLRMAKS-1)NY.fler=[...F,{fra:p.id,w:p.w}];nyTegn();
}
// Den samme meldingen til hvert prosjekt, én etter én. De som ikke kom i gang, står igjen i feltet med grunnen.
async function flrSend(N,t,b){
  const A=flrAlle(N),klar=[];let feil=null;for(const x of A){if(playing())feil={x,st:'spill'};else{const r=await nyStart(N.k,x.fra,t,x.w,b);if(r.st==='sender'){klar.push({...x,id:r.id});cblHusk(cblL('ny'),r.id,t);continue}feil={x,st:r.st}}break}N.sender=false;
  // Saken hører til prosjektet sitt. Er det ikke med, hører den til den første.
  if(N.sak&&klar.length){const s=klar.find(x=>x.w===N.sak.w)||(skfAv(N.sak.r,N.sak.nr)?null:klar[0]);if(s){skfKnytt(N.sak,[s.id]);const f=nyFra.get(s.id);if(f)f.sak=N.sak}}
  if(klar.length){localStorage.setItem('maya-acsendt',1);avtHent()}if(!feil){CBL.delete('ny');if(NY===N){nyLevert(N);nyTegn()}say(`Started in ${fl(klar.length,'project')}.`);return}
  const R=A.slice(klar.length);N.fra=R[0].fra;N.w=R[0].w;N.fler=R.slice(1);cblIgjen('ny');N.feil=`${klar.length?`Started in ${klar.map(x=>aprNavn(x.w)).join(' and ')}. `:''}${aprNavn(feil.x.w)}: ${nyFeil(feil.st,N.k)}`;if(NY===N)nyTegn();
}
const CBLDO={cblbort:v=>{const[f,i]=v.split('|'),k=cblNokkel(f),L=cblL(k).filter((_,j)=>j!==+i);L.length?CBL.set(k,L):CBL.delete(k);cblNytt(k);$(f)?.focus()},flrhak:flrVelg};
