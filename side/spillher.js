/* Siden for et spill: raden med energi, dailies, koder og det som slutter snart, «Right now», karakterene dine, kjøpene på About, klokka bak øktene, det som skjedde i hver økt, og kurven fra den første timen. Settes inn foran start.js av build.py. */
/* ---------- Raden under bildet, bare på gacha-spill ---------- */
// De samme tallene som på Gacha, Codes og Events. Det som mangler, er ikke med, så det aldri står en tom rute.
const shrGacha=x=>!sgDato&&!sgFane&&sgErSpill(x)?gqSpill().find(n=>likt(n)===likt(sideFor(x)))||'':'';
const shrSlutter=n=>evlFor(n).filter(e=>e.y!=='v'&&e.b>Date.now()&&!(e.a>Date.now())).sort((a,b)=>a.b-b.b)[0];
function shrLinje(x){
  const n=shrGacha(x);if(!n)return'';const g=gqX(n),I=gqValg(n,g),e=gqEnergi(n,g,I),F=gqFerdig(n,g,I),K=kdrIgjen(kdrAlle().find(k=>likt(k[0])===likt(n))?.[1]||[]),s=shrSlutter(n),rute=(id,inn,b,m)=>`<button class="shre" data-do="shrtil" data-id="${id}">${inn}<span><b>${b}</b><small>${m}</small></span></button>`,ikon=(i,c)=>`<i class="${c}">${ic(i)}</i>`;
  const R=[...(e&&e.v!==null?[rute('gacha|'+esc(n),gqRing(e,'liten').replace(/ data-tip="[^"]*"/,'').replace(/<b>[^<]*<\/b>/,''),`${nf(e.naa)} of ${nf(e.tak)}`,gqFullT(e))]:[]),gqHake(n,'d',F.d,gqDagT(I),false,F.d&&g.d!==gqDag(I.nt)),
    ...(K.length?[rute('koder|'+esc(n),ikon('ticket','li'),fl(K.length,'new code').replace('code','code'),`Newest ${lav(nearT(Math.max(...K.map(k=>k.t))))}`)]:[]),...(s?[rute('event|'+esc(s.i),ikon('calendar-days','bl'),esc(s.n),stor1(evlNaar(s)))]:[])];
  return`<div class="shrl" style="--n:${R.length}">${R.join('')}</div>`;
}
/* ---------- Right now ---------- */
// Det raden over alt viser, står ikke her en gang til. Bilde av karakteren når banneret har navnet på en av dem MAYA har bilde av.
function shrFjes(navn){
  const N=navn.split(/ and |, | & /).map(t=>gkLik(t.trim())).filter(t=>t.length>2);for(const t of N){const sr=Object.keys(svF).find(i=>svB[i]&&gkLik(svFolk(i))===t);if(sr)return svBilde(sr,44);const g=gkAlle().find(y=>svB[y.id]&&gkLik(y.navn)===t);if(g)return gkBilde(g,44)}return'';
}
function shrNaa(x){
  const n=shrGacha(x);if(!n)return'';const nå=Date.now(),L=evlFor(n),s=shrSlutter(n),igang=y=>L.filter(e=>e.y===y&&e.i!==s?.i&&!(e.a>nå)&&(!e.b||e.b>nå)).sort((a,b)=>(a.b||1e15)-(b.b||1e15))[0],v=L.filter(e=>e.y==='v'&&e.a>nå).sort((a,b)=>a.a-b.a)[0],b=igang('b'),e=igang('e');
  const kort=(e,i,c,t,navn,m,fjes='')=>`<button data-do="shrtil" data-id="event|${esc(e.i)}">${fjes||`<i class="${c}">${ic(i)}</i>`}<span><small>${t}</small><b>${navn}</b><small>${m}</small></span></button>`;
  const R=[b&&kort(b,'sparkles','li','Banner',esc(b.n),stor1(evlNaar(b)),shrFjes(b.n)),e&&kort(e,'calendar-days','or','Event',esc(e.n),stor1(evlNaar(e))),v&&kort(v,'rocket','bl',v.n===EVLNESTE?'Next version':'New version',v.n===EVLNESTE?evlD(v.a):esc(v.n),v.n===EVLNESTE?evlIgjen(v):stor1(evlNaar(v)))].filter(Boolean);
  return R.length?`<section class="shrn">${hdr('Right now','')}<div>${R.join('')}</div></section>`:'';
}
/* ---------- Karakterene dine ---------- */
// De fem med flest kamper. Lånte karakterer er ikke med (sknAlle i soktreff.js).
function shrFolk(x){
  if(sgDato||sgFane||!sgErSpill(x))return'';const n=sideFor(x);if(!svData(n)&&!gkData(n))return'';const A=sknAlle().filter(r=>likt(r.D.n)===likt(n)).map(r=>({...r,k:r.sr?r.x.kamper.length:(r.D.K||[]).filter(k=>k.folk?.includes(r.x)).length,niva:(r.sr?r.x.bygg?.karakter?.niva:r.x.niva)||0}));if(!A.length)return'';
  const V=A.sort((a,b)=>b.k-a.k||b.niva-a.niva||a.navn.localeCompare(b.navn,'en')).slice(0,5),slag=V.some(r=>r.sr&&r.x.topp),kamp=!slag&&V.some(r=>r.k);
  return`<section class="shrf">${hdr(`Your characters<small>${nf(A.length)}</small>`,'',`<a class="bt" href="#${esc(svAdr(n,'characters'))}">See all</a>`)}<div>${V.map(r=>`<a href="#${esc(svAdr(r.D.n,'characters',r.x.id))}"><span class="shrb">${r.sr?svBilde(r.x.id,48):gkBilde(r.x,48)}</span><b>${esc(r.navn)}</b><small>${r.niva?'Level '+nf(r.niva):esc(r.x.element||svF[r.x.id]?.[1]||'')}</small>${slag||kamp?`<span class="shrt"><small>${slag?'Best hit':'Fights'}</small><b>${slag?r.x.topp?nf(r.x.topp.v):'–':nf(r.k)}</b></span>`:''}</a>`).join('')}</div></section>`;
}
/* ---------- Kjøpene på About ---------- */
// De samme kjøpene som på Spending, bare for dette spillet. Uten kjøp er delen borte.
const shrKj=x=>own||demo?pzP().kj.filter(k=>sgErSpill(x)&&navnene(x).includes(likt(k.n))&&k.d<=key(Date.now())).sort((a,b)=>a.d<b.d?1:-1):[];
function shrKjop(x){
  const K=sgDato?[]:shrKj(x);if(!K.length)return'';const n=sideFor(x),m0=key(Date.now()).slice(0,7),M=Array.from({length:12},(_,i)=>mndFlytt(m0,i-11)),S=M.map(m=>K.filter(k=>k.d.startsWith(m))),T=S.map(pzSum),topp=Math.max(...T);
  const graf=topp>0?`<div class="shrg">${M.map((m,i)=>{const navn=fmt(from(m+'-01'),{month:'long',year:'numeric'});return`<span tabindex="0" role="img" aria-label="${navn}, ${pzKr(T[i])}" data-eget data-tip="${esc([`${navn}\t${pzKr(T[i])}`,...S[i].slice(0,5).map(k=>`${k.p}\t${pzKr(k.b)}`)].join('\n'))}"><i><s style="height:${T[i]?Math.max(3,T[i]/topp*100).toFixed(1):0}%"></s></i><em>${fmt(from(m+'-01'),{month:'short'})}</em></span>`}).join('')}</div>`:'';
  return`<section class="shrk">${hdr('Bought','',`<div class="ctl"><button class="bt" data-do="shrny" data-id="${esc(n)}">${ic('plus')}Add</button><a class="bt" href="#spending">Open Spending</a></div>`)}<div class="shrkk"><div><strong>${pzKr(pzSum(K))}</strong>${graf}</div><div class="shrkl">${K.slice(0,shrAlle?K.length:5).map(k=>`<button data-do="pzendre" data-id="${esc(k.id)}"><span class="m">${fmt(from(k.d),{...SH,...(k.d.startsWith(iAar())?{}:{year:'numeric'})})}</span><b>${esc(k.p)}</b><span>${pzKr(k.b)}</span></button>`).join('')}${K.length>5?`<button class="bt" data-do="shralle">${shrAlle?'Show fewer':`Show all ${nf(K.length)}`}</button>`:''}</div></div></section>`;
}
let shrAlle=false;addEventListener('hashchange',()=>{shrAlle=false});
/* ---------- Klokka bak øktene ---------- */
// Døgnet begynner klokken fem, som ellers på siden. Klokka går fra den tidligste til den seneste timen du spiller dette spillet, rundet til hele tre timer, så en natt er med når du har spilt om natten.
const shrSlutt=o=>sgTimen(o)+Math.max(1,(o.e-o.s)/6e4);
function shrAkse(S){
  if(!S.length)return null;let a=1/0,b=0;for(const o of S){a=Math.min(a,sgTimen(o));b=Math.max(b,shrSlutt(o))}a=Math.floor(a/180)*180;b=Math.min(a+1620,Math.ceil(b/180)*180);if(b-a<360)b=a+360;
  const dag=o=>{const d=new Date(o.s);return d.getHours()<5?pluss(key(o.s),-1):key(o.s)},D=new Map,skj=nSkjult();for(const o of gameSess())if(!skj(o.n)){const k=dag(o);D.has(k)?D.get(k).push(o):D.set(k,[o])}
  const p=t=>Math.max(0,Math.min(100,(t-a)/(b-a)*100)),boks=(o,c)=>{const v=p(sgTimen(o)),h=p(shrSlutt(o));return h>v?`<i${c?' class="na"':''} style="left:${v.toFixed(2)}%;width:${Math.max(.6,h-v).toFixed(2)}%"></i>`:''},steg=(b-a)/180>6?360:180;
  return{rad:o=>`<span class="shrd">${(D.get(dag(o))||[]).filter(y=>y.s!==o.s||y.n!==o.n).map(y=>boks(y)).join('')}${boks(o,true)}</span>`,
    hode:`<div class="shrh" aria-hidden="true"><span>${Array.from({length:Math.floor((b-a)/steg)+1},(_,i)=>{const t=a+i*steg,h=t/60%24;return`<em style="left:${p(t).toFixed(2)}%">${h||t<b&&t>a?p2(h):t===b?'24':'00'}</em>`}).join('')}</span></div>`};
}
/* ---------- Det som skjedde i økta ---------- */
// Bare det som er helt sikkert: nivået må være lest både før og etter i den samme økta. Trekk og dailies kommer fra merkene på opptaket (klippside.js). Høyst to ting, det største først.
let shrM=null;
function shrHendte(n,S){
  const id=[svK,gkL,OQL,typeof clLest==='object'?clLest:0,n,S.length,S.at(-1)?.e];if(shrM&&shrM.id.every((v,i)=>v===id[i]))return shrM.M;const M=new Map,sr=SVSPILL.test(n),spill=sr?'Honkai: Star Rail':gkSpill(n);shrM={id,M};if(!S.length||skjultSpill(n)||!sr&&!spill&&!(OQL||[]).length)return M;
  const E=[...S].sort((a,b)=>a.s-b.s),okt=t=>sbOkt(E,t),T=new Map,til=o=>T.get(o)||T.set(o,{niva:new Map,fikk:new Set,p:0,d:false,k:0}).get(o),dager=new Map;for(const o of E){const k=key(o.s);dager.set(k,(dager.get(k)||0)+1)}
  for(const e of gkL){if(!spill||e.spill!==spill)continue;const o=okt(e.kl);if(e.type==='karakter'&&Number.isInteger(e.d.niva)&&e.d.niva>0&&o){const N=til(o).niva,v=N.get(e.k)||[];v.push([e.kl,e.d.niva]);N.set(e.k,v)}
    else if(e.type==='fikk'&&dager.get(e.d.dag)===1){til(E.find(o=>key(o.s)===e.d.dag)).fikk.add(e.k)}else if(e.type==='kamp'&&o)til(o).k++}
  if(sr)for(const k of svK)if(SVSPILL.test(k.n)){const o=okt(k.s);if(o)til(o).k++}
  const merker=typeof clLest==='object'?clLest:{};for(const x of OQL||[]){const m=merker[x.id];if(!m||x.type!=='okt'||likt(x.n)!==likt(n))continue;const o=okt(x.s+Math.min(x.l,60)*500);if(!o)continue;if(m.d)til(o).d=true;if(m.p>0)til(o).p+=m.p}
  // Hva som er i hver økt, til filteret på Sessions og versjonene på History (bibmer.js).
  M.tall=T;M.typer=new Map;const merk=(o,k)=>{const q=M.typer.get(o)||M.typer.set(o,new Set).get(o);q.add(k)};for(const x of OQL||[])if(x.type==='okt'&&likt(x.n)===likt(n)){const o=okt(x.s+Math.min(x.l,60)*500);if(o)merk(o,'video')}
  for(const[o,t]of T){
    const opp=[...t.niva].map(([navn,V])=>{V.sort((a,b)=>a[0]-b[0]);return[navn,V[0][1],Math.max(...V.map(v=>v[1]))]}).filter(v=>v[2]>v[1]).sort((a,b)=>b[2]-a[2]||b[2]-b[1]-a[2]+a[1]),fikk=[...t.fikk],got=fikk.length?fikk.length>2?fl(fikk.length,'new character'):fikk.join(' and '):'';
    const R=[t.p?`${fl(t.p,'pull')}${got?`, got ${got}`:''}`:got?`Got ${got}`:'',opp.length?`${opp[0][0]} to level ${opp[0][2]}${opp.length>1?` and ${opp.length-1} more`:''}`:'',t.d?'Dailies':'',t.k?fl(t.k,'fight'):''].filter(Boolean).slice(0,2);if(R.length)M.set(o,R.join(', '));if(t.p||got)merk(o,'trekk');if(t.k)merk(o,'kamp');if(opp.length)merk(o,'niva');
  }
  return M;
}
/* ---------- Fra den første timen til nå ---------- */
const SHRMIL=[10,25,50,100,250,500,1000,2500,5000,10000];
// Alt regnes av minuttene MAYA har målt. Høyst fem merker: starten, de to siste av de runde tallene, den lengste økta og nå.
function shrVeien(x,S){
  const n=sideFor(x),D=maalteDager().filter(k=>has(store.days[k].a,n)&&store.days[k].a[n]>0).sort();if(D.length<3)return'';const d0=until(D[0]),spenn=-d0;if(spenn<7)return'';let sum=0;const P=[[0,0]],kryss=new Map;
  const V=D.map(k=>[k,store.days[k].a[n]]),alt=add(V.map(v=>v[1]));if(alt<120)return'';const mil=SHRMIL.filter(h=>h*60<=alt).slice(-2);
  const xx=k=>(until(k)-d0+1)/(spenn+1);let f=0;for(const[k,m]of V){const u=until(k)-d0;if(u>f)P.push([u/(spenn+1),sum]);for(const h of mil)if(sum<h*60&&sum+m>=h*60)kryss.set(h,[k,h*60-sum]);sum+=m;P.push([xx(k),sum]);f=u+1}P.push([1,sum]);
  const ved=k=>{let s=0;for(const[d,m]of V)if(d<=k)s+=m;return s},E=[...S].sort((a,b)=>a.s-b.s),paa=(k,min)=>{let s=0,b=null;for(const o of E)if(key(o.s)===k){b=o;s+=o.m;if(s>=min)break}return b},lengst=E.reduce((a,o)=>!a||visMin(o.m)>visMin(a.m)?o:a,null),dato=k=>fmt(from(k),{day:'numeric',month:'long',year:'numeric'});
  const M=[{t:'Started',u:dato(D[0]),x:0,y:0,o:paa(D[0],0)},...[...kryss].map(([h,[k,min]])=>({t:`${nf(h)} hours`,u:dato(k),x:xx(k),y:h*60,o:paa(k,min)})),...(lengst&&E.length>2?[{t:'Longest session',u:dato(key(lengst.s)),x:xx(key(lengst.s)),y:ved(key(lengst.s)),o:lengst}]:[]),{t:'Now',u:alt<600?dur(alt):fl(Math.floor(alt/60),'hour'),x:1,y:sum,naa:1}].sort((a,b)=>a.x-b.x||a.y-b.y);
  const st=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000].find(s=>alt/60/s<=4)||1e4,topp=Math.ceil(alt/60/st)*st*60,y=m=>(1-m/topp)*100,d=P.map(([a,b],i)=>`${i?'L':'M'}${(a*1000).toFixed(1)} ${y(b).toFixed(2)}`).join('');
  // Ligger to merker tett, står teksten til det ene under kurven.
  // Starten står over det høyeste kurven når under teksten, så kurven ikke går gjennom den.
  const px=m=>m/topp*200,bunn=Math.max(20,Math.ceil(px(Math.max(...P.filter(p=>p[0]<=.19).map(p=>p[1]))))+7),trangt=m=>m.x>=.14&&m.x<.38&&px(m.y)<bunn+36;M[0].b=bunn;
  /* Er det ikke plass til teksten mellom kurven og datoene, stables den over den forrige. */let fh=-1,nede=false,topp2=0;for(const m of M){const høyre=m.x<.14,a=høyre?m.x:m.x-.15;nede=(m.x-fh<.16?!nede:trangt(m))&&!m.naa&&m.x>0&&m.x<.86;if(nede&&px(m.y)<33){nede=false;m.b=Math.max(bunn,Math.ceil(topp2-px(m.y)))}m.c=nede?'n':høyre?'h':'';if(!nede&&m.x<.38)topp2=Math.max(topp2,px(m.y)+(m.b||20)+40);if(m.naa&&M.some(q=>q!==m&&!q.c&&1-q.x<.16))M.filter(q=>q!==m&&!q.c&&1-q.x<.16).forEach(q=>{q.c='nv'});fh=m.x}
  if(M.some(m=>!m.c&&!m.b&&trangt(m)))delete M[0].b;
  const mnd=[];{const a=D[0].slice(0,7),b=key(Date.now()).slice(0,7);let L=[];for(let m=mndFlytt(a,1);m<=b;m=mndFlytt(m,1))L.push(m);const s=Math.max(1,Math.ceil(L.length/6));L=L.filter((_,i)=>(L.length-1-i)%s===0);for(const m of L)mnd.push([(until(m+'-01')-d0)/(spenn+1),m])}
  return`<section class="shrv">${hdr('From the first hour','')}<div class="shrvg">${Array.from({length:Math.round(topp/60/st)+1},(_,i)=>`<div class="shrvl" style="top:${y(i*st*60).toFixed(2)}%"><em>${nf(i*st)} h</em></div>`).join('')}<svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="${d}L1000 100L0 100Z"/><path class="s" d="${d}"/></svg>${M.map(m=>{const inn=`<i></i><span><b>${m.t}</b><small>${m.u}</small></span>`,a=`class="shrm ${m.c}" style="left:${(m.x*100).toFixed(2)}%;top:${y(m.y).toFixed(2)}%${m.b?`;--b:${m.b}px`:''}"`;return m.o?`<button ${a} data-do="eogaa" data-id="${mid(m.o)}" data-sgo="${mid(m.o)}">${inn}</button>`:`<div ${a}>${inn}</div>`}).join('')}</div><div class="shrx" aria-hidden="true">${mnd.map(([a,m])=>`<em style="left:${(a*100).toFixed(2)}%">${fmt(from(m+'-01'),{month:'short',year:'numeric'})}</em>`).join('')}</div></section>`;
}
/* ---------- Trykk ---------- */
const SHRDO={shrtil:id=>{const i=id.indexOf('|'),hva=id.slice(0,i),n=id.slice(i+1);if(hva==='event')return evlVis(n);if(hva==='koder'){kdrFilt=kdrAlle().find(k=>likt(k[0])===likt(n))?.[0]||'';location.hash='koder';return}location.hash='gacha';let t=0;const f=()=>{const e=page==='gacha'&&[...document.querySelectorAll('.gqk,.gqR')].find(e=>e.querySelector(`[data-id="${CSS.escape('d|'+n)}"]`));if(e)e.scrollIntoView({block:'nearest'});else if(++t<20)setTimeout(f,50)};setTimeout(f,30)},
  shrny:n=>pzKjopI(n),shralle:()=>{shrAlle=!shrAlle;draw();document.querySelector('[data-do=shralle]')?.focus({preventScroll:true})}};
