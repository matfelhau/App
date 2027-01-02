/* Din egen graf: velg spill, hva den viser og hvor langt tilbake, og ta vare på den. Settes inn foran start.js av build.py. */
// store.grafer=[{id, navn, n: spillene, v, p, l}]. ALLE står for alle spillene samlet. v: t timer, o økter, s hvor lang en økt er. p: d, u eller m. l: 4 uker, 12 uker eller aar.
// Valgfritt: st størrelsen på kortet (m, l), se linjen nederst (n nytt denne uka, 0 ingen), f fargene {spill: '#rrggbb'}, mk én strek per merkelapp, an spillene i Others, de delt i flere små (g spill, u ukedag, m måned).
// I n kan det også stå '>s' (spillet du spilte sist) og '>m' (det mest spilte denne måneden). De blir til et spill først når grafen tegnes.
const ALLE='*',EV=[['t','Hours'],['o','Sessions'],['s','Session length']],EP=[['d','Day'],['u','Week'],['m','Month']],EL=[['4','4 weeks'],['12','12 weeks'],['aar','12 months']],EMAKS=6,GMAKS=12;
let eg=null;
// Det valgfrie, uten det som ikke gir mening.
function eEkstra(g){
  const{st,se,f,mk,an,de,kl,...r}=g,N=Array.isArray(g.n)?g.n:[],A=[...new Set((Array.isArray(an)?an:[]).filter(x=>typeof x==='string'&&!N.includes(x)))].slice(0,20),F=f&&typeof f==='object'?Object.fromEntries(Object.entries(f).filter(([,c])=>/^#[0-9a-f]{6}$/.test(c)).slice(0,30)):{};
  return{...r,...(st==='m'||st==='l'?{st}:{}),...(se==='n'||se==='0'?{se}:{}),...(has(GFV,String(kl))?{kl}:{}),...(mk?{mk:1}:{}),...(['g','u','m'].includes(de)?{de}:{}),...(A.length?{an:A}:{}),...(Object.keys(F).length?{f:F}:{})};
}
const eNavn=hvNavn,eIko=hvIko;
// Fire uker har ikke nok måneder, og tolv måneder har for mange dager.
const eLov=(p,l)=>!(p==='m'&&l==='4'||p==='d'&&l==='aar');
const eGyldig=g=>({...eEkstra(g),v:EV.some(x=>x[0]===g.v)?g.v:'t',l:EL.some(x=>x[0]===g.l)?g.l:'12',...(EP.some(x=>x[0]===g.p)&&eLov(g.p,EL.some(x=>x[0]===g.l)?g.l:'12')?{p:g.p}:{p:'u'})});
function renskGrafer(s){
  if(s.topp!==undefined&&!(Array.isArray(s.topp)&&s.topp.every(x=>typeof x==='string')))delete s.topp;if(s.grafer===undefined)return;
  s.grafer=(Array.isArray(s.grafer)?s.grafer:[]).filter(g=>g&&typeof g.id==='string'&&typeof g.navn==='string'&&Array.isArray(g.n)).map(g=>eGyldig({id:g.id,navn:g.navn.slice(0,40),n:[...new Set(g.n.filter(x=>typeof x==='string'))].slice(0,EMAKS),v:g.v,p:g.p,l:g.l,st:g.st,se:g.se,f:g.f,mk:g.mk,an:g.an,de:g.de,kl:g.kl})).filter(g=>g.n.length||g.an).slice(0,GMAKS);
}
/* ---------- Tallene ---------- */
// Punktene eldst først. Uker går fra mandag og måneder fra den første, og det som er eldre enn målingen, er ikke med.
function ePunkter(p,l){
  const alder=Math.max(0,age()),nå=dayAt(0),dow=(nå.getDay()+6)%7,L=[];
  if(p==='d')for(let k={4:28,12:84,aar:365}[l]-1;k>=0;k--)L.push({a:k,b:k,l:k?fmt(dayAt(k),SH):'Today',full:k?fmt(dayAt(k),{weekday:'long',day:'numeric',month:'long'}):'Today',når:k?`on ${fmt(dayAt(k),SH)}`:'today'});
  if(p==='u')for(let w={4:4,12:12,aar:52}[l]-1;w>=0;w--){const a=dow+w*7;L.push({a,b:Math.max(0,a-6),l:w?fmt(dayAt(a),SH):'This week',full:w?pspenn(key(dayAt(a)),key(dayAt(a-6))):'This week',når:w>1?`in the week of ${fmt(dayAt(a),SH)}`:w?'last week':'this week'})}
  if(p==='m')for(let w=(l==='aar'?12:3)-1;w>=0;w--){const f=new Date(nå.getFullYear(),nå.getMonth()-w,1),t=new Date(nå.getFullYear(),nå.getMonth()-w+1,0);L.push({a:-until(key(f)),b:w?-until(key(t)):0,l:fmt(f,{month:'short'}),full:fmt(f,{month:'long',year:'numeric'}),når:`in ${fmt(f,{month:'long'})}`})}
  return L.filter(x=>x.b<=alder).map(x=>({...x,a:Math.min(x.a,alder)}));
}
// Tallet for hvert punkt, og for hele tiden. n er ett spill, ALLE eller en liste med spill, og k er merkelappen øktene må ha ('' er ingen).
function eTall(n,v,P,k){
  const N=n===ALLE?null:new Set([n].flat());if(v==='t'&&k===undefined){const D=P.map(p=>N?add([...N].map(x=>span(p.a,p.b,toFilter(x)))):span(p.a,p.b,'c:Spill'));return{D,sum:add(D)}}
  const S=gameSess().filter(x=>(!N||N.has(x.n))&&(k===undefined||(k instanceof Set?k.has(x.k):(x.k||'')===k))),G=P.map(p=>{const f=+dayAt(p.a),t=+dayAt(p.b-1);return S.filter(x=>x.s>=f&&x.s<t).map(x=>x.m)}),A=G.flat(),snitt=L=>L.length?add(L)/L.length:null,sum=L=>add(L);
  return v==='t'?{D:G.map(sum),sum:sum(A)}:v==='o'?{D:G.map(x=>x.length),sum:A.length}:{D:G.map(snitt),sum:snitt(A)};
}
const eVis=(v,m)=>m===null?'No sessions':v==='o'?fl(m,'session'):m>=1?dur(m):'–',eFarger=N=>ulikeFarger(N).map((f,i)=>N[i]===ALLE?'var(--acc)':f);
const eUnder=g=>`${{t:'Hours',o:'Sessions',s:'Session length'}[g.v]} per ${{d:'day',u:'week',m:'month'}[g.p]}`,eForslag=g=>`${g.n.length>2?eBareSpill(g)?fl(g.n.length,'game'):`${eNavn(g.n[0])} and ${g.n.length-1} more`:g.n.map(n=>has(EFOLG,n)?n==='>s'?'Last played':'Most played':eNavn(n)).join(' and ')||'Others'}, ${eUnder(g).toLowerCase()}`.slice(0,40);
// Økter finnes bare for spill. Med et program eller en type vises timene.
const eBareSpill=g=>[...g.n,...(g.an||[])].every(n=>has(EFOLG,n)||hvOkt(n));
// Uken eller måneden som går. En snittlengde har ingen takt, og en dag er hel nok.
const eNaaDel=g=>g.p!=='d'&&g.v!=='s'&&periodeGaatt(g.p);
/* ---------- Siden ---------- */
function egenSide(){
  const ferdig=gfHer();if(ferdig)return gfSide(ferdig);
  const alle=toNavn(),fins=hvFinnes();eg=eGyldig(eg&&!eg.kl?eg:{n:alle.slice(0,3),v:'t',p:'u',l:'12'});eg.n=eg.n.filter(n=>n===ALLE||has(EFOLG,n)||fins(n));const bare=eBareSpill(eg);if(!bare)eg.v='t';
  const lagret=(store.grafer||[]).find(g=>g.id===eg.id),P=ePunkter(eg.p,eg.l),S=eSerier(eg,P),en=S.length&&eEtt(eg),folg=Object.keys(EFOLG).filter(n=>!eg.n.includes(n));
  const hvorfor=(k,id)=>k==='v'&&id!=='t'&&!bare?'Only games have sessions':k==='p'&&(eg.de==='u'||eg.de==='m')?eg.de==='u'?'Split by weekday already goes week by week':'Split by month already goes day by day':k==='p'&&!eLov(id,eg.l)||k==='l'&&!eLov(eg.p,id)?id==='m'||id==='4'?'Four weeks is too short to show months':'Too many days for 12 months. Use weeks or months':k==='mk'&&id&&!(en&&bare)?'Works with one game':'';
  const valg=(t,k,L)=>`<div><span class="m">${t}</span><div class="ss" role="group" aria-label="${t}">${L.map(([id,n])=>{const h=hvorfor(k,id);return`<button data-do="gegen" data-id="${k}:${id}" aria-pressed="${String(k==='mk'?en&&eg.mk||'':eg[k]||'')===id}" ${h?sperret(n,h):''}>${n}</button>`}).join('')}</div></div>`;
  const kort=S.map(s=>{const D=s.D,m=Math.max(...D.map(x=>x||0)),j=D.lastIndexOf(m);return`<div>${s.ico}<div><b class="el">${esc(s.navn)}</b><span class="m">${m>=1?`Most ${P[j].når}, <span style="white-space:nowrap">${eg.v==='o'?nf(m):dur(m)}</span>`:'Nothing in this time'}</span></div><b class="ets">${s.sum===null?'–':eg.v==='o'?nf(s.sum):s.sum>=1?dur(s.sum):'–'}</b></div>`}).join('');
  return[lagret?lagret.navn:'Your graphs','',(lagret?`<button class="bt" data-do="gslett" data-id="${esc(lagret.id)}">Delete</button>`:'')+`<button class="bt" data-do="gny">New graph</button><button class="bt bk" data-do="glagre" ${eg.n.length||eg.an?'':'disabled'}>Save graph</button>`,
  !alle.length?`<section>${tomSide('gamepad-2','No games yet','Play a game, and you can build a graph of it.')}</section>`:
  `<section><div class="egc">${eBrikker(eg)}${eg.n.length<EMAKS?eLegg([...eg.n,...(eg.an||[])],folg):''}</div>
  <div class="egv">${valg('Show','v',EV)}${valg('Per','p',EP)}${valg('Last','l',EL)}${valg('Lines','mk',[['','Games'],['1','Tags']])}${valg('Split by','de',[['','Nothing'],['g','Game'],['u','Weekday'],['m','Month']])}</div>
  ${!S.length?empty('Add a game to see the graph.'):P.length<2?empty(`Shows up ${{d:'tomorrow',u:'next week',m:'next month'}[eg.p]}.`):eg.de?eDelt(eg,S,P):linjer(S.map(s=>({n:s.navn,ico:s.ico,f:s.f,D:s.D,pk:s.pk})),P,{tid:eg.v!=='o',vis:m=>eVis(eg.v,m),tom:'No sessions',ende:true,bro:eg.v==='s',naa:eNaaDel(eg)})}<div class="egt">${kort}</div></section>${mineGrafer()}${spillene()}`];
}
const eLegg=(U,folg)=>`<span class="bt sel medspill">${ic('plus')}<select id="gadd" aria-label="Add game or program"><button><selectedcontent></selectedcontent></button><option value="" hidden selected>Add game or program</option>${folg.map(n=>`<option value="${esc(n)}">${esc(EFOLG[n])}</option>`).join('')}${hvSpillene(U)}${hvAndre(U)}</select>${ic('chevron-down')}</span>`;
function lagreGraf(){
  if(!eg||!eg.n.length&&!eg.an||venterPåFil())return;const L=store.grafer||[],g=L.find(x=>x.id===eg.id);if(!g&&L.length>=GMAKS)return say(`You can keep ${GMAKS} graphs. Delete one first.`);
  skjema('Save graph',`<label class="fld1">Name<input class="in" id="gnavn" maxlength="40" autocomplete="off" value="${esc(g?.navn||eForslag(eg))}"></label><p class="fm" id="gnf" role="alert"></p>`,'Save',()=>{
    const v=$('gnavn').value.trim().replace(/\s+/g,' ');if(!v){$('gnf').textContent='Give the graph a name.';return $('gnavn').focus()}if(venterPåFil())return;
    eg={...eg,id:g?.id||'g'+Date.now().toString(36),navn:v};store.grafer=g?(store.grafer||[]).map(x=>x.id===g.id?{...eg}:x):[...(store.grafer||[]),{...eg}];$('dlg').close();save();draw();say(`${v} is saved. You find it under Your graphs.`)});
  $('gnavn').select();
}
const EGDO={
  gegen:id=>{const[k,v]=id.split(':');eg[k]=v;draw()},gbort:n=>{if(n===EREST)delete eg.an;else eg.n=eg.n.filter(x=>x!==n);draw()},glagre:lagreGraf,
  gny:()=>{location.hash='graf/ny'},
  gapnel:id=>{const g=(store.grafer||[]).find(x=>x.id===id);if(!g)return;if(g.kl){gfValgt='';location.hash='graf/'+g.kl;return}eg={...g,n:[...g.n]};if(page==='graf'&&!gfHer()){draw();$('main').scrollTo({top:0,behavior:glRolig()?'auto':'smooth'})}else location.hash='graf'},
  gslett:id=>{const L=store.grafer||[],i=L.findIndex(g=>g.id===id);if(i<0)return;const g=L[i];store.grafer=L.filter(x=>x!==g);const åpen=eg?.id===id;if(åpen)eg={...eg,id:undefined};save();draw();undone=()=>{const N=[...(store.grafer||[])];N.splice(i,0,g);store.grafer=N;if(åpen&&eg&&!eg.id)eg={...eg,id}};say(`${g.navn} is deleted.`,true)}
};
document.addEventListener('change',e=>{if(e.target.id==='gadd'&&e.target.value&&eg){eg.n=[...eg.n,e.target.value];draw()}});
