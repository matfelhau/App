/* League: Best of seven, to spill og sju faste runder. Settes inn foran start.js av build.py. */
// store.syv=[{a, b, d: dagen den begynte, R: de seks første rundene [tall, tall], og for beste uke også hvilke uker, S: den siste runden når uka er over}]
// De seks første er slik de sto da kampen begynte, så timer du spiller senere, aldri endrer dem. Den siste er uka den begynte i.
const SYVMAKS=60,SYVR=[['All your hours','','t'],['Best week','','t'],['Longest session','','t'],['Most days in a row','day','n'],['Weeks won','week','n'],['Saturdays and Sundays','','t'],['This week','','t']];
let lgSyvId='',lgSyvAapen=-1;
const syvId=x=>`${x.d}|${x.a}|${x.b}`,syvUke=x=>mandag(from(x.d));
function syvTall(n){
  const g=samling().find(x=>x.n===n),U=lgUker(m=>m===n),best=U.reduce((a,x)=>(x.M.get(n)||0)>a.m?{m:x.M.get(n),u:x.u}:a,{m:0,u:''});let helg=0;for(const k in store.days)if((from(k).getDay()+6)%7>4&&has(store.days[k]?.a||{},n))helg+=store.days[k].a[n];
  return[g?.m||0,best.m,Math.max(0,...store.sess.filter(x=>x.n===n).map(x=>x.m)),g?.best||0,sgSeire(n).length,helg].map(v=>Math.floor(v+1e-6)).concat(best.u);
}
function syvStart(a,b){
  const u=mandag(Date.now()),L=store.syv||[],x=L.find(x=>syvUke(x)===u&&[x.a,x.b].includes(a)&&[x.a,x.b].includes(b));if(x)return syvId(x);
  const A=syvTall(a),B=syvTall(b),ny={a,b,d:key(Date.now()),R:Array.from({length:6},(_,i)=>i===1?[A[1],B[1],A[6],B[6]]:[A[i],B[i]])};store.syv=[...L,ny].slice(-SYVMAKS);if(loaded)save();return syvId(ny);
}
// Når uka er over, skrives den siste runden ned.
function syvOppgjor(){let e=false;for(const x of store.syv||[])if(!x.S&&syvUke(x)<mandag(Date.now())){x.S=[x.a,x.b].map(n=>Math.floor(minutter(n,syvUke(x),7)+1e-6));e=true}if(e&&loaded)save()}
const syvRunder=x=>[...x.R.map(r=>r.slice(0,2)),x.S||[x.a,x.b].map(n=>Math.floor(minutter(n,syvUke(x),7)+1e-6))],syvStilling=x=>{const R=syvRunder(x);return[R.filter(r=>r[0]>r[1]).length,R.filter(r=>r[1]>r[0]).length]};
function renskSyv(s){
  if(s.syv===undefined)return;const dag=k=>typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k),par=r=>Array.isArray(r)&&r.length>1&&r.slice(0,2).every(v=>Number.isFinite(v)&&v>=0);
  s.syv=(Array.isArray(s.syv)?s.syv:[]).filter(x=>x&&typeof x==='object'&&typeof x.a==='string'&&x.a&&typeof x.b==='string'&&x.b&&x.a!==x.b&&dag(x.d)&&Array.isArray(x.R)&&x.R.length===6&&x.R.every(par)).map(x=>({a:x.a,b:x.b,d:x.d,R:x.R.map((r,i)=>i===1?[r[0],r[1],dag(r[2])?r[2]:'',dag(r[3])?r[3]:'']:r.slice(0,2)),...(par(x.S)?{S:x.S.slice(0,2)}:{})})).slice(-SYVMAKS);if(!s.syv.length)delete s.syv;
}
function syvNavn(s,g,n){if(!Array.isArray(s.syv))return;for(const x of s.syv){if(x.a===g)x.a=n;if(x.b===g)x.b=n}s.syv=s.syv.filter(x=>x.a!==x.b);if(!s.syv.length)delete s.syv}
function syvSlett(s,S){if(!Array.isArray(s.syv))return;s.syv=s.syv.filter(x=>!S.has(x.a)&&!S.has(x.b));if(!s.syv.length)delete s.syv}
const syvMotstandere=n=>{const ok=lgOk(false);return(liga()?.lag||[]).filter(g=>g!==n&&ok(g))};
function syvUker(x,i){
  const u=i===1?x.R[1].slice(2):[syvUke(x),syvUke(x)],N=[x.a,x.b],F=ulikeFarger(N),nå=mandag(Date.now()),S=N.map((n,j)=>{let s=0;return{n,f:F[j],D:Array.from({length:7},(_,q)=>{const k=u[j]&&pluss(u[j],q);return!k||u[j]===nå&&until(k)>0?null:s+=store.days[k]?.a?.[n]||0})}});
  return`<div class="lsu">${i===1&&u[0]&&u[1]?`<p class="m">${lgSpenn(u[0])} against ${lgSpenn(u[1])}</p>`:''}${linjer(S,WD.map((d,q)=>({l:d,full:fmt(new Date(2024,0,1+q),{weekday:'long'})})),{ende:true,vis:v=>v>=1?dur(v):'Not played',tom:'Not there yet'})}</div>`;
}
const syvKnapper=L=>L.map(q=>{const[c,d]=syvStilling(q);return`<button class="bt" data-do="syvapne" data-id="${esc(syvId(q))}" title="${esc(`${vis(q.a)} against ${vis(q.b)}, week ${week(from(q.d))}`)}">${ico(q.a)}<b>${c}–${d}</b>${ico(q.b)}<span class="m">wk ${week(from(q.d))}</span></button>`}).join('');
// Under Cup: velg to spill, og kampen åpnes. Alle spill med timer kan være med, ikke bare de i ligaen.
const syvValg=()=>{const ok=lgOk(false);return samling().filter(x=>x.m>=1&&ok(x.n)).sort((a,b)=>b.m-a.m).map(x=>x.n)};
function syvDel(){
  const ok=lgOk(false),K=(store.syv||[]).filter(x=>ok(x.a)&&ok(x.b)).reverse().slice(0,8);if(syvValg().length<2)return'';
  return`<section>${hdr('Best of seven','Two games meet in seven rounds, from longest session to this week’s hours',`<button class="bt" data-do="syvvelg">${ic('plus')}Pick two games</button>`)}${K.length?`<div class="lsn">${syvKnapper(K)}</div>`:''}</section>`;
}
function syvVelg(){
  const N=syvValg();if(N.length<2)return;const felt=(id,t,i)=>`<label class="syvf">${t}<select class="in" id="${id}" aria-label="${t}"><button><selectedcontent></selectedcontent></button>${N.map((n,j)=>`<option value="${esc(n)}" ${i===j?'selected':''}>${esc(vis(n))}</option>`).join('')}</select></label>`;
  skjema('Best of seven',felt('syva','First game',0)+felt('syvb','Second game',1),'Start',()=>SYVDO.syvny(JSON.stringify([$('syva').value,$('syvb').value])));
  // Velger du det samme spillet to ganger, bytter de plass.
  const E=[$('syva'),$('syvb')],sist=E.map(e=>e.value);E.forEach((e,i)=>e.onchange=()=>{if(e.value===E[1-i].value)E[1-i].value=sist[i];sist.splice(0,2,...E.map(x=>x.value))});E[0].focus();
}
function lgSyvSide(){
  const ok=lgOk(false),L=(store.syv||[]).filter(x=>ok(x.a)&&ok(x.b)),x=L.find(x=>syvId(x)===lgSyvId);if(!x){lgSyvId='';return''}
  const R=syvRunder(x),[a,b]=syvStilling(x),F=ulikeFarger([x.a,x.b]),l={app:false},ferdig=!!x.S,vant=a===b?'':a>b?x.a:x.b,side=(n,h)=>`<div class="${h}" style="--k:${spillfarge(n)}">${lgBilde(l,n)}<p>${tilSpill(n)}</p></div>`,t=(r,v)=>r[2]==='t'?dur(v):fl(v,r[1]),andre=L.filter(q=>q!==x).reverse().slice(0,8),neste=syvMotstandere(x.a).filter(g=>g!==x.b);
  return`<section class="lsg">${hdr(ferdig?vant?`${esc(vis(vant))} won ${Math.max(a,b)}–${Math.min(a,b)}`:'It ended level':vant?`${esc(vis(vant))} leads ${Math.max(a,b)}–${Math.min(a,b)}`:'Level so far',ferdig?`Decided on ${fmt(from(pluss(syvUke(x),6)),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}`:'The last round is this week’s hours. It ends on Sunday at midnight')}<div class="lkb">${side(x.a,'')}${side(x.b,'h')}<strong>${a}–${b}</strong></div></section><section class="lsr">${SYVR.map((r,i)=>{const[p,q]=R[i],mx=Math.max(1,p,q),uke=i===1&&p&&q||i===6,til=lgSyvAapen===i,E=uke?'button':'div',s=(v,o,f,h)=>`<i class="${h}${v<o?' tap':''}"><u style="width:${v/mx*100}%;background:${f}"></u></i>`;return`<${E} class="${i===6&&!ferdig?'na':''}"${uke?` data-do="syvrunde" data-id="${i}" aria-expanded="${til}" title="${til?'Hide':'See'} the days"`:''}><b class="${p>q?'lvv':''}">${t(r,p)}</b>${s(p,q,F[0],'')}<span>${i===6&&ferdig?`Week ${week(from(syvUke(x)))}`:r[0]}</span>${s(q,p,F[1],'h')}<b class="${q>p?'lvv':''}">${t(r,q)}</b></${E}>${til&&uke?syvUker(x,i):''}`}).join('')}</section>${neste.length?`<section>${hdr(`Next against ${esc(vis(x.a))}`,'')}<div class="lsn">${neste.map(g=>`<button class="bt" data-do="syvny" data-id="${esc(JSON.stringify([x.a,g]))}">${ico(g)}${esc(vis(g))}</button>`).join('')}</div></section>`:''}${andre.length?`<section>${hdr('Other matches','')}<div class="lsn">${syvKnapper(andre)}</div></section>`:''}`;
}
addEventListener('hashchange',()=>{lgSyvId='';lgSyvAapen=-1});
const SYVDO={syvvelg:syvVelg,syvny:j=>{const[a,b]=JSON.parse(j);if($('dlg').open)$('dlg').close();DO.syvapne(syvStart(a,b))},syvapne:id=>{lgSyvId=id;lgSyvAapen=-1;draw();$('main').scrollTop=0},syvrunde:i=>{lgSyvAapen=lgSyvAapen===+i?-1:+i;draw()},syvtilbake:()=>{lgSyvId='';draw()}};
