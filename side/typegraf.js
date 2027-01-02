/* PC time følger typen du velger i ringen: grafen viser programmene i den dag for dag, og Most used viser bare dem. Og Long term som ruter, måned for måned. Settes inn foran start.js av build.py. */
/* ---------- Grafen følger typen ---------- */
// tgfKun er typen listen er begrenset til, bare mens den tegnes (pcMed i pctype.js).
let tgfKun='';const tgfPaa=()=>page==='pc-tid'&&!!typeInne&&!pcBare&&!pcMot&&pcMed(typeInne)&&span(pB()+len()-1,pB(),pcTypeF(typeInne))>=1;
const tgfListe=f=>{const før=tgfKun;tgfKun=tgfPaa()?typeInne:'';try{return f()}finally{tgfKun=før}};
// Søylene er hele tiden på PC-en. De største programmene i typen ligger nederst i sine egne farger, og resten av tiden er grå.
function tgfGraf(g,egen,velg){
  const e=pB(),n=len(),forst=Math.max(0,age()),f=pcTypeF(typeInne),navn=pcTypeN(typeInne),P=(g==='s'?punkter(e+n-1,e,n>31?14:31):buckets(g,egen)).map(b=>({...b,no:b.b>forst})),N=rank(group(P[0].a,P.at(-1).b,f,'a')).filter(x=>x[1]>=1).map(x=>x[0]),T=N.slice(0,7),F=ulikeFarger(T);GRAF=P;
  const B=P.map(b=>{const M=b.no?new Map:group(b.a,b.b,f,'a'),D=T.map(t=>M.get(t)||0),i=add([...M.values()]),alt=b.no?0:Math.max(i,span(b.a,b.b,''));return{...b,D:[...D,Math.max(0,i-add(D))],i,alt,m:alt}}),[st,Y,akse]=linjeAkse(Math.max(20,...B.map(b=>b.alt)),true),k=B.length,br=100/k,hoy=($('main').clientWidth||900)<600?220:300,ev=Math.max(1,Math.ceil(k/(($('main').clientWidth||900)<1000?6:9))),idag=pcDagK();
  const del=(b,v,i)=>v/Y*hoy<2?'':`<i class="${i<T.length?'':'tgfa'}" style="height:${v/Y*100}%${i<T.length?';--q:'+F[i]:''}">${i<T.length&&v/Y*hoy>=27&&k<=14?ico(T[i]):''}</i>`;
  return hdr(`${esc(navn)} over time`,'',grafKnapper(velg))+`<div class="tog tgf" id="plot" role="group" aria-label="${esc(navn)} and the rest of the time">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akse(i*st)}</em></div>`).join('')}${B.map((b,i)=>{const trykk=pcTrykk(b)||tsTrykk(b,i),tip=b.no?'\nNot tracked':`\n${navn}\t${dur(b.i)}`+b.D.map((v,j)=>v>=1?`\n\u0001${j<T.length?vis(T[j]):'Other'}\t${dur(v)}`:'').join('')+`\nOn the PC\t${dur(b.alt)}`;
    return`<div class="col tgfc${idag>=0&&b.a===b.b&&b.a===idag?' tgfv':''}" tabindex="0" ${trykk?`role="button" ${trykk}`:'role="img"'} style="left:${i*br}%;width:${br}%" data-tip="${esc(b.full+tip)}"><div class="tgfs"><i class="tgfr" style="height:${Math.max(0,b.alt-b.i)/Y*100}%"></i>${b.D.map((v,j)=>del(b,v,j)).reverse().join('')}</div>${(k-1-i)%ev?'':`<s>${esc(b.l==='today'?'Today':b.l)}</s>`}</div>`}).join('')}</div>`+zoomStripe('');
}
/* ---------- Long term som ruter ---------- */
let tgfVis='';try{tgfVis=localStorage.getItem('maya-lopvis')==='mnd'?'mnd':''}catch{}
// Høyst tolv måneder, de siste i perioden.
const tgfMnd=([,,f,t])=>{const M=[];for(let m=f.slice(0,7);m<=t.slice(0,7);m=mndFlytt(m,1)){const a=[m+'-01',f].sort()[1],b=[pluss(mndFlytt(m,1)+'-01',-1),t].sort()[0];M.push({m,a,b})}return M.slice(-12)};
const tgfVelg=p=>tgfMnd(p).length<2?'':`<div class="ss" role="group" aria-label="Show as">${[['','Race'],['mnd','Months']].map(([k,t])=>`<button data-do="lopvis" data-id="${k}" aria-pressed="${tgfVis===k}">${t}</button>`).join('')}</div>`;
function tgfRuter(p,valg){
  const M=tgfMnd(p),ok=lopHvem[lopHva][1],G=M.map(x=>group(-until(x.a),-until(x.b),'','a')),S=new Map;for(const g of G)for(const[n,m]of g)if(catOf(n)!==HIDE&&ok(n))S.set(n,(S.get(n)||0)+m);
  const N=rank(S).filter(x=>x[1]>=60).slice(0,10),F=ulikeFarger(N.map(x=>x[0])),alle=M[0].m===p[2].slice(0,7),år=M[0].m.slice(0,4)!==M.at(-1).m.slice(0,4),kort=x=>fmt(from(x.m+'-01'),{month:'short'}).slice(0,3),lang=x=>fmt(from(x.m+'-01'),{month:'long',year:'numeric'});
  return hdr(alle?p[1]:'Last 12 months','',`<div class="ctl">${tgfVelg(p)}${valg}</div>`)+(N.length?`<div class="tgfo" tabindex="0" role="region" aria-label="Programs, month by month"><div class="tgfm" style="--n:${M.length}"><span></span>${M.map(x=>`<span class="m" title="${lang(x)}">${kort(x)}${år&&x.m.endsWith('-01')?`<small> ${x.m.slice(0,4)}</small>`:''}</span>`).join('')}<span></span>${N.map(([n,sum],i)=>{const V=G.map(g=>g.get(n)||0),maks=Math.max(...V);
    return`<div class="tgfn">${ico(n)}<b class="el">${catOf(n)==='Spill'?tilSpill(n):esc(vis(n))}</b></div>${V.map((v,j)=>{const a=v>=1?Math.round(8+(v/maks)**1.6*92):0;return v>=1?`<button data-do="lopmnd" data-id="${M[j].a}|${M[j].b}" style="--q:${F[i]};--a:${a}%" class="${a>=72?'tgfh':''}" data-tip="${esc(`${vis(n)}\n${lang(M[j])}\t${dur(v)}`)}">${v<60?'&lt;1':nf(Math.floor(v/60))}</button>`:'<i></i>'}).join('')}<b class="tgft">${heleTimer(sum)}</b>`}).join('')}</div></div>`:empty(`Nothing with an hour or more here yet.`));
}
const TGFDO={lopvis:k=>{tgfVis=k;try{localStorage.setItem('maya-lopvis',k)}catch{}draw();document.querySelector(`[data-do=lopvis][data-id="${k}"]`)?.focus({preventScroll:true})},lopmnd:v=>{const[fra,til]=v.split('|');pcFane='pcover';pcDag='';velgPeri({fra,til});$('main').scrollTop=0}};
