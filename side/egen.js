/* Din egen graf: velg spill, hva den viser og hvor langt tilbake, og ta vare på den. Settes inn foran start.js av build.py. */
// store.grafer=[{id, navn, n: spillene, v, p, l}]. ALLE står for alle spillene samlet. v: t timer, o økter, s hvor lang en økt er. p: d, u eller m. l: 4 uker, 12 uker eller aar.
const ALLE='*',EV=[['t','Hours'],['o','Sessions'],['s','Session length']],EP=[['d','Day'],['u','Week'],['m','Month']],EL=[['4','4 weeks'],['12','12 weeks'],['aar','12 months']],EMAKS=6,GMAKS=12;
let eg=null;
const eNavn=n=>n===ALLE?'All games':n,eIko=n=>n===ALLE?`<span class="sy">${ic('gamepad-2')}</span>`:ico(n);
// Fire uker har ikke nok måneder, og tolv måneder har for mange dager.
const eLov=(p,l)=>!(p==='m'&&l==='4'||p==='d'&&l==='aar');
const eGyldig=g=>({...g,v:EV.some(x=>x[0]===g.v)?g.v:'t',l:EL.some(x=>x[0]===g.l)?g.l:'12',...(EP.some(x=>x[0]===g.p)&&eLov(g.p,EL.some(x=>x[0]===g.l)?g.l:'12')?{p:g.p}:{p:'u'})});
function renskGrafer(s){
  if(s.topp!==undefined&&!(Array.isArray(s.topp)&&s.topp.every(x=>typeof x==='string')))delete s.topp;if(s.grafer===undefined)return;
  s.grafer=(Array.isArray(s.grafer)?s.grafer:[]).filter(g=>g&&typeof g.id==='string'&&typeof g.navn==='string'&&Array.isArray(g.n)).map(g=>eGyldig({id:g.id,navn:g.navn.slice(0,40),n:[...new Set(g.n.filter(x=>typeof x==='string'))].slice(0,EMAKS),v:g.v,p:g.p,l:g.l})).filter(g=>g.n.length).slice(0,GMAKS);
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
// Ett spill i grafen: tallet for hvert punkt, og tallet for hele tiden.
function eTall(n,v,P){
  if(v==='t'){const D=P.map(p=>span(p.a,p.b,n===ALLE?'c:Spill':'a:'+n));return{D,sum:add(D)}}
  const S=gameSess().filter(x=>n===ALLE||x.n===n),G=P.map(p=>{const f=+dayAt(p.a),t=+dayAt(p.b-1);return S.filter(x=>x.s>=f&&x.s<t).map(x=>x.m)}),A=G.flat(),snitt=L=>L.length?add(L)/L.length:null;
  return v==='o'?{D:G.map(x=>x.length),sum:A.length}:{D:G.map(snitt),sum:snitt(A)};
}
const eVis=(v,m)=>m===null?'No sessions':v==='o'?fl(m,'session'):m>=1?dur(m):'–',eFarger=N=>ulikeFarger(N.map(eNavn)).map((f,i)=>N[i]===ALLE?'var(--acc)':f);
const eUnder=g=>`${{t:'Hours',o:'Sessions',s:'Session length'}[g.v]} per ${{d:'day',u:'week',m:'month'}[g.p]}`,eForslag=g=>`${g.n.length>2?fl(g.n.length,'game'):g.n.map(eNavn).join(' and ')}, ${eUnder(g).toLowerCase()}`.slice(0,40);
/* ---------- Siden ---------- */
function egenSide(){
  const alle=toNavn();eg=eGyldig(eg||{n:alle.slice(0,3),v:'t',p:'u',l:'12'});eg.n=eg.n.filter(n=>n===ALLE||alle.includes(n));
  const lagret=(store.grafer||[]).find(g=>g.id===eg.id),F=eFarger(eg.n),P=ePunkter(eg.p,eg.l),T=eg.n.map(n=>eTall(n,eg.v,P)),fri=[ALLE,...alle].filter(n=>!eg.n.includes(n));
  const valg=(t,k,L)=>`<div><span class="m">${t}</span><div class="ss" role="group" aria-label="${t}">${L.map(([id,n])=>`<button data-do="gegen" data-id="${k}:${id}" aria-pressed="${eg[k]===id}" ${k==='p'&&!eLov(id,eg.l)||k==='l'&&!eLov(eg.p,id)?sperret(n,id==='m'||id==='4'?'Four weeks is too short to show months':'Too many days for 12 months. Use weeks or months'):''}>${n}</button>`).join('')}</div></div>`;
  const kort=eg.n.map((n,i)=>{const D=T[i].D,m=Math.max(...D.map(x=>x||0)),j=D.lastIndexOf(m);return`<div>${eIko(n)}<div><b class="el">${esc(eNavn(n))}</b><span class="m">${m>=1?`Most ${P[j].når}, ${eg.v==='o'?nf(m):dur(m)}`:'Nothing in this time'}</span></div><b class="ets">${T[i].sum===null?'–':eg.v==='o'?nf(T[i].sum):T[i].sum>=1?dur(T[i].sum):'–'}</b></div>`}).join('');
  return[lagret?lagret.navn:'Your own graph',lagret?eUnder(eg):'Build the graph you want, and keep it.',(lagret?`<button class="bt" data-do="gslett" data-id="${esc(lagret.id)}">Delete</button><button class="bt" data-do="gny">New graph</button>`:'')+`<button class="bt bk" data-do="glagre" ${eg.n.length?'':'disabled'}>Save graph</button>`,
  !alle.length?`<section>${tomSide('gamepad-2','No games yet','Play a game, and you can build a graph of it.')}</section>`:
  `<section><div class="egc">${eg.n.map(n=>`<button class="bt" data-do="gbort" data-id="${esc(n)}" aria-label="Remove ${esc(eNavn(n))}">${eIko(n)}<span class="el">${esc(eNavn(n))}</span><span class="egx">${ic('plus')}</span></button>`).join('')}${fri.length&&eg.n.length<EMAKS?sel('gadd','',[['','Add game'],...fri.map(n=>[n,eNavn(n)])],'Add game','plus'):''}</div>
  <div class="egv">${valg('Show','v',EV)}${valg('Per','p',EP)}${valg('Last','l',EL)}</div>
  ${!eg.n.length?empty('Add a game to see the graph.'):P.length<2?empty('Shows up after two days.'):linjer(eg.n.map((n,i)=>({n:eNavn(n),ico:eIko(n),f:F[i],D:T[i].D})),P,{tid:eg.v!=='o',vis:m=>eVis(eg.v,m),tom:'No sessions',ende:true})}<div class="egt">${kort}</div></section>${mineGrafer()}`];
}
// Kortene med grafene du har tatt vare på. De regnes på nytt hver gang, så de er alltid oppdatert.
function mineGrafer(){
  const alle=toNavn(),G=(store.grafer||[]).map(g=>({...g,n:g.n.filter(n=>n===ALLE||alle.includes(n))})),her=page==='graf',par=her?'':parKort();if(her&&!G.length||!alle.length)return'';
  return`<section class="egm">${hdr('Your graphs',G.length||par?'Saved by you, always up to date':'Choose the games, what to show and how far back',her?'':'<button class="bt" data-do="gny">New graph</button>')}${G.length||par?`<div class="egk">${par}${G.map(g=>{const P=ePunkter(g.p,g.l),F=eFarger(g.n),D=g.n.map(n=>eTall(n,g.v,P).D),M=Math.max(1,...D.flat().map(x=>x||0));return`<button data-do="gapnel" data-id="${esc(g.id)}" ${her&&eg.id===g.id?'aria-current="true"':''}><b class="el">${esc(g.navn)}</b><span class="m">${g.n.length?eUnder(g):'The games are hidden'}</span><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">${P.length<2?'':D.map((d,i)=>{const c=curve(d.map((m,j)=>[j/(d.length-1)*100,38-(m||0)/M*35]));return`${d.length&&g.n.length===1?`<path class="fl" style="fill:${F[i]}" d="${c}L100 40L0 40Z"/>`:''}<path style="stroke:${F[i]}" d="${c}"/>`}).join('')}</svg></button>`}).join('')}</div>`:''}</section>`;
}
function lagreGraf(){
  if(!eg?.n.length||venterPåFil())return;const L=store.grafer||[],g=L.find(x=>x.id===eg.id);if(!g&&L.length>=GMAKS)return say(`You can keep ${GMAKS} graphs. Delete one first.`);
  skjema('Save graph',`<label class="fld1">Name<input class="in" id="gnavn" maxlength="40" autocomplete="off" value="${esc(g?.navn||eForslag(eg))}"></label><p class="fm" id="gnf" role="alert"></p>`,'Save',()=>{
    const v=$('gnavn').value.trim().replace(/\s+/g,' ');if(!v){$('gnf').textContent='Give the graph a name.';return $('gnavn').focus()}if(venterPåFil())return;
    eg={...eg,id:g?.id||'g'+Date.now().toString(36),navn:v};store.grafer=g?(store.grafer||[]).map(x=>x.id===g.id?{...eg}:x):[...(store.grafer||[]),{...eg}];$('dlg').close();save();draw();say(`${v} is saved. You find it under Time and stats.`)});
  $('gnavn').select();
}
const EGDO={
  gegen:id=>{const[k,v]=id.split(':');eg[k]=v;draw()},gbort:n=>{eg.n=eg.n.filter(x=>x!==n);draw()},glagre:lagreGraf,
  gny:()=>{eg=null;if(page==='graf')draw();else location.hash='graf'},
  gapnel:id=>{const g=(store.grafer||[]).find(x=>x.id===id);if(!g)return;eg={...g,n:[...g.n]};if(page==='graf'){draw();$('main').scrollTo({top:0,behavior:'smooth'})}else location.hash='graf'},
  gslett:id=>{const L=store.grafer||[],i=L.findIndex(g=>g.id===id);if(i<0)return;const g=L[i];store.grafer=L.filter(x=>x!==g);const åpen=eg?.id===id;if(åpen)eg={...eg,id:undefined};save();draw();undone=()=>{const N=[...(store.grafer||[])];N.splice(i,0,g);store.grafer=N;if(åpen&&eg&&!eg.id)eg={...eg,id}};say(`${g.navn} is deleted.`,true)}
};
document.addEventListener('change',e=>{if(e.target.id==='gadd'&&e.target.value&&eg){eg.n=[...eg.n,e.target.value];draw()}});
