/* Gacha-kortet: eventene som fyller ruten Event av seg selv (ga-selvevent A), Play på bildet (ga-spill A) og stjernene bak ruten Stars (ga-stjerner A). Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
/* ---------- Det som går nå og slutter først ---------- */
// Dine egne og dem fra Events, i den rekkefølgen de slutter. Bannere og versjoner er ikke event, og uten en kjent slutt er det ingenting å telle ned til.
// Har du skrevet inn et event som også står i nyhetene, vises det én gang, med det du skrev. Haket av ett sted er haket av begge.
function gqEvn(n){
  const nå=Date.now(),dag=x=>from(key(x.b)),lik=(p,q)=>(p.y==='o')!==(q.y==='o')&&likt(p.n)===likt(q.n)&&Math.abs(dag(p)-dag(q))<2.5*GQDAG;
  const A=evlFor(n).filter(x=>x.y==='o'||x.y==='e'&&x.a<=nå&&x.b>nå);
  return A.filter(q=>!evlGjort(q)&&!A.some(p=>lik(p,q)&&(evlGjort(p)||p.y==='o'))).sort((p,q)=>p.b-q.b||(q.y==='o')-(p.y==='o'));
}
// Det siste døgnet står klokkeslettet, for mange slutter om natten.
function gqEvnLinje(n,x){
  const ms=x.b-Date.now(),hel=x.y==='o'||x.dag,d=until(key(x.b)),snart=!hel&&ms<GQDAG;
  return gqLinje(`<button class="gql" data-do="${x.y==='o'?'gqev':'gqevl'}" data-id="${x.y==='o'?`${x.id}|${esc(n)}`:esc(x.i)}" data-tip="${esc(x.n)}${hel?'':'\t'+evlNaar(x)}">${esc(x.n)}</button>`,`Ends ${snart?klok(x.b):fmt(x.b,SH)}`,snart?`${ms<36e5?`${Math.max(1,Math.floor(ms/6e4))} min`:fl(Math.floor(ms/36e5),'hour')} left`:d?`${fl(d,'day')} left`:'Last day',{x:'lav'});
}
/* ---------- Stjernene ---------- */
const GQSTJ=[['hall','Forgotten Hall'],['fiksjon','Pure Fiction'],['skygge','Apocalyptic Shadow']];
// Utfordringene der runden de ble lest i, fortsatt går. slutt er når runden er over, eller null når verken bildet eller nyhetene sier det.
const gqStjL=(n,l=gqLestI(n)||{})=>GQSTJ.filter(([k])=>l[k]?.tak>0&&gqRundeL(n,k,l[k])>=Date.now()).map(([k,navn])=>{const s=l[k].igjenMin>0?gqLestSlutt(l[k]):gqRundeSlutt(n,k,l[k].kl);return{k,navn,l:l[k],slutt:Number.isFinite(s)?s:null}});
const gqStjLinje=(n,R)=>gqLinje(`<button class="gql gqsj" data-do="gqstj" data-id="${esc(n)}" aria-haspopup="dialog" aria-expanded="${gqsN===n}">${R.length>1?'Stars':R[0].navn}</button>`,R.length>1?`From ${R.length} challenges`:'Stars',`${nf(add(R.map(r=>r.l.v)))} of ${nf(add(R.map(r=>r.l.tak)))}`,{x:'lav'});
// Ruten og det som ligger bak +: alt etter når det slutter. En runde du har stjerner i, står bare som stjerner. Er alle stjernene tatt, haster den ikke.
function gqHendL(n){
  const R=gqStjL(n),runder=new Set(R.map(r=>GQRUNDE[r.k])),L=gqEvn(n).filter(x=>x.y==='o'||!runder.has(x.n)).map(x=>[x.b,()=>gqEvnLinje(n,x)]);
  if(R.length)L.push([Math.min(...R.filter(r=>r.l.v<r.l.tak).map(r=>r.slutt??Infinity)),()=>gqStjLinje(n,R)]);return L.sort((a,b)=>a[0]===b[0]?0:a[0]-b[0]).map(r=>r[1]);
}
/* ---------- Boksen under ruten: én linje per utfordring, og opptaket tallet ble lest fra ---------- */
let gqsN='',gqsH0='';
const gqsKn=(n=gqsN)=>n?document.querySelector(`.gqsj[data-id="${CSS.escape(n)}"]`):null,gqsKan=l=>typeof l.id==='string'&&Number.isFinite(l.t)&&l.video!==0;
function gqsTegn(){
  const b=$('gqstj'),n=gqsN;if(!b)return;const R=gqStjL(n);if(!gqsKn()||!R.length)return gqsLukk();
  // Er opptaket slettet, er det ingenting å se. Knappen holder plassen til MAYA vet det, så streken ikke endrer bredde.
  const h=R.map(({k,navn,l,slutt})=>`<div class="gqsr"><div><b>${navn}</b><small>${nf(l.v)} of ${nf(l.tak)} stars${slutt?`, ends ${fmt(slutt,SH)}`:''}</small><i class="gqst"><i style="width:${Math.min(100,l.v/l.tak*100)}%"></i></i></div>${own&&!demo&&gqsKan(l)&&(!lsL||gqbVideo(l))?`<button class="bt" data-gqs="${k}" aria-label="Watch ${navn}"${lsL?'':' style="visibility:hidden"'}>${ic('play')}Watch</button>`:''}</div>`).join('');
  if(h!==gqsH0){const k=b.contains(document.activeElement)&&document.activeElement.dataset.gqs;b.innerHTML=gqsH0=h;if(k)(b.querySelector(`[data-gqs=${k}]`)||b).focus({preventScroll:true})}gqsKn().setAttribute('aria-expanded','true');gqsSted();
}
function gqsSted(){
  const b=$('gqstj'),a=gqsKn()?.closest('.gqt');if(!b)return;if(!a)return gqsLukk();const r=a.getBoundingClientRect(),k=a.closest('.gqk').getBoundingClientRect(),bunn=boksBunn()-8;if(r.bottom<0||r.top>bunn)return gqsLukk();
  const B=Math.min(innerWidth-16,400),H=(b.style.maxHeight='',b.offsetHeight),ned=bunn-r.bottom-8,opp=r.top-16,under=H<=ned||ned>=opp;Object.assign(b.style,{maxHeight:(under?ned:opp)+'px',left:Math.max(8,Math.min(innerWidth-B-8,r.left-k.left<20?k.left:k.right-B))+'px',top:(under?r.bottom+8:Math.max(8,r.top-8-Math.min(H,opp)))+'px'});
}
function gqsLukk(fokus){const k=gqsKn();if(!gqsN)return;gqsN=gqsH0='';$('gqstj')?.remove();k?.setAttribute('aria-expanded','false');if(fokus)k?.focus({preventScroll:true})}
async function gqsApne(n){
  const samme=gqsN===n;gqsLukk();if(samme)return;gqsN=n;const b=document.createElement('div');b.id='gqstj';b.tabIndex=-1;b.setAttribute('role','dialog');b.setAttribute('aria-label','Stars in '+vis(n));document.body.append(b);tip.hidden=true;gqsTegn();b.focus({preventScroll:true});
  if(!own||demo)return;await lsLes();if(gqsN!==n)return;lsL||=[];gqsTegn();
}
document.addEventListener('click',e=>{const k=e.target.closest?.('[data-gqs]')?.dataset.gqs,l=k&&gqLestI(gqsN)?.[k];if(!l)return;gqsLukk();kvFra=Math.max(0,l.t-2);oqVis(l.id)});
document.addEventListener('keydown',e=>{
  const b=$('gqstj');if(!b||e.isComposing)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();return gqsLukk(true)}
  if(e.key!=='Tab'||!b.contains(e.target))return;const K=[...b.querySelectorAll('button')],i=K.indexOf(e.target);if(e.shiftKey?i<=0:i===K.length-1){if(e.shiftKey)e.preventDefault();gqsLukk(true)}
},true);
for(const t of['pointerdown','focusin'])addEventListener(t,e=>{if(gqsN&&!e.target.closest?.('#gqstj')&&e.target.closest?.('.gqsj')?.dataset.id!==gqsN)gqsLukk()},true);
addEventListener('scroll',e=>{if(gqsN&&e.target!==$('gqstj'))gqsSted()},true);addEventListener('resize',()=>gqsN&&gqsSted());addEventListener('hashchange',()=>gqsLukk());
/* ---------- Play på bildet ---------- */
// Den samme knappen som i Library, og bare for et spill som kan startes her. Mens det åpner, står den til det er gjort.
function gqPlay(y){const h=y.v&&y.s==='ok'&&!kjorer(y)?spillKnapp(y):'';return h.startsWith('<button')?`<span class="gqsp">${h.replace('class="bt spb','class="bt bk spb')}</span>`:''}
Object.assign(GQDO,{gqstj:gqsApne,gqevl:i=>evlVis(i)});
