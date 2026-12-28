/* Kortserier: hvert år har sine egne kort, regnet av timene per dag. Settes inn foran start.js av build.py. */
// store.serier={år: [[spill, minutter, dager på rad, lengste økt]]} for årene som er over. Alt annet regnes ut.
let serie='',laast='';
const iAar=()=>String(new Date().getFullYear()),serieAar=()=>[...new Set(Object.keys(store.days).filter(k=>{for(const n in store.days[k].a)if(catOf(n)==='Spill'&&store.days[k].a[n]>=1)return true}).map(k=>k.slice(0,4)).concat(Object.keys(store.serier||{})))].filter(y=>y<=iAar()).sort().reverse();
// Første gang appen går i et nytt år, låses de forrige. Sto klokka feil, fjernes en serie som ikke er over likevel.
function laasSerier(){
  // Går et spill akkurat ved nyttår, låses ikke året før økta er slutt.
  const nå=iAar();if(laast===nå)return;const G=playing(),o=G&&store.sess.findLast(s=>s.n===G.n);if(o&&key(o.s)<nå&&Date.now()-o.e<GAP)return;laast=nå;const S={...store.serier};for(const y in S)if(y>=nå)delete S[y];
  for(const y of new Set(Object.keys(store.days).map(k=>k.slice(0,4))))if(y<nå&&!has(S,y)){const L=samling(y).filter(x=>x.m>=1);if(L.length)S[y]=L.map(x=>[x.n,x.m,x.best,x.long])}
  if(Object.keys(S).length||store.serier)store.serier=S;
}
const valgtSerie=()=>{const Y=serieAar(),nå=iAar();return serie==='alle'||Y.includes(serie)||serie===nå?serie:Y.some(y=>y<nå)?nå:'alle'};
// Et låst kort vises ikke når du har sagt at det ikke skal telles, eller at det ikke er et spill. Alt annet står, også et spill MAYA ikke kjenner lenger.
const serieVises=n=>!has(store.apps,n)||catOf(n)==='Spill'||catOf(n)!==HIDE&&!store.apps[n].u;
// Telte ikke spillet da året ble låst, men gjør det nå, kommer kortet fra dagene.
const serieLaast=(y,A)=>{const T=new Map(A.map(x=>[x.n,x])),L=store.serier[y].filter(r=>serieVises(r[0])),H=new Set(store.serier[y].map(r=>r[0]));return[...L,...A.filter(x=>x.m>=1&&!H.has(x.n)).map(x=>[x.n,x.m,x.best,x.long])].map(([n,m,best,long])=>{const{dg=0,ok=0,os=0}=T.get(n)||{};return{n,m,best,long,at:null,run:0,serie:y,dg,ok,os}})};
const serieKort=y=>y==='alle'?samling():has(store.serier||{},y)?serieLaast(y,samling(y)):samling(y).filter(x=>x.m>=1).map(x=>({...x,serie:y}));
// Et spill får nytt navn i et låst år. Slås to spill sammen, blir kortene til ett, med timene fra begge. Dagene er alt flyttet, så dager på rad regnes av dem.
function serieBytt(s,y,L,g,n){
  const a=L.find(x=>x[0]===g),b=L.find(x=>x[0]===n);if(!a||g===n)return;if(!b){a[0]=n;return}
  let best=Math.max(a[2],b[2]),rad=0,sist='';for(const k of Object.keys(s.days||{}).filter(k=>k.startsWith(y)).sort())if(s.days[k]?.a?.[n]>=1){rad=sist&&pluss(sist,1)===k?rad+1:1;sist=k;best=Math.max(best,rad)}
  b[1]+=a[1];b[2]=best;b[3]=Math.max(a[3],b[3]);L.splice(L.indexOf(a),1);L.sort((p,q)=>q[1]-p[1]);
}
const kv0=y=>y==='alle'?'':y+':';
function serieValg(){const Y=serieAar(),år=iAar(),v=valgtSerie();if(!Y.length)return'';if(Y.indexOf(år)<0)Y.unshift(år);return vmMeny('serie',v==='alle'?'All time':v,'Series',vmGruppe('serie','Series',[...Y.map(y=>[y,y]),['alle','All time']],v))}
// Et år: kortene med det som mangler til neste nivå, kortets vei i det året, og fjorårets album under det nye.
function serieside(y){
  const nå=iAar(),A=kortSynlig(serieKort(y)),K=A.filter(x=>rang(x.m)!==TOM),B=A.find(x=>x.n===valgt)||K[0]||A[0],før=y===nå&&serieAar().find(a=>a<nå),låst=y<nå,F=før?kortSynlig(serieKort(før)).filter(x=>rang(x.m)!==TOM):[];
  const under=låst?'Locked':'';
  const nytt=F.length&&new Date().getMonth()===0&&new Date().getDate()<8?`<section class="klaas m">${ic('lock')}Your ${før} cards are locked. Every game starts at zero in the ${y} series.</section>`:'';
  return nytt+(A.length?kortvei(A,[],B,y,under):`<section>${hdr('Series '+y,under)}${tomSide('layers',`No ${y===nå?'':y+' '}cards yet`,låst?'No games were tracked that year.':'Play a game for 10 hours to get its card.')}${kortSkjulte(y)}</section>`)+
  (F.length?`<section>${hdr('Series '+før,'Locked',`<button class="bt" data-do="sammenlign" data-id="${før}">Compare with ${nå}</button>`)}<div class="kg al">${F.map(x=>`<button data-do="album" data-id="${esc(før+'|'+x.n)}">${kort(x,false,før+':')}</button>`).join('')}</div></section>`:'');
}
// Samme dato i begge årene, så januar ikke måles mot et helt år.
function sammenlign(a){
  const b=iAar(),til=key(Date.now()).slice(5),sum=y=>{const T=new Map;for(const k in store.days)if(k.startsWith(y+'-')&&k.slice(5)<=til)for(const n in store.days[k].a)if(catOf(n)==='Spill')T.set(n,(T.get(n)||0)+store.days[k].a[n]);return T},A=sum(a),C=sum(b),N=[...new Set([...A.keys(),...C.keys()])].filter(n=>(A.get(n)||0)>=1||(C.get(n)||0)>=1).sort((x,y)=>(C.get(y)||0)-(C.get(x)||0)||(A.get(y)||0)-(A.get(x)||0)),d=m=>m>=1?dur(m):'–';
  box(`${a} and ${b}`,`<p class="m" style="margin:2px 0 14px">Both years, from 1 January to ${fmt(Date.now(),{day:'numeric',month:'long'})}</p>`+(N.length?`<div class="sml">${table(['Game',a,b],N.map(n=>[name(n),d(A.get(n)||0),`<b>${d(C.get(n)||0)}</b>`]),'')}</div>`:empty(`No games in this part of ${a} or ${b} yet.`)));
}
const SDO={serie:k=>{serie=k;valgt='';motN='';vmApen='';draw();vmKnapp('serie')?.focus()},album:id=>{const i=id.indexOf('|');serie=id.slice(0,i);valgt=id.slice(i+1);draw();$('main').scrollTo(0,0)},sammenlign};
