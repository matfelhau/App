/* ---------- Byggeklosser ---------- */
const empty=t=>`<p class="m empty">${t}</p>`;
const delta=(a,b)=>{if(!(b>0))return'';const p=Math.round((a/b-1)*100);return`<span class="d ${p>0?'up':''}">${p>0?'+':p<0?'−':''}${nf(Math.abs(p))}%</span>`};
const curve=p=>p.map(([x,y],i)=>{if(!i)return`M${x} ${y}`;const[a,b]=p[i-1],m=(x-a)*.42;return`C${a+m} ${b} ${x-m} ${y} ${x} ${y}`}).join('');
const tag=(t,h)=>`<span class="st ${h}">${t}</span>`,bar=p=>`<u class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></u>`;
const line=(n,v,p,s=null,ikon='',f='')=>`<div class="pr${ikon?' ik':''}"${f?` style="--pf:${f}"`:''}>${ikon}<div><b class="el">${esc(vis(n))}</b><b>${esc(v)}</b></div>${s?`<div class="m"><span class="el">${esc(s[0])}</span><span>${esc(s[1])}</span></div>`:''}${bar(p)}</div>`;
// Prosenten står til høyre i overskriften. Ved tallet hoppet den ned på egen linje når boksen var smal.
const kpi=a=>`<div class="kp">${a.map(([i,h,n,v,d,f,x=''])=>{const[,p='',r]=/^(<span class="d[ "][^>]*>(?:[^<]|<span[^>]*>[^<]*<\/span>)*<\/span>)?([^]*)$/.exec(d||'');return`<div${x?' class="kpv"':''}><h3><i class="${h}">${ic(i)}</i>${n}${p}</h3><div class="v"><b>${v}</b>${r}</div><p class="el">${f}</p>${x}</div>`}).join('')}</div>`;
// Er det tredje leddet i et valg sant, er det bare navnet på knappen («Add a game»), og står ikke i selve listen.
const sel=(id,v,o,l,i='')=>`<span class="bt sel">${i&&ic(i)}<select id="${id}" aria-label="${l}"><button><selectedcontent></selectedcontent></button>${o.map(([k,n,over])=>`<option value="${esc(String(k))}" ${over?'hidden':''} ${String(k)===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select>${ic('chevron-down')}</span>`;
const two=(a,b)=>`<div class="r"><section>${a}</section><section>${b}</section></div>`;
// Én setning under en tittel står uten punktum, som en undertittel. Er det flere, beholder de punktumene.
// Linjen under sidetittelen vises bare når den sier noe du ikke ser ellers, som dagen økta var på. Slike sider pakker teksten i maa().
const maa=s=>({maa:s}),underTittel=(s,p)=>p||(s?.maa?esc(enSetning(s.maa)):'');
const enSetning=s=>typeof s==='string'&&s.endsWith('.')&&!/[.!?] /.test(s)?s.slice(0,-1):s;
const hdr=(t,s,x='',k='')=>`<div class="t"><div${k?` class="${k}"`:''}><h2>${t}</h2>${s?`<p class="m">${enSetning(s)}</p>`:''}</div>${x}</div>`;
const table=(H,R,none)=>`<div class="scroll"><table><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${H.length}" class="m">${none}</td></tr>`}</tbody></table></div>`;
const name=(n,side)=>`<div class="n">${ico(n)}<b class="el">${side?tilSpill(n):esc(vis(n))}</b></div>`;
// B er [{l,full,m,no}], der m er minutter og no betyr at målingen ikke hadde startet. Timen som går, har px og py, plassen og takten akkurat nå, og stip. kort er en time som så vidt har begynt, og den er ikke med i kurven. was er navnet på punktet foran.
const plotAkse=(B,D)=>{const top=Math.max(20,D?.van||0,D?.topp4||0,...B.map(b=>Math.max(b.py??b.m,b.u||0))),st=[10,20,30,60,120,180,300,600,1200,3000,6000].find(s=>top/s<=3.4)||12000;return[Math.ceil(top/st)*st,st]},plotTopp=(B,D)=>plotAkse(B,D)[0];
function plot(B,was,extra='',D=null){
  const n=B.length,[Y,st]=plotAkse(B,D),x=D?D.x:i=>i/(n-1)*100,br=D?D.br:100/(n-1),y=m=>100-m/Y*100,P=B.map((b,i)=>[b.px??x(i),y(b.py??b.m)]).filter((_,i)=>!B[i].no&&!B[i].kort),w=$('main').clientWidth||900,ev=Math.max(1,Math.ceil(n/((w>940?w-460:w-110)/70))),hel=B.some(b=>b.l===''),hp=D?hoppPaa(B,D,P,D.f):null;
  return`<div id="plot" class="${D?gtKlasse(B,D):''}">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${akseTid(i*st)||(Y<=60?i*st+' min':nf(i*st/60,1)+' h')}</em></div>`).join('')}
  ${D&&!hel?tallTo(B,D,D.f):''}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs>${D?.s?'':(D?D.G.r?'':grafFlate(D,P,y,'fade'):`<path d="${curve(P)}L${P.at(-1)[0]} 100L${P[0][0]} 100Z" fill="url(#fade)"/>`)+(D?.G.r?`<g class="gro">${toBiter(curve(P),B[n-1].liv)}</g>${rolig(B,D,D.f,y)}`:toBiter(curve(P),B[n-1].liv||B.some(b=>b.stip)&&'stip'))+(D?hp[0]+iKurver(B,D,y):'')}${B.some(b=>b.u!==undefined)?`<path class="us" d="${curve(B.map((b,i)=>[x(i),y(b.u||0)]))}"/>`:''}</svg>${D?hp[1]+grafPynt(B,D,y):''}${D?.topp>=0?`<i class="pk" style="left:${x(D.topp)}%;top:${y(B[D.topp].m)}%"></i><span class="tp ${D.topp===n-1?'h':D.topp?'':'v'}" style="left:${x(D.topp)}%;top:${y(B[D.topp].m)}%">${dur(B[D.topp].m)}</span>`:''}
  ${B.map((b,i)=>`<div class="col ${b.no?'no':P.length<2?'one':''}" tabindex="0" ${b.t===undefined?'':`data-t="${b.t}"`} ${b.do?`role="button" ${b.do}`:'role="img"'} style="left:${x(i)}%;width:${D?.s||i&&i<n-1?br+'%':`min(${br}%,40px)`}" data-tip="${esc(b.full+(b.no?'\n'+(b.nt||'Not tracked'):(b.sp===undefined&&!was?'\nUsed\t'+dur(b.m):'\t'+dur(b.m))+(i&&was&&!B[i-1].no&&b.a!==undefined?tipMot(b.m,B[i-1].m,was!=='dag'?was:fmt(dayAt(B[i-1].b),{weekday:'long'}),!b.b):'')+(b.sp||'')+(b.u===undefined?'':`\n${b.un||'Usually'}\t${dur(b.u)}`)+(b.mest?`\nMostly\t${vis(b.mest)}`:'')+(b.ek||''))+'')}">${b.kort||b.px!==undefined?'':`<u style="top:${y(b.m)}%"></u>`}${b.l===''||!hel&&(b.t===undefined?n-1-i:b.t)%(b.t===undefined?ev:[1,2,3,4,6,8,12].find(e=>e>=ev)||12)?'':`<s>${b.l}</s>`}</div>`).join('')}${B[n-1].liv?livPunkt(x(n-1),y(B[n-1].m),B[n-1].liv):''}${extra}</div>`;
}
function chart(f,title){
  GRAF=null;const ny=age()<4,egen=valgtPeri(),N=len();if(egen&&N===1)return hdr(title,'Hour by hour, '+lav(near(pB())),grafKnapper(''))+dagplott(f,pB())+zoomStripe(f);
  const kan=(egen||!ny)&&(page==='spill'||page==='pc-tid')&&kanMot(),K=egen?[kan&&'s',N<=62&&'d',N>=14&&'u',egen.fra.slice(0,7)!==egen.til.slice(0,7)&&'m'].filter(Boolean):[...(kan?['s']:[]),...Object.keys(GRAIN).filter(k=>k!=='t'||ny)];
  const g=egen?K.includes(grain)?grain:kan?'s':N<=31?'d':N<=180?'u':'m':kan&&!grain?'s':(grain==='t'&&!ny)||(grain==='s'&&!kan)?unitK():grain||unitK(),velg=grainValg(g,K);if(g==='s')return motGraf(f,title,grafKnapper(velg));if(g==='t')return hdr(title,'Hour by hour for the first few days',velg)+timeplott(f);
  const first=Math.max(0,age()),spill=/Spill/.test(f),B=buckets(g,egen).map(b=>({...b,m:!b.a&&!b.b?iDag(f):span(b.a,b.b,f),no:b.b>first,...(spill||page==='pc-tid'&&!f?{sp:tipSpill(b.a,b.b,f)}:{}),do:pcTrykk({...b,no:b.b>first})})),z=B.at(-1),u=GRAIN[g][1];if(g==='d'&&!z.b&&teller(f))z.liv=f;GRAF=B;B.forEach(b=>b.do||=b.no?'':tsTrykk(b));const D=grafPlan(B,f,b=>b.m,{d:1,u:7,m:30.4}[g]),bi=B.reduce((a,b,i)=>b.m>=B[a].m?i:a,0),topp=D.G.b&&!D.G.t&&page==='spill'&&B[bi].m>=1&&!(z.liv&&bi>=B.length-2)?bi:-1;if(pcDagK()>=0&&g==='d')z.liv='';const FL=D.G.v==='l'?'':tsForkl(B,D,f);if(D.G.o){const to=tsAntall(B,f);B.forEach((b,i)=>b.ek=`\nSessions\t${to[i]}`)}
  return hdr(title,overVanlig(B,D)||(egen?`Per ${u}, ${plab()}`:`Per ${u}, last ${B.filter(b=>!b.no).length} ${u}s`),grafKnapper(velg))+(g==='m'&&!egen?enderPaa(f):'')+(FL?`<div class="lg2">${FL}</div>`:'')+(D.G.v==='l'?grafListe(B,null,[egen?plab():{d:'Day',u:'Week',m:'Month'}[g]]):gtLinje(B,D)+(gtFire(B,D)||plot(B,{d:'dag',u:'the week before',m:'the month before'}[g],g==='d'?pcMerke(B,D.x,m=>100-m/plotTopp(B,D)*100):'',Object.assign(D,{topp}))))+zoomStripe(f);
}
const klok=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
// Når en økt sluttet. Varte den et døgn eller mer, står datoen også, ellers ser den ut som noen timer.
const klokE=x=>klok(x.e)+(x.e-x.s>=864e5?' on '+fmt(x.e,SH):'');
const since=t=>{const m=(Date.now()-t)/6e4;return m<1?'now':m<1440?dur(m)+' ago':fmt(t,SH)};
const near=k=>k<=0?'Today':k===1?'Yesterday':fmt(dayAt(k),dayAt(k).getFullYear()===new Date().getFullYear()?SH:{...SH,year:'numeric'}),nearT=t=>near(-until(key(t)));
const playing=()=>cur&&catOf(cur.n)==='Spill'&&!nettSp(cur.n)?cur:null;
const nowMin=()=>{const o=store.sess.findLast(x=>x.s<=Date.now()&&x.n===cur.n);return!demo&&o&&Date.now()-o.e<GAP?o.m:(Date.now()-cur.s)/6e4};
// Settet du spiller med: det som har et spill, eller heter noe med spill.
const night=()=>grpNavn().find(g=>settSpill(g)||/spill|gam(e|ing)/i.test(g));
const nightBtn=()=>{const q=night();return q?`<span class="ikr">${store.links.filter(l=>l.g===q).slice(0,4).map(l=>`<button data-do="open" data-id="${l.id}" aria-label="Open ${esc(l.n)}" title="Open ${esc(l.n)}">${lenkeIko(l)}</button>`).join('')}</span><button class="bt bk" data-do="group" data-id="${esc(q)}">${ic('play')}Start ${esc(vis(q).toLowerCase())}</button>`:''};
const nowBox=()=>{const G=playing(),l=gameSess().at(-1);return G?`<div class="now">${ico(G.n)}<div><span class="m">Playing now</span><b class="el">${esc(vis(G.n))}</b></div><span class="m">${dur(nowMin())}</span>${oktLinje(G.n,nowMin())}</div>`:l?`<div class="now">${ico(l.n)}<div><span class="m">Last played</span><b class="el">${esc(vis(l.n))}</b></div><span class="m">${since(l.e)}</span></div>`:''};
const pcMaalere=()=>pcLinje('Processor',perf.c+'%',1,perf.c)+(perf.g===null?line('Graphics card','–',0):pcLinje('Graphics card',perf.g+'%',2,perf.g))+pcLinje('Memory',perf.r+'%',3,perf.r);
const pcNow=()=>{const D=info?.disks?.[0];return hdr('Your PC now',perf&&pcTid()?pcTid():info?`On for ${info.up<48?fl(info.up,'hour'):fl(Math.round(info.up/24),'day')}`:'',perf?'<button class="bt" data-do="pcmore">See more</button>':'')+(perf?pcMaalere()+(D?diskLinje(...D):''):empty(child?'Waiting for the first numbers from Windows …':'Shown when tracking is on.'))};
const NOSES='Games from Steam, Epic, Xbox and Riot show up here by themselves.';
// Alle merkene for type er like brede, bredt nok til det lengste navnet, så pilene står rett under hverandre.
let typB=['',0];
function typBredde(){
  const T=[...alleTyper(),HIDE].map(visT),nok=T.join('|')+document.fonts.check('500 12.5px Geist');
  if(typB[0]!==nok){const c=document.createElement('canvas').getContext('2d');c.font='500 12.5px Geist,sans-serif';typB=[nok,Math.min(180,Math.ceil(Math.max(...T.map(t=>c.measureText(t).width)))+46)]}return typB[1];
}
const typ=n=>{const c=catOf(n);return`<select class="st ${hueC(c)}" style="width:${typBredde()}px" data-app="${esc(n)}" aria-label="Type for ${esc(vis(n))}"><button><selectedcontent></selectedcontent></button>${[...alleTyper(),HIDE].map(x=>`<option class="${hueC(x)}" value="${esc(x)}" ${x===c?'selected':''}>${esc(visT(x))}</option>`).join('')}<option value="+">New type…</option></select>`};
// Krysset øverst til høyre, som i Windows. Det ligger sist, så teksten får fokus først.
const kryss='<button class="lx" data-do="close" aria-label="Close">✕</button>',box=(t,h)=>{$('dlg').innerHTML=`<div class="f"><h2>${t}</h2><div class="sc" tabindex="0" autofocus>${h}</div>${kryss}</div>`;if(!$('dlg').open)$('dlg').showModal()};

