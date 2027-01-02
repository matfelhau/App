/* Overview slik du vil ha den: delene kan flyttes og skjules, på siden og i en liste. Settes inn foran start.js av build.py. */
// store.oppsett={r: rekkefølgen, av: de som er skjult, nye: de som er kommet til siden sist, v: 2 når Your PC now og Your games er slått av én gang}. b er hvor mye av bredden en del tar: 3 er alt.
const ODELER={topp:['Top picture',3],tall:['Your four numbers',3],dag:['Your day',2],mest:['Most used',1],fradag:['Clips from the day',3],pc:['Your PC now',3],spill:['Your games',3],ko:['Your queue',3],liga:['League this week',1],kort:['Your next card',1],snart:['Coming up',3],nye:['Not tried yet',3],marked:['Game Market',1],fantasy:['Fantasy',1],norge:['World',1],pass:['Battle pass',1],vegg:['Your week in pictures',3]},DELAV=['pc','spill','ko','liga','kort','snart','nye','marked','fantasy','norge','pass','vegg'];
let oppRed=false,oppPos=[0,0],oppFra='';
function oppsett(){
  const o=store.oppsett,alle=Object.keys(ODELER);if(!o||typeof o!=='object'||!Array.isArray(o.r))return{r:alle,av:DELAV,nye:[]};
  const r=[...new Set(o.r)].filter(x=>has(ODELER,x)),nye=alle.filter(x=>!r.includes(x)&&x!=='topp');if(!r.includes('topp'))r.unshift('topp');
  // Klippene fra dagen hører til rett under dagen, også i en rekkefølge du har laget selv (ho-fradag).
  const R=[...r,...nye.filter(x=>x!=='fradag')],di=R.indexOf('dag');if(nye.includes('fradag'))R.splice(di<0?R.length:di+(R[di+1]==='mest'?2:1),0,'fradag');
  // Feltet øverst har alltid stått der, og er ikke nytt. Nye deler som er av fra start, er av her også.
  // Mathias tok bort Your PC now og Your games 28.12.2026. De slås av én gang, og den som slår dem på igjen, beholder dem.
  return{r:R,av:[...new Set([...(o.v===2?[]:['pc','spill']),...(Array.isArray(o.av)?o.av:[]).filter(x=>has(ODELER,x)),...nye.filter(x=>DELAV.includes(x))])],nye:[...new Set([...(Array.isArray(o.nye)?o.nye:[]).filter(x=>r.includes(x)),...nye])]};
}
// Boksen til Fantasy følger fanen i Arcade. Plassen og valget blir stående i store.oppsett, så den er der igjen når Fantasy slås på.
const delFinnes=id=>id!=='fantasy'||!utfSkjult(id);
function oppLagre(o){store.oppsett={r:o.r,av:o.av,v:2,...(o.nye.length?{nye:o.nye}:{})};if(loaded)save();draw()}
const delVis=id=>{const o=oppsett();o.av=o.av.includes(id)?o.av.filter(x=>x!==id):[...o.av,id];oppLagre(o)};
function delFlytt(id,til,etter){if(id===til)return;const o=oppsett(),r=o.r.filter(x=>x!==id);r.splice(r.indexOf(til)+(etter?1:0),0,id);if(r.join()!==o.r.join())oppLagre({...o,r})}
/* ---------- De små delene ---------- */
function ligaDel(){const l=liga();if(!l||l.lag.length<3)return hdr('League this week','')+empty('Starts when you have played three games.');const T=stilling(l,l.uke),d=Math.max(0,until(pluss(l.uke,6)));return hdr('League this week',d?`${fl(d,'day')} left`:'Decided at midnight','<button class="bt" data-do="seligaen">See the table</button>')+T.slice(0,3).map((x,i)=>`<div class="hl" data-liga><em>${i+1}</em>${ico(x.n)}<div><b class="el">${esc(vis(x.n))}</b><span class="m">${x.min>=1?dur(x.min):'Not played yet'}</span></div><b>${fl(x.p,'point')}</b></div>`).join('')}
function kortDel(){
  const j=jakten(),A=kortSynlig(aarets()).filter(x=>x.alt>=1),t=j&&jTall(j),x=t&&!t.nådd&&!t.over?A.find(x=>x.n===j.n):A.filter(x=>over(x.m)).sort((a,b)=>over(a.m)[1]*60-a.m-over(b.m)[1]*60+b.m||b.alt-a.alt)[0],q=x&&nesteRamme(x);if(!q)return hdr('Your next card','')+empty(A.length?'Every card has the best frame.':'Play a game for 10 hours to get its card.');
  const{r,m,dato:d}=q,fra=[0,...RANG.map(r=>r[1])].filter(h=>h<r[1]).sort((a,b)=>b-a).find(h=>h*60<=m)||0;return hdr('Your next card',q.jakt?'The one you follow':q.ny?`From the ${q.ny} card, which starts on 1 January`:'The closest one','<a class="bt" href="#samlekort">Cards</a>')+`<div class="nkd">${ico(x.n)}<div><b class="el">${esc(vis(x.n))} in ${r[0].toLowerCase()}</b><span class="m">${dur(r[1]*60-Math.round(m))} left${d?`, around ${jDag(d)}`:''}</span></div></div>${bar((m-fra*60)/((r[1]-fra)*60)*100)}`;
}
// Bildet på kortet: spillet det gjelder. Gjelder det alle spillene, er det et av dem du har spilt mest de siste fire ukene, og ikke et som alt står på et av de andre kortene. Uten bilde står ikonet på fargen til spillet.
function snkBilde(x,brukt){
  const f=x.slipp&&(store.slipp||[]).find(y=>likt(y.n)===likt(x.n));let g=f?slippSpill(f):x.n?medNavn(x.n):null;
  if(!g){const L=rank(group(Math.min(27,Math.max(0,age())),0,'c:Spill','a')).map(y=>medNavn(y[0])).filter(y=>!skjultX(y)&&spillBilde(y));g=L.find(y=>!brukt.has(y.id))||L[0]}
  if(g&&!skjultX(g)&&spillBilde(g)){brukt.add(g.id);VIST.set(g.id,g);return`<span class="bi" data-pic="${esc(g.id)}"></span>`}
  return`<span class="bi uten" style="--t:${g&&!skjultX(g)?spillTone(g):'var(--fill)'}">${milIko(x)}</span>`;
}
// Det du når snart, med samme utregning som siden Coming up.
function snartDel(L=milepaeler()){
  const D=(L||[]).filter(x=>x.dager!==null),V=D.slice(0,3),ute=D.find(x=>x.slipp&&x.dager<=60);if(ute&&!V.includes(ute))V[2]=ute;if(!V.length)return`<section>${hdr('Coming up','')}${empty(L?'Play a few games, and this shows what you reach next.':'MAYA needs two weeks of numbers to see how much you play.')}</section>`;
  const brukt=new Set;return`<section>${hdr('Coming up','','<a class="bt" href="#snart">Show all</a>')}<div class="snkomm">${V.map(x=>`<article>${snkBilde(x,brukt)}<div><b class="el" title="${esc(x.T)}">${x.slipp?tilSpill(x.n,esc(x.T)):esc(x.T)}</b><u${x.slipp?' class="snkt"':''}><i style="width:${Math.max(0,Math.min(100,x.p)).toFixed(1)}%"></i></u><p><b>${x.slipp?x.dager?`${fl(x.dager,'day')} left`:'Out today':`${esc(x.igjen)} left`}</b>${x.slipp&&!x.dager?'':`<span class="m">${milNår(x)}</span>`}</p></div></article>`).join('')}</div></section>`;
}
// Spill du har, men aldri har åpnet. De nyeste i biblioteket først.
const nyeSpill=()=>BIB.length?synlige().filter(x=>x.s==='ok'&&x.min<1&&!kjorer(x)):[];
function nyeDel(){
  const L=nyeSpill().slice(0,4);if(!L.length)return`<section>${hdr('Not tried yet','')}${empty('Every installed game has been played.')}</section>`;for(const x of L)VIST.set(x.id,x);
  return`<section>${hdr('Not tried yet','')}<div class="lg3 fire">${L.map(x=>spillKort(x,spillDag(x))).join('')}</div></section>`;
}
/* ---------- Siden ---------- */
function oppBygg(){
  VIST=new Map;
  const o=oppsett(),paa=x=>!o.av.includes(x)&&delFinnes(x),felt=paa('topp')?opptattFelt():'',rad=paa('topp')&&!felt&&paa('spill')&&!oppRed&&!hodeSpill()?storRad():'',V=o.r.filter(x=>paa(x)&&(x!=='topp'||oppRed&&!hodeSpill()||felt||rad)&&(x!=='spill'||!rad)),pi=V.indexOf('pc'),D=V.some(x=>x==='dag'||x==='mest')?dagDeler():null,ut=[];
  // Mens et spill er åpent, ligger PC-en øverst. Har du valgt en rekkefølge selv, gjelder den.
  if(!store.oppsett&&!oppRed&&pi>0&&aapentSpill())V.splice(V[0]==='topp'?1:0,0,...V.splice(pi,1));
  const inni={topp:()=>felt||rad,snart:snartDel,nye:nyeDel,tall:dagTall,dag:()=>D.dag,mest:()=>D.mest,pc:pcBand,spill:dineSpill,ko:koDel,liga:ligaDel,kort:kortDel,marked:markedDel,fantasy:fantasyDel,norge:norgeDel,pass:passDel,vegg:ukeVeggDel,fradag:fradagDel};
  const ett=id=>{const h=inni[id](),hel=ODELER[id][1]===3;if(!oppRed)return(hel?medFold(id,h):`<section>${h}</section>`)+(id==='tall'?hjDel():'');return`<div class="opd" draggable="true" data-del="${id}"><div class="opk"><span class="bt liten ikon" aria-hidden="true">${ic('grip')}</span><button class="bt liten ikon" data-do="delvis" data-id="${id}" aria-label="Hide ${ODELER[id][0]}" title="Hide">${ic('eye-off')}</button></div><div inert>${hel?h||`<section>${hdr(ODELER[id][0],'')}${empty(id==='topp'?'Claude Code and Codex show up here while they work.':'Nothing to show yet.')}</section>`:`<section>${h}</section>`}</div></div>`};
  for(let i=0;i<V.length;i++){const a=V[i],b=V[i+1],A=ODELER[a][1],B=b?ODELER[b][1]:3;if(A===3){ut.push(ett(a));continue}
    const par=B<3&&A+B<=3;ut.push(`<div class="r ${[a,par?b:''].some(x=>x==='dag'||x==='mest')?`dgr ${D.kl}`:''} ${!par?'alene':A===B?'lik':A<B?'bak':''}">${ett(a)}${par?ett(b):''}</div>`);if(par)i++}
  if(!V.includes('tall'))ut.unshift(hjDel());return ut.join('')||`<section>${tomSide('layout-grid','Your Overview is empty','Everything is hidden. Add what you want to see.','<button class="bt bk" data-do="oppred">Add a box</button>')}</section>`;
}
function oppKnapp(){
  const o=oppsett();return`<span class="kalw opw"><button class="bt blyant" data-do="oppred" id="opb" aria-expanded="${oppRed}" aria-label="${oppRed?'Done':'Edit Overview'}" ${oppRed?'':'data-tip="Edit Overview"'}>${ic(oppRed?'check':'pencil')}<span>${oppRed?'Done':'Edit'}</span></button>${oppRed?`<div class="kal opl" role="dialog" aria-label="Your Overview" style="translate:${oppPos[0]}px ${oppPos[1]}px"><div class="opt" data-tip="Drag to move this list"><b>Your Overview</b>${store.oppsett?'<button class="bt liten" data-do="oppnull">Reset</button>':''}</div><div class="opr"><i aria-hidden="true"></i><label for="nxt-over">Next</label><input type="checkbox" class="sw" id="nxt-over" ${nxtS().over!==false?'checked':''}></div>${o.r.filter(delFinnes).map(id=>`<div class="opr ${o.av.includes(id)?'av':''}" draggable="true" data-opl="${id}"><button data-opg="${id}" id="opg-${id}" aria-label="Move ${ODELER[id][0]}, use the arrow keys">${ic('grip')}</button><label for="ops-${id}">${ODELER[id][0]}${o.nye.includes(id)?' <span class="nym">New</span>':''}</label>${id==='mest'&&!o.av.includes(id)?kolKnapp():''}<input type="checkbox" class="sw" id="ops-${id}" data-opv="${id}" ${o.av.includes(id)?'':'checked'}></div>`).join('')}</div>`:''}</span>`;
}
const oppFerdig=()=>{oppRed=false;oppPos=[0,0];oppFra='';drar='';const o=store.oppsett;if(o?.nye){delete o.nye;if(loaded)save()}};
const OPPDO={oppsett:()=>{oppRed=false;location.hash='oversikt';setTimeout(()=>{DO.oppred()},60)},oppred:()=>{heVis='';if(oppRed)oppFerdig();else{oppRed=true;const o=oppsett();if(store.oppsett&&o.nye.length)store.oppsett={r:o.r,av:o.av,v:2,nye:o.nye}}draw();$('opb')?.focus({preventScroll:true})},delvis:delVis,oppnull:()=>{const før=store.oppsett;delete store.oppsett;undone=tilFør({oppsett:før});if(loaded)save();draw();say('Overview is back to how it was from the start.',true)},
  sekoen:()=>{sfane='ko';location.hash='spill'},seligaen:()=>{fane='league';location.hash='challenges'}};
