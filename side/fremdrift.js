/* AI, Projects, Progress. Først MAYA sin egen side: hva som lages, hva som er opp til deg, hva som kommer og hva som er ute. Tegnet av Team Idé (skisser/oversikt-1, A). Settes inn etter minide.js av build.py.
   Listen er todo.json i det private lageret (MI i minide.js), og vises som ren tekst. Out now og søylene er versjonslisten (VLOGG). Ingen varsler og ingen tall på menyen. De andre prosjektene står under «De andre prosjektene». */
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
/* ---------- De andre prosjektene ---------- */
// Progress i hvert prosjekt (valgt av Mathias 2.1.2027, skisser/natt-100, ai-frem). Ingen egen liste: Being made er chattene som jobber, Up to you er dem som spør, Next er idéene du sa ja til og de åpne sakene, og Done er endringene i Git.
// Det som ikke finnes (ikke i Git, ikke på GitHub), er utelatt. Navn, idéer, saker og endringer er skrevet av andre, og vises som ren tekst.
// FRJA={prosjekt: [[id, navn, steg]]} er idéene du sa ja til, fra sist gang, så de står der før filene er lest (pjsSist i prosjektside.js).
const FRJA=new Map,frMer=new Set;let frVis='',frVisW='',frLeser=false;
const frAndre=()=>pjsI()&&pjsF()==='frem'&&!aprErMaya(pjsNavn()),frJa=w=>{const D=IDX.get(w);return D?.st==='ok'?D.L.filter(x=>ideHarSvart(x)==='yes'&&x.st?.v!=='done').sort((a,b)=>b.s.t-a.s.t).map(x=>[x.id,x.n,x.st?.v||'']):FRJA.get(w)};
async function frHent(){
  const p=frAndre()&&own&&!demo&&!roBorte()&&!playing()&&!frLeser&&pjsProsjekt();if(!p||ideUten(p.w))return;frLeser=true;const før=JSON.stringify(IDX.get(p.w)),feil=ideFeil.has(p.w);
  try{await ideLes(p)}finally{frLeser=false}if(JSON.stringify(IDX.get(p.w))!==før){ideBilderBort();pjsHusk()}else if(feil===ideFeil.has(p.w))return;if(frAndre())soft();
}
setInterval(frHent,3e4);roNaar(frHent);
// {lages, deg}: samtalene i prosjektet, den siste øverst. h er navnet, alt gjort om til ren tekst.
function frChats(v){
  const G={lages:[],deg:[]},sett=new Set,uten=[],inn=(k,h,gjor,id,e)=>G[k].push({h,i:'message-circle',s:'Chat',m:k==='deg'?'Answer':'Building',gjor,id,e});
  for(const p of beP)if(beW(p)===v.w){const k=beKol(p),r=beR(p).find(Boolean);sett.add(p.c).add(p.x);if(k==='vent'||k==='jobb')inn(k==='vent'?'deg':'lages',r?aiTit(r):esc(beSpm(p).replace(/\s+/g,' ').slice(0,80))||'Two answers','beapne',p.t,p.t)}
  for(const r of AINAA?.L||[]){if(sett.has(r.id)||aiW2(r.id)!==v.w)continue;sett.add(r.id);if(ayFast(r))continue;if(aiVenter(r))inn('deg',aiTit(r),rsVent(r)&&r.fast?'aivindu':'acapne',r.id,r.e);else if(aiKol(r)==='jobb')inn('lages',aiTit(r),'acapne',r.id,r.e)}
  for(const o of v.O)if(!sett.has(o.id)&&aiNaa(o)){uten.push(o.id);inn('lages',pjsTit(o),'acapne',o.id,o.e)}
  if(uten.length)setTimeout(auNavn,0,uten);for(const k in G)G[k].sort((a,b)=>b.e-a.e);return G;
}
// Kolonnene: [id, navn, kortene]. Uten kort (null) betyr at de ikke er lest ennå.
function frDeler(v){
  const C=AINAA||aiFeil?frChats(v):{lages:null,deg:null},J=ideUten(v.w)?[]:frJa(v.w),l=pjsLager(),S=l&&SKD.get(l.r),D=PJSE.get(v.w),K=[['lages','Being made',C.lages],['deg','Up to you',C.deg]];
  const N=[...(J||[]).map(([id,n,st])=>({h:esc(n),i:'lightbulb',s:'Idea',m:st==='building'||st==='testing'?IDESTEG[st]:'',gjor:'fride',id})),...(S?.L||[]).filter(x=>!x.lukket&&!x.pr).sort((a,b)=>b.nr-a.nr).map(x=>({h:esc(x.t),i:'git-branch',s:`Issue ${x.nr}`,gjor:'sakapne',id:x.nr}))];
  K.push(['neste','Next',N.length||(J||ideFeil.has(v.w)||IDX.has(v.w))&&(l?S||skFeil.has(l.r):SKR)?N:null]);
  if(!ideUten(v.w)&&(!D||D.st==='ok'))K.push(['ute','Done',D?D.L.map(([,t,n])=>({h:esc(n||'No message'),i:'check',s:`${nearT(t)} ${klok(t)}`})):null]);return K;
}
const frKort2=x=>{const inn=`<b>${x.h}</b><small>${ic(x.i)}<span>${x.s}</span>${x.m?`<em>${x.m}</em>`:''}</small>`;return`<li>${x.gjor?`<button class="frd" data-do="${x.gjor}" data-id="${esc(String(x.id))}"${x.gjor==='sakapne'?` aria-expanded="${skId===x.id}"`:''}>${inn}</button>`:`<div class="frd frdf">${inn}</div>`}</li>`};
// Git gir de 20 siste endringene, så er det så mange, kan det være flere.
const frTall=(k,L)=>!L?'':k==='ute'&&L.length>=20?'20+':L.length;
function frSide(v){
  const w=v.w,K=frDeler(v),fyll=K.find(x=>x[2]?.length);if(!IDX.has(w)&&!ideFeil.has(w))setTimeout(frHent);
  if(!fyll&&K.every(x=>x[2]))return`<section>${tomSide('layout-grid','Nothing here yet','Chats, ideas and changes in this project show up here.',pjsNy(v))}</section>`;
  // På en smal side vises én kolonne. Den første med noe i, til du velger en annen, og den bytter ikke av seg selv mens du leser.
  if(frVisW!==w){frVisW=w;frVis=''}const vis=K.some(x=>x[0]===frVis)?frVis:(fyll||K[0])[0];if(!frVis&&K.every(x=>x[2]))frVis=vis;
  return`<section class="frs"><div class="frn" role="group" aria-label="Show">${K.map(([k,n,L])=>`<button data-do="frvis" data-id="${k}" aria-pressed="${vis===k}" style="--p:${FRFARGE[k]}"><i></i>${n} ${frTall(k,L)}</button>`).join('')}</div><div class="frk frp n${K.length}" data-vis="${vis}">${K.map(([k,n,L])=>{const mer=frMer.has(w+'|'+k);
    return`<section class="frc" data-k="${k}" style="--p:${FRFARGE[k]}"><h3><i></i>${n}<small>${frTall(k,L)}</small></h3>${!L?`<div class="frv" aria-busy="true" aria-label="${n}"></div>`:L.length?`<ul>${(mer?L:L.slice(0,FRUTE)).map(frKort2).join('')}</ul>`:'<p class="frt">Nothing here</p>'}${L?.length>FRUTE?`<button class="bt frm" data-do="frvismer" data-id="${esc(w+'|'+k)}" aria-expanded="${mer}">${mer?'Show less':'Show more'}</button>`:''}</section>`}).join('')}</div></section>`;
}
/* ---------- Trykkene ---------- */
// Nei takk lagres sammen med de andre svarene og sendes etterpå. Undo tar det bort igjen.
async function frSvar(id,nei){const x=MI?.T?.find(x=>x.id===id);if(!x)return false;x.nei=nei;miSkriver++;let s='feil';try{s=await desk.fs.writeFile('minsvar:',JSON.stringify({id,v:nei?'no':''}))}catch{}finally{miSkriver--}
  const nå=MI?.T?.find(x=>x.id===id);if(s==='ok'){MI.usendt=true;miSend();return true}if(nå)nå.nei=!nei;if(frVises())draw();say('Couldn’t save your answer. Try again in a moment.');return false}
