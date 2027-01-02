/* Kortene under Your graphs: menyen, størrelsen, linjen nederst, spillet som byttes, fargene fra bildet, Others, og grafen delt i flere små. Settes inn foran start.js av build.py. */
const EREST='|rest',EFOLG={'>s':'The game you played last','>m':'This month’s most played'},EGRA=['#3f7df6','#1fa8a0','#e0609a','#8a63e8'],EDAG=['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays'];
/* ---------- Strekene ---------- */
// Spillet et valg viser akkurat nå. Skjulte og slettede spill er ikke med i toNavn, så de blir aldri valgt.
function eSpill(n,alle=toNavn(),fins=hvFinnes()){
  if(!has(EFOLG,n))return n===ALLE||fins(n)?n:null;
  if(n==='>s')return gameSess().findLast(x=>alle.includes(x.n))?.n||alle[0]||null;const N=rank(group(new Date().getDate()-1,0,'c:Spill','a')).find(x=>alle.includes(x[0]));return N?N[0]:eSpill('>s',alle,fins);
}
// Ett spill alene i grafen, ellers null.
const eEtt=g=>{if((g.an||[]).length)return null;const alle=toNavn(),fins=hvFinnes(),L=[...new Set(g.n.map(n=>eSpill(n,alle,fins)).filter(Boolean))];return L.length===1&&L[0]!==ALLE?L[0]:null};
const ePrikk=f=>`<span class="app ekpr"><i style="background:${f}"></i></span>`,eAnIko=A=>`<span class="ekst">${A.slice(0,2).map(n=>ico(n)).join('')}</span>`;
// Hver strek: {id, navn, ico, f fargen, D, sum, pk fargeprikken i boksen, rest: teller ikke når noen leder, spill}.
function eSerier(g,P){
  const alle=toNavn(),fins=hvFinnes(),V=new Set,L=[],A=(g.an||[]).filter(fins),egen=id=>g.f&&has(g.f,id)?g.f[id]:'';
  for(const id of g.n){const n=eSpill(id,alle,fins);if(n&&!V.has(n)){V.add(n);L.push([id,n])}}
  const en=g.mk&&!A.length&&L.length===1&&hvOkt(L[0][1])&&L[0][1]!==ALLE?L[0][1]:'';
  if(en){
    const fra=+dayAt(P[0]?.a||0),T=new Map;for(const x of gameSess())if(x.n===en&&x.s>=fra)T.set(x.k||'',(T.get(x.k||'')||0)+x.m);const uten=T.delete(''),K=rank(T).map(x=>x[0]);
    return[...K.slice(0,4).map((k,i)=>({id:k,navn:k,f:EGRA[i],pk:'ekp'+i,...eTall(en,g.v,P,k)})),...(K.length>4?[{id:EREST,navn:'Other tags',f:'#f0982c',pk:'ekp4',rest:1,...eTall(en,g.v,P,new Set(K.slice(4)))}]:[]),...(uten||!K.length?[{id:'',navn:'No tag',f:'var(--mut)',pk:'ekp5',rest:1,...eTall(en,g.v,P,'')}]:[])].map(s=>({...s,hva:en,ico:ePrikk(s.f)}));
  }
  const F=eFarger(L.map(x=>x[1])),R=L.map(([id,n],i)=>({id,navn:eNavn(n),ico:eIko(n),f:egen(id)||F[i],spill:n,...(n===ALLE?{rest:1,pk:'ekpa'}:hvType(n)?{pk:hvPrikk(n)}:{}),...eTall(n,g.v,P)}));
  if(A.length)R.push({id:EREST,navn:'Others',ico:eAnIko(A),f:'var(--mut)',pk:'ekp5',rest:1,hva:[...A].sort().join('|'),...eTall(A,g.v,P)});return R;
}
/* ---------- Linjen nederst på kortet ---------- */
function eSetning(g,S){
  if(g.se==='0'||!S.length)return'';const tall=m=>g.v==='o'?fl(Math.round(m),'session'):dur(m),L=S.filter(s=>!s.rest&&s.sum!==null).sort((a,b)=>b.sum-a.sum);
  if(!g.se&&L.length>1){const d=L[0].sum-L[1].sum;return L[0].sum<1?'':`<span class="gzks">${L[0].ico}<span>${d<1?'Level now':`Leads by ${tall(d)}`}</span></span>`}
  // Uka så langt mot de samme dagene i forrige uke, for streken som har endret seg mest.
  const dow=(dayAt(0).getDay()+6)%7;if(age()<dow+7)return'';const U=S.filter(s=>s.spill).map(s=>{const[n,f]=eTall(s.spill,g.v,[{a:dow,b:0},{a:dow+7,b:7}]).D;return{s,n,f,d:(n||0)-(f||0)}}).filter(u=>g.v!=='s'||u.n!==null&&u.f!==null).sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))[0];if(!U||!U.n&&!U.f)return'';
  const a=Math.abs(U.d),o=g.v==='s'?U.d>0?'longer':'shorter':U.d>0?'more':'less';return`<span class="gzks" data-tip="${esc(`This week\t${eVis(g.v,U.n)}\nSame days last week\t${eVis(g.v,U.f)}`)}">${U.s.ico}<span>${a<1?'Same as last week':`${tall(a)} ${o} this week`}</span></span>`;
}
/* ---------- Tegningen ---------- */
// EKD har tallene bak hver tegning, så pekeren kan lese dem uten å tegne siden på nytt.
const EKD=new Map;
const ePar=(D,n,Y,bro)=>{const x=i=>n>1?i/(n-1)*100:50,B=[];let r=[];D.forEach((v,i)=>{if(v===null){if(r.length&&!bro)B.push(r),r=[]}else r.push([x(i),100-v/Y*100])});if(r.length)B.push(r);return B};
function eTegn(id,S,P,{n=P.length,topp=0,v='t',gruppe='',akse=false,fot=null,navn='',naa=false}){
  // V er høydene som tegnes. Uken som går, er i takt med de andre, og tallet i boksen er det som er målt.
  const takt=naa&&P.length>2;if(takt)S=S.map(s=>({...s,V:[...s.D.slice(0,-1),naaVist(s.D.at(-1),naa)]}));
  const[st,Y,t]=linjeAkse(Math.max(v==='o'?1:20,topp,...S.flatMap(s=>(s.V||s.D).map(x=>x||0))),v!=='o'),px=i=>n>1?i/(n-1)*100:50,py=m=>100-m/Y*100;EKD.set(id,{S,P,n,Y,v,gruppe,navn});
  return`<span class="epl${akse?' ekax':''}" data-ekd="${esc(id)}">${akse?Array.from({length:Math.round(Y/st)+1},(_,i)=>`<i class="gl" style="bottom:${i*st/Y*100}%"><em>${t(i*st)}</em></i>`).join(''):''}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${S.map(s=>ePar(takt?s.D.slice(0,-1):s.D,n,Y,v==='s').map(r=>{const c=r.length>1?curve(r):`M${r[0][0]-.6} ${r[0][1]}h1.2`;return`${S.length===1&&r.length>1?`<path class="fl" style="fill:${s.f}" d="${c}L${r.at(-1)[0]} 100L${r[0][0]} 100Z"/>`:''}<path style="stroke:${s.f}" d="${c}"/>`}).join('')+(takt&&s.V.at(-1)!==null&&s.V.at(-2)!==null?`<path class="naad" style="stroke:${s.f}" d="M${px(P.length-2)} ${py(s.V.at(-2))}L${px(P.length-1)} ${py(s.V.at(-1))}"/>`:'')).join('')}</svg></span>${fot?`<span class="epf${akse?' ekax':''}">${fot.map(x=>`<span>${esc(x)}</span>`).join('')}</span>`:''}`;
}
const eFot=P=>P.length<3?P.map(p=>p.l):[P[0].l,P[Math.floor((P.length-1)/2)].l,P.at(-1).l];
/* ---------- Kortene ---------- */
function mineGrafer(){
  const alle=toNavn(),G=store.grafer||[],her=page==='graf',par=her?'':parKort();for(const k of EKD.keys())if(k[0]==='k')EKD.delete(k);if(!G.length&&(her||!par)||!alle.length)return'';
  return`<section class="egm">${hdr('Your graphs','',her?'':'<button class="bt" data-do="gny">New graph</button>')}<div class="egk">${par}${G.map(g=>{
    const P=ePunkter(g.p,g.l),S=g.kl?[]:eSerier(g,P),stor=g.st==='m'||g.st==='l',en=g.kl?null:eEtt(g),id=esc(g.id);
    return`<div class="ekk${g.st?' st'+g.st:''}${en?' en':''}" data-egk="${id}" ${her&&eg?.id===g.id?'aria-current="true"':''}><button data-do="gapnel" data-id="${id}"><b class="el">${esc(g.navn)}</b><span class="m el">${g.kl?'All games':S.length?eUnder(g)+(en&&g.mk?', by tag':''):'The games are hidden'}</span>${g.kl?gfMini(g.kl,gfOkter('alt')):P.length<2||!S.length?'<span class="epl"></span>':eTegn('k'+g.id,S,P,{v:g.v,gruppe:g.p+g.l,akse:stor,fot:stor?eFot(P):null,naa:eNaaDel(g)})}</button>${en?`<button class="eki" data-do="gbytt" data-id="${id}" aria-haspopup="menu" aria-label="Change game, ${esc(en)}" title="Change game">${ico(en)}</button>`:''}<button class="bt ikon ekm" data-do="gmeny" data-id="${id}" aria-haspopup="menu" aria-label="More for ${esc(g.navn)}">${ic('ellipsis')}</button>${eSetning(g,S)}</div>`}).join('')}</div></section>`;
}
const eFinn=id=>(store.grafer||[]).find(g=>g.id===id);
// Et valg på kortet lagres med en gang, og gjelder også den åpne grafen.
function eEndre(id,o){if(venterPåFil())return;const g=eFinn(id);if(!g)return;const ny=eGyldig({...g,...o});if(o.n&&g.navn===eForslag(g))ny.navn=eForslag(ny);store.grafer=store.grafer.map(x=>x.id===id?ny:x);if(eg?.id===id)eg={...eg,...o,navn:ny.navn};save();draw()}
const eBytt=g=>{const nå=g.n[0],alle=toNavn();return[...Object.entries(EFOLG).map(([n,t])=>['repeat',t,()=>eEndre(g.id,{n:[n]}),{valgt:n===nå}]),null,...alle.slice(0,12).map(n=>[ico(n),vis(n),()=>eEndre(g.id,{n:[n]}),{valgt:n===nå}])]};
const eMeny=g=>[['maximize','Size',null,{under:[['','Small'],['m','Medium'],['l','Large']].map(([k,t])=>['',t,()=>eEndre(g.id,{st:k}),{valgt:(g.st||'')===k}])}],...(g.kl?[]:[['trophy','Line below',null,{under:[['','Who leads'],['n','New this week'],['0','None']].map(([k,t])=>['',t,()=>eEndre(g.id,{se:k}),{valgt:(g.se||'')===k}])}]]),...(!g.kl&&eEtt(g)?[['gamepad-2','Change game',null,{under:eBytt(g)}]]:[]),[g.kl?'arrow-right':'pencil',g.kl?'Open':'Edit graph',()=>EGDO.gapnel(g.id)],null,['trash-2','Delete',()=>EGDO.gslett(g.id),{fare:1}]];
document.addEventListener('contextmenu',e=>{const k=e.target.closest?.('[data-egk]'),g=k&&eFinn(k.dataset.egk);if(!g)return;e.preventDefault();e.stopImmediatePropagation();const r=k.getBoundingClientRect();ekPekBort();meny(eMeny(g),e.clientX||r.x+20,e.clientY||r.y+20)},true);
/* ---------- Samme dag i alle grafene ---------- */
let ekHer='';
const ekPekBort=()=>{if(!ekHer)return;ekHer='';document.querySelectorAll('.epl>.gzkl,.epl>.ekd').forEach(x=>x.remove());$('ekboks')?.remove()};
function ekPek(e,i,X,Y){
  const id=e.dataset.ekd,d=EKD.get(id);if(!d||!d.P.length)return ekPekBort();i=Math.max(0,Math.min(d.P.length-1,i));
  if(ekHer!==id+' '+i){
    ekPekBort();ekHer=id+' '+i;const L=[],sett=new Set;
    for(const q of document.querySelectorAll('.epl[data-ekd]')){
      const o=EKD.get(q.dataset.ekd);if(!o||o.gruppe!==d.gruppe||!o.P[i])continue;const x=o.n>1?i/(o.n-1)*100:50,l=document.createElement('i');l.className='gzkl';l.style.left=x+'%';q.append(l);
      for(const s of o.S){const m=s.D[i],h=(s.V||s.D)[i];if(h!==null&&h!==undefined){const p=document.createElement('i');p.className='ekd';p.style.cssText=`left:${x}%;top:${100-h/o.Y*100}%;--f:${s.f}`;q.append(p)}
        if(o.navn&&o.S.length>1&&q!==e)continue;const n=o.navn&&o.S.length===1?o.navn:s.navn,k=n+' '+o.v,en=k+' '+(s.hva||'');if(sett.has(en))continue;sett.add(en);L.push({k,n,ico:o.navn&&o.S.length===1&&!s.spill?'':s.ico,t:eVis(o.v,m??null),g:eFinn(q.dataset.ekd.slice(1))?.navn})}
    }
    // To grafer kan ha hver sin Others eller den samme merkelappen i to spill. Da sier raden hvilken graf den er fra.
    const R=L.map(x=>`<div class="ttr">${x.ico}<span class="el">${esc(x.g&&L.some(y=>y!==x&&y.k===x.k)?`${x.n}, ${x.g}`:x.n)}</span><b>${x.t}</b></div>`);
    const b=document.createElement('div');b.id='ekboks';b.className='meny';b.setAttribute('role','status');b.innerHTML=`<h6>${esc((d.navn&&d.S.length>1?d.navn+', ':'')+d.P[i].full)}</h6>${R.slice(0,12).join('')}${R.length>12?`<p class="m">and ${R.length-12} more</p>`:''}`;document.body.append(b);
  }
  const b=$('ekboks'),r=e.getBoundingClientRect(),x=X??r.left+(d.n>1?i/(d.n-1):.5)*r.width,y=Y??r.top+r.height/2;b.style.left=(x+18+b.offsetWidth>innerWidth-8?Math.max(8,x-18-b.offsetWidth):x+18)+'px';b.style.top=Math.max(8,Math.min(innerHeight-b.offsetHeight-8,y+14))+'px';
}
document.addEventListener('pointermove',e=>{const q=e.buttons?null:e.target.closest?.('.epl[data-ekd]')||e.target.closest?.('.edl')?.querySelector('.epl[data-ekd]');if(!q){if(ekHer&&!document.activeElement?.matches?.('[data-do=gapnel]:focus-visible,.edl:focus-visible'))ekPekBort();return}const d=EKD.get(q.dataset.ekd),r=q.getBoundingClientRect();if(d)ekPek(q,Math.round((e.clientX-r.left)/r.width*(d.n-1)),e.clientX,e.clientY)});
document.addEventListener('keydown',e=>{const q=(e.key==='ArrowLeft'||e.key==='ArrowRight')&&e.target.closest?.('.ekk>[data-do=gapnel],.edl')?.querySelector('.epl[data-ekd]');if(e.key==='Escape')ekPekBort();if(!q)return;e.preventDefault();const d=EKD.get(q.dataset.ekd),h=ekHer.lastIndexOf(' '),nå=ekHer.slice(0,h)===q.dataset.ekd?+ekHer.slice(h+1):d.P.length;ekPek(q,nå+(e.key==='ArrowLeft'?-1:1))});
document.addEventListener('focusout',ekPekBort);document.addEventListener('scroll',ekPekBort,true);addEventListener('hashchange',ekPekBort);document.documentElement.addEventListener('pointerleave',ekPekBort);
/* ---------- Delt i flere små, alle med samme høyde ---------- */
function eDelt(g,S,P){
  let R=[],n=P.length;const v=g.v,alt=S.find(s=>s.spill===ALLE),snitt=L=>{const T=L.filter(x=>x!==null);return T.length?add(T)/T.length:null},hent=Q=>eSerier(g,Q);
  if(g.de==='g')R=S.map(s=>({t:s.navn,ico:s.ico,S:[s],P,tall:s.sum}));
  const siste=P[0].a;
  // Alle ukene i perioden, én graf for hver ukedag.
  if(g.de==='u'){const dow=(dayAt(0).getDay()+6)%7,uker=Math.floor((siste-dow+6)/7);n=0;R=EDAG.map((t,d)=>{const Q=[];for(let w=uker;w>=0;w--){const k=dow-d+w*7;if(k<=siste&&k>=0)Q.push({a:k,b:k,l:fmt(dayAt(k),SH),full:w>1?`The week of ${fmt(dayAt(dow+w*7),SH)}`:w?'Last week':'This week'});else Q.push(null)}n=Math.max(n,Q.length);const ekte=Q.filter(Boolean),T=hent(ekte).map(s=>{let i=0;return{...s,D:Q.map(q=>q?s.D[i++]:null)}});return{t,S:T,P:Q.map(q=>q||{l:'',full:'Not tracked'}),snitt:1}})}
  if(g.de==='m'){const M=new Map;for(let k=siste;k>=0;k--){const d=dayAt(k),y=key(d).slice(0,7);M.has(y)||M.set(y,[]);M.get(y).push({a:k,b:k,dag:d.getDate()})}n=31;
    R=[...M].map(([y,Q])=>{const f=new Date(+y.slice(0,4),+y.slice(5)-1,1),T=hent(Q).map(s=>{const D=Array(31).fill(null);Q.forEach((q,i)=>{D[q.dag-1]=s.D[i]});return{...s,D}});return{t:fmt(f,{month:'long'}),S:T,P:Array.from({length:Q.at(-1).dag},(_,i)=>({l:String(i+1),full:`Day ${i+1}`})),fot:['1','16','31']}})}
  // Tallet øverst: snittet av ukedagen, ellers summen. Session length er snittet av øktene, ikke av dagene. Er alle spillene samlet med, er det tallet for dem.
  for(const r of R)if(r.tall===undefined){const L=alt?r.S.filter(s=>s.spill===ALLE):r.S,D=L.flatMap(s=>s.D);r.tall=v==='s'?L.length===1?L[0].sum:null:r.snitt?add(L.map(s=>snitt(s.D)||0)):add(D.map(x=>x||0))}
  const naa=g.de==='g'&&eNaaDel(g),topp=Math.max(0,...R.flatMap(r=>r.S.flatMap(s=>[...s.D,naa?naaVist(s.D.at(-1),naa):0].map(x=>x||0)))),mest=Math.max(...R.map(r=>r.tall||0));
  const tall=m=>m===null?'':v==='o'?nf(m,m%1?1:0):m>=1?dur(m):'–';
  return`<div class="edt">${R.map((r,i)=>`<div class="edl" tabindex="0" role="img" aria-label="${esc(`${r.t}, ${tall(r.tall)}`)}"><span class="edh">${r.ico||''}<b class="el">${esc(r.t)}</b><span class="${r.tall===mest&&mest>=1&&R.length>1?'emst':'m'}"${r.snitt&&v!=='s'?' data-tip="Average"':''}>${tall(r.tall)}</span></span>${eTegn('d'+i,r.S,r.P,{n,topp,v,gruppe:'delt',akse:true,fot:r.fot||eFot(r.P.filter(p=>p.l)),navn:g.de==='g'?'':r.t,naa})}</div>`).join('')}</div>`;
}
/* ---------- Brikkene med spillene, og Others ---------- */
function eBrikker(g){
  const alle=toNavn(),fins=hvFinnes(),A=(g.an||[]).filter(fins),B=(id,navn,iko,ekstra='')=>`<span class="bt egp" data-egd="${esc(id)}" ${id===EREST?'':'draggable="true"'}><button data-do="gfarger" data-id="${esc(id)}" aria-haspopup="true">${iko}<span class="el">${esc(navn)}</span>${ekstra}</button><button class="egx" data-do="gbort" data-id="${esc(id)}" aria-label="Remove ${esc(navn)}">${ic('plus')}</button></span>`;
  return g.n.map(id=>{const n=eSpill(id,alle,fins);return B(id,eNavn(n||id),n?eIko(n):'',has(EFOLG,id)?`<span class="m egf">${EFOLG[id]}</span>${ic('repeat')}`:'')}).join('')+(A.length?B(EREST,'Others',eAnIko(A)):'');
}
const eTilRest=(...L)=>{const T=L.filter(x=>x!==EREST).map(x=>eSpill(x)).filter(n=>n&&n!==ALLE&&!hvType(n));if(!T.length)return;eg.an=[...new Set([...(eg.an||[]),...T])];eg.n=eg.n.filter(x=>!L.includes(x)&&!T.includes(x));draw()};
let egDrar='';
const egRydd=()=>{document.querySelectorAll('.egp.mot').forEach(x=>x.classList.remove('mot'))},egMaal=e=>{const m=egDrar&&e.target.closest?.('.egp');return m&&m.dataset.egd!==egDrar&&m.dataset.egd!==ALLE&&!hvType(m.dataset.egd)?m:null};
document.addEventListener('dragstart',e=>{const k=e.target.closest?.('[data-egd]');if(!k)return;if(k.dataset.egd===ALLE||hvType(k.dataset.egd))return e.preventDefault();egDrar=k.dataset.egd;drar='graf';tip.hidden=true;tittBort();e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','')});
document.addEventListener('dragover',e=>{if(!egDrar)return;const m=egMaal(e);if(!m?.classList.contains('mot'))egRydd();if(!m)return;e.preventDefault();m.classList.add('mot')});
document.addEventListener('drop',e=>{const m=egMaal(e);if(!m)return;e.preventDefault();const a=egDrar;egDrar=drar='';egRydd();eTilRest(m.dataset.egd,a)});
document.addEventListener('dragend',()=>{if(egDrar){egDrar=drar='';egRydd()}});
const eDelRest=n=>{const ut=n?[n]:eg.an;eg.n=[...new Set([...eg.n,...ut])].slice(0,EMAKS);eg.an=(eg.an||[]).filter(x=>!eg.n.includes(x));if(!eg.an.length)delete eg.an;draw()};
document.addEventListener('contextmenu',e=>{const k=e.target.closest?.('[data-egd]');if(!k)return;e.preventDefault();e.stopImmediatePropagation();const id=k.dataset.egd;tittBort();if(id===EREST)eDelRest();else meny([['sliders','Colour',()=>eFargeboks(id)],...(id===ALLE||hvType(id)?[]:[['layers','Put in Others',()=>eTilRest(id)]]),['x','Remove',()=>EGDO.gbort(id)]],e.clientX||k.getBoundingClientRect().x,e.clientY||k.getBoundingClientRect().bottom)},true);
/* ---------- Fargene i bildet av spillet ---------- */
const eHex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''),eLys=c=>add(c.map((v,q)=>(v/255)**2.2*[.21,.72,.07][q]));
// Verken så lyse at de blir borte på hvitt, eller så mørke at de blir borte i mørk drakt.
const eSynlig=c=>{c=[...c];for(let i=0;i<60&&eLys(c)>.42;i++)c=c.map(v=>v*.96);for(let i=0;i<60&&eLys(c)<.09;i++)c=c.map(v=>v+(255-v)*.05+2);return c};
function eFraBilde(img){
  try{const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=64;c.height=32;g.drawImage(img,0,0,64,32);const D=g.getImageData(0,0,64,32).data,B=new Map;
    for(let j=0;j<D.length;j+=4){if(D[j+3]<200)continue;const p=[D[j],D[j+1],D[j+2]],k=p.map(v=>v>>5).join(),b=B.get(k)||{w:0,s:[0,0,0]},w=(Math.max(...p)-Math.min(...p))/255+.04;b.w+=w;p.forEach((v,q)=>{b.s[q]+=v*w});B.set(k,b)}
    const L=[...B.values()].sort((a,b)=>b.w-a.w).map(b=>eSynlig(b.s.map(v=>v/b.w))),U=[];for(const a of[75,45,24])for(const x of L)if(U.length<5&&!U.some(u=>Math.hypot(...u.map((v,q)=>v-x[q]))<a))U.push(x);return U.map(eHex)}catch{return[]}
}
function eFargeInnhold(id){
  const n=id===EREST?null:eSpill(id);if(id===EREST)return`<h6>Others</h6>${(eg.an||[]).map(x=>`<div class="ttr">${ico(x)}<span class="el">${esc(vis(x))}</span><button class="bt" data-do="gtaut" data-id="${esc(x)}">Take out</button></div>`).join('')}`;
  let b='',L=[];if(n&&n!==ALLE&&!hvType(n)&&catOf(n)==='Spill'){const x=medNavn(n);VIST.set(x.id,x);const s=spillBilde(x);L=s?eFraBilde(s):[];if(!L.length){const[i]=motiv(n,spillSti(x));L=i?eFraBilde(i):[]}b=`<span class="pekb-b" style="--t:${spillTone(x)}" data-pic="${esc(x.id)}">${storIko(x)}</span>`}
  const fra=L.length;for(const c of['#8a63e8','#1fa8a0','#e0609a','#3f7df6','#f0982c'])if(L.length<5)L.push(c);const valgt=eg.f&&has(eg.f,id)?eg.f[id]:'';
  return`${b}<div class="efb"><h6>${fra?'Colours from the picture':'Colours'}</h6><div class="efr" role="group" aria-label="Colour of ${esc(eNavn(n))}">${[...new Set([...(valgt&&!L.includes(valgt)?[valgt]:[]),...L])].slice(0,5).map(c=>`<button data-do="gfarge" data-id="${esc(id+'|'+c)}" style="background:${c}" aria-pressed="${c===valgt}" aria-label="${c}"></button>`).join('')}</div><div class="efk"><button class="bt" data-do="gfarge" data-id="${esc(id)}|" aria-pressed="${!valgt}">Automatic</button>${n===ALLE||hvType(n)?'':`<button class="bt" data-do="grest" data-id="${esc(id)}">Put in Others</button>`}</div></div>`;
}
function eFargeboks(id,igjen=8){
  const b=[...document.querySelectorAll('.egp')].find(x=>x.dataset.egd===id);if(!b)return;const k='farge'+id,før=$('titt')?.querySelector('.pekb-b>img');tip.hidden=true;tittVis(b,k,eFargeInnhold(id),true);const t=$('titt');t.classList.add('egfb');pekBilde(t);if(igjen===8)t.querySelector('.efr button,.ttr .bt')?.focus();
  // Bildet leses fra disken, så fargene kommer når det er klart.
  if(!før&&igjen&&t.querySelector('.pekb-b')&&!t.querySelector('.pekb-b>img'))setTimeout(()=>{if(tittVed===k&&!t.hidden&&t.querySelector('.pekb-b>img'))eFargeboks(id,0);else if(tittVed===k&&!t.hidden)eVent(k,id,t,igjen-1)},300);
}
const eVent=(k,id,t,i)=>{if(i)setTimeout(()=>{if(tittVed!==k||t.hidden)return;if(t.querySelector('.pekb-b>img'))eFargeboks(id,0);else eVent(k,id,t,i-1)},300)};
Object.assign(EGDO,{
  gmeny:id=>{const g=eFinn(id),r=trykket.getBoundingClientRect();if(g)meny(eMeny(g),r.right-220,r.bottom+6)},gbytt:id=>{const g=eFinn(id),r=trykket.getBoundingClientRect();if(g)meny(eBytt(g),r.left,r.bottom+6)},
  gfarger:id=>{if(tittVed==='farge'+id&&tittFast)tittBort();else eFargeboks(id)},gfarge:s=>{const i=s.lastIndexOf('|'),id=s.slice(0,i),c=s.slice(i+1);eg.f={...eg.f};if(c)eg.f[id]=c;else delete eg.f[id];tittBort();draw();[...document.querySelectorAll('.egp')].find(x=>x.dataset.egd===id)?.firstElementChild.focus()},
  grest:id=>{tittBort();eTilRest(id)},gtaut:n=>{tittBort();eDelRest(n)}
});
