/* Eventene i gacha-spillene som striper over dagene i kalenderen, og de neste sju dagene på Next. Settes inn foran start.js av build.py. */
// Den siste dagen er kvelden før når noe slutter om natten, som på Events.
const ksSlutt=x=>{const d=new Date(x.b);return d.getHours()<6?pluss(key(d),-1):key(d)},ksNavn=x=>x.y!=='b'||/banner/i.test(x.n)?x.n:`${x.n} ${/, | and /.test(x.n)?'banners':'banner'}`;
// Har du noe som blir en stripe, kan det skrus av under Calendar in Up next i Settings.
const ksNoe=()=>evlAlle().some(x=>x.y!=='v'&&x.b);
// Det som varer i minst to dager og rører fra til til: [{x, a, b}].
function ksAlle(fra,til){
  if(!kalVises('event'))return[];const S=nSkjult();return evlAlle().filter(x=>x.y!=='v'&&x.b&&!S(x.g)).map(x=>({x,a:key(x.a),b:ksSlutt(x)})).filter(r=>r.b>r.a&&r.a<=til&&r.b>=fra);
}
// To linjer. Bannere går foran, så det som varer lengst. En stripe beholder linjen sin hele måneden. Resten telles på dagen.
function ksLag(D){
  const L=ksAlle(D[0],D.at(-1)).sort((p,q)=>(q.x.y==='b')-(p.x.y==='b')||rekke(q.b,p.b)||rekke(p.a,q.a)),spor=[[],[]],mer=new Map;
  for(const r of L){const s=spor.findIndex(T=>T.every(t=>t.b<r.a||t.a>r.b));if(s>=0){r.l=s;spor[s].push(r)}else for(const k of D)if(k>=r.a&&k<=r.b)mer.set(k,(mer.get(k)||0)+1)}
  const hoyt=new Map;for(const r of spor.flat())D.forEach((k,i)=>{if(k>=r.a&&k<=r.b){const u=i/7|0;hoyt.set(u,Math.max(hoyt.get(u)||0,r.l+1))}});
  return{V:spor.flat(),mer,hoyt,paa:k=>L.filter(r=>k>=r.a&&k<=r.b)};
}
// Én bit for hver uke stripen går over.
const ksTegn=(K,D)=>K.V.flatMap(r=>{const i0=Math.max(0,D.indexOf(r.a)),i1=D.indexOf(r.b)<0?D.length-1:D.indexOf(r.b),B=[];for(let i=i0;i<=i1;){const e=Math.min(i1,i-i%7+6),s=D[i]===r.a,f=D[e]===r.b,x=medNavn(r.x.g);
  B.push(`<div class="kstr ${s?'kst0':''} ${f?'kst1':''}" aria-hidden="true" style="grid-area:${(i/7|0)+2}/${i%7+1}/auto/span ${e-i+1};--f:${spillfarge(r.x.g)};--l:${r.l}">${spillIko(x)}<b class="el">${esc(ksNavn(r.x))}</b>${f&&e>i?'<span class="m">Ends</span>':''}</div>`);i=e+1}return B}).join('');
// Linjene i raden om dagen du har valgt.
const ksLinjer=(K,k)=>K.paa(k).map(r=>`${ksNavn(r.x)} in ${vis(r.x.g)}, ${k===r.a&&r.x.y!=='o'?'starts today':k===r.b?'ends today':`until ${fmt(from(r.b),{day:'numeric',month:'long'})}`}`.replace('today',k===key(Date.now())?'today':'this day'));
/* ---------- De neste sju dagene, på Next ---------- */
function ksSju(){
  const D=Array.from({length:7},(_,i)=>key(dayAt(-i-1))),H=kalHendelser(D[0],D[6]),S=nSkjult(),E=evlAlle().filter(x=>!S(x.g)),sp=(n,t,nevnt)=>({n,t,nevnt}),kort=x=>visX(x).replace(/^Honkai: /,''),
    // Ikonet sier hvilket spill det er, og navnet er med for skjermleseren. To ting fra samme spill samme dag deler ikonet.
    rad=(r,i,L)=>{if('string'===typeof r)return r;const x=medNavn(r.n),igjen=L[i-1]?.n===r.n;VIST.set(x.id,x);return`<div class="sjr" title="${esc(visX(x))}">${igjen?'':spillIko(x)}<span>${r.nevnt?'':`<span class="skjul">${esc(visX(x))}, </span>`}${esc(r.t)}</span></div>`};
  const Dg=D.map(k=>{const A=(H.get(k)||[]).toSorted((a,b)=>AVREKKE(a)-AVREKKE(b)),d=A.filter(e=>'ja'.includes(e.k)).map(e=>`<div class="sjs kh-${e.k}"><b class="el">${esc(e.t)}</b>${e.u?`<span>${e.u}</span>`:''}</div>`),
      s=[...A.filter(e=>e.k==='p').map(e=>{const t=planKl(k,e.n);return sp(e.n,t===null?`${kort(medNavn(e.n))} planned`:`${kort(medNavn(e.n))}, ${skvTid(t)}`,1)}),...E.flatMap(x=>key(x.a)===k&&x.y!=='o'?[sp(x.g,x.y==='b'?'New banner':x.y==='v'?'New version':`${x.n} starts`)]:x.y!=='v'&&x.b&&ksSlutt(x)===k?[sp(x.g,`${ksNavn(x)} ${/banners$/.test(ksNavn(x))?'end':'ends'}`)]:[]),...A.filter(e=>'gsk'.includes(e.k)&&e.n).map(e=>e.k==='k'?sp(e.n,'Battle pass ends'):sp(e.n,`${kort(medNavn(e.n))}${e.k==='g'?', last day for free':' comes out'}`,1))];
    // Spillene står i den rekkefølgen de kommer, og det samme spillet samlet.
    const R=[...new Map(s.map(r=>[r.n,0])).keys()].flatMap(n=>s.filter(r=>r.n===n));return[k,[...d,...R]]});
  if(!Dg.some(d=>d[1].length))return'';
  return`<section class="sju">${hdr('The next 7 days','','<button class="bt" data-do="sjudag" data-id="">Open calendar</button>')}<div class="sjg">${Dg.map(([k,L],i)=>`<button data-do="sjudag" data-id="${k}" class="${L.length?'':'tom'}"><b>${i?fmt(from(k),{weekday:'long'}):'Tomorrow'}</b><span class="m">${fmt(from(k),{day:'numeric',month:'short'})}</span><span class="sjuk">${L.slice(0,5).map(rad).join('')}${L.length>5?`<small class="m">${L.length-5} more</small>`:''}</span></button>`).join('')}</div></section>`;
}
// Calendar på dagen. Lytteren i kodel.js nullstiller Up next når siden byttes, så dagen settes etter den.
const SJDO={sjudag:k=>{addEventListener('hashchange',()=>{koVis='kal';kalUke=false;kalSteg=k?kuSteg(k):0;kalDag=k;draw();if(k)kalFram()},{once:true});sfane='ko';location.hash='spill'}};
