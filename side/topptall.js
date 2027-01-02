/* Tallene ved siden av logoen, på alle sider. Settes inn foran start.js av build.py. */
// store.topptall er høyst fem av: 'tn:<e|n|h|l|reise|ro|penger>' fra Torn, 'g:<spill>' (energien i et gacha-spill), 't|<hva>|<naar>', 'rekke', 'lengst' og 'kort' (se linjetall.js), 'coins', 'jobb', 'vent', 'sanger', 'cpu' og 'gpu'.
// Uten feltet vises de fire fra Torn når Torn er koblet til. En tom liste betyr at du har tatt bort alle.
const TPMAKS=5,TPTN=['tn:e','tn:n','tn:h','tn:l'],TPTORN=[...TPTN,'tn:reise','tn:ro','tn:penger'],TPFAST=['rekke','lengst','kort','coins','jobb','vent','sanger','cpu','gpu'];
const tpGyldig=id=>typeof id==='string'&&(TPTORN.includes(id)||TPFAST.includes(id)||/^g:./s.test(id)||id.startsWith('t|')&&ltGyldig(id));
const renskTopptall=s=>{if(s.topptall===undefined)return;if(Array.isArray(s.topptall))s.topptall=[...new Set(s.topptall.filter(tpGyldig))].slice(0,TPMAKS);else delete s.topptall};
const tpTorn=()=>TNKLAR&&(!!tnHar||tnVent()),tpAlle=()=>Array.isArray(store.topptall)?[...new Set(store.topptall.filter(tpGyldig))].slice(0,TPMAKS):tpTorn()?TPTN:[];
// Et spill som slås sammen med et annet, bytter navn her, og et som slettes, går ut.
const tpBytt=(s,g,n)=>{if(Array.isArray(s.topptall))s.topptall=[...new Set(s.topptall.map(x=>x==='g:'+g?'g:'+n:x))]},tpSlett=(s,N)=>{if(!Array.isArray(s.topptall))return;const L=new Set(N.map(likt));s.topptall=s.topptall.filter(x=>!String(x).startsWith('g:')||!L.has(likt(x.slice(2))))};
let tpApen=false,tpDrag=null,tpSlapp=false,tpMus=null,tpMinne=new Map;
/* ---------- Tallene ---------- */
// Tiden igjen til du lander, i timer, minutter og sekunder.
const tpNed=ms=>{const s=Math.max(0,Math.ceil(ms/1e3)),t=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');return`${t?t+':':''}${t?p(Math.floor(s/60)%60):Math.floor(s/60)}:${p(s%60)}`};
// Tallene fra Torn regnes fram fra det siste svaret, så ingenting spørres herfra. Får MAYA ikke svar, står tallene fra det siste svaret i grått, og før det første svaret står det en strek i stedet for 0.
function tpTornTall(k){
  const B=TNBAR.find(b=>b[0]===k),n=B?B[1]:{reise:'Travel',ro:'Cooldowns',penger:'Money'}[k],i=ic(B?B[2]:{reise:'map-pin',ro:'timer',penger:'coins'}[k]),f=B?B[3]:'',nå=Date.now(),x={n,i,f,til:'#torn'};
  if(!tpTorn())return null;if(!tnD)return{...x,v:'–',graa:true,s:tnFeil?TNFEIL[tnFeil]||'':'Waiting for Torn'};
  const graa=!!tnFeil||nå-tnSist>9e5,E=tnEst(tnD,graa?tnSist:nå),sist=graa?`Last from Torn ${nå-tnSist<864e5?'at ':''}${nå-tnSist<864e5?klok(tnSist):nearT(tnSist)}`:'';
  if(B){const b=E.B[k];return b?{...x,graa,v:nf(b.c),m:nf(b.m),p:b.m?Math.min(100,b.c/b.m*100):0,bj:tpBjelle(k,E,graa),s:sist||(b.c>=b.m?b.c>b.m?'Above full':'Full':b.full<Infinity?tnFull(b.full,nå):'')}:null}
  if(k==='penger')return tnD.p?{...x,graa,v:'$'+nf(tnD.p.w),s:sist}:null;
  // Ankomsttiden er kjent fra det siste svaret, så nedtellingen går her på PC-en, også uten nett.
  if(k==='reise'&&tnD.r&&E.an>nå)return{...x,i:ic('plane'),v:tpNed(E.an-nå),an:E.an,hvor:E.sted==='Torn'?'Home':E.sted,les:`Travel: ${E.sted==='Torn'?'flying home':`to ${tnI(E.sted)}`}, lands at ${tnOm(E.an,nå).split(', in ')[0]}`,s:`${E.sted==='Torn'?'Flying home':`To ${tnI(E.sted)}`}, lands at ${tnOm(E.an,nå).split(', in ')[0]}`};
  if(k==='reise')return tnD.r?{...x,graa,v:E.sted==='Torn'?'In Torn':`In ${tnI(E.sted)}`,s:sist}:null;
  if(!E.harC)return null;const C=[['d','Drug'],['b','Booster'],['m','Medical']].filter(([c])=>E.C[c]>0);
  return{...x,graa,v:C.length?fl(C.length,'cooldown'):'No cooldowns',s:sist||C.map(([c,t])=>`${t} ${dur(Math.max(1,E.C[c]/60))}`).join(', ')};
}
// Bjella på linjen: k er baren, x tallet du får beskjed ved, m taket og t teksten under. Er alle beskjeder om Torn slått av, er det ingen bjelle.
function tpBjelle(k,E,graa){
  const V=vValg('torn'),b=E.B[k],D=tpDrag?.k===k?tpDrag:null;if(!(b.m>1)||!V.m&&!V.w)return null;const x=Math.min(b.m,D?D.x:b.x),paa=!!D||tnPaa(k),naa=Date.now(),t=x<b.m?`Tell me at <strong>${nf(x)}</strong>`:'Tell me when it is <strong>full</strong>';
  let s='';if(paa&&!(graa&&!D)&&!(b.c>=b.m&&x>=b.m&&!D)){const T=tnNaar(tnD.b[k],x,tnD.t);s=t+(b.c>=x?x<b.m?', the next time':'':!E.hjemme?', when you are home':graa||T===Infinity?'':T-naa<864e5?`, ${x<b.m?'about':'at'} ${klok(T)}`:`, in ${dur((T-naa)/6e4)}`)}
  return{k,x,m:b.m,paa,svak:!paa,full:b.c>=b.m&&x>=b.m&&!D,t:s,steg:tpSteg(b.m,tnD.b[k][2])};
}
// Tallene barene går i, for eksempel fem og fem energy. Er det for mange eller for få av dem, brukes et rundt tall.
const tpSteg=(m,inn)=>{if(inn>0&&m/inn>=20&&m/inn<=200)return inn;const n=m/100,p=10**Math.floor(Math.log10(Math.max(1,n)));return Math.max(1,[1,2,5,10].map(x=>x*p).find(x=>x>=n)||1)};
// {n: navnet, v: tallet, i: ikonet, til: siden, f: fargeklassen, m: taket, p: hvor full, s: linjen under, graa}. null når det ikke finnes noe å vise.
function tpLes(id){
  if(id.startsWith('tn:'))return tpTornTall(id.slice(3));
  if(id.startsWith('g:')){const n=id.slice(2),SK=skjulteNavn();if(SK.has(likt(n))||!gqSpill().includes(n))return null;const e=gqEnergi(n);if(!e)return null;return{n:`${esc(e.navn)}, ${esc(vis(n))}`,kort:esc(e.navn),i:ico(n),til:'#gacha',...(e.v===null?{v:'–',graa:true,s:'Type how much you have in Gacha'}:{v:nf(e.naa),m:nf(e.tak),p:e.tak?Math.min(100,e.naa/e.tak*100):0,s:e.naa>=e.tak?'Full':`Full ${e.full-Date.now()<864e5?(e.ca?'around ':'at ')+klok(e.full):nearT(e.full)}`})}}
  if(id==='coins'){if(utfSkjult('market'))return null;return{n:'Game Market, in all',v:mtal(verdi(kurser())),i:ic('coins'),f:'bl',til:'#challenges/market'}}
  if(id==='jobb'||id==='vent'){const n=(AINAA?.L||[]).filter(r=>!ayFast(r)&&(id==='vent'?aiVenter(r):aiKol(r)===id)).length;return{n:id==='jobb'?'AI sessions working':'AI waiting for you',v:id==='jobb'?`${n} working`:`${n} waiting`,i:ic(id==='jobb'?'sparkles':'hand'),f:id==='jobb'?'li':'or',til:'#ai'}}
  if(id==='sanger')return{n:'Songs today',v:nf(lyDag(key(Date.now())).length),i:ic('music'),f:'li',til:'#musikk'};
  if(id==='cpu'||id==='gpu'){const v=id==='cpu'?perf?.c:perf?.g;return{n:id==='cpu'?'Processor':'Graphics card',v:Number.isFinite(v)?`${Math.round(v)}%`:'–',i:ic(id==='cpu'?'cpu':'gauge'),f:'tu',til:'#pc-tid',graa:!Number.isFinite(v)}}
  const x=ltLes(id);return x&&{...x,f:{rekke:'or',lengst:'bl',kort:'li'}[id]||'bl'};
}
// Tallene om spill og penger regnes ut høyst hvert tiende sekund, og sjeldnere mens et spill er foran, som i linjen nederst.
function tpTall(id){if(/^(tn:|cpu|gpu|jobb|vent)/.test(id))return tpLes(id);const nå=Date.now(),g=tpMinne.get(id);if(g&&g.s===store&&nå>=g.t&&nå-g.t<(playing()?6e4:1e4))return g.x;const x=tpLes(id);tpMinne.set(id,{t:nå,s:store,x});return x}
/* ---------- Ved siden av logoen ---------- */
const tpNavn=x=>x.les||`${x.n}: ${x.v==='–'?'no number yet':x.v}${x.m?` of ${x.m}`:''}${x.graa&&x.s?`. ${x.s}`:''}`,tpStrek=x=>x.p===undefined?'':`<u><i style="width:${x.p.toFixed(1)}%"></i></u>`;
const tpV=(x,t='b')=>`<${t}${x.an?` data-tpan="${x.an}"`:''}>${x.v}</${t}>`;
const tpKnapp=(id,x)=>`<button class="tpk ${x.f||''} ${x.graa?'graa':''}" data-do="tpvis" data-id="${esc(id)}" data-nk="tp${esc(id)}" aria-haspopup="dialog" aria-expanded="${tpApen===id}" aria-label="${tpNavn(x)}">${x.i}${x.hvor?`<em>${x.hvor}</em>`:''}${tpV(x)}${tpStrek(x)}</button>`;
const tpRing=(id,x)=>`<button class="tpr ${x.f||''} ${x.graa?'graa':''}" data-do="tpvis" data-id="${esc(id)}" data-nk="tpring" aria-haspopup="dialog" aria-expanded="${!!tpApen}" aria-label="${tpNavn(x)}. Show all" style="--p:${(x.p??0).toFixed(1)}%"><span>${x.i}</span></button>`;
function tpPanel(L){
  const torn=L.some(([id])=>id.startsWith('tn:'));
  const linje=x=>{const b=x.bj;return b?`<div class="tpu">${tpStrek(x)}<button class="tpj ${b.svak?'svak':''} ${b.full?'fullt':''} ${tpDrag?.k===b.k?'drar':''}" role="slider" data-tpj="${b.k}" data-nk="bj${b.k}" aria-label="Tell me about ${x.n}" aria-valuemin="${Math.min(b.steg,b.m)}" aria-valuemax="${b.m}" aria-valuenow="${b.x}" aria-valuetext="${b.paa?b.x<b.m?nf(b.x):'Full':'Off'}" style="left:${(b.x/b.m*100).toFixed(1)}%">${ic('bell')}</button></div>`:tpStrek(x)};
  return`<div class="tpl">${L.map(([id,x])=>`<div class="tprd ${x.f||''} ${x.graa?'graa':''}">${x.i}<a href="${x.til}" data-do="tpgaa" data-id="${esc(id)}" data-nk="tl${esc(id)}">${x.n}</a>${x.an?tpV(x,'strong'):`<strong>${x.v}${x.m?` <span>/ ${x.m}</span>`:''}</strong>`}${linje(x)}${x.bj?.t?`<small class="tpt">${x.bj.t}</small>`:x.s?`<small>${x.s}</small>`:''}</div>`).join('')}</div><div class="tpf"><button class="bt" data-do="tpvelg" data-nk="tpvelg">${ic('sliders')}Change numbers</button>${torn?'<a class="bt" href="#torn" data-do="tpgaa" data-nk="tptorn">Open Torn</a>':''}</div>`;
}
function tegnTopptall(){
  const e=$('tpt'),A=loaded||demo?tpAlle():[],mob=menyForm()==='mob',B=A.includes('tn:reise')||!A.some(id=>id.startsWith('tn:'))?A:mob?[...A,'tn:reise']:['tn:reise',...A],T=B.map(id=>[id,tpTall(id)]).filter(x=>x[1]),F=T.filter(([id,x])=>id!=='tn:reise'||x.an),L=F.length?F:T;
  // Reisen står her bare mens du flyr, og kommer av seg selv når du har tall fra Torn øverst.
  if(mob&&L.length>1&&L[0][1].an)L.push(L.shift());
  // Er Torn valgt, men ikke koblet til, står veien dit i stedet for tallene.
  const uten=Array.isArray(store.topptall)&&TNKLAR&&!tpTorn()&&own&&tnHar===false&&A.some(id=>id.startsWith('tn:'))&&!mob;
  if(!L.length)tpApen=false;
  menySett(e,L.length||uten?`<div class="tpp">${mob?tpRing(...L[0]):(uten?`<button class="tpk" data-do="tnkoble" data-nk="tpkoble">${ic('swords')}<b>Connect Torn</b></button>`:'')+L.map(x=>tpKnapp(...x)).join('')}</div>${L.length?`<div class="tpv" role="dialog" aria-label="Numbers at the top" ${tpApen?'':'hidden'}>${tpApen?tpPanel(L):''}</div>`:''}`:'');
  document.body.classList.toggle('tpdrar',!!e.querySelector('.tpj.drar'));e.hidden=!(L.length||uten);tpTikk(L.some(l=>l[1].an));tpPlass();
}
// De som ikke får plass før søkefeltet, brytes ned på en linje som ikke synes, og er da ikke til å nå med tastaturet heller. På smal skjerm går navnet på siden foran ringen.
function tpPlass(){
  const e=$('tpt'),P=e.querySelector('.tpp');if(!P||e.hidden)return;const s=$('sf'),mob=menyForm()==='mob';e.classList.remove('uplass');P.classList.remove('bareikon','utenhvor');
  if(mob){P.style.maxWidth='';const n=document.querySelector('#mobk .el');if(n&&n.scrollWidth>n.clientWidth&&!tpApen)e.classList.add('uplass');return}
  P.style.maxWidth='';if(!s.classList.contains('stor')&&!sokVed)$('q').placeholder=sokTom();if(!s.classList.contains('stor'))P.style.maxWidth=Math.max(0,($('tbk').offsetWidth?$('tbk'):s).getBoundingClientRect().left-P.getBoundingClientRect().left-14)+'px';
  const K=[...P.children],bredde=P.clientWidth;if(K.some(b=>b.offsetTop>K[0].offsetTop))P.classList.add('utenhvor');
  // Er det ikke plass til det første tallet, står bare ikonet, så veien til panelet er der.
  if(K[0].offsetWidth>bredde+1)P.classList.add('bareikon');for(const b of K)b.inert=b.offsetTop>K[0].offsetTop;if(K[0].offsetWidth>bredde+1){e.classList.add('uplass');K[0].inert=true}
}
// Mens du flyr, skrives bare tallet på nytt hvert sekund. Blir det kortere eller er du framme, tegnes linjen en gang.
let tpTikker=0;const tpTikk=paa=>{if(!paa){clearInterval(tpTikker);tpTikker=0}else tpTikker||=setInterval(()=>{if(roBorte()||playing())return;let ny=false;for(const b of document.querySelectorAll('#tpt [data-tpan]')){const t=+b.dataset.tpan-Date.now(),v=tpNed(t);if(t<=0||v.length!==b.textContent.length)ny=true;b.textContent=v}if(ny)tegnTopptall()},1e3)};
addEventListener('resize',()=>{if(loaded||demo){tegnTopptall()}});document.fonts?.ready.then(()=>tpPlass());
function tpLukk(fokus){if(!tpApen)return;const id=tpApen;tpApen=false;tpDrag=null;tegnTopptall();if(fokus)($('tpt').querySelector(`[data-nk="tp${CSS.escape(id)}"]`)||$('tpt').querySelector('button'))?.focus()}
document.addEventListener('click',e=>{if(tpApen&&!tpSlapp&&e.target.isConnected&&!e.target.closest('#tpt'))tpLukk()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tpApen&&!tpDrag&&!document.querySelector('dialog[open]')){e.stopImmediatePropagation();tpLukk(true)}},true);
document.addEventListener('contextmenu',e=>{if(!e.target.closest?.('#tpt .tpk,#tpt .tpr'))return;e.preventDefault();e.stopImmediatePropagation();tpVelger()},true);
/* ---------- Bjella ---------- */
// Du drar bjella dit du vil ha beskjed, eller flytter den med piltastene. Ingenting lagres før du slipper, og Escape angrer. Et trykk uten å dra slår beskjeden av og på, og tallet huskes.
const tpTil=(k,x)=>{const b=tnD?.b[k];if(!b)return;const m=b[1],g=tpSteg(m,b[2]);x=x>=m-g/2?m:Math.max(Math.min(g,m),Math.round(x/g)*g);if(tpDrag?.k===k&&tpDrag.x===x)return;tpDrag={...tpDrag,k,x};tegnTopptall()};
const tpLagre=()=>{const d=tpDrag;if(!d)return;tpDrag=null;if(d.x!==undefined)tnVelgTall(d.k,d.x,true);tegnTopptall()},tpAngre=()=>{tpDrag=null;tegnTopptall()},tpAvPaa=k=>{tpDrag=null;const m=tnD?.b[k]?.[1];if(m)tnVelgTall(k,tnGrens(k,m),!tnPaa(k));tegnTopptall()};
document.addEventListener('pointerdown',e=>{const b=e.target.closest?.('[data-tpj]');if(!b||e.button)return;e.preventDefault();b.focus({preventScroll:true});const k=b.dataset.tpj,r=b.parentElement.getBoundingClientRect(),B=b.getBoundingClientRect();tpMus=e.pointerId;tpDrag={k,mus:e.pointerId,venstre:r.left,bredde:r.width,av:e.clientX-B.left-B.width/2,fra:e.clientX,x:tnGrens(k,tnD.b[k][1])};tegnTopptall()});
document.addEventListener('pointermove',e=>{const d=tpDrag;if(!d||d.mus!==e.pointerId||!d.flyttet&&Math.abs(e.clientX-d.fra)<3||!tnD?.b[d.k])return;d.flyttet=true;tpTil(d.k,(e.clientX-d.av-d.venstre)/d.bredde*tnD.b[d.k][1])});
document.addEventListener('pointerup',e=>{if(tpMus!==e.pointerId)return;tpMus=null;tpSlapp=true;setTimeout(()=>{tpSlapp=false});const d=tpDrag;if(!d||d.mus!==e.pointerId)return;if(d.flyttet)tpLagre();else tpAvPaa(d.k)});
document.addEventListener('pointercancel',e=>{tpMus=null;if(tpDrag?.mus===e.pointerId)tpAngre()});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&tpDrag){e.preventDefault();e.stopImmediatePropagation();return tpAngre()}
  const k=e.target.dataset?.tpj,b=k&&tnD?.b[k];if(!b||tpDrag?.mus!==undefined)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat){if(tpDrag)tpLagre();tpAvPaa(k)}return}
  const m=b[1],g=tpSteg(m,b[2]),x=tpDrag?.k===k?tpDrag.x:tnGrens(k,m),ti=Math.max(g,Math.round(m/10/g)*g),n={ArrowLeft:Math.ceil(x/g)*g-g,ArrowDown:Math.ceil(x/g)*g-g,ArrowRight:Math.floor(x/g)*g+g,ArrowUp:Math.floor(x/g)*g+g,PageDown:x-ti,PageUp:x+ti,Home:g,End:m}[e.key];if(n===undefined)return;e.preventDefault();tpTil(k,n);
},true);
document.addEventListener('keyup',e=>{if(e.target.dataset?.tpj&&tpDrag&&tpDrag.mus===undefined&&/^(Arrow|Page|Home|End)/.test(e.key))tpLagre()});document.addEventListener('focusout',e=>{if(e.target.dataset?.tpj&&tpDrag&&tpDrag.mus===undefined&&document.hasFocus()&&e.target.isConnected)tpLagre()});
/* ---------- Velgeren ---------- */
// Et skjult spill nevnes ikke i velgeren, men beholder plassen sin til det vises igjen.
// Det samme vinduet velger tallene nederst også. tpSted er hvilken linje som vises, og tpAnnen er valget for den andre.
let tpValg=[],tpGjemt=[],tpDrar='',tpSted='topp',tpAnnen=[];const tpMaks=()=>tpSted==='topp'?TPMAKS:LTMAKS,tpLes2=id=>tpSted==='topp'?tpLes(id):ltLes(id);
const tpBytt2=s=>{if(s===tpSted)return;tpSted=s;[tpValg,tpAnnen]=[tpAnnen,tpValg];tpTegn()};
const tpGrupper=()=>tpSted==='bunn'?[['Your time',[...new Set([...tpValg.filter(id=>id.startsWith('t|')),...LTFAST.filter(id=>id.startsWith('t|')),'t|c:Spill|uke'])]],['More',['rekke','lengst','kort','stopp']]]:[['Torn',tpTorn()?TPTORN.filter(id=>!['tn:penger','tn:reise','tn:ro'].includes(id)||!tnD||tpLes(id)):[]],['Games',['t|c:Spill|d0','rekke','lengst',...gqSpill().map(n=>'g:'+n),'kort','coins']],['Everything else',['jobb','vent','sanger','t||d0','cpu','gpu']]];
const TPNAVN={kort:'Next card',coins:'Game Market coins','tn:reise':'Travel, while you fly','tn:ro':'Cooldowns','tn:penger':'Money'},tpHva=(id,x)=>TPNAVN[id]||x.n;
function tpVelger(){
  tpSted='topp';tpAnnen=ltAlle();
  if(demo&&own)return;tpLukk();vLukk();const SK=skjulteNavn(),G=id=>id.startsWith('g:')&&SK.has(likt(id.slice(2)));tpValg=tpAlle().filter(id=>!G(id));tpGjemt=tpAlle().filter(G);$('dlg').innerHTML='<div class="f tpb"><h2>Numbers at the top and bottom</h2><div id="tpb"></div><div class="end"><button class="bt" data-do="close">Cancel</button><button class="bt bk" data-do="tpferdig">Done</button></div></div>';tpTegn();if(!$('dlg').open)$('dlg').showModal();
}
function tpTegn(){
  const e=$('tpb');if(!e)return;const full=tpValg.length>=tpMaks(),brikke=id=>{const x=tpLes2(id),n=x?tpHva(id,x):id.startsWith('tn:')?TNBAR.find(b=>'tn:'+b[0]===id)?.[1]||TPNAVN[id]:TPNAVN[id]||'';
    // Et tall som ikke finnes nå, for eksempel fordi Torn ikke er koblet til, kan fortsatt tas bort.
    return`<span class="tpc ${x?.f||''}" draggable="true" data-tpc="${esc(id)}" data-nk="c${esc(id)}"><button data-do="tpflytt" data-id="${esc(id)}" data-nk="f${esc(id)}" data-tip="Drag to change the order, or use the arrow keys" aria-label="${n}. Use the arrow keys to move it">${x?.i||ic(id.startsWith('tn:')?'swords':'timer')}<b>${x?x.v:n||'Not here now'}</b></button><button data-do="tpbort" data-id="${esc(id)}" data-nk="x${esc(id)}" aria-label="Remove ${n||'it'}">${ic('x')}</button></span>`};
  const rad=id=>{const x=tpLes2(id);if(!x)return'';const paa=tpValg.includes(id);return`<label class="${x.f||''} ${!paa&&full?'av':''}">${x.i}<span>${tpHva(id,x)}</span><input type="checkbox" data-tpv="${esc(id)}" data-nk="v${esc(id)}" ${paa?'checked':''} ${!paa&&full?'disabled':''}></label>`};
  menySett(e,`${ltPaa()?`<div class="ss" role="group" aria-label="Where">${[['topp','At the top'],['bunn','At the bottom']].map(([k,n])=>`<button data-do="tpsted" data-id="${k}" data-nk="s${k}" aria-pressed="${tpSted===k}">${n}</button>`).join('')}</div>`:''}<div class="tpo" aria-label="In this order">${tpValg.map(brikke).join('')||`<span class="m">${tpSted==='topp'?'Nothing at the top':'Nothing at the bottom'}</span>`}</div>${full?`<p class="m">${tpSted==='topp'?'Five':'Three'} at most. Take one out to add another</p>`:''}<div class="tpg">${tpGrupper().map(([t,L])=>`<div><h3>${t}</h3>${L.map(rad).join('')||(t==='Torn'?own&&TNKLAR?'<button class="bt" data-do="tnkoble">Connect Torn</button>':'<p class="m">Available in the app on your PC</p>':'')}</div>`).join('')}</div>`);
  for(const i of e.querySelectorAll('[data-tpv]'))i.checked=tpValg.includes(i.dataset.tpv);
}
const tpFlytt=(id,til)=>{const L=tpValg.filter(x=>x!==id);L.splice(Math.max(0,Math.min(L.length,til)),0,id);tpValg=L;tpTegn()};
document.addEventListener('change',e=>{const id=e.target.dataset?.tpv;if(!id)return;tpValg=e.target.checked?tpValg.length<tpMaks()&&!tpValg.includes(id)?[...tpValg,id]:tpValg:tpValg.filter(x=>x!==id);tpTegn()});
document.addEventListener('keydown',e=>{const b=e.target.closest?.('[data-do=tpflytt]');if(!b||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();const id=b.dataset.id;tpFlytt(id,tpValg.indexOf(id)+(e.key==='ArrowLeft'?-1:1));document.querySelector(`#tpb [data-nk="f${CSS.escape(id)}"]`)?.focus()});
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-tpc]');if(!k)return;tpDrar=k.dataset.tpc;drar='tpt';e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
const tpHer=e=>{const k=tpDrar&&e.target.closest?.('[data-tpc]');if(!k||k.dataset.tpc===tpDrar)return null;const r=k.getBoundingClientRect();return{k,etter:e.clientX>r.x+r.width/2}},tpRydd=()=>document.querySelectorAll('.tpc').forEach(x=>x.classList.remove('drar','tpfor','tpetter'));
document.addEventListener('dragover',e=>{if(!tpDrar)return;const h=tpHer(e);document.querySelectorAll('.tpc').forEach(x=>x.classList.remove('tpfor','tpetter'));if(h){e.preventDefault();h.k.classList.add(h.etter?'tpetter':'tpfor')}});
document.addEventListener('drop',e=>{const h=tpHer(e),id=tpDrar;if(!h)return;e.preventDefault();tpDrar=drar='';tpRydd();tpFlytt(id,tpValg.filter(x=>x!==id).indexOf(h.k.dataset.tpc)+(h.etter?1:0))});
document.addEventListener('dragend',()=>{if(tpDrar){tpDrar=drar='';tpRydd()}});
const TPDO={tpvis:id=>{if(tpApen)return tpApen===id||menyForm()==='mob'?tpLukk():(tpApen=id,tegnTopptall());vLukk();brkLukk();tpApen=id;tegnTopptall()},
  tpgaa:id=>{const x=id&&tpLes(id),til=x?x.til:'#torn';tpLukk();if(til==='#challenges/market')return RAMDO.stitil('challenges/market');location.hash=til},
  tpvelg:tpVelger,tpflytt:()=>{},tpbort:id=>{tpValg=tpValg.filter(x=>x!==id);tpTegn()},
  tpsted:tpBytt2,tpferdig:()=>{const[T,B]=tpSted==='topp'?[tpValg,tpAnnen]:[tpAnnen,tpValg],ny=[...T,...tpGjemt].slice(0,TPMAKS);if(Array.isArray(store.topptall)||ny.join()!==tpAlle().join())store.topptall=ny;if(B.length)store.linjetall=B;else delete store.linjetall;tpMinne.clear();ltMinne.clear();if(loaded)save();$('dlg').close();draw()}};
