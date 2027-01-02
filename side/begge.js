/* Spørre Claude Code og Codex samtidig (Mathias valgte A, skisser/begge-ai-1): siden Two answers og raden på Now. Selve valget Both står i nyokt.js. Settes inn foran start.js av build.py.
   program/src/aichat.js husker hvilke to samtaler som hører sammen, bare med id-er. Ingen av dem kan endre filer før du har valgt. Id-ene, klassene og DO-navnene begynner med be. */
// beP=[{c, x, t}]: id-ene til de to og når du spurte. Mangler den ene, startet den aldri.
let beP=[],beHenter=false,beFane='c',beGaar=false;const beD=new Map,beTekst=new Map,beBilde=new Map;
const beId=/^[cx][0-9a-f]{12}$/,beAdr=t=>'ai/b'+t,beT=()=>page==='ai'?+(/^#ai\/b(\d{10,16})$/.exec(location.hash)?.[1]||0):0,beHer=()=>{const t=beT();return t?beP.find(p=>p.t===t)||null:null},beI=id=>beP.find(p=>p.c===id||p.x===id);
function beTa(o){beP=(Array.isArray(o.P)?o.P:[]).filter(p=>p&&Number.isSafeInteger(p.t)&&['c','x'].every(k=>p[k]===''||beId.test(p[k])&&p[k][0]===k)&&(p.c||p.x));if(beT()&&!beHer()&&!beGaar)location.replace('#ai');const med=new Set(beP.flatMap(p=>[p.c,p.x]));for(const id of beD.keys())if(!med.has(id))beD.delete(id);for(const t of beTekst.keys())if(Date.now()-t>6e4&&!beP.some(p=>p.t===t)){beTekst.delete(t);beBilde.delete(t)}}
/* ---------- Hvordan det går ---------- */
const beSvar=d=>(d?.S||[]).filter(m=>m[0]==='c'),beOver=d=>['ferdig','feil','stoppet','angret'].includes(d?.send?.st),beTok=d=>{const a=d.S.find(m=>m[0]==='m')?.[2],b=beSvar(d).at(-1)?.[2],s=Math.round((b-a)/1e3);return!(a&&b&&s>0)?'Done':s<60?`Took ${s} s`:`Took ${Math.floor(s/60)} min${s%60?` ${s%60} s`:''}`};
// les, skriv, spor, ferdig eller stopp. Det første som leses, kan mangle svaret på om den er i gang. Da venter vi.
function beSt(p,k){
  const id=p[k],d=beD.get(id);if(!id)return'stopp';if(acSpor(id).length)return'spor';if(!d)return'les';const har=beSvar(d).length;
  if(!beOver(d)&&(/^(sender|ko|ser)$/.test(d.kan)||d.iGang))return har?'skriv':'les';return har&&!['feil','stoppet','angret'].includes(d.send?.st)?'ferdig':'stopp';
}
const beStT=(p,k,st=beSt(p,k))=>st==='ferdig'?beTok(beD.get(p[k])):st==='stopp'?'Stopped':st==='spor'?'Needs your answer':`${aySpinn}${st==='skriv'?'Writing':'Reading the project'}`;
// Spørsmålet slik du skrev det. Det ligger i samtalene, og bare i minnet her.
const beSpm=p=>beTekst.get(p.t)||[p.c,p.x].map(id=>beD.get(id)?.S.find(m=>m[0]==='m')).find(Boolean)?.[1]||'';
/* ---------- Siden ---------- */
const beInni=(p,k,st)=>{const id=p[k],d=beD.get(id),f=st==='stopp'?`<p class="befe">${!id?`${AGN[k]} didn’t start.`:d?.send?.st==='stoppet'?'You stopped it.':`${AGN[k]} stopped before it was done.`}${d?.send?.feil?` ${esc(d.send.feil)}`:''}</p>`:'';return beSvar(d).map(m=>`<div>${acTekst(skIChat(m[1],id))}</div>`).join('')+acSpor(id).map(acBoks).join('')+f};
const beFot=(k,st)=>st==='stopp'?`<button class="bt" data-do="beigjen" data-id="${k}"${beGaar||ncSpill()?' disabled':''}>${ic('rotate-ccw')}Try again</button>`:`<button class="bt bk" data-do="bevelg" data-id="${k}"${st!=='ferdig'||beGaar?' disabled':''}>Go on with ${AGN[k]}</button>`;
const beKort=(p,k)=>{const st=beSt(p,k);return`<article class="besv${beFane===k?' paa':''}" data-be="${k}" aria-label="${AGN[k]}"><header>${ayLogo(k)}<b>${AGN[k]}</b><small>${beStT(p,k,st)}</small></header><div class="betk acb">${beInni(p,k,st)}</div><footer>${beFot(k,st)}</footer></article>`};
const beGjor=p=>['c','x'].some(k=>['les','skriv','spor'].includes(beSt(p,k)))?`<button class="bt" data-do="bestopp">Stop</button>`:`<button class="bt" data-do="beborte">Remove from the board</button>`;
function beSide(){
  const p=beHer();if(!p){return['Two answers','','','<section><p class="m empty" role="status">Reading the answers…</p></section>']}
  beHent();return['Two answers','',`${agDel()}<span id="begj">${beGjor(p)}</span>`,`<section class="bes"><nav class="fnr befn" aria-label="Answers">${['c','x'].map(k=>`<button data-do="befane" data-id="${k}" aria-pressed="${beFane===k}">${ic(k==='c'?'logo-claude':'logo-codex')}${AGN[k]}<small>${beStT(p,k)}</small></button>`).join('')}</nav><div class="besp">${acTekst(beSpm(p))}</div><div class="beto">${beKort(p,'c')+beKort(p,'x')}</div><p class="skjul" role="status" id="besi"></p></section>`];
}
// Bare det som er nytt, byttes, så resten av siden står stille mens svarene kommer.
function beTegn(){
  const p=beHer(),S=document.querySelector('.bes');if(!p)return;if(!S)return void(page==='ai'&&soft());const sett=(e,h)=>{if(e&&e.beH!==h){if(e.innerHTML!==h){const f=e.contains(document.activeElement)&&document.activeElement.dataset.do;e.innerHTML=h;if(f)e.querySelector(`[data-do=${f}]`)?.focus({preventScroll:true})}e.beH=h}};
  const q=acTekst(beSpm(p));if(q)sett(S.querySelector('.besp'),q);sett($('begj'),beGjor(p));
  for(const k of['c','x']){const st=beSt(p,k),a=S.querySelector(`[data-be=${k}]`),T=a.querySelector('.betk'),h=beInni(p,k,st),s=beStT(p,k,st);sett(a.querySelector('header small'),s);sett(S.querySelector(`.befn [data-id=${k}] small`),s);sett(a.querySelector('footer'),beFot(k,st));
    if(T.beH!==h){const n=document.createElement('div');n.innerHTML=h;const N=[...n.children];N.forEach((e,i)=>{const g=T.children[i];if(!g){e.classList.add('beny');T.append(e)}else if(g.innerHTML!==e.innerHTML)g.replaceWith(e)});while(T.children.length>N.length)T.lastChild.remove();T.beH=h}
    if(a.beSt&&a.beSt!==st&&['ferdig','spor','stopp'].includes(st))$('besi').textContent=`${AGN[k]} ${st==='ferdig'?'answered':st==='spor'?'needs your answer':'stopped'}`;a.beSt=st}
  acMerk();
}
// De to leses så lenge siden vises. Er en av dem ferdig, leses den ikke igjen.
async function beHent(){
  const p=beHer();if(!p||beHenter||!own||demo||roBorte()||playing())return;beHenter=true;
  try{await 0;for(const k of['c','x']){const id=p[k],d=beD.get(id);if(!id||d&&d.kan!=='ser'&&['ferdig','stopp'].includes(beSt(p,k)))continue;const n=await acLes('aichat',id);if(beI(id)&&Array.isArray(n.S)){if(n.kan==='ser'&&d)n.kan=d.kan;beD.set(id,n)}}}catch{}finally{beHenter=false}beTegn();
}
setInterval(()=>{if(beT())beHent()},1200);roNaar(beHent);
/* ---------- Å spørre, velge og prøve igjen ---------- */
const beSkriv=async(f,o)=>{let s='';try{s=await desk.fs.writeFile(f,JSON.stringify(o))}catch{}return s},beJson=s=>{try{return JSON.parse(s)||{st:'feil'}}catch{return{st:'feil'}}};
// Et oppslag startet før trykket, skal ikke legge seg over det som er nytt.
const beNy=()=>{acSporK=++acKall;acHenter=false;acSist=0},beVekk=id=>{if(id)aiMerkId('aivekk',id,Date.now()+15e3)};
async function beStart(fra,tekst,w,b=[]){
  const r=beJson(await beSkriv('aibegge:',{fra,tekst,...(b.length?{b}:{})}));if(r.st!=='sender')return r;const p={c:beId.test(r.c)?r.c:'',x:beId.test(r.x)?r.x:'',t:r.t};if(!Number.isSafeInteger(p.t)||!p.c&&!p.x)return{st:'feil'};
  for(const id of[p.c,p.x])if(id){nyW.set(id,w);acG.add(id)}if(b.length)p.b=1;beP=[...beP,p];beTekst.set(p.t,tekst);if(b.length)beBilde.set(p.t,cblL('ny'));beNy();return{st:'sender',t:p.t};
}
async function beVelg(k){
  const p=beHer();if(!p||beGaar||beSt(p,k)!=='ferdig'||venterPåFil())return;beGaar=true;beTegn();const s=await beSkriv('aibeggevalg:',{t:p.t,k});
  if(s!=='ok'&&s!=='borte'){beGaar=false;beTegn();return say('That didn’t work. Try again in a moment.')}
  const b=document.querySelector(`.besv[data-be=${k==='c'?'x':'c'}]`);if(s==='ok'&&b?.offsetWidth&&!glRolig())await b.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${k==='c'?40:-40}px)`}],{duration:240,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'}).finished.catch(()=>{});
  const d=beD.get(p[k]);beP=beP.filter(q=>q!==p);beNy();if(s==='ok'){beVekk(p[k==='c'?'x':'c']);skfBytt(p[k==='c'?'x':'c'])}if(d)acHusk.set(p[k],d.S);beGaar=false;aiFane='ainaa';aiValgt='';location.hash='ai';acApne(p[k]);
}
async function beIgjen(k){
  const p=beHer(),tekst=beSpm(p||{});if(!p||beGaar||beSt(p,k)!=='stopp'||ncSpill()||venterPåFil())return;if(!beTekst.has(p.t)&&[p.c,p.x].some(id=>beD.get(id)?.S.find(m=>m[0]==='m')?.[3]))return say('The question is too long to send again from here. Copy it into a new chat.');
  if(!tekst)return say('MAYA couldn’t read the question. Ask it again in a new chat.');/* Bildet må følge med, ellers svarer de to på hver sin ting. */if(p.b&&!beBilde.has(p.t))return say('The picture in this question is gone. Ask it again in a new chat.');beGaar=true;beTegn();const b=p.b?await cblNyFil(beBilde.get(p.t)):[];if(!b){beGaar=false;beTegn();return say('The picture in this question is gone. Ask it again in a new chat.')}const r=beJson(await beSkriv('aibegge:',{t:p.t,k,tekst,...(b.length?{b}:{})}));beGaar=false;
  if(r.st==='sender'&&beId.test(r.id)){const g=p[k];beVekk(g);skfBytt(g,r.id,p[k==='c'?'x':'c']);if(g&&nyW.has(g)||p[k==='c'?'x':'c'])nyW.set(r.id,aiW2(g||p[k==='c'?'x':'c']));beP=beP.map(q=>q.t===p.t?{...q,[k]:r.id}:q);beD.delete(g);acG.add(r.id);beNy();beHent()}else say(r.st==='borte'?'These two don’t belong together any more.':nyFeil(r.st,k));beTegn();
}
async function beBorte(){
  const p=beHer();if(!p||beGaar||venterPåFil())return;const s=await beSkriv('aibeggevalg:',{t:p.t,k:''});if(s==='jobber')return say('One of them is still working. Stop it first.');if(s!=='ok'&&s!=='borte')return say('That didn’t work. Try again in a moment.');
  beP=beP.filter(q=>q!==p);beNy();beVekk(p.c);beVekk(p.x);aiFane='ainaa';aiValgt='';location.hash='ai';say('Removed from the board. Both chats are still in the project.');
}
/* ---------- Raden på Now ---------- */
// Én rad for de to. Et svar fra i går er ikke din tur lenger, som for de andre samtalene.
const beKol=p=>[p.c,p.x].some(id=>id&&acSpor(id).length)?'vent':acG.has(p.c)||acG.has(p.x)?'jobb':ayNylig({e:p.t})?'tur':'ro',bePar=(L,k)=>[...beP.filter(p=>beKol(p)===k).sort((a,b)=>b.t-a.t).map(p=>[{be:p}]),...L];
const beR=p=>[p.c,p.x].map(id=>AINAA?.L.find(r=>r.id===id)),beW=p=>aiW2(p.c||p.x);
function beRad(p,pro){
  const R=beR(p),r=R.find(Boolean),k=beKol(p),n=[p.c,p.x].filter((id,i)=>id&&!(R[i]&&aiKol0(R[i])==='stopp')).length,t=k==='jobb'?'asking both':k==='vent'?'one of them has a question':n===2?'two answers':n?'one answer':'both stopped';
  return`<li class="aprc beli${k==='vent'?' vent':''}" data-ay="b${p.t}"><button data-do="beapne" data-id="${p.t}"><span class="belg">${ayLogo('c')}${ayLogo('x')}</span><span><b>${r?aiTit(r):esc(beSpm(p).replace(/\s+/g,' ').slice(0,80))||'Two answers'}</b><small>${k==='jobb'?aySpinn:''}<span>${pro?`${aiNavn(beW(p))}, ${t}`:t[0].toUpperCase()+t.slice(1)}</span></small></span>${k==='vent'?'<em>Answer</em>':ic('chevron-right')}</button></li>`;
}
// På tavlen, treet og de andre visningene står radene øverst.
const beListe=()=>beP.length?`<ul class="beul">${[...beP].sort((a,b)=>b.t-a.t).map(p=>beRad(p,true)).join('')}</ul>`:'';
const BEDO={beapne:t=>{acLukk();location.hash=beAdr(t)},befane:k=>{beFane=k;for(const e of document.querySelectorAll('.besv'))e.classList.toggle('paa',e.dataset.be===k);for(const e of document.querySelectorAll('.befn button'))e.setAttribute('aria-pressed',e.dataset.id===k)},bevelg:beVelg,beigjen:beIgjen,beborte:beBorte,
  bestopp:async()=>{const p=beHer();for(const k of['c','x'])if(p?.[k]&&!['ferdig','stopp'].includes(beSt(p,k))){let s='';try{s=await desk.fs.writeFile('aistoppsend:',p[k])}catch{}if(s!=='ok'&&s!=='borte')say('Couldn’t stop it. Try again.')}beHent()}};