async function frNei(id){
  const k=frKnapp(id);frLukk(false);if(k&&!glRolig())try{await k.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(-24px)'}],{duration:220,easing:GLSTOR,fill:'forwards'}).finished}catch{}
  const l=frSvar(id,true);draw();document.querySelector('.frc[data-k=deg] .frd')?.focus({preventScroll:true});if(await l){undone=()=>{frSvar(id,false);draw()};say('Taken off your list.',true)}
}
const FRDO={frvis:k=>{frVis=k;draw();document.querySelector('.frn [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})},frvismer:k=>{if(!frMer.delete(k))frMer.add(k);draw()},fride:id=>{PJSDO.pjsfane('ideer');ideFelt='';ideListe='yes';ideApen=id;draw();document.querySelector('.iql [aria-expanded=true]')?.scrollIntoView({block:'nearest'})},
  frapne:id=>{if(frId===id)return frLukk();frId=id;frMerk();frTegn();if(fmTast)$('frp')?.focus({preventScroll:true})},frlukk:()=>frLukk(),frnei:frNei,frkol:k=>{frLukk(false);frKol=k;draw();document.querySelector('.frn [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})},frmer:()=>{frFlere=!frFlere;draw()},
  frsenere:()=>{frSenere=!frSenere;const b=document.querySelector('.frlk');b?.setAttribute('aria-expanded',frSenere);b?.nextElementSibling.classList.toggle('ut',frSenere)}};
addEventListener('resize',()=>{const e=$('frp');if(e)frPlass(e)});addEventListener('hashchange',()=>{if(frId&&!frVises())frLukk(false)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!frId||e.defaultPrevented||$('dlg').open||$('smeny')||e.target.closest?.('#top'))return;e.preventDefault();frLukk()});
// Et trykk utenfor lukker. Et annet kort bytter innholdet. Har trykket åpnet en annen side, går panelet bort.
addEventListener('click',e=>{if(!frId)return;if(!frVises())return frLukk(false);if(e.target.isConnected&&!getSelection()?.toString()&&!e.target.closest?.('#frp,.frd,#msg,#slin,#tip,dialog,#smeny'))frLukk()});
