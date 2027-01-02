/* Enda mer i søket (Mathias valgte 2.1.2027: he-bannersok, he-brytersok, he-projsok og he-tallsok A): bannerne og eventene som er ute, brytere på raden, prosjektene og chattene, og tallene fra Stats. Settes inn foran sokefelt.js av build.py. */
/* ---------- Bannere og eventer: «banner», «genshin events», navnet på en karakter ---------- */
const SALORD=/^(?:(.+?)\s+)?(banners?|bannere|events?|eventer)$/,salIko=x=>{const a=x.y==='b'&&evlAnsikt(x).find(a=>a.id);return a?`<span class="sknb">${svImg(a.id,34)}</span>`:ico(x.g)};
// Navnet, «banner» eller «event» etter et spill, eller ordet alene. Bare spillene dine, og aldri et spill du har skjult.
function salBannere(m,q){
  if(demo||q.length<3||m.feil)return{G:[],foran:false};const o=SALORD.exec(q),n=o?.[1]?smkSpill(o[1]):'';if(o?.[1]&&!n)return{G:[],foran:false};
  const nå=Date.now(),slag=o&&(/^b/.test(o[2])?['b']:['e','o']),L=evlAlle().filter(x=>!skjultSpill(x.g)&&x.y!=='v'&&(!x.b||x.b>nå)&&(o?(!n||x.g===n)&&slag.includes(x.y):m(x.n)));
  const A=L.filter(x=>!(x.a>nå)).sort((a,b)=>(a.b||1e15)-(b.b||1e15)).slice(0,sokN(o?6:3)),E=L.filter(x=>x.a>nå).sort((a,b)=>a.a-b.a).slice(0,sokN(o?4:2));
  return{G:[['On now',A.map(salBanner)],['After that',E.map(salBanner)]].filter(g=>g[1].length),foran:!!o};
}
function salBanner(x){
  const nå=Date.now(),naar=x.a>nå?`From ${evlD(x.a)}`:x.b?`Until ${evlSlutt(x)}`:'',sub=vis(x.g)+(x.y==='b'?'':', event'),gaa=()=>evlVis(x.i);
  return[salIko(x),x.n,naar,gaa,{to:sub,enter:'Open in Events',titt:()=>{
    const g=medNavn(x.g),N=x.y==='b'?[x.n,...x.n.split(/, | and /)].map(gkLik):[],k=sknAlle().find(r=>r.D.n===x.g&&N.includes(gkLik(r.navn)));VIST.set(g.id,g);soktF=[['calendar-days','Open in Events',gaa],...(k?[['user','Character',gaaTil(svAdr(k.D.n,'characters',k.x.id))]]:[])];
    const niva=k&&(k.sr?k.x.bygg?.karakter?.niva:k.x.niva),c=k&&!k.sr&&gkC(k.x),T=[...(niva?[[nf(niva),'your level']]:[]),...(c?[[c,'yours']]:[])];
    return`${spillPynt(g)}<div class="sktb"><b class="saln">${esc(x.n)}</b><p class="m">${esc([vis(x.g),naar.replace(/^[UF]/,c=>c.toLowerCase())].filter(Boolean).join(', '))}</p>${T.length?sktTall(T):''}${sktKnapper()}</div>`}}];
}
/* ---------- Brytere: raden slår av og på med Enter, og søket står ---------- */
// Bare rader i Settings med én vanlig bryter og ingenting annet å velge. De som åpner en boks med mer om hva de gjør, åpnes i Settings som før.
const SALIKKE='#prpaa,[data-rgs],.swn,:disabled',salV=new Map;
function salBryter(r){
  const S=r.querySelectorAll('input,select,button,textarea,a'),e=S[0];if(S.length!==1||!e.matches('input.sw')||e.matches(SALIKKE))return null;const D=e.dataset,k=e.id?'#'+e.id:Object.keys(D).length===1?Object.entries(D)[0].join('='):'';
  return k&&k!=='tip'?{k,html:e.outerHTML,paa:e.hasAttribute('checked'),om:r.querySelector('p.m')?.textContent.trim()||''}:null;
}
const salPaa=b=>salV.get(b.k)??b.paa;
// Den ekte bryteren brukes når Settings er framme. Ellers får den som hører til bryteren, en kopi som ingen ser.
function salSett(b,paa){
  const[,v]=b.k.split(/=(.*)/),e0=b.k[0]==='#'?$(b.k.slice(1)):[...document.querySelectorAll('input.sw')].find(e=>Object.keys(e.dataset).length===1&&Object.entries(e.dataset)[0].join('=')===b.k&&v!==undefined);let e=e0,d=null;
  if(!e){d=document.createElement('div');d.hidden=true;d.innerHTML=b.html;e=d.firstElementChild;document.body.append(d)}e.checked=paa;salV.set(b.k,paa);e.dispatchEvent(new Event('change',{bubbles:true}));setTimeout(()=>d?.remove(),3e3);
}
function salSnu(navn,b){
  if(venterPåFil()||dobbelt())return;const paa=!salPaa(b),tilbake=()=>{salSett(b,!paa);if($('sf').classList.contains('stor'))smkNytt()};salSett(b,paa);undone=tilbake;say(`${navn} is ${paa?'on':'off'}.`,true);smkNytt();
}
// x er raden fra sokInnst: [navnet, delen, ordene, ordene, ordene, bryteren].
function salRad([n,d,,,,b],f){
  const til=d?'Settings, '+d:'Settings';if(!b)return[sokSy('settings'),n,til,f];const paa=salPaa(b),snu=()=>salSnu(n,b),t=paa?'Turn off':'Turn on';
  return[sokSy('settings'),n,'',snu,{to:til,bli:true,bryter:true,litt:paa?'On':'Off',enter:t,ekstra:`<span class="salb${paa?' paa':''}"></span><span class="skjul">${paa?'On':'Off'}</span>`,valg:()=>[[sokSy('check'),t,'',snu],[sokSy('settings'),'Open in Settings','',f]],titt:()=>{soktF=[['check',t,snu,1],['settings','Settings',f]];return`<div class="soki">${sokSy('settings')}</div><div class="sktb"><b class="saln">${esc(n)}</b>${b.om?`<p class="m">${esc(b.om)}</p>`:''}<p class="saln2"><span>Now</span><b>${paa?'On':'Off'}</b></p>${sktKnapper()}</div>`}}];
}
/* ---------- Prosjektene, chattene og sakene ---------- */
// Bare navn og titler som alt er framme i MAYA. Et prosjekt du har skjult, og en tittel med et spill du har skjult, er ikke med.
function salProsjekt(m,q){
  if(!own||demo||q.length<2||m.feil)return{P:[],C:[]};const S=aprStatus(),grad=sokGrad(q),P0=aprListe(S),P=P0.filter(p=>p.w&&m(aprNavn(p.w))).sort((a,b)=>grad(aprNavn(b.w))-grad(aprNavn(a.w))).slice(0,sokN(3)),med=new Set(P.slice(0,1).map(p=>p.w)),vis0=new Set(P0.map(p=>p.w));
  const R=new Map((AINAA?.L||[]).map(r=>[r.id,r])),levende=[...R.values()].filter(r=>!ayFast(r)&&!aiSkjult(r)).map(r=>[aiW2(r.id)||'',{id:r.id,e:r.e}]),L=q.length>2?[...levende,...P0.flatMap(p=>p.O.filter(o=>!R.has(o.id)).map(o=>[p.w,o]))].map(([w,o])=>{const r=R.get(o.id),t=r?aiTitR(r):AUN.get(o.id)||'';return t&&!nevnerSkjult(t)&&(med.has(w)||m(t))?{w,o,r,t,k:r?aiKol(r):aiNaa(o)?'jobb':''}:null}).filter(Boolean):[];
  const rang={vent:0,jobb:1,tur:2},C=[...new Map(L.map(x=>[x.o.id,x])).values()].sort((a,b)=>(rang[a.k]??3)-(rang[b.k]??3)||b.o.e-a.o.e).slice(0,sokN(4));
  const I=q.length>2?[...SKD].flatMap(([r,D])=>{const w=aprProAv(r);return w&&vis0.has(w)?D.L.filter(x=>!x.lukket&&!x.pr&&!nevnerSkjult(x.t)&&(med.has(w)||m(x.t))).map(x=>({r,w,x})):[]}).slice(0,sokN(3)):[];
  return{P:P.length?[['Projects',P.map(p=>salPro(p,S.get(p.w)))]]:[],C:[['Chats',C.map(salChat)],['Issues',I.map(salSak)]].filter(g=>g[1].length)};
}
// Et trykk utenfor en chat lukker den, så den åpnes først når trykket er ferdig.
const salChatInn=id=>setTimeout(()=>acApne(id));
const salTilPro=(w,f)=>()=>{aiFane='aipro';aiValgt=aiVId(w);if(f){pjsF();pjsFane=f}gaaTil('ai')();$('main').scrollTop=0},salFarge=(t,k)=>t?`<span class="salk ${k}">${esc(t)}</span>`:'';
function salPro(p,s){
  const r=[...SKD].find(([r])=>aprProAv(r)===p.w),n=r?r[1].L.filter(x=>!x.lukket&&!x.pr).length:0,til=salTilPro(p.w),st=s?.vent?[`${s.vent} ${s.vent===1?'needs':'need'} you`,'vent']:s?.jobb?[`${s.jobb} working`,'jobb']:['',''],to=[p.O.length?fl(p.O.length,'chat'):'',n?fl(n,'open issue'):''].filter(Boolean).join(', ');
  return[sokSy(aprIkon(p.w)),aprNavn(p.w),'',til,{to,litt:st[0],ekstra:salFarge(...st),enter:'Open project',titt:()=>{
    const sp=(AINAA?.L||[]).find(r=>aiW2(r.id)===p.w&&(rsAlle(r)||rsVent(r))),k=sp&&rsKort(sp),ja=sp&&rsJaNei(sp);soktF=[['arrow-right','Open project',til],...(sp?[['message-circle','Open the chat',()=>salChatInn(sp.id)]]:p.w!==APRMAYA&&!ideUten(p.w)&&p.O.length?[['plus','New chat',()=>nyApne(aiProOkt(p))]]:[])];const i=soktF.length,kn=sktKnapper();if(ja)soktF.push(...RSJN.map(v=>['',v,()=>salSvar(sp,v)]));
    return`<div class="soki">${sokSy(aprIkon(p.w))}</div><div class="sktb"><b class="saln">${esc(aprNavn(p.w))}</b><p class="m">${p.e?`Last used ${esc(lav0(nearT(p.e)))}`:esc(to)}</p>${sp?`<div class="salq">${rsVent(sp)?'':`<p class="m">${esc(aiProg(sp.id))} asks</p>`}<p>${k.html?k.q:esc(k.q)}</p>${ja?`<div class="soktk">${RSJN.map((v,j)=>`<button type="button" class="bt" data-sokt="${i+j}">${v}</button>`).join('')}</div>`:''}</div>`:''}${kn}</div>`}}];
}
function salChat({w,o,r,t,k}){
  const st=k==='vent'?['Needs you','vent']:k==='jobb'?['Working','jobb']:null;return[ayLogo(o.id),t,st?'':stor1(lav0(nearT(r?.svart||o.e))),()=>salChatInn(o.id),{to:[w?aprNavn(w):'',aiProg(o.id)].filter(Boolean).join(', '),litt:st?.[0]||'',ekstra:st?salFarge(...st):'',enter:'Open the chat',knapp:'Open the chat'}];
}
const salSak=({r,w,x})=>[sokSy('git-branch'),x.t,`#${x.nr}`,()=>{salTilPro(w,'saker')();setTimeout(()=>skApne(x.nr,r))},{to:aprNavn(w),enter:'Read it',knapp:'Read it'}];
// Det samme vernet som når du svarer på raden under AI (rsSend i radsvar.js): står det noe annet i chatten nå, sendes ingenting, og chatten åpnes i stedet.
async function salSvar(r0,v){
  const nr=rsNr(r0),id=r0.id,r=AINAA?.L.find(r=>r.id===id);if(!r||!rsSpor(r)||rsNr(r)!==nr||!rsJaNei(r)||(acUtk.get(id)||'').trim()||acSend||rsSender)return salChatInn(id);if(venterPåFil())return;if(playing())return void say(ACNEI.spill);rsSender=id;let d=null,s='feil';
  try{d=await acLes('aichat',id)}catch{}if(!d||!Array.isArray(d.S)||d.spor?.length||!['skriv','bak','felles'].includes(d.kan)||!rsRen(d.S.filter(x=>x[0]==='c').at(-1)?.[1]||'').includes(r.sp.q)){rsSender='';return salChatInn(id)}
  try{s=await desk.fs.writeFile('aisend:',JSON.stringify({id,tekst:v}))}catch{}rsSender='';if(s!=='sender'&&s!=='koe')return void say(ACNEI[{annet:'vindu'}[s]||s]||'It didn’t get through. Try again in a moment.');
  rsBesvart(id);acSporK=++acKall;acSvarK.set(id,acKall);acHenter=false;acG.add(id);if(s==='sender'){acFor.set(id,v);rsFolg(id,v)}say('Sent.');if(page==='ai')draw();
}
/* ---------- Tallene fra Stats ---------- */
// Bare områder som alt er regnet ut. De regnes ett om gangen etter at søket er åpnet (SOKVARM), så en bokstav aldri venter på dem.
const SALIKO={games:'gamepad-2',music:'music',ai:'sparkles',coding:'file-code',pc:'monitor',maya:'chart-column'};let salFerdig=0;
function salTall(m,q){
  if(demo||q.length<4||m.feil)return{L:[],foran:false};const ord=/\s/.test(q),T=alsTreff(q,true).filter(t=>t.rad&&t.v&&t.ord&&(ord||t.r<1)).slice(0,sokN(ord?6:3));return{L:T.map(salTal),foran:ord&&T.length>0&&T.some(t=>t.r<2)};
}
const salDag=(o,k)=>({pc:()=>smkPc(k),games:()=>svDagen(k),music:()=>smkMus(k),ai:()=>smkAi(k)}[o]);
function salTal(t){
  const r=t.rad,k=r.naar?.k,dag=k&&!r.naar.slutt&&salDag(t.o,k),alle=()=>alsGaa(t),om=ALSNAVN[t.o];return[sokSy(SALIKO[t.o]),t.navn,'',dag||alle,{to:[om,t.under].filter(Boolean).join(', '),litt:t.v,ekstra:`<span class="salv">${esc(t.v)}</span>`,enter:dag?'Open the day':'Open in Stats',titt:()=>{
    soktF=[...(dag?[['calendar','Open the day',dag]]:[]),['chart-column',dag?`All ${om.replace(/^The /,'')} stats`:'Open in Stats',alle]];const H=t.o==='pc'&&r.id==='mest'&&k?hver(-until(k)):null,M=!H&&alsKan(r)?(alsHusk('m'+t.id,r.mnd)||[]).slice(-12).filter(x=>typeof x[1]==='number'):[],V=H||M.map(x=>x[1]),topp=Math.max(0,...V);
    const navn=x=>fmt(from(x+'-01'),{month:'short',year:'numeric'}),snitt=H&&alsRegn('pc').flatMap(g=>g.rader).find(x=>x.id==='snitt'),T=[...(snitt?[[alsT(snitt.v,snitt.f),'average day']]:[]),...(r.uke!==undefined&&r.uke!==null?[[(r.pluss&&r.uke>0?'+':'')+alsT(r.uke,r.f),r.naar?'best this week':'this week']]:[])];
    return`${V.length>1&&topp>0?`<div class="salg"><div role="img" aria-label="${H?'Hour by hour':'Month by month'}">${V.map(v=>`<i style="height:${v>0?Math.max(3,Math.round(v/topp*100)):2}%"></i>`).join('')}</div><p class="m">${H?'<span>00</span><span>06</span><span>12</span><span>18</span><span>24</span>':`<span>${navn(M[0][0])}</span><span>${navn(M.at(-1)[0])}</span>`}</p></div>`:`<div class="soki">${sokSy(SALIKO[t.o])}</div>`}<div class="sktb"><b>${esc(t.v)}</b><p class="m">${esc([t.navn,dag?svLang(k):t.under].filter(Boolean).join(', '))}</p>${T.length?sktTall(T):''}${sktKnapper()}</div>`}}];
}
// Hvert område for seg etter at søket er åpnet. Har du alt skrevet noe, kommer tallene inn når det siste er klart.
const salVarm=Object.keys(ALSNAVN).map((o,i,A)=>()=>{alsRegn(o);if(i===A.length-1&&q0()&&!sokVed&&Date.now()-salFerdig>2e3){salFerdig=Date.now();smkNytt()}});
/* ---------- Plassen i treffene ---------- */
// ut er gruppene fra finnTreff. Skrev du «banner», står bannerne øverst. Ellers står alt dette etter spillene og det som kan åpnes.
function salInn(ut,m,q){
  const B=salBannere(m,q),P=salProsjekt(m,q),T=salTall(m,q),tall=T.L.length?[['Your numbers',T.L]]:[],i=ut.findIndex(g=>g[0]==='Characters')+1,j=ut.findIndex(g=>g[0]==='Screenshots');
  return[...(B.foran?B.G:[]),...ut.slice(0,i),...(B.foran?[]:B.G),...P.P,...(P.P.length?P.C:[]),...(T.foran?tall:[]),...ut.slice(i,j),...(P.P.length?[]:P.C),...(T.foran?[]:tall),...ut.slice(j)];
}
// I det lille vinduet kommer MAYA fram når du velger en av disse.
const SALFORAN=['On now','After that','Projects'],SALVINDU=[...SALFORAN,'Chats','Issues','Your numbers'];
