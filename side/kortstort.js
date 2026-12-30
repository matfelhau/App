/* Det store kortet: snu det, de siste øktene, boksen under et kort, høyreklikk og kort som lyser til de er sett. Settes inn foran start.js av build.py. */
// kSnu er kortet som ligger snudd. Det glemmes når et annet kort velges eller siden forlates.
let kSnu='',ktBytt=false,ksSett=0,ksNaa=new Set;
const kDag=k=>{const d=-until(k);return d>=0&&d<2?near(d):fmt(from(k),{weekday:'short',day:'numeric',month:'short',...(from(k).getFullYear()===new Date().getFullYear()?{}:{year:'numeric'})}).replace(',','')};
// Dagene baksiden viser: hele året, eller de siste 365 dagene under All time.
function kortDager(n,y){const i=key(Date.now()),fra=y?y+'-01-01':key(dayAt(364)),til=y?y+'-12-31':i,L=[];for(let k=fra;k<=til;k=pluss(k,1))L.push([k,k>i?null:store.days[k]?.a?.[n]||0]);return L}
function kortBak(x,y){
  const L=kortDager(x.n,y),maks=Math.max(1,...L.map(d=>d[1]||0)),N=L.filter(d=>d[1]>=1).length,t=y||'the last 365 days';
  return`<button class="ksb" data-do="kortsnu" aria-label="${esc(visX(x))}, day by day in ${t}. Played on ${fl(N,'day')}. Press to turn the card back" style="--r:linear-gradient(135deg,${rang(x.m)[3]});--q:${spillfarge(x.n)}"><span class="ksk">${ico(x.n)}<b class="el">${esc(visX(x))}</b><span class="m">${fl(N,'day')}</span></span><span class="ksd" aria-hidden="true">${L.map(([k,m])=>m>=1?`<i class="ja" style="--p:${Math.round(28+72*Math.sqrt(m/maks))}%" data-tip="${kDag(k)}\n${dur(m)}"></i>`:`<i${m===null?' class="ute"':''}></i>`).join('')}</span>${kortUkeTimer(x,y)}</button>`;
}
// Forsiden og baksiden av det store kortet. Bare den siden som vises, kan nås med tastaturet.
const kortSider=(x,B,y,v,snudd,over)=>`<div class="ksn${snudd?' snudd':''}"><div class="ksf" ${snudd?'inert':''}>${kort(x,true,v,`<button class="ksv" data-do="kortsnu" aria-label="Turn the ${esc(visX(x))} card over"></button>`+over)}</div><div class="ksr" ${snudd?'':'inert'}>${kortBak(B,y)}</div></div>`;
// X er kortet med rammen du ser på, B det du har.
function kortStor(X,B,y,v0){
  const id=kv0(y||'alle')+B.n;if(kSnu&&kSnu!==id)kSnu='';return`<div class="big">${kortSider(X,B,y,v0,kSnu===id,X===B?tallKnapper(B)+kortPlay(B.n):'')}${ktApen>=0&&kValg()[ktApen]==='timer'&&!ktBytt?kortOkter(B,y):tallMeny(B)}</div>`;
}
// De fem siste øktene, når du trykker på timene på kortet.
function kortOkter(x,y){
  const L=kOkter(x.n,y).slice(-5).reverse();
  return`<div class="kal meny ktm kok" role="group" aria-label="Last sessions"><b class="kot">${x.m<600?dur(x.m):heleTimer(x.m)} in ${esc(visX(x))}</b>${L.map(s=>`<button data-do="ukokt" data-id="${key(s.s)}" aria-label="See ${kDag(key(s.s))} in Sessions"><span>${kDag(key(s.s))}</span><span class="m">${dur(s.m)}</span></button>`).join('')||'<p class="m">No sessions here yet</p>'}<button class="kob" data-do="ktbytt">${ic('sliders')}<span>Change this number</span></button></div>`;
}
/* Tallene om et kort, i fanen Numbers og ved siden av det store kortet. */
function kortFaktaRader(x){
  const y=x.serie||'',D=maalteDager().filter(k=>k.startsWith(y)&&store.days[k].a[x.n]>=1).sort(),S=kOkter(x.n,y),U=Array(7).fill(0),W=new Map;let b='';
  for(const k of D){const m=store.days[k].a[x.n],u=mandag(+from(k));if(!b||m>store.days[b].a[x.n])b=k;U[(from(k).getDay()+6)%7]+=m;W.set(u,(W.get(u)||0)+m)}
  const r=rang(x.m),q=r===TOM?null:kvLop(x.n,x.serie).nar[r[0]];
  return[['Hours played',Math.round(x.m)<600?dur(x.m):heleTimer(Math.round(x.m))],['Days played',nf(D.length)],['Sessions',nf(S.length)],['Usual session',S.length?dur(add(S.map(s=>s.m))/S.length):'–'],['Longest session',x.long?dur(x.long):'–'],['Days in a row',nf(x.best)],
    ...(q?[[`${r[0]} since`,q[2]?'Before MAYA':kvDag(q[0])]]:[]),['Best week',W.size?dur(Math.max(...W.values())):'–'],['Best day',b?`${dur(store.days[b].a[x.n])}, ${kvDag(b)}`:'–'],['First played',D.length?kvDag(D[0]):'–'],['Played most on',D.length?fmt(from(pluss('2026-01-05',U.indexOf(Math.max(...U)))),{weekday:'long'}):'–']];
}
// Et tall som kan sammenlignes, er en knapp som viser det samme tallet for alle kortene.
const kortListe=x=>`<dl class="kft">${kortFaktaRader(x).map(([t,a])=>`<div><dt class="m">${t}</dt><dd>${has(KPLASS,t)&&a!=='–'?`<button data-do="kplass" data-id="${esc(JSON.stringify([t,x.n]))}" title="Compare with your other cards">${a}</button>`:a}</dd></div>`).join('')}</dl>`;
// Snur kortet som vises. Bare trykket gir bevegelse; tegnes siden på nytt, ligger det der det lå.
function kortSnu(){
  const e=document.querySelector('.kv .ksn');if(!e)return;const s=e.classList.toggle('snudd'),[f,b]=e.children;e.classList.add('vend');setTimeout(()=>e.classList.remove('vend'),600);tip.hidden=true;
  kSnu=s?kv0(valgtSerie())+valgt:'';f.inert=s;b.inert=!s;kxSnart();(s?b:f).querySelector('[data-do=kortsnu]').focus({preventScroll:true});
}
// Teksten i boksen på linjen under et kort: hvor mye du har spilt i det siste, og hvor lenge det er til neste ramme.
function kortSju(x){
  if(x.serie&&x.serie<iAar())return'';const n=Array.from({length:7},(_,i)=>key(dayAt(6-i))).filter(k=>(store.days[k]?.a?.[x.n]||0)>=1&&(!x.serie||k.startsWith(x.serie))).length;
  return` data-tip="${n?`Played ${n} of the last 7 days`:'Not played in the last 7 days'}\n${kvSist(x)}${kortTempo(x)}${kortUka(x)}"`;
}
/* Et nytt kort lyser til du har sett det: to sekunder på skjermen mens MAYA er foran. store.ksett={serie:spill: den høyeste rammen du har sett} */
const ksNr=x=>(x.serie||'alle')+':'+x.n,ksSlett=(s,S)=>{for(const k in s.ksett||{})if(S.has(k.slice(k.indexOf(':')+1)))delete s.ksett[k]};
// Første gang settes alt som sett, så rammene du alt har, ikke lyser.
function kSettStart(){if(!loaded||demo||store.ksett)return;const S={};for(const y of[iAar(),'alle'])for(const x of serieKort(y))if(rang(x.m)!==TOM)S[ksNr(x)]=rang(x.m)[0];store.ksett=S;dirty=true}
// Slettes tid, kan kortet gå ned en ramme. Den har du alt sett, og den du mister og får igjen, er heller ikke ny.
const ksHar=k=>RANG.find(r=>r[0]===store.ksett?.[k])?.[1]||0,nyRamme=x=>{const r=rang(x.m);if(r===TOM||!store.ksett||demo||x.serie&&x.serie<iAar())return false;return ksHar(ksNr(x))<r[1]||ksNaa.has(ksNr(x))};
// Klokken går bare mens et kort lyser på Cards. Startes av draw().
let ksKl=0;const ksVakt=()=>{if(!ksKl&&page==='samlekort'&&document.querySelector('.ks .lys'))ksKl=setInterval(ksSe,500)};
function ksSe(){
  if(page!=='samlekort'||!document.querySelector('.ks .lys')){clearInterval(ksKl);ksKl=ksSett=0;return}
  if(document.hidden||!document.hasFocus()||$('dlg').open||valgt){ksSett=0;return}const M=$('main').getBoundingClientRect(),L=[...document.querySelectorAll('.ks .lys')].filter(e=>{const r=e.getBoundingClientRect();return r.top>=Math.max(0,M.top)-4&&r.top+r.height*.7<=Math.min(innerHeight,M.bottom)});if(!L.length){ksSett=0;return}
  if(++ksSett<4)return;ksSett=0;const y=valgtSerie(),K=serieKort(y);for(const e of L){const x=K.find(x=>x.n===e.dataset.id);if(!x||ksHar(ksNr(x))>=rang(x.m)[1])continue;ksNaa.add(ksNr(x));store.ksett[ksNr(x)]=rang(x.m)[0];dirty=true}
}
function renskKort(s){const k=s.ksett;if(k===undefined)return;if(!k||typeof k!=='object'||Array.isArray(k)){delete s.ksett;return}for(const i in k)if(!RANG.some(r=>r[0]===k[i])||/^\d{4}:/.test(i)&&i<iAar())delete k[i]}
/* Høyreklikk på et kort: den samme menyen overalt. y er året for et låst kort. */
function kortMeny(n,y=''){
  const x=medNavn(n),S=y||valgtSerie(),c=serieKort(S).find(q=>q.n===n),v=S===iAar()||S==='alle',nx=c&&v&&over(jHvor(n)?.m||0),har=c&&rang(c.m)!==TOM,andre=samling().filter(q=>q.n!==n&&q.m>=1),til=(f,...a)=>()=>{if(y)serie=y;f(...a)},aapen=page==='samlekort'&&valgt===n;
  const L=[...(v&&x.v?.s==='ok'&&!kjorer(x)?[['play',x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x)]]:[]),['arrow-right','Open game page',()=>{location.hash=sideAdr(n)}],...(har&&!aapen?[['maximize','View large',til(krAapne,n)]]:[]),null,
    ...(andre.length?[['versus','Compare with',toÅpne([n,(andre.find(q=>q.n===toS.find(z=>z!==n))||andre[0]).n]),{h:'Compare'}]]:[]),...(nx&&!jFolger(n)?[['pin','Follow to '+nx[0].toLowerCase(),()=>DO.jfolg(n),{h:dur(nx[1]*60-Math.round(jHvor(n).m))}]]:[]),
    ...(v&&har?[['sliders','Change the numbers',()=>setTimeout(()=>{valgt=n;krVis='';ktApen=0;ktBytt=true;draw();document.querySelector('.ktm button')?.focus({preventScroll:true})})]]:[]),...(v?[['trophy','Mark as finished',()=>ferdigSkjema(x.n)]]:[]),
    ...(own&&har?[null,['copy','Copy card',til(DO.kortkopi,n)],['image','Save as image',til(DO.kortbilde,n)]]:[]),...(v&&c&&!(store.kskjul||[]).includes(n)?[...(own&&har?[]:[null]),['eye-off','Hide card',()=>gjemKort(n)]]:[])];
  return L;
}
const kortVedMus=e=>{const fk=e.closest('.fkort');if(fk)return ferdigMeny(fk.dataset.id);const kr=e.closest('.kvn [data-ramme]');if(kr)return rammeMeny(document.querySelector('.kv').dataset.id,kr.dataset.ramme);const a=e.closest('.kg.al [data-do=album]');if(a){const i=a.dataset.id.indexOf('|');return kortMeny(a.dataset.id.slice(i+1),a.dataset.id.slice(0,i))}const s=e.closest('.kv .big'),k=e.closest('.ks [data-do=kort]');return page!=='samlekort'?null:s?kortMeny(valgt):k?kortMeny(k.dataset.id):null};
/* To kort mot hverandre: dager spilt, og når rammene kom. */
const kortMot=(B,C)=>`<div class="kmr">${[[B,'var(--acc)'],[C,FARGE2]].map(([x,f])=>{const{nar}=kvLop(x.n,x.serie),R=[...RANG].reverse().filter(r=>nar[r[0]]);return`<div><i style="background:${f}"></i><b class="el">${esc(visX(x))}</b><span class="m">${fl(x.dg||0,'day')} played</span><span class="kmf">${R.length?R.map(r=>`<span><i style="background:linear-gradient(135deg,${r[3]})"></i>${r[0]} <span class="m">${nar[r[0]][2]?'before MAYA':kvDag(nar[r[0]][0])}</span></span>`).join(''):'<span class="m">No frame yet</span>'}</span></div>`}).join('')}<button class="lnk" data-do="kortalt" data-id="${esc(JSON.stringify([B.n,C.n]))}">See everything</button></div>`;
const KGLOD={Obsidian:'#4b4b5a',Diamond:'#46a9d6',Ruby:'#d42a55',Holo:'#6d5cf0',Gold:'#e2a92c',Silver:'#959ca8',Bronze:'#c07a48'};
addEventListener('hashchange',()=>{kSnu='';ktBytt=false;ksNaa.clear();ksSett=0});
const KSTDO={kortsnu:kortSnu,ktbytt:()=>{ktBytt=true;draw();document.querySelector('.ktm [aria-pressed=true]')?.focus({preventScroll:true})},kortalt:k=>toÅpne(JSON.parse(k))()};