document.addEventListener('change',e=>{const id=e.target.dataset?.opv;if(id)venterPåFil()?draw():delVis(id)});
// Dra på siden eller i listen. Rekkefølgen er den samme begge steder.
const oppMål=e=>{const m=oppFra&&e.target.closest?.('[data-del],[data-opl]'),id=m&&(m.dataset.del||m.dataset.opl);if(!id||id===oppFra)return null;const r=m.getBoundingClientRect(),side=m.dataset.del&&ODELER[id][1]<3&&m.parentElement.children.length>1&&ODELER[oppFra][1]<3;return{m,id,etter:side?e.clientX>r.x+r.width/2:e.clientY>r.y+r.height/2,side}};
const oppRydd=()=>document.querySelectorAll('.opf,.ope').forEach(x=>x.classList.remove('opf','ope','ops'));
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-del],[data-opl]');if(!k)return;if(venterPåFil())return e.preventDefault();oppFra=k.dataset.del||k.dataset.opl;drar='opp';tip.hidden=true;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');k.classList.add('drar')});
document.addEventListener('dragover',e=>{if(!oppFra)return;const x=oppMål(e);oppRydd();if(!x)return;e.preventDefault();x.m.classList.add(x.etter?'ope':'opf');if(x.side)x.m.classList.add('ops')});
document.addEventListener('drop',e=>{const x=oppFra&&oppMål(e);if(!x)return;e.preventDefault();const id=oppFra;oppFra='';drar='';delFlytt(id,x.id,x.etter)});
document.addEventListener('dragend',()=>{if(!oppFra)return;oppFra='';drar='';oppRydd();document.querySelectorAll('.opd.drar,.opr.drar').forEach(x=>x.classList.remove('drar'))});
document.addEventListener('keydown',e=>{
  const id=e.target.dataset?.opg;if(id&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();const r=oppsett().r.filter(delFinnes),i=r.indexOf(id),j=i+(e.key==='ArrowUp'?-1:1);if(r[j]&&!venterPåFil()){delFlytt(id,r[j],j>i);$('opg-'+id)?.focus()}}
  // Escape i en meny lukker bare menyen, ikke redigeringen.
  if(e.key==='Escape'&&oppRed&&!drar&&!$('dlg').open&&!$('sf').contains(e.target)&&!e.target.closest?.('#smeny')){oppFerdig();draw();$('opb')?.focus({preventScroll:true})}
});
// Listen kan flyttes unna, så den ikke dekker det du drar.
document.addEventListener('pointerdown',e=>{const t=e.target.closest?.('.opt');if(!t||e.target.closest('button'))return;e.preventDefault();const l=t.parentElement,r=l.getBoundingClientRect(),[x,y]=oppPos,f=m=>{oppPos=[x+Math.max(8-r.x,Math.min(innerWidth-r.right-8,m.clientX-e.clientX)),y+Math.max(8-r.y,Math.min(innerHeight-60-r.y,m.clientY-e.clientY))];l.style.translate=`${oppPos[0]}px ${oppPos[1]}px`},s=()=>{removeEventListener('pointermove',f);removeEventListener('pointerup',s);removeEventListener('pointercancel',s)};addEventListener('pointermove',f);addEventListener('pointerup',s);addEventListener('pointercancel',s)});
addEventListener('hashchange',()=>{if(oppRed)oppFerdig()});
