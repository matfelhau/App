/* Les av kurvene i Your PC now, og de lukkede delene på Overview. Settes inn foran start.js av build.py. */
// Pekeren på én kurve viser tallet på alle tre for det samme øyeblikket. pcLesF er hvor langt bort på kurven, eller -1.
let pcLesF=-1;
const pcPunkt=(P,f)=>P.reduce((a,b)=>Math.abs(b[0]-f*100)<Math.abs(a[0]-f*100)?b:a);
function pcLes(f){
  document.querySelectorAll('.pcb .pcs').forEach(e=>e.remove());const u=document.querySelector('.pcb .t p');if(u&&u.dataset.for!==undefined){u.textContent=u.dataset.for;delete u.dataset.for}
  pcLesF=f;if(f<0||!PCL.length)return;
  const K=[...document.querySelectorAll('.pcb .lv[data-pcl]')].map(e=>[e,pcKurve(+e.dataset.pcl)]).filter(x=>x[1].length>2);if(!K.length)return;
  const x=pcPunkt(K[0][1],f)[0];for(const[e,P]of K){const p=pcPunkt(P,x/100),s=e.querySelector('.sp'),d=document.createElement('span');d.className='pcs'+(p[0]<14?' v':p[0]>86?' h':'');d.style.left=p[0]+'%';d.innerHTML=`<b>${Math.round(p[1])}%</b>`;s.parentElement.append(d)}
  if(u){u.dataset.for=u.textContent;const m=Math.round((100-x)/100*19)/2;u.textContent=m?`At ${klok(PCL.at(-1)[0]-m*6e4)}`:'Now'}
}
document.addEventListener('pointermove',e=>{const l=e.target.closest?.('.pcb .lv[data-pcl]');if(!l){if(pcLesF>=0)pcLes(-1);return}const r=l.getBoundingClientRect();pcLes(Math.max(0,Math.min(1,(e.clientX-r.x)/r.width)))});
document.documentElement.addEventListener('pointerleave',()=>pcLesF>=0&&pcLes(-1));
/* ---------- Lukk en del ---------- */
// store.fold er delene som er lukket til én linje. Bare de som går over hele bredden, og som ikke er tallene eller feltet øverst.
const FOLDES=['pc','spill','ko','snart','nye'],foldet=id=>Array.isArray(store.fold)&&store.fold.includes(id);
const foldLinje={
  pc:()=>[...(perf?[['Processor',perf.c+'%'],...(perf.g===null?[]:[['Graphics card',perf.g+'%']]),['Memory',perf.r+'%']]:[]),...(info?.disks?.[0]?[['Disk '+info.disks[0][0],`${nf(info.disks[0][1])} GB free`]]:[])],
  spill:()=>(BIB.length?radSpill():[]).map(r=>[r.x.n,'']),ko:()=>koRad().map(x=>[x.n,'']),
  snart:()=>(milepaeler()||[]).filter(x=>x.dager!==null).slice(0,2).map(x=>[x.T,'']),nye:()=>(L=>L.length?[[fl(L.length,'game'),'']]:[])(nyeSpill())};
const foldKnapp=(id,lukket)=>`<button class="bt ikon fok" data-do="delfold" data-id="${id}" aria-expanded="${!lukket}" aria-label="${lukket?'Open':'Fold'} ${ODELER[id][0]}" title="${lukket?'Open':'Fold to one line'}">${ic('chevron-down')}</button>`;
function medFold(id,h){
  if(!FOLDES.includes(id)||!h)return h;
  if(foldet(id))return`<section class="lukd"><h2>${ODELER[id][0]}</h2><p class="el">${foldLinje[id]().map(([a,b])=>`<span>${esc(a)}${b?` <b>${esc(b)}</b>`:''}</span>`).join('')}</p>${foldKnapp(id,true)}</section>`;
  const d=document.createElement('div');d.innerHTML=h;const t=d.querySelector('.t');if(!t)return h;let c=t.querySelector(':scope>.ctl');if(!c){c=document.createElement('div');c.className='ctl';c.append(...[...t.children].slice(1));t.append(c)}c.insertAdjacentHTML('afterbegin',foldKnapp(id,false));return d.innerHTML;
}
const FODO={delfold:id=>{store.fold=foldet(id)?store.fold.filter(x=>x!==id):[...(Array.isArray(store.fold)?store.fold:[]),id];if(!store.fold.length)delete store.fold;if(loaded)save();draw();document.querySelector(`[data-do=delfold][data-id="${id}"]`)?.focus({preventScroll:true})}};
