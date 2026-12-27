/* ---------- Byggeklosser ---------- */
const empty=t=>`<p class="m empty">${t}</p>`;
const delta=(a,b)=>{if(!(b>0))return'';const p=Math.round((a/b-1)*100);return`<span class="d ${p>0?'up':''}">${p>0?'+':p<0?'−':''}${nf(Math.abs(p))}%</span>`};
const curve=p=>p.map(([x,y],i)=>{if(!i)return`M${x} ${y}`;const[a,b]=p[i-1],m=(x-a)*.42;return`C${a+m} ${b} ${x-m} ${y} ${x} ${y}`}).join('');
const tag=(t,h)=>`<span class="st ${h}">${t}</span>`,bar=p=>`<u class="bar"><i style="width:${Math.max(0,Math.min(100,p))}%"></i></u>`;
const line=(n,v,p,s=null,ikon='',f='')=>`<div class="pr${ikon?' ik':''}"${f?` style="--pf:${f}"`:''}>${ikon}<div><b class="el">${esc(n)}</b><b>${esc(v)}</b></div>${s?`<div class="m"><span class="el">${esc(s[0])}</span><span>${esc(s[1])}</span></div>`:''}${bar(p)}</div>`;
const kpi=a=>`<div class="kp">${a.map(([i,h,n,v,d,f])=>`<div><h3><i class="${h}">${ic(i)}</i>${n}</h3><div class="v"><b>${v}</b>${d}</div><p class="el">${f}</p></div>`).join('')}</div>`;
const sel=(id,v,o,l,i='')=>`<span class="bt sel">${i&&ic(i)}<select id="${id}" aria-label="${l}"><button><selectedcontent></selectedcontent></button>${o.map(([k,n])=>`<option value="${esc(String(k))}" ${String(k)===String(v)?'selected':''}>${esc(n)}</option>`).join('')}</select>${ic('chevron-down')}</span>`;
const two=(a,b)=>`<div class="r"><section>${a}</section><section>${b}</section></div>`;
const hdr=(t,s,x='')=>`<div class="t"><div><h2>${t}</h2>${s?`<p class="m">${s}</p>`:''}</div>${x}</div>`;
const table=(H,R,none)=>`<div class="scroll"><table><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${R.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${H.length}" class="m">${none}</td></tr>`}</tbody></table></div>`;
const name=(n,side)=>`<div class="n">${ico(n)}<b class="el">${side?tilSpill(n):esc(vis(n))}</b></div>`;
// B er [{l,full,m,no}], der m er minutter og no betyr at målingen ikke hadde startet. was er navnet på punktet foran.
function plot(B,was,extra=''){
  const n=B.length,top=Math.max(20,...B.map(b=>Math.max(b.m,b.u||0))),st=[10,20,30,60,120,180,300,600,1200,3000,6000].find(s=>top/s<=3.4)||12000,Y=Math.ceil(top/st)*st,x=i=>i/(n-1)*100,y=m=>100-m/Y*100,P=B.map((b,i)=>[x(i),y(b.m)]).filter((_,i)=>!B[i].no),w=$('main').clientWidth||900,ev=Math.max(1,Math.ceil(n/((w>940?w-460:w-110)/70))),hel=B.some(b=>b.l==='');
  return`<div id="plot">${Array.from({length:Math.round(Y/st)+1},(_,i)=>`<div class="gl" style="bottom:${i*st/Y*100}%"><em>${Y<=60?i*st+' min':nf(i*st/60,1)+' h'}</em></div>`).join('')}
  <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--acc)" stop-opacity=".2"/><stop offset="1" stop-color="var(--acc)" stop-opacity="0"/></linearGradient></defs><path d="${curve(P)}L100 100L${P[0][0]} 100Z" fill="url(#fade)"/>${toBiter(curve(P),B[n-1].liv)}${B.some(b=>b.u!==undefined)?`<path class="us" d="${curve(B.map((b,i)=>[x(i),y(b.u||0)]))}"/>`:''}</svg>
  ${B.map((b,i)=>`<div class="col ${b.no?'no':P.length<2?'one':''}" tabindex="0" ${b.do?`role="button" ${b.do}`:'role="img"'} style="left:${x(i)}%;width:${i&&i<n-1?100/(n-1)+'%':`min(${100/(n-1)}%,40px)`}" data-tip="${esc(b.full+(b.no?'\nNot tracked':(b.sp===undefined?'\nUsed\t'+dur(b.m):'\t'+dur(b.m)+b.sp)+(b.u===undefined?'':`\nUsually\t${dur(b.u)}`)+(b.mest?`\nMostly\t${vis(b.mest)}`:''))+(i&&was&&!B[i-1].no?`\n${was}\t${dur(B[i-1].m)}`:''))}"><u style="top:${y(b.m)}%"></u>${b.l===''||!hel&&(n-1-i)%ev?'':`<s>${b.l}</s>`}</div>`).join('')}${B[n-1].liv?livPunkt(100,y(B[n-1].m),B[n-1].liv):''}${extra}</div>`;
}
function chart(f,title){
  GRAF=null;const ny=age()<4,egen=valgtPeri(),N=len();if(egen&&N===1)return hdr(title,'Hour by hour, '+lav(near(pB())))+dagplott(f,pB());
  const kan=(egen||!ny)&&(page==='spill'||page==='pc-tid')&&kanMot(),K=egen?[kan&&'s',N<=62&&'d',N>=14&&'u',egen.fra.slice(0,7)!==egen.til.slice(0,7)&&'m'].filter(Boolean):[...(kan?['s']:[]),...Object.keys(GRAIN).filter(k=>k!=='t'||ny)];
  const g=egen?K.includes(grain)?grain:kan?'s':N<=31?'d':N<=180?'u':'m':kan&&!grain?'s':(grain==='t'&&!ny)||(grain==='s'&&!kan)?unitK():grain||unitK(),velg=grainValg(g,K);if(g==='s')return motGraf(f,title,velg);if(g==='t')return hdr(title,'Hour by hour for the first few days',velg)+timeplott(f);
  const first=Math.max(0,age()),spill=/Spill/.test(f),B=buckets(g,egen).map(b=>({...b,m:!b.a&&!b.b?iDag(f):span(b.a,b.b,f),no:b.b>first,...(spill?{sp:tipSpill(b.a,b.b,f)}:{})})),z=B.at(-1),u=GRAIN[g][1];if(g==='d'&&!z.b&&teller(f))z.liv=f;GRAF=B;
  return hdr(title,egen?`Per ${u}, ${plab()}`:B[0].no?`Tracked since ${fmt(dayAt(first),SH)}`:`Per ${u}, last ${B.length} ${u}s`,velg)+(g==='m'&&!egen?enderPaa(f):'')+plot(B,{d:'Day before',u:'Week before',m:'Month before'}[g]);
}
const klok=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
const since=t=>{const m=(Date.now()-t)/6e4;return m<1?'now':m<1440?dur(m)+' ago':fmt(t,SH)};
const near=k=>k<=0?'Today':k===1?'Yesterday':fmt(dayAt(k),dayAt(k).getFullYear()===new Date().getFullYear()?SH:{...SH,year:'numeric'}),nearT=t=>near(-until(key(t)));
const playing=()=>cur&&catOf(cur.n)==='Spill'?cur:null;
const nowMin=()=>{const o=store.sess.findLast(x=>x.n===cur.n);return!demo&&o&&Date.now()-o.e<GAP?o.m:(Date.now()-cur.s)/6e4};
const night=()=>[...new Set(store.links.map(l=>l.g))].find(g=>/spill|game/i.test(g));
const nightBtn=()=>{const q=night();return q?`<span class="ikr">${store.links.filter(l=>l.g===q).slice(0,4).map(l=>`<button data-do="open" data-id="${l.id}" aria-label="Open ${esc(l.n)}" title="Open ${esc(l.n)}">${ico(l.n)}</button>`).join('')}</span><button class="bt bk" data-do="group" data-id="${esc(q)}">${ic('play')}Start ${esc(vis(q).toLowerCase())}</button>`:`<button class="bt bk" data-do="newlink" data-id="Game night">${ic('play')}Set up game night</button>`};
const nowBox=()=>{const G=playing(),l=gameSess().at(-1);return G?`<div class="now">${ico(G.n)}<div><span class="m">Playing now</span><b class="el">${esc(G.n)}</b></div><span class="m">${dur(nowMin())}</span>${oktLinje(G.n,nowMin())}</div>`:l?`<div class="now">${ico(l.n)}<div><span class="m">Last played</span><b class="el">${esc(l.n)}</b></div><span class="m">${since(l.e)}</span></div>`:''};
const aiBox=()=>{const a=ais[0];return a?`<button class="now" data-do="ais">${ico(a.a==='c'?'Claude':'ChatGPT')}<div><span class="m">${a.a==='c'?'Claude Code':'Codex'}</span><b class="el">${esc(a.w||'No folder')}</b></div>${Date.now()-a.t<12e4?tag('Working now','gr'):`<span class="m">${since(a.t)}</span>`}</button>`:''};
const pcNow=()=>{const D=info?.disks?.[0];return hdr('Your PC now',perf&&pcTid()?pcTid():info?`On for ${info.up<48?fl(info.up,'hour'):fl(Math.round(info.up/24),'day')}`:'',perf?'<button class="bt" data-do="pcmore">More</button>':'')+(perf?pcLinje('Processor',perf.c+'%',1,perf.c)+(perf.g===null?line('Graphics card','–',0):pcLinje('Graphics card',perf.g+'%',2,perf.g))+pcLinje('Memory',perf.r+'%',3,perf.r)+(D?diskLinje(...D):''):empty(child?'Waiting for the first numbers from Windows …':'Shown when tracking is on.'))+aiBox()};
const NOSES='Games from Steam, Epic, Xbox and Riot show up here by themselves.';
const typ=n=>{const c=catOf(n);return`<select class="st ${hueC(c)}" data-app="${esc(n)}" aria-label="Type for ${esc(vis(n))}"><button><selectedcontent></selectedcontent></button>${[...alleTyper(),HIDE].map(x=>`<option class="${hueC(x)}" value="${esc(x)}" ${x===c?'selected':''}>${esc(visT(x))}</option>`).join('')}<option value="+">New type…</option></select>`};
// Krysset øverst til høyre, som i Windows. Det ligger sist, så teksten får fokus først.
const kryss='<button class="lx" data-do="close" aria-label="Close">✕</button>',box=(t,h)=>{$('dlg').innerHTML=`<div class="f"><h2>${t}</h2><div class="sc" tabindex="0" autofocus>${h}</div>${kryss}</div>`;if(!$('dlg').open)$('dlg').showModal()};
const share=(m,t,mest=t,f='')=>`<div class="dt ${f}">${bar(mest?m/mest*100:0)}<span class="m">${t?Math.round(m/t*100):0}%</span></div>`;

