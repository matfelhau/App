/* Ferdige grafer under New graph: hvor timene går, hver time som en rute, del opp stegvis, og fra ett spill til det neste. Settes inn foran start.js av build.py. */
// Alt her regnes først når siden åpnes. Adressene er #graf/ny, #graf/flyt, #graf/timer, #graf/steg og #graf/neste.
const GFV={flyt:'Where the hours go',timer:'Your hours',steg:'Break it down',neste:'From one game to the next'},GFPER=[['alt','Since you started'],['aar','12 months'],['12','12 weeks'],['4','4 weeks']],GFTOPP=6,GFNESTE=18e5;
let gfPer='alt',gfValgt='',gfT='o',gfS=[{d:'spill',v:null}],gfMer=new Set,gfRuter=[];
const gfHer=()=>{const k=page==='graf'?location.hash.split('/')[1]:'';return k==='ny'||has(GFV,k||'')?k:''};
// Øktene i perioden, eldst først, uten skjulte spill.
function gfOkter(per=gfPer){const A=new Set(toNavn()),fra=per==='alt'?0:+dayAt({4:27,12:83,aar:364}[per]);return gameSess().filter(x=>A.has(x.n)&&x.s>=fra).sort((a,b)=>a.s-b.s)}
// De mest spilte med hver sin farge, og resten samlet.
function gfSpill(S,maks=GFTOPP){
  const M=new Map;for(const x of S)M.set(x.n,(M.get(x.n)||0)+x.m);const R=rank(M),V=R.length>maks?R.slice(0,maks-1):R,F=eFarger(V.map(x=>x[0])),L=V.map(([n,m],i)=>({id:n,navn:vis(n),ico:ico(n),f:F[i],m}));
  if(V.length<R.length)L.push({id:EREST,navn:'Others',ico:eAnIko(R.slice(V.length).map(x=>x[0])),f:'var(--mut)',m:add(R.slice(V.length).map(x=>x[1]))});const I=new Set(V.map(x=>x[0]));return{L,for:n=>I.has(n)?n:EREST};
}
const gfPst=(a,b)=>b?Math.round(a/b*100)+'%':'0%',gfTid=m=>m<600?dur(m):heleTimer(m);
/* ---------- Bånd mellom kolonner ---------- */
// K er kolonnene [{x: 0 til 100, N: [{id, v}]}], og B båndene [{fra, a, b, v, f, k}] fra kolonne fra til den neste. Alle kolonnene har samme målestokk, så et bånd er like tykt i begge ender.
function gfBaand(K,B,H,luft=10,min=40){
  let sk=Infinity;for(const{N}of K){let små=new Set,s=0;for(let i=0;i<=N.length;i++){const st=N.filter(n=>!små.has(n));s=(H-luft*(N.length-1)-små.size*min)/Math.max(1,add(st.map(n=>n.v)));const nye=st.filter(n=>n.v*s<min);if(!nye.length)break;nye.forEach(n=>små.add(n))}sk=Math.min(sk,Math.max(0,s))}
  const P=K.map(({N})=>{const S=N.map(n=>Math.max(min,n.v*sk)),tot=add(S)+luft*(N.length-1);let y=Math.max(0,(H-tot)/2);return new Map(N.map((n,i)=>{const h=n.v*sk,o={y:y+(S[i]-h)/2,h,midt:y+S[i]/2,inn:0,ut:0};y+=S[i]+luft;return[n.id,o]}))});
  const veier=B.filter(b=>b.v>0).map(b=>{const a=P[b.fra].get(b.a),c=P[b.fra+1].get(b.b),h=b.v*sk,x0=K[b.fra].x*10+5,x1=K[b.fra+1].x*10-5,m=(x0+x1)/2,y0=a.y+a.ut,y1=c.y+c.inn;a.ut+=h;c.inn+=h;return`<path style="fill:${b.f}" class="${b.av?'av':b.paa?'paa':''}" d="M${x0} ${y0.toFixed(1)}C${m} ${y0.toFixed(1)} ${m} ${y1.toFixed(1)} ${x1} ${y1.toFixed(1)}V${(y1+h).toFixed(1)}C${m} ${(y1+h).toFixed(1)} ${m} ${(y0+h).toFixed(1)} ${x0} ${(y0+h).toFixed(1)}Z"/>`}).join('');
  return{P,svg:`<svg viewBox="0 0 1000 ${H}" preserveAspectRatio="none" aria-hidden="true">${veier}${K.map((k,i)=>k.N.map(n=>{const p=P[i].get(n.id);return`<rect x="${k.x*10-5}" width="10" y="${p.y.toFixed(1)}" height="${Math.max(1,p.h).toFixed(1)}" style="fill:${n.f||'var(--mid)'}" class="${n.av?'av':''}"/>`}).join('')).join('')}</svg>`};
}
function gfFlytbilde(K,B,H,navn){
  const{P,svg}=gfBaand(K,B,H),siste=K.length-1;
  return`<div class="gzgff" role="group" aria-label="${navn}" style="height:${H}px"><div class="gzgffs">${svg}</div>${K.map((k,i)=>k.N.map(n=>{const t=n.trykk?'button':'div';return`<${t} class="gzgfn ${!i?'gzv':i===siste?'gzh':'gzm'}${n.av?' av':''}" ${n.trykk?`data-do="gfvelg" data-id="${esc(n.id)}" aria-pressed="${gfValgt===n.id}"`:''} style="top:${P[i].get(n.id).midt.toFixed(1)}px${i&&i<siste?`;--x:${k.x/100}`:''}">${n.ico||''}<span><b class="el">${esc(n.navn)}</b><span class="m">${n.tall}</span></span></${t}>`}).join('')).join('')}</div>`;
}
/* ---------- Hvor timene går ---------- */
const GFNAAR=[['m','06:00 to 12:00'],['e','12:00 to 15:00'],['k','15:00 to 18:00'],['n','18:00 to 06:00']],GFLANG=[['a','Under 30 min'],['b','30 min to 1 h'],['c','1 to 2 h'],['d','Over 2 h']],gfNaar=x=>{const h=new Date(x.s).getHours();return h<6?'n':h<12?'m':h<15?'e':h<18?'k':'n'},gfLang=x=>x.m<30?'a':x.m<60?'b':x.m<120?'c':'d';
function gfFlytTall(S){
  const G=gfSpill(S);if(gfValgt&&!G.L.some(g=>g.id===gfValgt))gfValgt='';const inn=new Map,ut=new Map,A={},C={};let tot=0;
  for(const x of S){const g=G.for(x.n),a=gfNaar(x),c=gfLang(x),p=!gfValgt||g===gfValgt;inn.set(a+g,(inn.get(a+g)||0)+x.m);ut.set(g+c,(ut.get(g+c)||0)+x.m);if(p){A[a]=(A[a]||0)+x.m;C[c]=(C[c]||0)+x.m;tot+=x.m}}
  const sum=(M,f)=>add([...M].filter(f).map(x=>x[1])),kol=(L,M,T,f)=>L.map(([id,navn])=>({id,navn,v:sum(M,f(id)),tall:T[id]?`${gfTid(T[id])}, ${gfPst(T[id],tot)}`:'0 h',av:gfValgt&&!T[id]})).filter(n=>n.v>0);
  const K=[{x:0,N:kol(GFNAAR,inn,A,id=>([k])=>k[0]===id)},{x:46,N:G.L.map(g=>({...g,v:g.m,tall:gfTid(g.m),trykk:1,av:gfValgt&&g.id!==gfValgt}))},{x:100,N:kol(GFLANG,ut,C,id=>([k])=>k.at(-1)===id)}],B=[];
  const b=(fra,a,c,v,g)=>B.push({fra,a,b:c,v,f:g.f,av:gfValgt&&g.id!==gfValgt,paa:gfValgt===g.id});
  for(const n of K[0].N)for(const g of G.L)b(0,n.id,g.id,inn.get(n.id+g.id)||0,g);for(const g of G.L)for(const n of K[2].N)b(1,g.id,n.id,ut.get(g.id+n.id)||0,g);return{K,B};
}
/* ---------- Fra ett spill til det neste ---------- */
// Neste er en økt som begynner innen 30 minutter. Den siste økta er med først når de 30 minuttene er gått.
function gfNesteTall(S){
  const G=gfSpill(S,5),L=new Map,V=new Map,par=new Map;let ant=0;if(gfValgt&&!G.L.some(g=>g.id===gfValgt))gfValgt='';
  S.forEach((x,i)=>{const y=S[i+1],naa=!y||y.s-x.e>GFNESTE;if(!y&&(pagar(x)||Date.now()-x.e<GFNESTE))return;const a=G.for(x.n),c=naa?'':G.for(y.n);ant++;L.set(a+'\n'+c,(L.get(a+'\n'+c)||0)+1);V.set(a,(V.get(a)||0)+1);if(!naa&&x.n!==y.n){const k=x.n+'\n'+y.n;par.set(k,(par.get(k)||0)+1)}});
  const venstre=G.L.filter(g=>V.get(g.id)).map(g=>({...g,v:V.get(g.id),tall:fl(V.get(g.id),'session'),trykk:1,av:gfValgt&&gfValgt!==g.id})),fra=(a,c)=>L.get(a+'\n'+c)||0,til=[...G.L,{id:'',navn:'Done for the day',ico:`<span class="app sy">${ic('moon')}</span>`,f:'var(--mid)'}].map(g=>{const v=add(venstre.map(a=>fra(a.id,g.id))),q=gfValgt?fra(gfValgt,g.id):v;return{...g,id:'>'+g.id,v,q,tall:gfValgt?`${q} of ${fl(V.get(gfValgt),'time')}`:fl(v,'time'),av:gfValgt&&!q}}).filter(g=>g.v).sort((a,b)=>(a.id==='>')-(b.id==='>'));
  return{ant,topp:rank(par)[0],K:[{x:0,N:venstre},{x:100,N:til}],B:venstre.flatMap(a=>til.map(c=>({fra:0,a:a.id,b:c.id,v:fra(a.id,c.id.slice(1)),f:a.f,av:gfValgt&&gfValgt!==a.id,paa:gfValgt===a.id})))};
}
/* ---------- Hver time som en rute ---------- */
// Rutene er <data> og ikke <i>: regler som «:has(…) i» gir ellers stilen på alle rutene på nytt hver gang noe annet på siden endres, og det doblet tegnetiden.
// En rute kommer hver gang et spill har fått en hel time til. Er det svært mange, står hver rute for flere timer.
function gfTimer(S){
  const tot=add(S.map(x=>x.m))/60,st=[1,2,5,10,20,50].find(k=>tot/k<=3000)||100,C=new Map,R=[];for(const x of S){let c=C.get(x.n)||0;const nå=c+x.m;for(let g=(Math.floor(c/60/st)+1)*60*st;g<=nå;g+=60*st)R.push({n:x.n,t:x.s+(x.e-x.s)*(g-c)/x.m});C.set(x.n,nå)}
  R.sort((a,b)=>a.t-b.t).forEach((r,i)=>{r.nr=(i+1)*st});return{R,st};
}
function gfTimerInn(S){
  const{R,st}=gfTimer(S),G=gfSpill(S),F=Object.fromEntries(G.L.map(g=>[g.id,g.f]));gfRuter=R;if(!R.length)return tomSide('clock','No whole hours yet','The first one shows up when you have played a game for an hour.');
  const rute=r=>`<data data-gft="${r.nr/st-1}" style="--f:${F[G.for(r.n)]}"></data>`,felt=(t,L,iko='')=>`<div class="gzgtf"><h3>${iko}${esc(t)}<span class="m">${L.length*st} h</span></h3><div class="gzgtr">${L.map(rute).join('')}</div></div>`,del=(f,navn,sort)=>{const M=new Map;for(const r of R){const k=f(r);M.has(k)||M.set(k,[]);M.get(k).push(r)}return(sort?[...M].sort((a,b)=>a[0]-b[0]):[...M]).map(([k,L])=>felt(navn(k),L)).join('')};
  const inn=gfT==='g'?G.L.map(g=>{const L=R.filter(r=>G.for(r.n)===g.id);return L.length?felt(g.navn,L,g.ico):''}).join(''):gfT==='u'?del(r=>(new Date(r.t).getDay()+6)%7,k=>EDAG[k],1):gfT==='m'?del(r=>key(r.t).slice(0,7),k=>mNavn(k,true)):`<div class="gzgtr">${R.map(rute).join('')}</div>`;
  return`<div class="gzgtl">${G.L.map(g=>`<span><i style="background:${g.f}"></i>${esc(g.navn)}</span>`).join('')}${st>1?`<span class="m">One square is ${st} hours</span>`:''}</div><div class="gzgta" tabindex="0" role="group" aria-label="${fl(R.length*st,'hour')}. Use the arrow keys">${inn}</div>`;
}
const gfTimeBoks=i=>{const r=gfRuter[i];return r?`<h6>Hour ${nf(r.nr)}</h6><div class="ttr">${ico(r.n)}<span class="el">${esc(vis(r.n))}</span></div><p class="m">${fmt(r.t,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}, ${klok(r.t)}</p>`:''};
TITT.push(['[data-gft]',0,e=>gfTimeBoks(+e.dataset.gft),e=>'gft'+e.dataset.gft]);
document.addEventListener('keydown',e=>{const a=/^Arrow/.test(e.key)&&e.target.closest?.('.gzgta');if(!a)return;e.preventDefault();const A=[...a.querySelectorAll('[data-gft]')],n=getComputedStyle(a.querySelector('.gzgtr')).gridTemplateColumns.split(' ').length,i=A.findIndex(x=>x.classList.contains('paa')),j=i<0?0:Math.max(0,Math.min(A.length-1,i+{ArrowLeft:-1,ArrowRight:1,ArrowUp:-n,ArrowDown:n}[e.key]));A[i]?.classList.remove('paa');A[j].classList.add('paa');A[j].scrollIntoView({block:'nearest'});tittVis(A[j],'gft'+A[j].dataset.gft,gfTimeBoks(+A[j].dataset.gft))});
/* ---------- Del opp stegvis ---------- */
// [navnet, hva en økt hører til, teksten, rekkefølgen: 1 er fast, ellers mest først]
const GFD={spill:['Game',x=>x.n,k=>vis(k)],mnd:['Month',x=>key(x.s).slice(0,7),k=>mNavn(k,true)],dag:['Weekday',x=>(new Date(x.s).getDay()+6)%7,k=>EDAG[k].slice(0,-1),1],tid:['Time of day',x=>GFNAAR.findIndex(g=>g[0]===gfNaar(x)),k=>GFNAAR[k][1],1],len:['Session length',x=>GFLANG.findIndex(g=>g[0]===gfLang(x)),k=>GFLANG[k][1],1],okt:['Session',x=>x.s,k=>fmt(+k,{weekday:'short',day:'numeric',month:'short'})]},GFMAKS=8;
function gfDel(S,d){const M=new Map,f=GFD[d][1];for(const x of S){const k=String(f(x));M.set(k,(M.get(k)||0)+x.m)}return GFD[d][3]?[...M].sort((a,b)=>a[0]-b[0]):rank(M)}
function gfStegInn(S){
  const fra=key(S[0].s),tot=add(S.map(x=>x.m)),ROW=56,midt=i=>i*ROW+24;let L=S,forrige=36,ut='',brukt=[];
  gfS.forEach((s,i)=>{
    const alle=gfDel(L,s.d),mer=alle.length>GFMAKS+1&&!gfMer.has(i),V=mer?alle.slice(0,GFMAKS):alle,mx=Math.max(1,...alle.map(x=>x[1])),sum=add(alle.map(x=>x[1])),n=V.length+(mer?1:0),H=Math.max(80,n*ROW),valg=Object.entries(GFD).filter(([k])=>!brukt.includes(k)).map(([k,x])=>[k,x[0]]);
    const farge=k=>s.d==='spill'?spillfarge(k):'var(--acc)',strek=(j,m,f,paa)=>`<path class="${paa?'paa':''}" style="stroke:${f};stroke-width:${Math.max(1.5,m/sum*26).toFixed(1)}" d="M0 ${forrige}C22 ${forrige} 22 ${midt(j)} 44 ${midt(j)}"/>`,hj=Math.max(H,forrige+30);
    ut+=`<svg class="gzgss" width="44" height="${hj}" viewBox="0 0 44 ${hj}" aria-hidden="true">${V.map(([k,m],j)=>strek(j,m,s.v===k?'var(--acc)':s.d==='spill'?farge(k):'var(--mut)',s.v===k)).join('')}${mer?strek(GFMAKS,add(alle.slice(GFMAKS).map(x=>x[1])),'var(--mut)'):''}</svg><div class="gzgsk"><div class="gzgsh">${sel('gfd'+i,s.d,valg,'Split by')}</div>${V.map(([k,m])=>{const t=s.d==='okt'?'div':'button';return`<${t} class="gzgsb" ${t==='button'?`data-do="gfsteg" data-id="${i}|${esc(k)}" aria-pressed="${s.v===k}"`:''}>${s.d==='spill'?ico(k):''}<b class="el">${esc(GFD[s.d][2](k))}</b><span>${gfTid(m)}</span><i style="width:${m/mx*100}%;background:${farge(k)}"></i></${t}>`}).join('')}${mer?`<button class="gzgsb" data-do="gfmer" data-id="${i}">${ic('ellipsis')}<b class="el">${alle.length-GFMAKS} more</b><span>${gfTid(add(alle.slice(GFMAKS).map(x=>x[1])))}</span></button>`:''}</div>`;
    brukt.push(s.d);if(s.v!==null){forrige=midt(Math.max(0,V.findIndex(x=>x[0]===s.v)));const f=GFD[s.d][1];L=L.filter(x=>String(f(x))===s.v)}
  });
  return`<div class="scroll gzgsv0"><div class="gzgst"><div class="gzgsk"><div class="gzgsh"></div><div class="gzgsb gztot"><span class="m">Since ${fmt(fra+'T12:00',{day:'numeric',month:'long',year:'numeric'})}</span><strong>${gfTid(tot)}</strong><span class="m">${fl(S.length,'session')}</span></div></div>${ut}</div></div>`;
}
// Er et valg borte, som når perioden er byttet, går stegene tilbake dit.
function gfRydd(S){let L=S;for(let i=0;i<gfS.length;i++){const s=gfS[i];if(s.v===null){gfS.length=i+1;return}const f=GFD[s.d][1],N=L.filter(x=>String(f(x))===s.v);if(!N.length){s.v=null;gfS.length=i+1;return}L=N}}
/* ---------- Små bilder av de fire, på kortene ---------- */
function gfMini(k,S){
  if(!S.length)return'<span class="epl"></span>';const før=gfValgt;gfValgt='';let ut='';
  if(k==='flyt'||k==='neste'){const{K,B}=k==='flyt'?gfFlytTall(S):gfNesteTall(S);ut=K[0].N.length?gfBaand(K,B,76,3,2).svg:''}
  if(k==='timer'){const{R}=gfTimer(S),G=gfSpill(S),F=Object.fromEntries(G.L.map(g=>[g.id,g.f])),V=R.slice(-120);ut=`<svg viewBox="0 0 240 76" preserveAspectRatio="xMinYMin" aria-hidden="true">${V.map((r,i)=>`<rect x="${i%20*12}" y="${Math.floor(i/20)*12.8}" width="9" height="9" rx="1.5" style="fill:${F[G.for(r.n)]}"/>`).join('')}</svg>`}
  if(k==='steg'){const V=gfDel(S,'spill').slice(0,3),mx=V[0][1],W=gfDel(S,'dag'),mw=Math.max(...W.map(x=>x[1]));ut=`<svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="27" width="56" height="20" rx="2" style="fill:var(--acc)"/>${V.map(([n,m],i)=>`<rect x="84" y="${6+i*25}" width="${m/mx*62}" height="14" rx="2" style="fill:${spillfarge(n)}"/>`).join('')}${W.map(([,m],i)=>`<rect x="174" y="${2+i*11}" width="${m/mw*64}" height="6" rx="1" style="fill:var(--mut)"/>`).join('')}</svg>`}
  gfValgt=før;return`<span class="epl emini">${ut}</span>`;
}
/* ---------- Sidene ---------- */
const gfMaler=()=>{const T=toNavn().slice(0,3);return[['Your games, week by week',{n:T,v:'t',p:'u',l:'12'}],['The game you played last',{n:['>s'],v:'t',p:'d',l:'4'}],['The whole year',{n:[ALLE],v:'t',p:'m',l:'aar'}],['Session length',{n:T.slice(0,2),v:'s',p:'u',l:'12'}],['Day by day, one graph per month',{n:[ALLE],v:'t',p:'u',l:'12',de:'m'}],['One graph per weekday',{n:[ALLE],v:'t',p:'u',l:'12',de:'u'}]]};
// Bildet på de to som er delt i små: de siste tre månedene, eller de sju ukedagene, som egne små grafer.
function gfDelbilde(de){
  const n=Math.min(83,Math.max(0,age())),G=new Map;for(let k=n;k>=0;k--){const d=dayAt(k),g=de==='m'?key(d).slice(0,7):(d.getDay()+6)%7;G.has(g)||G.set(g,[]);G.get(g).push([d.getDate(),span(k,k,'c:Spill')])}
  const V=(de==='m'?[...G].slice(-3):[...G].sort((a,b)=>a[0]-b[0])).map(x=>x[1]),mx=Math.max(1,...V.flat().map(x=>x[1])),kol=de==='m'?3:4,b=240/kol,h=de==='m'?76:35;
  return`<span class="epl"><svg viewBox="0 0 240 76" preserveAspectRatio="none" aria-hidden="true">${V.map((L,i)=>{const x0=i%kol*b,y0=Math.floor(i/kol)*41,bunn=y0+h,P=L.map(([d,m],j)=>[x0+(de==='m'?(d-1)/30:L.length>1?j/(L.length-1):.5)*(b-14),bunn-m/mx*h]);return`<path style="stroke:var(--edge)" d="M${x0} ${bunn}h${b-14}"/>${P.length>1?`<path style="stroke:var(--acc)" d="${curve(P)}"/>`:''}`}).join('')}</svg></span>`;
}
function gfNy(){
  const alle=toNavn(),S=gfOkter('alt'),kort=(gjor,id,navn,under,bilde)=>`<div class="ekk"><button data-do="${gjor}" data-id="${id}"><b class="el">${navn}</b>${under?`<span class="m el">${under}</span>`:''}${bilde}</button></div>`;
  return['New graph','','<button class="bt" data-do="gftom">Start empty</button>',!alle.length?`<section>${tomSide('gamepad-2','No games yet','Play a game, and you can build a graph of it.')}</section>`:
  `<section><div class="egk gzgfg">${gfMaler().map(([t,g],i)=>{const P=ePunkter(g.p,g.l);return kort('gfmal',i,t,eUnder({...g,p:g.de?'d':g.p}),P.length<2?`<span class="epl tom0">Two ${{d:'days',u:'weeks',m:'months'}[g.p]} needed</span>`:g.de?gfDelbilde(g.de):eTegn('m'+i,eSerier(g,P),P,{v:g.v,gruppe:'m'+i,naa:eNaaDel(g)}))}).join('')}</div></section>
  <section><div class="egk gzgfg">${Object.entries(GFV).map(([k,t])=>kort('gfapne',k,t,'',gfMini(k,S))).join('')}</div></section>`];
}
function gfSide(k){
  if(k==='ny')return gfNy();const S=gfOkter(),lagret=(store.grafer||[]).find(g=>g.kl===k),tot=add(S.map(x=>x.m));
  const topp=(k==='timer'?`<div class="ss" role="group" aria-label="Sort">${[['o','In order'],['g','By game'],['u','By weekday'],['m','By month']].map(([id,t])=>`<button data-do="gfsort" data-id="${id}" aria-pressed="${gfT===id}">${t}</button>`).join('')}</div>`:'')+(k==='steg'?`<button class="bt" data-do="gfpaanytt" ${gfS.length<2&&gfS[0].d==='spill'?'disabled':''}>${ic('rotate-ccw')}Start over</button>`:'')+sel('gfper',gfPer,GFPER,'Period')+(lagret?`<button class="bt" data-do="gslett" data-id="${esc(lagret.id)}">Delete</button>`:`<button class="bt bk" data-do="gflagre" data-id="${k}">Save graph</button>`);
  if(!S.length)return[GFV[k],'',topp,`<section>${tomSide('history','No sessions in this time',gfPer==='alt'?'Play a game, and it shows up here.':'Pick a longer time at the top.')}</section>`];let inn='';
  if(k==='flyt'){const{K,B}=gfFlytTall(S);inn=`<div class="gzgfk"><span>When you started</span><span>What you played</span><span>How long it lasted</span></div>${gfFlytbilde(K,B,420,GFV[k])}`}
  if(k==='neste'){const{K,B,topp:t,ant}=gfNesteTall(S);if(!ant)inn=tomSide('route','Nothing to show yet','It shows up 30 minutes after your first session.');else{const[a,b]=t?t[0].split('\n'):[];inn=gfFlytbilde(K,B,400,GFV[k])+(t?`<div class="gzgfv">${ico(a)}${ic('arrow-right')}${ico(b)}<span><b>Your most common change</b><span class="m">${esc(vis(a))} to ${esc(vis(b))}, ${fl(t[1],'time')}</span></span></div>`:'')}}
  if(k==='timer')inn=gfTimerInn(S);if(k==='steg'){gfRydd(S);inn=gfStegInn(S)}
  // Er det ingenting å vise, står beskjeden alene, uten summen under.
  return[GFV[k],'',topp,`<section class="gf-${k}">${inn}${k==='steg'||inn.startsWith('<div class="tms"')?'':`<p class="m gfsum">${gfTid(tot)} since ${fmt(S[0].s,{day:'numeric',month:'long',year:'numeric'})}</p>`}</section>`];
}
const GFDO={
  gfmal:i=>{const[,g]=gfMaler()[i];eg={...g,n:[...g.n]};location.hash='graf'},gfapne:k=>{gfValgt='';location.hash='graf/'+k},gftom:()=>{eg={n:[],v:'t',p:'u',l:'12'};location.hash='graf'},
  gfvelg:id=>{gfValgt=gfValgt===id?'':id;draw()},gfsort:k=>{gfT=k;draw()},gfpaanytt:()=>{gfS=[{d:'spill',v:null}];gfMer.clear();draw()},gfmer:i=>{gfMer.add(+i);draw()},
  gfsteg:s=>{const i=+s.slice(0,s.indexOf('|')),k=s.slice(s.indexOf('|')+1),av=gfS[i].v===k;gfS.length=i+1;gfS[i].v=av?null:k;for(const m of gfMer)if(m>i)gfMer.delete(m);if(!av){const n=['mnd','okt','spill','dag','tid','len'].find(d=>!gfS.some(s=>s.d===d));if(n&&gfS.length<4)gfS.push({d:n,v:null})}draw();if(!av)requestAnimationFrame(()=>{const s=document.querySelector('.gzgsv0');if(s)s.scrollLeft=s.scrollWidth})},
  gflagre:k=>{if(venterPåFil())return;const L=store.grafer||[];if(L.length>=GMAKS)return say(`You can keep ${GMAKS} graphs. Delete one first.`);store.grafer=[...L,eGyldig({id:'g'+Date.now().toString(36),navn:GFV[k],n:[ALLE],v:'t',p:'u',l:'12',kl:k})];save();draw();say(`${GFV[k]} is saved. You find it under Your graphs.`)}
};
document.addEventListener('change',e=>{const i=e.target.id;if(i==='gfper'){gfPer=e.target.value;gfMer.clear();draw()}else if(/^gfd\d$/.test(i)){const n=+i.slice(3);gfS.length=n+1;gfS[n]={d:e.target.value,v:null};gfMer.delete(n);draw()}});
