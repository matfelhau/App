/* AI, Projects, MAYA, Progress: hva som lages, hva som er opp til deg, hva som kommer og hva som er ute. Tegnet av Team Idé (skisser/oversikt-1, A). Settes inn etter minide.js av build.py.
   Listen er todo.json i det private lageret (MI i minide.js), og vises som ren tekst. Out now og søylene er versjonslisten (VLOGG). Ingen varsler og ingen tall på menyen. */
const FRKOL=[['lages','Being made','#2f6df0'],['deg','Up to you','#d8790f'],['neste','Next','#7a53d6'],['senere','Later','#6b7280'],['ute','Out now','#1c8a55']],FRFARGE=Object.fromEntries(FRKOL.map(x=>[x[0],x[2]])),FRNAVN=Object.fromEntries(FRKOL),
  FRIKON={Music:'music',Everywhere:'layout-grid',Play:'gamepad-2',Settings:'settings',AI:'sparkles',Stats:'chart-column','Top bar':'mic',Recording:'video',PC:'monitor',Arcade:'trophy',Home:'layout-grid',Overview:'layout-grid',Torn:'map',Alerts:'bell',Menu:'list',Spending:'coins'},FRUTE=7,FRMER=40;
let frId='',frKol='lages',frFlere=false,frSenere=false;
const frVises=()=>pjsI()&&pjsF()==='frem'&&aprErMaya(pjsNavn());
// Hva slags sted en nyhet hører til, lest av teksten. Er det tvil, er det Everywhere.
const frSted=t=>/Game Market/.test(t)?'Arcade':/^Stats\b|character page/.test(t)?'Stats':/\b(clips?|recordings?)\b/i.test(t)?'Recording':/^(Music|Songs?|Artists?|Playlists?)\b|Spotify/.test(t)?'Music':/^Torn\b/.test(t)?'Torn':/^Arcade\b/.test(t)?'Arcade':/^Settings\b/.test(t)?'Settings':/\bAI\b|Claude|Codex/.test(t)?'AI':/^(Library|Genshin|Honkai|Arknights|Neverness|Brown Dust|Wuthering|Zenless|Gacha|Daily run|Road|Cards)\b/.test(t)?'Play':'Everywhere';
const frUt=()=>VLOGG.slice(0,60).flatMap(v=>[...v.n||[],...v.r||[]].map((n,i)=>({id:`ute:${v.v}:${i}`,n,a:frSted(n),k:'ute',v:v.v,d:v.d}))).slice(0,FRMER);
const frHvor=x=>x.st==='done'?'':x.st==='question'?'deg':x.steg||x.st==='testing'?'lages':x.st==='later'?'senere':'neste';
// Det du nettopp har sagt ja til eller skrevet selv, står øverst i Next til det får sin egen linje (miAlle).
const frListe=()=>miAlle().map(x=>({...x,k:frHvor(x),ny:x.st==='new'})).filter(x=>x.k&&!x.nei),frFinn=id=>id.startsWith('ute:')?frUt().find(x=>x.id===id):frListe().find(x=>x.id===id);
const frMerke=x=>x.ny?'New':x.k==='lages'?x.steg==='building'?'Building':'Testing':x.k==='deg'?{pick:'Your pick',optional:'Optional'}[x.slag]||'':x.k==='ute'?x.v:'';
const frStedRad=x=>`${ic(FRIKON[x.a]||'sparkles')}<span>${esc(x.a)}</span>`;
const frKort=x=>`<li><button class="frd" data-do="frapne" data-id="${esc(x.id)}" aria-expanded="${frId===x.id}"><b>${esc(x.n)}</b><small>${frStedRad(x)}${frMerke(x)?`<em>${frMerke(x)}</em>`:''}</small></button></li>`;
const frKolonne=(k,L)=>`<section class="frc" data-k="${k}" style="--p:${FRFARGE[k]}"><h3><i></i>${FRNAVN[k]}${k==='ute'?'':`<small>${L.length}</small>`}</h3>${L.length?`<ul>${(k==='ute'&&!frFlere?L.slice(0,FRUTE):L).map(frKort).join('')}</ul>`:'<p class="frt">Nothing here</p>'}${k==='ute'&&L.length>FRUTE?`<button class="bt frm" data-do="frmer" aria-expanded="${frFlere}">${frFlere?'Show less':'Show more'}</button>${frFlere?'<a class="bt frm" href="#versjoner">All versions</a>':''}`:''}</section>`;
function frTopp(){
  const S=VLOGG[0],i=key(Date.now()),D=Array.from({length:7},(_,n)=>pluss(i,n-6)),N=Object.fromEntries(D.map(d=>[d,0]));for(const v of VLOGG){const d=key(v.d);if(has(N,d))N[d]+=(v.n||[]).length+(v.r||[]).length}
  const maks=Math.max(1,...Object.values(N)),sum=add(Object.values(N));
  return`<div class="frtopp"><div><span><b>${S.v}</b><small>Newest version, ${lav(nearT(S.d))}</small></span></div><div><span><b>${nf(sum)}</b><small>${sum===1?'change':'changes'} out the last 7 days</small></span><span class="frb" role="img" aria-label="Changes out each day: ${D.map(d=>`${near(-until(d))} ${N[d]}`).join(', ')}">${D.map(d=>`<i data-tip="${near(-until(d))}\n${fl(N[d],'change')}" style="--h:${Math.max(3,N[d]/maks*46)}px"></i>`).join('')}</span></div></div>`;
}
function frFane(){
  miSist();if(!MI)setTimeout(miLes);if(!MI)return'<section class="frs"><div class="empty" aria-busy="true" aria-label="Progress"></div></section>';if(MI.st==='feil')return tomSide('layout-grid','Couldn’t read the list','MAYA tries again by itself in a moment.');if(MI.st!=='ok')return`<section class="iqr">${miKoble()}</section>`;
  const A=frListe(),L=Object.fromEntries(FRKOL.map(([k])=>[k,k==='ute'?frUt():A.filter(x=>x.k===k)]));setTimeout(frTegn);
  return`<section class="frs">${miFeil()}${frTopp()}<div class="frn" role="group" aria-label="Show">${FRKOL.map(([k,n,c])=>`<button data-do="frkol" data-id="${k}" aria-pressed="${frKol===k}" style="--p:${c}"><i></i>${n}${k==='ute'?'':` ${L[k].length}`}</button>`).join('')}</div><div class="frk" data-vis="${frKol}">${FRKOL.filter(x=>x[0]!=='senere').map(([k])=>frKolonne(k,L[k])).join('')}${L.senere.length||frKol==='senere'?`<section class="frl" data-k="senere" style="--p:${FRFARGE.senere}"><button class="frlk" data-do="frsenere" aria-expanded="${frSenere}">Later<small>${L.senere.length}</small>${ic('chevron-down')}</button><div class="frf${frSenere?' ut':''}"><div>${L.senere.length?`<ul>${L.senere.map(frKort).join('')}</ul>`:'<p class="frt">Nothing here</p>'}</div></div></section>`:''}</div></section>`;
}
/* ---------- Panelet ---------- */
const frAdr=u=>{try{const h=new URL(u).hostname.replace(/^www\./,'');return h==='claude.ai'&&/^\/artifact\//.test(new URL(u).pathname)?'See the sketch':`Open ${h}`}catch{return''}};
function frInn(x){
  const valg=x.k==='deg'&&x.slag==='optional',n=x.k==='ute'?3:x.k==='lages'?x.steg==='building'?1:2:-1,t=x.hva||x.b,kn=x.url?`<a class="bt bk" href="${esc(x.url)}" target="_blank" rel="noopener">${esc(frAdr(x.url))}${ic('arrow-up-right')}</a>`:'',nei=valg?`<button class="bt" data-do="frnei" data-id="${esc(x.id)}">No thanks</button>`:'';
  return`<header><h2>${esc(x.n)}</h2><button class="bt ikon" data-do="frlukk" aria-label="Close" title="Close">${ic('x')}</button></header><div class="frin"><p class="frh">${frStedRad(x)}<span>·</span>${FRNAVN[x.k]}</p>${n<0?'':`<ol class="frst" aria-label="${['Planned','Building','Testing','Out'][n]}">${['Planned','Building','Testing','Out'].map((s,i)=>`<li${i<=n?' class="f"':''}${i===n?' aria-current="step"':''}>${s}</li>`).join('')}</ol>`}${t?`${x.k==='deg'?'<h3>What is it?</h3>':''}<p>${esc(t)}</p>`:''}${x.hvorfor?`<h3>Why?</h3><p>${esc(x.hvorfor)}</p>`:''}${x.gjor?`<div class="frgj"><h3>${valg?'If you want it':'What you do'}</h3><p>${esc(x.gjor)}</p>${kn||nei?`<div>${kn}${nei}</div>`:''}</div>`:kn||nei?`<div class="frx">${kn}${nei}</div>`:''}${x.k==='ute'?`<p>Came out in ${x.v}, ${lav(nearT(x.d))} at ${klok(x.d)}.</p>`:''}</div>`;
}
const frPlass=e=>{acPlassen(e);e.style.width=Math.min(400,$('main').getBoundingClientRect().width)+'px'};
// Panelet ligger utenfor siden, så det blir stående når listen tegnes på nytt i bakgrunnen.
function frTegn(){
  let e=$('frp');const x=frId&&frVises()?frFinn(frId):null;if(!x){frId='';e?.remove();return}
  const inn=frInn(x),ny=!e;if(ny){e=document.createElement('aside');e.id='frp';e.tabIndex=-1;document.body.append(e)}else if(e.__inn===inn)return frPlass(e);
  const bytt=!ny&&e.dataset.id!==x.id,f=!ny&&!bytt&&e.contains(document.activeElement)&&document.activeElement.dataset.do;e.__inn=inn;e.dataset.id=x.id;e.setAttribute('aria-label',x.n);e.innerHTML=inn;frPlass(e);if(f)e.querySelector(`[data-do="${f}"]`)?.focus({preventScroll:true});
  if(glRolig())return;if(ny)e.animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:300,easing:GLSTOR});else if(bytt){e.scrollTop=0;e.animate([{opacity:.2},{opacity:1}],{duration:180})}
}
const frKnapp=id=>[...document.querySelectorAll('.frd')].find(b=>b.dataset.id===id),frMerk=()=>{for(const b of document.querySelectorAll('.frd'))b.setAttribute('aria-expanded',b.dataset.id===frId)};
function frLukk(fokus=true){if(!frId)return;const id=frId,e=$('frp'),inne=e?.contains(document.activeElement);frId='';frMerk();if(e){e.id='';e.inert=true;e.className='frut';if(glRolig())e.remove();else e.animate([{transform:'none'},{transform:'translateX(100%)'}],{duration:220,easing:GLSTOR,fill:'forwards'}).finished.then(()=>e.remove(),()=>e.remove())}if(fokus&&inne)frKnapp(id)?.focus({preventScroll:true})}
/* ---------- Trykkene ---------- */
// Nei takk lagres sammen med de andre svarene og sendes etterpå. Undo tar det bort igjen.
async function frSvar(id,nei){const x=MI?.T?.find(x=>x.id===id);if(!x)return false;x.nei=nei;miSkriver++;let s='feil';try{s=await desk.fs.writeFile('minsvar:',JSON.stringify({id,v:nei?'no':''}))}catch{}finally{miSkriver--}
  const nå=MI?.T?.find(x=>x.id===id);if(s==='ok'){MI.usendt=true;miSend();return true}if(nå)nå.nei=!nei;if(frVises())draw();say('Couldn’t save your answer. Try again in a moment.');return false}
