/* Across Norway: etappene med stoppene, dine egne stopp, farten nå, en vanlig dag og ukedagene. Settes inn foran start.js av build.py. */
// Dine egne stopp ligger i store.norge.egne=[{n, km}], der km er veien fra Lindesnes. De er med i listen over stopp på lik linje med de faste.
const nEgne=()=>Array.isArray(store.norge?.egne)?store.norge.egne:[];
const nPunkt=km=>{const T=KART.T,i=Math.max(0,Math.min(T.length-2,T.findLastIndex(p=>p.km<=km))),a=T[i],b=T[i+1],f=(km-a.km)/(b.km-a.km);return{x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f}};
const nStopper=()=>{const E=nEgne();return E.length?[...KART.T,...E.map(e=>({n:e.n,km:e.km,egen:true,...nPunkt(e.km)}))].sort((a,b)=>a.km-b.km):KART.T};
/* ---------- Etappene ---------- */
const NETAPPER=['Lindesnes','Oslo','Trondheim','Fauske','Tromsø','North Cape'];
let nEtp=null,nNy=null,nUkeV='u',nSpor=null; // nEtp er etappen du har åpnet, -1 er ingen. nNy={q, km, n, kart} mens du legger til et stopp. nSpor er stoppet du nettopp la til
// Farten mellom to faste stopp: kilometer delt på dagene det tok. Samme dag teller som én.
function nFarter(t){
  const F=new Map,P=t.s.P.filter(([n])=>!nEgne().some(e=>e.n===n));for(let i=1;i<P.length&&P[i][1]<=t.s.km+1e-9;i++){const a=t.naar(P[i-1][1]),b=t.naar(P[i][1]);if(a&&b)F.set(P[i][0],(P[i][1]-P[i-1][1])/Math.max(1,until(b)-until(a)))}
  const best=F.size>1?[...F].sort((a,b)=>b[1]-a[1])[0][0]:'';return{F,best};
}
function nStoppene(t){
  const{s,r,t0,m}=t,maal=nMaalet(r)?.[0],P=s.P,kmTil=n=>P.find(p=>p[0]===n)[1],E=(s.nord?NETAPPER:[...NETAPPER].reverse()),L=E.slice(1).map((n,i)=>({a:E[i],b:n,fra:kmTil(E[i]),til:kmTil(n)})),nå=Math.max(0,L.findLastIndex(e=>s.km>=e.fra-1e-9)),aapen=nEtp===null?nå:nEtp,{F,best}=nFarter(t),egne=new Set(nEgne().map(e=>e.n));
  const erNy=k=>k<=s.km+1e-9&&m>0&&!nSpol&&t0+k*10>nFra+.05;
  const stopp=([n,k])=>{const ja=k<=s.km+1e-9&&m>0,ny=erNy(k),d=ja&&t.naar(k),f=F.get(n),mrk=n===(maal||s.neste),kl=`stp ${ja?'ja':mrk?'ne':''}`,bort=egne.has(n)?`<button class="nbort" data-do="nstbort" data-id="${esc(n)}" aria-label="Remove ${esc(n)}">${ic('x')}</button>`:'';
    const inn=`<i class="${egne.has(n)?'eg':''}"></i><b class="el">${esc(n)}</b>${ny?'<em class="nym">New</em>':''}<span class="m ${n===best?'nrask':''}" ${n===best?'title="Your fastest stretch"':''}>${ja?`${d?pspenn(d,d):'Passed'}${f>=1&&!ny?`, ${ned0(f)} km a day`:''}`:(m?opp0(k-s.km):opp0(k))+' km left'}</span>`;
    return`<div class="nstr2">${ja?`<button class="${kl}" data-do="nstopp" data-id="${esc(n)}" aria-pressed="${n===nStopp}" title="See the days in the graph">${inn}</button>`:`<div class="${kl}">${inn}</div>`}${bort}</div>`};
  return`<div class="net">${L.map((e,i)=>{const ferdig=s.km>=e.til-1e-9,d=ferdig&&t.naar(e.til),åp=i===aapen;return`<button class="neh ${ferdig?'fe':i===nå?'nu':''}" data-do="netp" data-id="${i}" aria-expanded="${åp}"><i>${ferdig?ic('check'):i+1}</i><b>${e.a} to ${e.b}</b>${!åp&&P.some(([,k])=>k>e.fra&&k<=e.til&&erNy(k))?'<em class="nym">New</em>':''}<span class="m">${ferdig?d?'Done '+pspenn(d,d):'Done':i===nå?`${ned0(s.km-e.fra)} of ${nf(e.til-e.fra)} km`:nf(e.til-e.fra)+' km'}</span></button>${i===nå?`<div class="nel"><u style="width:${(s.km-e.fra)/(e.til-e.fra)*100}%"></u></div>`:''}${åp?`<div class="stps">${P.filter(([,k])=>k>e.fra&&k<=e.til).map(stopp).join('')}</div>`:''}`}).join('')}</div>${nNyDel(t)}`;
}
/* ---------- Egne stopp ---------- */
let nStedL=null;const nSteder=()=>nStedL||=STEDER.split(';').map(x=>{const[n,km,fra]=x.split('|');return{n,km:+km,fra:+fra,l:likt(n)}});
const nHeter=n=>nStopper().some(p=>likt(p.n)===likt(n)),nHvor=(r,km)=>{const k=r.nord?km:REISE-km,d=k-r.km;return`${nf(k)} km, ${d>0?`${opp0(d)} km from here`:`you passed it ${ned0(-d)} km ago`}`};
function nTreff(r){
  const q=likt(nNy.q.trim()),L=q?nSteder().filter(x=>x.l.startsWith(q)).concat(nSteder().filter(x=>!x.l.startsWith(q)&&x.l.includes(q))).slice(0,5):[];
  return L.map(x=>`<div class="nst">${ic('map-pin')}<div><b class="el">${esc(x.n)}</b><span class="m">${nHvor(r,Math.max(1,Math.min(REISE-1,x.km)))}${x.fra>=25?`. The road is ${x.fra} km from it`:''}</span></div>${nHeter(x.n)?'<span class="m">Added</span>':`<button type="button" class="bt bk liten" data-do="nstinn" data-id="${esc(x.n)}">Add</button>`}</div>`).join('')+(q&&!L.length?`<p class="m">No place with that name. You can still pick it on the map.</p>`:'');
}
function nNyDel(t){
  const r=t.r;if(!nNy)return`<div class="nny">${nSpor?`<div class="now nsp2">${ic('flag')}<div><b>Make ${esc(nSpor)} your goal?</b><span class="m">Arrival then counts down to it</span></div><button class="bt liten" data-do="nstmaal" data-id="1">Yes</button><button class="bt liten" data-do="nstmaal" data-id="">No</button></div>`:''}<button class="bt" data-do="nny" id="nnyk" ${nEgne().length>=20?'disabled title="Twenty is the most"':''}>${ic('plus')}Add a stop</button></div>`;
  if(nNy.kart)return`<form class="nny nnyf" id="nnyf"><b>${nNy.km?nHvor(r,nNy.km):'Press a place on the road'}</b><span class="m">${nNy.km?'Press again to move it':'The stop lands on the nearest point'}</span>${nNy.km?`<input class="in" id="nnyn" maxlength="24" autocomplete="off" placeholder="Name it, like The cabin" aria-label="Name of the stop" value="${esc(nNy.n)}">`:''}<div class="cns"><button type="button" class="bt" data-do="nnyav">Cancel</button>${nNy.km?`<button class="bt bk" id="nnyo" ${nNavnOk()?'':'disabled'}>Add</button>`:''}</div></form>`;
  return`<div class="nny nnyf"><label class="bsk">${ic('search')}<input id="nnyq" autocomplete="off" placeholder="A place in Norway" aria-label="Search for a place in Norway" value="${esc(nNy.q)}"></label><div id="nnyt">${nTreff(r)}</div><button class="opr" data-do="nnykart">${ic('map')}Pick it on the map</button><div class="cns"><span class="m">Names from GeoNames</span><button class="bt liten" data-do="nnyav">Cancel</button></div></div>`;
}
const nNavnOk=()=>{const n=nNy?.n.trim();return!!n&&!nHeter(n)};
function nLeggTil(n,km){
  nTa(()=>{store.norge={...store.norge,egne:[...nEgne(),{n,km:Math.max(1,Math.min(REISE-1,Math.round(km*10)/10))}].slice(0,20)};const r=nTall().r,p=r.P.find(x=>x[0]===n);nNy=null;nSpor=p&&p[1]>r.km?n:null;nEtp=null});say(`${n} is on the road.`);$('nnyk')?.focus();
}
const nLagNavn=()=>{if(nNavnOk()&&nNy.km)nLeggTil(nNy.n.trim(),nNy.km)};
// Det nærmeste punktet på veien fra et sted på kartet.
function nNaermest(x,y){let b={d:1/0,km:0};const T=KART.T;for(let i=0;i+1<T.length;i++){const p=T[i],q=T[i+1],dx=q.x-p.x,dy=q.y-p.y,f=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy))),d=Math.hypot(p.x+dx*f-x,p.y+dy*f-y);if(d<b.d)b={d,km:p.km+f*(q.km-p.km)}}return b.km}
document.addEventListener('click',e=>{const v=nNy?.kart&&e.target.closest?.('#nkart .map svg');if(!v||Date.now()-nNettopp<80)return;const m=v.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);nNy.km=Math.max(1,Math.min(REISE-1,Math.round(nNaermest(p.x,p.y))));draw();$('nnyn')?.focus()});
document.addEventListener('input',e=>{if(!nNy)return;if(e.target.id==='nnyq'){nNy.q=e.target.value;$('nnyt').innerHTML=nTreff(nTall().r)}else if(e.target.id==='nnyn'){nNy.n=e.target.value;$('nnyo').disabled=!nNavnOk()}});
document.addEventListener('submit',e=>{if(e.target.id==='nnyf'){e.preventDefault();nLagNavn()}});
document.addEventListener('keydown',e=>{if(!nNy||e.isComposing)return;if(e.key==='Escape'&&e.target.closest?.('.nnyf,#nkart')){e.stopImmediatePropagation();nNy=null;draw();$('nnyk')?.focus()}else if(e.key==='Enter'&&e.target.id==='nnyq'){e.preventDefault();document.querySelector('#nnyt [data-do=nstinn]')?.click()}});
/* ---------- Farten nå ---------- */
// Meterne det siste minuttet, bare i minnet. Én meter i minuttet er 6 kilometer i timen på kartet.
let nBiter=[],nFartKl=0;
const nMusNaa=(m,nå=Date.now())=>{nBiter.push([nå,m]);while(nBiter.length&&nBiter[0][0]<nå-6e4)nBiter.shift()};
function nFartTekst(){
  if(playing())return'Stands still while you play';const nå=Date.now(),v=add(nBiter.filter(([t])=>t>nå-6e4&&t<=nå).map(x=>x[1]))*6;return`${v<.05?0:v<10?v.toFixed(1):nf(v)} km an hour right now`;
}
function nFartTikk(){const E=document.querySelectorAll('[data-nfart]');if(!E.length){clearInterval(nFartKl);nFartKl=0;return}if(document.hidden)return;const t=nFartTekst();for(const e of E)if(e.textContent!==t)e.textContent=t}
// De ekte meterne på pulten.
const nMeter=m=>`${m>=1e4?`${nf(m/1e3,1)} km`:fl(Math.floor(m),'metre')} on your desk${m>=105?`\nAcross a football pitch ${m>=210?`${nf(Math.floor(m/105))} times`:'once'}`:''}`;
/* ---------- En vanlig dag, og ukedagene ---------- */
// Snittet av dagene musa har gått, de siste fire ukene uten i dag.
function nVanlig(V){const L=V.filter(v=>{const d=-until(v.k);return d>0&&d<=28});return L.length>=5?add(L.map(v=>nMus(v.k)))/L.length/10:0}
function nUkedager(V){
  const S=Array.from({length:7},()=>[0,0]);for(const v of V)if(until(v.k)<0){const i=(from(v.k).getDay()+6)%7;S[i][0]+=nMus(v.k)/10;S[i][1]++}const L=S.map(([s,n])=>n?s/n:null),M=Math.max(1,...L.map(v=>v||0)),b=L.indexOf(Math.max(...L.map(v=>v||0)));
  return`<div class="nud">${L.map((v,i)=>`<div class="${i===b?'na':''}" data-tip="${esc(`${WDL[i]}\n${v===null?'Not tracked yet':`On average\t${ned0(v)} km`}`)}"><b>${v===null?'–':ned0(v)}</b><i style="height:${v===null?0:Math.max(3,v/M*76)}px"></i><span>${WD[i]}</span></div>`).join('')}</div>`;
}
const WDL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
function renskNorge2(o){
  if(o.egne===undefined)return;const S=new Set(KART.T.map(t=>likt(t.n)));o.egne=(Array.isArray(o.egne)?o.egne:[]).filter(e=>e&&typeof e.n==='string'&&e.n.trim()&&Number.isFinite(e.km)&&e.km>0&&e.km<REISE&&!S.has(likt(e.n))&&S.add(likt(e.n))).map(e=>({n:e.n.trim().slice(0,24),km:e.km})).slice(0,20);if(!o.egne.length)delete o.egne;
}
const NMDO={netp:i=>{const t=nTall(),E=t.s.nord?NETAPPER:[...NETAPPER].reverse(),nå=Math.max(0,E.slice(0,-1).findLastIndex(n=>t.s.km>=t.s.P.find(p=>p[0]===n)[1]-1e-9)),a=nEtp===null?nå:nEtp;nEtp=a===+i?-1:+i;draw()},
  nny:()=>{nNy={q:'',km:0,n:'',kart:false};nSpor=null;draw();$('nnyq')?.focus()},nnyav:()=>{nNy=null;draw();$('nnyk')?.focus()},nnykart:()=>{nNy={q:'',km:0,n:nNy?.q||'',kart:true};nVis='kart';nGlobe=false;draw();if(innerWidth<1180)document.querySelector('.nkart')?.scrollIntoView({block:'start'})},
  nstinn:n=>{const x=nSteder().find(s=>s.n===n);if(x&&!nHeter(n))nLeggTil(n,x.km)},nstmaal:j=>{const n=nSpor;nSpor=null;if(j)nTa(()=>{store.norge={...store.norge,maal:{n,tur:nTall().r.tur}}});else draw()},
  nstbort:n=>{const gml=store.norge;undone=()=>{store.norge=gml};if(nStopp===n)nStopp='';nTa(()=>{const{maal,...o}=store.norge;store.norge={...o,...(maal&&maal.n!==n?{maal}:{}),egne:nEgne().filter(e=>e.n!==n)}});say(`${n} is off the road.`,true)},
  nukev:k=>{nUkeV=k;draw()}};
