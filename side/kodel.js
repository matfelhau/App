/* Up next: lengde på spill, flere køer, Always playing, linjen under køen og «New since». Settes inn foran start.js av build.py. */
// store.koi={navn: {t:når spillet kom i køen, f:når det ble nummer 1, q:køen det står i, ok:når du svarte «Keep it»}}. store.koer=[{id, n:navn}], bare når det er mer enn én.
// store.lengde={navn: timer}. store.alltid=[navn]. store.kosett={t:sist du så siden, g:[gratisspill du har sett], d:{id: datoen du så}}.
const KOMAX=4,FJERN90=90*864e5;let stedAapen='',koMaal='',koInne=false,koFoer=null;
function renskKo2(s){
  const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),tid=v=>Number.isFinite(v)&&v>0?v:undefined,K=new Set((s.ko||[]).map(likt));
  if(s.koer!==undefined){const S=new Set;s.koer=(Array.isArray(s.koer)?s.koer:[]).filter(k=>obj(k)&&typeof k.id==='string'&&typeof k.n==='string'&&k.n&&!S.has(k.id)&&S.add(k.id)).slice(0,KOMAX);if(s.koer.length<2||s.koer[0].id!=='')s.koer=undefined}
  if(s.koi!==undefined)s.koi=obj(s.koi)?Object.fromEntries(Object.entries(s.koi).filter(([k,o])=>obj(o)&&K.has(k)).map(([k,o])=>[k,{t:tid(o.t),f:tid(o.f),ok:tid(o.ok),q:s.koer?.some(x=>x.id===o.q)?o.q:'',l:o.l?1:undefined,par:typeof o.par==='string'&&K.has(o.par)?o.par:undefined,tur:tid(o.tur),s:/^\d{1,10}$/.test(o.s)?o.s:undefined}])):{};
  if(s.lengde!==undefined)s.lengde=obj(s.lengde)?Object.fromEntries(Object.entries(s.lengde).filter(([,t])=>Number.isFinite(t)&&t>0&&t<1e5)):{};
  if(s.alltid!==undefined)s.alltid=[...new Set((Array.isArray(s.alltid)?s.alltid:[]).filter(n=>typeof n==='string'&&n))];
  if(s.kosett!==undefined&&!(obj(s.kosett)&&tid(s.kosett.t)))s.kosett=undefined;if(s.kosett)s.kosett={t:s.kosett.t,g:(Array.isArray(s.kosett.g)?s.kosett.g:[]).map(String).slice(0,99),d:obj(s.kosett.d)?s.kosett.d:{}};
}
function koInfoFor(n){const K=store.koi||={},k=likt(n);if(!has(K,k)||!K[k])K[k]={t:Date.now(),q:''};return K[k]}
const koQ=n=>store.koer?store.koi?.[likt(n)]?.q||'':'',koer=()=>store.koer||[{id:'',n:''}];
const skjulteNavn=()=>new Set([...(store.skjulte||[]),...Object.keys(store.apps).filter(k=>catOf(k)===HIDE)].flatMap(n=>[likt(n),likt(navnEkte(n))]));
// Når to spill blir ett: plassen lengst fram i sin egen kø gjelder, med dagen det kom dit. I Always playing og i planen for året står det nye navnet én gang.
function koSammen(s,G,n){
  const er=x=>G.some(q=>likt(q)===likt(x)),nytt=navnEkte(n),bytt=L=>[...new Set(L.map(x=>er(x)?nytt:x))],L=(s.ko||[]).filter(er),plass=x=>s.ko.filter(y=>koQ(y)===koQ(x)).indexOf(x);
  if(L.length){const b=L.reduce((a,x)=>plass(x)<plass(a)?x:a),o=s.koi?.[likt(b)];s.ko=s.ko.filter(x=>x===b||!er(x)).map(x=>x===b?nytt:x);if(s.koi){s.koi={...s.koi};for(const x of L)delete s.koi[likt(x)];if(o){s.koi[likt(nytt)]=o;const p=o.par&&s.koi[o.par];if(p)s.koi[o.par]={...p,par:likt(nytt)}}}}
  if(s.alltid)s.alltid=bytt(s.alltid);
  for(const k in s.spilldag||{})s.spilldag={...s.spilldag,[k]:bytt(s.spilldag[k])};
  if(s.fastuke)s.fastuke=Object.fromEntries(Object.values(s.fastuke).map(r=>{const n=er(r.n)?nytt:r.n;return[`${r.d}|${likt(n)}`,{...r,n}]}));
  for(const y in s.plan||{}){let sett=false;s.plan[y]=Object.fromEntries(Object.entries(s.plan[y]).map(([m,x])=>[m,er(x)?nytt:x]).filter(([,x])=>x!==nytt||!sett&&(sett=true)))}for(const y in s.plannei||{})s.plannei[y]=bytt(s.plannei[y]);
}
const koLagre=()=>{koTid();save();draw()};