async function frNei(id){
  const k=frKnapp(id);frLukk(false);if(k&&!glRolig())try{await k.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-24px)'}],{duration:220,easing:GLSTOR,fill:'forwards'}).finished}catch{}
  const l=frSvar(id,true);draw();document.querySelector('.frc[data-k=deg] .frd')?.focus({preventScroll:true});if(await l){undone=()=>{frSvar(id,false);draw()};say('Taken off your list.',true)}
}
const FRDO={frapne:id=>{if(frId===id)return frLukk();frId=id;frMerk();frTegn();if(fmTast)$('frp')?.focus({preventScroll:true})},frlukk:()=>frLukk(),frnei:frNei,frkol:k=>{frLukk(false);frKol=k;draw();document.querySelector('.frn [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})},frmer:()=>{frFlere=!frFlere;draw()},
  frsenere:()=>{frSenere=!frSenere;const b=document.querySelector('.frlk');b?.setAttribute('aria-expanded',frSenere);b?.nextElementSibling.classList.toggle('ut',frSenere)}};
addEventListener('resize',()=>{const e=$('frp');if(e)frPlass(e)});addEventListener('hashchange',()=>{if(frId&&!frVises())frLukk(false)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!frId||e.defaultPrevented||$('dlg').open||$('smeny')||e.target.closest?.('#top'))return;e.preventDefault();frLukk()});
// Et trykk utenfor lukker. Et annet kort bytter innholdet. Har trykket åpnet en annen side, går panelet bort.
addEventListener('click',e=>{if(!frId)return;if(!frVises())return frLukk(false);if(e.target.isConnected&&!getSelection()?.toString()&&!e.target.closest?.('#frp,.frd,#msg,#slin,#tip,dialog,#smeny'))frLukk()});