/* Lengden skriver du selv. Ingen tall hentes på nettet, så alt som regnes ut, er «about». */
const lengdeFor=x=>+valgtFor(store.lengde,x)||0,igjenFor=x=>lengdeFor(x)*60-x.min,igjenT=m=>`${tt(Math.max(1,m>=60?Math.round(m/60)*60:Math.round(m)))} left`;
const timerT=m=>tt(m);
// Kveldene som er igjen, regnes av dagene du har spilt de siste 30. Under tre slike dager er det for lite å gå etter.
function kvelder(x){
  const q=koDatoFor(x);if(q){if(!q.d)return null;const s=x.m?Array.from({length:28},(_,k)=>mins(k,'a:'+x.m)).filter(m=>m>=1).length/28:0;return{n:s?Math.max(1,Math.ceil((q.til-q.fra)*s)):0,d:q.d}}
  const D=x.m?Array.from({length:30},(_,k)=>mins(k,'a:'+x.m)).filter(m=>m>=1):[],g=igjenFor(x);if(D.length<3||g<=0)return null;const n=Math.ceil(g/(add(D)/D.length));return{n,d:dayAt(-Math.ceil(n*30/D.length))}}
const koFerdigT=x=>{const k=kvelder(x);return k&&k.n<=365?`Done around ${fmt(k.d,k.d.getFullYear()===new Date().getFullYear()?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'})}`:''};
function kvelderT(x){const k=kvelder(x);return k?`${k.n?`About ${k.n===1?'1 evening':nf(k.n)+' evenings'}, `:''}${k.n>365?'':`done around ${fmt(k.d,k.d.getFullYear()===new Date().getFullYear()?{day:'numeric',month:'long'}:{day:'numeric',month:'long',year:'numeric'})}`}`:''}
const strek=x=>{const L=lengdeFor(x)*60;if(!L)return null;const u=Math.min(x.min,ukeTid(x)),h=Math.min(100,x.min/L*100),g=x.min?h*u/x.min:0;return[h-g,g,u]};
const strekHtml=(x,k)=>{const s=strek(x);return s?`<span class="kst ${k||''}"><i style="width:${s[0]}%"></i><i class="uk" style="width:${s[1]}%"></i></span>`:''};
// Det som kommer når du peker på et spill i køen.
function koPek(id){
  const x=finnSpill(id),L=x&&lengdeFor(x);if(!x)return'';if(!L)return`<div><b>${esc(visX(x))}</b></div><div><span>${x.min>=1?timerT(x.min)+' so far':'Not started'}</span></div><div><span>Right-click to add how long it is</span></div>`;
  const s=strek(x),g=igjenFor(x),k=kvelderT(x);return`<div><b>${timerT(x.min)} of about ${nf(L)} h</b><span>${g>0?igjenT(g):'Past the usual length'}</span></div>${strekHtml(x,'bred')}${s[2]>=1?`<div class="ku"><span>${dur(s[2])} this week</span></div>`:''}${k?`<div><span>${k}</span></div>`:''}`;
}
function lengdeSkjema(n){
  const x=medNavn(n),L=lengdeFor(x);
  $('dlg').innerHTML=`<form id="lf"><h2>How long is ${esc(visX(x))}?</h2><p class="m">${x.min>=1?`${timerT(x.min)} so far. `:''}A rough guess is fine.</p><label>Hours in total<input class="in" id="lt" inputmode="numeric" maxlength="6" autocomplete="off" value="${L||''}"></label><p class="fm" id="lfe" role="alert" hidden></p><div class="end">${L?'<button type="button" class="bt red" id="lx">Remove the length</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  const sett=v=>{const gml=store.lengde;store.lengde={...utenNavn(store.lengde,x),...(v?{[fastNavn(x)]:v}:{})};undone=()=>{
    const L=utenNavn(store.lengde,x);
    for(const k of navnene(x))if(Object.hasOwn(gml||{},k))L[k]=gml[k];
    store.lengde=Object.keys(L).length?L:gml&&{}
  };save();$('dlg').close();draw();say(v?`${visX(x)} is about ${nf(v)} h.`:`Removed the length of ${visX(x)}.`,true)};
  if(L)$('lx').onclick=()=>sett(0);$('lf').onsubmit=e=>{e.preventDefault();const v=Math.round(+$('lt').value.trim().replace(/\s*h(ours?)?$/i,'').replace(',','.'));if(!(v>0&&v<1e5)){$('lfe').hidden=false;$('lfe').textContent='Write the hours as a number, like 45.';return $('lt').focus()}sett(v)};
  if(!$('dlg').open)$('dlg').showModal();$('lt').focus();$('lt').select();
}
// «About 45 h left, 1 game has no length». Trykk på den siste delen, og du skriver lengden på det første av dem.
function koSum(K){
  const U=K.filter(x=>!lengdeFor(x)),m=add(K.map(x=>lengdeFor(x)?Math.max(0,igjenFor(x)):0)),med=K.length-U.length;if(!K.length)return'';
  return[med?m>=1?`About ${tt(m<60?m:Math.round(m/60)*60)} left`:'No hours left':'',U.length?`<button class="kln" data-do="kolengde" data-id="${esc(U[0].n)}" title="Add how long ${esc(U[0].n)} is">${U.length} ${U.length===1?'game has':'games have'} no length</button>`:''].filter(Boolean).join(', ');
}

/* Nummer 1 som venter: hva du spilte i stedet. */
const spiltSiden=(x,t)=>gameSess().filter(s=>s.e>t&&s.n===x.m);
function ventet(x,n){const f=store.koi?.[likt(n)]?.f;if(!f||kjorer(x)||spiltSiden(x,f).length)return 0;return-until(key(f))}
function istedet(x,n){
  const f=store.koi[likt(n)].f,M=new Map;for(const s of gameSess())if(s.e>f)M.set(s.n,(M.get(s.n)||0)+(s.s>=f?s.m:s.m*(s.e-f)/Math.max(1,s.e-s.s)));
  const L=[...M].filter(([k,m])=>m>=1&&k!==x.m).sort((a,b)=>b[1]-a[1]).slice(0,3);
  return`<div class="kvg" id="kvg"><b>Played while ${esc(visX(x))} waited</b><p class="m">Number 1 since ${fmt(f,{day:'numeric',month:'long'})}</p>${L.map(([k,m])=>{return`<div class="kvr">${ico(k)}<span class="el">${esc(vis(k))}</span><i><i style="width:${m/L[0][1]*100}%;background:${spillfarge(k)}"></i></i><b>${dur(m)}</b></div>`}).join('')||'<p class="m">Nothing else either.</p>'}</div>`;
}
// Spør én gang når et spill har stått i 90 dager uten at du har spilt det. «Keep it» gjelder i 180 dager.
function venterLenge(K){
  const nå=Date.now(),L=K.filter(x=>{const o=store.koi?.[likt(x.kn)];return o&&nå-o.t>FJERN90&&!(nå-(o.ok||0)<2*FJERN90)&&nå-x.sist>FJERN90&&!kjorer(x)}).sort((a,b)=>store.koi[likt(a.kn)].t-store.koi[likt(b.kn)].t);if(!L.length)return'';const x=L[0],t=store.koi[likt(x.kn)].t;
  return`<div class="kln2">${spillPynt(x)}<span><b class="el">Still want to play ${esc(visX(x))}?</b><span class="m el">${koErL(x.kn)?'In Later':'In your queue'} since ${fmt(t,{day:'numeric',month:'long',...(new Date(t).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})})}</span></span><button class="bt" data-do="kobort" data-id="${esc(x.kn)}">Remove</button><button class="bt" data-do="kobehold" data-id="${esc(x.kn)}">Keep it</button></div>`;
}

/* Flere køer og Always playing. Begge settes med høyreklikk på et spill. */
function koFlytt(n,q){const rom=koRom(q),k=koer().find(k=>k.id===q)?.n||'your queue';koGjor(()=>{koSett(n,{q,l:!rom});return n},rom?`${medNavn(n).n} is in ${k} now.`:`${k} is full, so ${medNavn(n).n} is in Later.`)}
function nyKo(n){
  const alt=!!store.koer;$('dlg').innerHTML=`<form id="nk"><h2>New queue</h2><p class="m">${esc(medNavn(n).n)} moves to the new queue.</p><label>Name<input class="in" id="nkn" required maxlength="30" autocomplete="off" placeholder="Weekends"></label>${alt?'':'<label>Name of the queue you have<input class="in" id="nkg" required maxlength="30" autocomplete="off" placeholder="Weekdays"></label>'}<div class="end"><button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Make the queue</button></div></form>`;
  $('nk').onsubmit=e=>{e.preventDefault();const a=$('nkn').value.trim(),b=alt?'':$('nkg').value.trim();if(!a||!alt&&!b)return;const id=uid(),u=koHusk(id);store.koer=[...(store.koer||[{id:'',n:b}]),{id,n:a}];$('dlg').close();koFlytt(n,id);u.etter();undone=u};
  $('dlg').showModal();$('nkn').focus();
}
function koNavn(id){
  const k=store.koer?.find(k=>k.id===id);if(!k)return;const ut=!!id;
  $('dlg').innerHTML=`<form id="nk"><h2>${esc(k.n)}</h2><label>Name<input class="in" id="nkn" required maxlength="30" autocomplete="off" value="${esc(k.n)}"></label>${ut?`<p class="m">If you remove this queue, its games move to Later.</p>`:''}<div class="end">${ut?'<button type="button" class="bt red" id="nkx">Remove the queue</button>':''}<button type="button" class="bt" data-do="close">Cancel</button><button class="bt bk">Save</button></div></form>`;
  if(ut)$('nkx').onclick=()=>{const u=koHusk(id),G=(store.ko||[]).filter(n=>koQ(n)===id);for(const n of G)Object.assign(koInfoFor(n),{q:'',l:1});store.koer=store.koer.length>2?store.koer.filter(x=>x!==k):undefined;undone=u;$('dlg').close();koLagre();u.etter();say(`${k.n} is gone.${G.length?' Its games are in Later.':''}`,true)};
  $('nk').onsubmit=e=>{e.preventDefault();const a=$('nkn').value.trim();if(!a)return;k.n=a;$('dlg').close();koLagre()};$('dlg').showModal();$('nkn').focus();$('nkn').select();
}
const iAlltid=x=>(store.alltid||[]).findIndex(n=>navnene(x).includes(likt(n)));
function alltidInn(x){const u=koHusk(),i=iKo(x);if(iAlltid(x)>=0)return;store.alltid=[...(store.alltid||[]),navnEkte(x.m||x.n)];if(i>=0)store.ko=store.ko.filter((_,j)=>j!==i);undone=u;koLagre();say(`${visX(x)} is in Always playing${i>=0?', and out of your queue':', under Up next'}.`,true)}
function alltidUt(x){const A=store.alltid,i=iAlltid(x);if(i<0)return;store.alltid=A.filter((_,j)=>j!==i);undone=()=>{if(iAlltid(x)<0&&iKo(x)<0)(store.alltid||=[]).splice(i,0,A[i])};save();draw();say(`${visX(x)} is out of Always playing.`,true)}
function alltidFelt(B,SK){
  const L=(store.alltid||[]).map(n=>medNavn(n,B)).filter(x=>!navnene(x).some(n=>SK.has(n)));for(const x of L)VIST.set(x.id,x);
  return L.length?`<section>${hdr('Always playing')}<div class="lg3 fire">${L.map(x=>`<article class="spk" data-alltid data-spill="${esc(x.id)}">${spillPynt(x)}<div><div><b class="el" title="${esc(visX(x))}">${tilSpill(sideFor(x),esc(visX(x)))}</b><span class="m el">${x.min>=1?timerT(x.min):'No time yet'}</span></div>${spillKnapp(x)}</div></article>`).join('')}</div></section>`:'';
}
const lengdeValg=x=>['clock',lengdeFor(x)?'Change length':'Add length',()=>lengdeSkjema(x.n)],startValg=x=>x.v&&x.s==='ok'&&!kjorer(x)?[['play',x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x)]]:steamId(x)?[['download','Install',()=>VDO.installer(x.id)]]:[];
// Menyen på et kort i køen. null er en strek.
function koMeny(e){
  const a=e.closest('[data-alltid]'),k=e.closest('[data-ko]');if(!a&&!k)return null;const x=finnSpill((a||k).dataset.spill);if(!x)return null;if(a)return[...startValg(x),lengdeValg(x),null,['list','Move to your queue',()=>leggIKo(x.n)],['x','Take out of Always playing',()=>alltidUt(x)]];
  const n=store.ko[+k.dataset.ko],q=koQ(n),l=koErL(n),par=!l&&store.koi?.[likt(n)]?.par,E=l?[]:koForan(q).filter(m=>m!==n&&likt(m)!==par);return[...startValg(x),['check','Finished',()=>ferdigSkjema(x.n)],lengdeValg(x),null,...(par?[['repeat','Switch turn',()=>parBytt(n)]]:[]),...E.map(m=>['repeat',`Take turns with ${medNavn(m).n}`,()=>parSett(n,m)]),...(par?[['x','Stop taking turns',()=>parSlutt(n)]]:[]),...(par||E.length?[null]:[]),...(l?[['list',koer().length>1?`Move to ${koer().find(o=>o.id===q)?.n}`:'Add to queue',()=>koOpp(n)]]:[['history','Move to Later',()=>koNed(n)]]),...koer().filter(o=>o.id!==q).map(o=>['list',`Move to ${o.n}`,()=>koFlytt(n,o.id)]),['infinity','Always playing',()=>alltidInn(x)],...(koer().length<KOMAX?[['plus','New queue',()=>nyKo(n)]]:[]),null,['x',l?'Take out of Later':'Take out of the queue',()=>utAvKo(x)]];
}

/* Mens du skriver, er én rad merket, og Enter gjelder den. Pil ned og opp flytter merket. Brukes her og på Wishlist. */
let rkNr=-1;
const rkMerk=(velger,nr)=>{rkNr=nr;document.querySelectorAll(velger).forEach((e,i)=>e.classList.toggle('rkvalgt',i===nr))};
function rkTast(e,velger){
  const d={ArrowDown:1,ArrowUp:-1}[e.key];if(!d||e.isComposing||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;const R=[...document.querySelectorAll(velger)];let i=rkNr+d;while(R[i]?.disabled)i+=d;if(!R.length)return;
  e.preventDefault();if(R[i]){rkMerk(velger,i);R[i].scrollIntoView({block:'nearest'})}
}
// «Hades» er ikke «Hades II»: følger det et nummer rett etter det du skrev, er det et annet spill i serien.
const rkNeste=(q,n)=>{n=n.toLowerCase();return n.startsWith(q)&&/^[\s:–-]+(\d+|[ivx]+)(?![\p{L}\d])/u.test(n.slice(q.length))};

/* Add a game: skriv et navn, eller velg blant dem du har. */
const harSteam=()=>!!store.steam?.length;
function koVelg(){
  const SL=koMaal===KOLATER,SK=skjulteNavn(),LA=SL?[]:(store.ko||[]).filter(koErL).map(n=>({...medNavn(n),kn:n})).filter(x=>!navnene(x).some(k=>SK.has(k))),legg=n=>leggIKo(n,SL?{l:true}:{q:koMaal}),G=gaaListe().length;let flereL=false;
  const A=synlige().filter(x=>iKo(x)<0).sort((a,b)=>b.sist-a.sist||b.min-a.min),inne=A.filter(x=>x.s==='ok'),U=inne.filter(x=>x.min<1&&x.v.b==='Steam'),prov=harSteam()&&U.length,R=(prov?U:inne).slice(0,3),B=A.filter(x=>x.s!=='ok'&&x.s!=='venter').sort((a,b)=>a.n.localeCompare(b.n,'en'));let bort=false;for(const x of[...A,...LA])VIST.set(x.id,x);
  const rad=x=>`<div class="hl">${spillIko(x)}<div><b class="el">${esc(visX(x))}</b><span class="m el">${[x.gb>0?gbTekst(x.gb):'',x.min>=1?timerT(x.min):'Not played yet'].filter(Boolean).join(', ')}</span></div><button type="button" class="bt" data-n="${esc(x.n)}">Add</button></div>`;
  $('dlg').innerHTML=`<div class="f"><form id="kf"><h2>Add a game${SL?' to Later':store.koer?` to ${esc(koer().find(k=>k.id===koMaal)?.n||'')}`:''}</h2><label class="sfl sflb">${ic('search')}<input class="in" id="kn" maxlength="200" autocomplete="off" placeholder="Type a name" aria-label="Game"></label><div id="kfl"></div></form>${kryss}</div>`;
  // Spill fra Steam, som på Wishlist. De kommer under spillene du har, og aldri mens et spill er foran.
  let fraS=[],sokT=0,sokQ='';const spor=()=>{clearTimeout(sokT);const q=$('kn').value.trim();if(q!==sokQ)fraS=[];sokQ=q;if(!own||q.length<2||q.length>80||/^https?:/i.test(q)||playing())return;sokT=setTimeout(async()=>{let R=[];try{R=JSON.parse(await desk.fs.readFile('steamsok:'+q,'utf8')).filter(r=>/^\d{1,10}$/.test(r?.s)&&r.n)}catch{}if(sokQ===q&&$('kn')?.value.trim()===q&&R.length){fraS=R;tegn(true)}},300)};
  // Siden tegnes ikke på nytt mens vinduet er åpent, så bildene settes inn her når de kommer.
  let bilT=0;const kBil=(igjen=40)=>{clearTimeout(bilT);const e=$('kfl');if(!e||!$('dlg').open||!e.querySelector('.kstm'))return;olnBilder(e);if(igjen&&[...e.querySelectorAll('.kstm')].some(k=>!k.querySelector('img')))bilT=setTimeout(kBil,250,igjen-1)};
  const ons=r=>olnL().some(x=>x.s===r.s&&olnMed(x));
  const tegn=behold=>{const gml=behold===true&&$('kfl').querySelector('.rkvalgt :is([data-n],[data-s])')?.dataset;const t=$('kn').value.trim(),q=t.toLowerCase();let h='',nr=-1;
    if(/^https?:\/\//.test(q))h=sdId(t)?`<div class="hl"><i class="app">${ic('link')}</i><div><b class="el">A game on Steam</b><span class="m">Goes in Coming soon if it isn’t out yet</span></div><button type="button" class="bt" data-u>Add</button></div>`:`<p class="m">${sdId(t)===null?'Only addresses from store.steampowered.com work here.':'That isn’t the page of a game.'}</p>`;
    else if(q){const AL=[...LA,...A];let T=AL.filter(x=>spillPasser(q,x));if(!T.length)T=AL.filter(x=>nesten(q,x.n));const lik=x=>likt(x.n)===likt(t);T=[...T.filter(lik),...T.filter(x=>!lik(x))].slice(0,5);const alt=medNavn(t),inne=iKo(alt)>=0;nr=T.some(lik)?0:inne?-1:T.length&&!T.every(x=>rkNeste(q,x.n))?T.findIndex(x=>!rkNeste(q,x.n)):T.length;const S=fraS.filter(r=>!AL.some(x=>likt(x.n)===likt(r.n)||x.k.some(e=>e.b==='Steam'&&e.id===r.s))&&iKo(medNavn(r.n))<0).sort((a,b)=>(likt(b.n)===likt(t))-(likt(a.n)===likt(t))).slice(0,5),likS=!inne&&!T.some(lik)&&S.length>0&&likt(S[0].n)===likt(t);if(likS)nr=T.length;else if(nr===T.length)nr+=S.length;h=T.map(rad).join('')+(S.length?'<h3 class="kov">On Steam</h3>':'')+S.map(r=>`<div class="hl"><i class="kstm" data-olnb="${r.s}"></i><div><b>${esc(r.n)}</b><span class="m">${esc(DATO.test(r.d)&&!(r.d.length===10&&until(r.d)<=0)?r.d?`Comes out ${slippTekst(r.d,true)}`:'No date yet':r.p>0?olnKr(r.p):r.g?'Free to play':r.o||'On Steam')}</span></div><button type="button" class="bt ikon khj" data-o="${r.s}" aria-pressed="${ons(r)}" aria-label="${ons(r)?'On your wishlist':'Add to your wishlist'}, ${esc(r.n)}" title="${ons(r)?'On your wishlist':'Add to your wishlist'}">${ic('heart')}</button><button type="button" class="bt" data-s="${r.s}">Add</button></div>`).join('')+(likS||T.some(x=>x.n.toLowerCase()===q)?'':iKo(alt)>=0?`<p class="m">${esc(visX(alt))} is already in ${iLater(alt)?'Later':'your queue'}.</p>`:`<div class="hl"><i class="app">${ic('gamepad-2')}</i><div><b class="el">${esc(t)}</b><span class="m">${S.length?'Just the name':'Not in MAYA'}</span></div><button type="button" class="bt" data-n="${esc(t)}">Add</button></div>`)}
    else h=(LA.length?`<h3 class="kov">From Later</h3>${(flereL?LA:LA.slice(0,3)).map(rad).join('')}${LA.length>3&&!flereL?`<button type="button" class="bt kfm">Show all ${LA.length}</button>`:''}`:'')+(R.length?`<div class="t"><div><h3 class="kov">${prov?'Ready to try':'On your PC'}</h3><p class="m">${prov?'On your PC, no play time on Steam':'Installed, and not in your queue'}</p></div>${G?`<button type="button" class="bt liten" data-do="gaastart">Go through ${nf(G)}</button>`:''}</div><div class="kpr">${R.map(x=>`<div>${spillPynt(x)}<b class="el" title="${esc(visX(x))}">${esc(visX(x))}</b><span class="m el">${x.gb>0?gbTekst(x.gb):x.min>=1?timerT(x.min):x.v.b||''}</span><span>${prov?`<button type="button" class="bt liten" data-p="${esc(x.id)}">Try</button>`:''}<button type="button" class="bt liten" data-n="${esc(x.n)}">Add</button></span></div>`).join('')}</div>`:'')+(B.length?`<button type="button" class="kni" aria-expanded="${bort}">Not installed <span class="m">${B.length} ${B.length===1?'game':'games'}</span>${ic('chevron-down')}</button>${bort?`<div class="knl">${B.map(rad).join('')}</div>`:''}`:'')||'<p class="m">Any name works, also games that are not on your PC.</p>';
    $('kfl').innerHTML=h;rkMerk('#kfl .hl',q&&nr<0&&$('kfl').querySelector('[data-u]')?0:nr);if(gml&&kjT){const i=[...$('kfl').querySelectorAll('.hl')].findIndex(e=>{const d=e.querySelector('[data-n],[data-s]')?.dataset;return d&&d.n===gml.n&&d.s===gml.s});if(i>=0)rkMerk('#kfl .hl',i)}kBil();$('kfl').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const r=fraS.find(r=>r.s===b.dataset.s),maal=SL?{l:true}:{q:koMaal};$('dlg').close();if(DATO.test(r.d))sdInn(r,r.s,maal);else sdHent('https://store.steampowered.com/app/'+r.s,maal)});$('kfl').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const r=fraS.find(r=>r.s===b.dataset.o);if(!r||venterPåFil())return;if(ons(r))OLNDO.olnbort(r.s);else say(`${visX(olnTa(r))} is on your wishlist.`);tegn(true);$('kfl').querySelector(`[data-o="${r.s}"]`)?.focus({preventScroll:true})});$('kfl').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{$('dlg').close();legg(b.dataset.n)});const ad=$('kfl').querySelector('[data-u]');if(ad)ad.onclick=()=>{$('dlg').close();sdHent(t,SL?{l:true}:{q:koMaal})};const m=$('kfl').querySelector('.kfm');if(m)m.onclick=()=>{flereL=true;tegn()};$('kfl').querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const x=finnSpill(b.dataset.p);$('dlg').close();if(x?.v)startSpill(x)});const k=$('kfl').querySelector('.kni');if(k)k.onclick=()=>{bort=!bort;tegn();$('kfl').querySelector('.kni').focus()};settBilder()};
  let kjT=false;$('kn').oninput=()=>{kjT=false;spor();tegn()};$('kf').onsubmit=e=>{e.preventDefault();$('kn').value.trim()&&$('kfl').querySelector('.rkvalgt :is([data-n],[data-u],[data-s])')?.click()};$('kn').onkeydown=e=>{if($('kn').value.trim()){if(/^Arrow(Up|Down)$/.test(e.key))kjT=true;rkTast(e,'#kfl .hl')}};tegn();$('dlg').showModal();$('kn').focus();
}

/* Etter Finished: hva nå? De som er igjen i køen, og det øverste i Later. Svarer du, rykker det opp på den ledige plassen. Lukker du, står plassen tom. */
function nesteSpill(ferdig,meld,tom=null){
  const S=new Set,H=skjulteNavn(),ok=x=>x.id!==ferdig.id&&!navnene(x).some(k=>H.has(k))&&!S.has(x.id)&&S.add(x.id)&&(x.v&&x.s==='ok'||steamId(x))&&!kjorer(x),K=(store.ko||[]).map(n=>({...medNavn(n),kn:n}));
  const F=[...K.filter(x=>!koErL(x.kn)&&(tom===null||koQ(x.kn)===tom)),...K.filter(x=>!koErL(x.kn)&&tom!==null&&koQ(x.kn)!==tom)].filter(ok).slice(0,2),topp=tom===null?undefined:K.filter(x=>koErL(x.kn)).find(ok),L=[...F,...(topp?[topp]:[]),...(store.alltid||[]).map(n=>medNavn(n)).filter(ok)].slice(0,3);if(!L.length||playing())return meld();
  for(const x of L)VIST.set(x.id,x);let v=0;const klar=x=>x.v&&x.s==='ok',tekst=x=>klar(x)?x.v.b==='HoYoPlay'?'Open HoYoPlay':`Play ${esc(visX(x))}`:`Install ${esc(visX(x))}`;
  $('dlg').innerHTML=`<div class="f"><h2>${esc(visX(ferdig))} is finished</h2><p class="m">What do you want to play next?</p><div class="kpr valg" role="group" aria-label="Next game">${L.map((x,i)=>`<button type="button" aria-pressed="${!i}">${spillPynt(x)}<b class="el">${esc(visX(x))}</b><span class="m">${x===topp?'From Later':koErL(x.kn||'')?'':'&nbsp;'}</span></button>`).join('')}</div>${topp?`<p class="m">${esc(visX(topp))} moves up from Later when you choose.</p>`:''}<div class="end"><button class="bt" data-do="close">Not now</button><button class="bt bk" id="nsp">${tekst(L[0])}</button></div></div>`;
  const B=[...$('dlg').querySelectorAll('.valg button')];B.forEach((b,i)=>b.onclick=()=>{v=i;B.forEach((c,j)=>c.setAttribute('aria-pressed',i===j));$('nsp').innerHTML=tekst(L[i])});
  $('nsp').onclick=()=>{const x=finnSpill(L[v].id);if(topp){koSett(topp.kn,{q:tom});koLagre()}$('dlg').close();if(x)klar(x)?startSpill(x):VDO.installer(x.id)};$('dlg').addEventListener('close',meld,{once:true});settBilder();$('dlg').showModal();$('nsp').focus();
}

/* «New since Wednesday» under Your queue, i stedet for summen. Regnes mot forrige gang du var på siden, og er borte neste gang. */
function koNytt(){
  if(demo||!loaded)return'';const G=GRATIS&&GRATIS.filter(x=>!gratisNei(x)).map(x=>String(x.id));if(!koInne){koInne=true;koFoer=store.kosett||null;store.kosett={t:Date.now(),g:koFoer?.g||[],d:Object.fromEntries((store.slipp||[]).map(x=>[x.id,x.d]))};dirty=true}
  if(G&&G.some(i=>!store.kosett.g.includes(i))){store.kosett.g=G;dirty=true}if(!koFoer)return'';
  const E=new Set(bibliotek().flatMap(navnene)),fl=(store.slipp||[]).filter(x=>!x.e&&x.d.length===10&&!erUte(x)&&has(koFoer.d,x.id)&&koFoer.d[x.id]!==x.d),ut=(store.slipp||[]).filter(x=>erUte(x)&&x.d>key(koFoer.t)),g=(GRATIS||[]).filter(x=>!gratisNei(x)&&!koFoer.g.includes(String(x.id))&&!E.has(likt(x.n))).length;
  const D=[...ut.map(x=>`${visX(x)} is out`),...fl.map(x=>`${visX(x)} moved to ${slippTekst(x.d,true)}`)],T=[...D.slice(0,g?1:2),...(g?[g===1&&!D.length?'1 game is free':`${nf(g)} ${g===1?'game is':'games are'} free`]:[])];if(!T.length)return'';
  const k=-until(key(koFoer.t));return`New since ${k<=0?'earlier today':k===1?'yesterday':fmt(koFoer.t,k<7?{weekday:'long'}:{day:'numeric',month:'long'})}: ${T.join(', and ')}`;
}
addEventListener('hashchange',()=>{koInne=false;koVis=uvFast;kalNullstill();stedAapen=''});
const KODO={kolengde:lengdeSkjema,kovent:n=>{stedAapen=stedAapen===n?'':n;draw()},konavn:koNavn,kobort:n=>utAvKo(medNavn(n)),kobehold:n=>{const o=koInfoFor(n),gml=o.ok;o.ok=Date.now();undone=()=>o.ok=gml;save();draw();say(`${medNavn(n).n} stays in your queue.`,true)},
  kofram:i=>koSteg(+i,1),kotilbake:i=>koSteg(+i,-1),kout:i=>{const n=store.ko[+i];if(n!==undefined)utAvKo(medNavn(n))},slippko:id=>{const x=(store.slipp||[]).find(x=>x.id===id);if(x)leggIKo(x.n,{topp:true,s:x.s})},gratisko:id=>{const x=(demo?GRATISPROVE():GRATIS||[]).find(x=>String(x.id)===id);if(x)leggIKo(x.n,{topp:true})}};
