/* Screenshots som en kalender: måneden med bildene i dagene. Settes inn foran start.js av build.py. */
// sbkV er visningen: '' (Grid), '1' (Calendar) eller 'mo' (Moments, i skjermmoment.js), sbkM måneden ('' er den nyeste med bilder), og sbkD dagen som er åpen.
let sbkV='',sbkM='',sbkD='';try{const v=localStorage.getItem('altmulig-sbkal');if(v==='1'||v==='mo')sbkV=v}catch{}
const sbkVelger=na=>`<div class="ss" role="group" aria-label="Show">${[['','Grid'],['1','Calendar'],...(MO.size?[['mo','Moments']]:[])].map(([k,n])=>`<button data-do="sbkvis" data-id="${k}" aria-pressed="${na===k}">${n}</button>`).join('')}</div>`;
// Månedene det finnes bilder fra, eldst først. Pilene hopper over dem uten.
const sbkMnd=()=>[...new Set(SBV.map(x=>mkey(x.t)))].sort();
// Er måneden uten bilder, for eksempel fordi du valgte et annet spill, vises den nærmeste før den.
const sbkNaa=M=>M.includes(sbkM)?sbkM:sbkM&&M.findLast(m=>m<sbkM)||(sbkM?M[0]:M.at(-1));
function sbkSide(){
  const M=sbkMnd(),m=sbkNaa(M),nå=key(Date.now()),D=new Map;for(const x of SBV)if(mkey(x.t)===m){const k=key(x.t);D.has(k)||D.set(k,[]);D.get(k).push(x)}if(!D.has(sbkD))sbkD='';
  const a=mandag(+from(m+'-01')),siste=pluss(mndFlytt(m,1)+'-01',-1),N=Math.ceil((until(siste)-until(a)+1)/7)*7,i=M.indexOf(m),sum=add([...D.values()].map(L=>L.length));
  const pil=(d,t,av)=>`<button class="bt" data-do="sbkbla" data-id="${d}" aria-label="${t}" ${av?'aria-disabled="true"':''}>${ic('chevron-down')}</button>`;
  // Et bilde du har satt hjerte på, står foran det nyeste.
  const rute=k=>{if(!k.startsWith(m))return'<div class="ute"></div>';const L=D.get(k),t=+k.slice(8);if(!L)return`<div class="${k>nå?'kom':''}"${k===nå?' aria-current="date"':''}>${t}</div>`;const x=L.find(x=>x.f)||L[0];
    return`<button class="sbk" data-do="sbkdag" data-id="${k}" data-sb="${x.id}" ${L.length>1?`aria-expanded="${k===sbkD}"`:''} aria-label="${fmt(from(k),{weekday:'long',day:'numeric',month:'long'})}, ${fl(L.length,'picture')} from ${esc(sbkSpill(L))}"><i>${ic(x.sky?'globe':'image')}</i><span class="skd">${t}</span>${L.length>1?`<span class="sbnr">${ic('image')}${nf(L.length)}</span>`:''}</button>`};
  const dager=Array.from({length:N},(_,j)=>pluss(a,j)),etter=sbkD?Math.floor(dager.indexOf(sbkD)/7)*7+6:-1;
  return`<section class="skm">${hdr(mnavn(m,{month:'long',year:'numeric'}),`${fl(sum,'picture')} on ${fl(D.size,'day')}`,`<div class="pil">${pil(-1,'Earlier month',i<1)}${pil(1,'Later month',i>=M.length-1)}</div>`)}<div class="mdu" aria-hidden="true">${WD.map(d=>`<span>${d}</span>`).join('')}</div><div class="skr">${dager.map((k,j)=>rute(k)+(j===etter?sbkPanel(D.get(sbkD)):'')).join('')}</div></section>`;
}
const sbkSpill=L=>{const S=[...new Set(L.map(x=>x.n))];return S.length>2?`${S[0]} and ${S.length-1} more games`:S.join(' and ')};
// Bildene fra dagen, i rekkefølgen de ble tatt, rett under uka.
const sbkPanel=L=>{const R=sbSerier([...L].reverse()),alle=sbAlle.has('k'+sbkD)||R.length<=20;
  return`<div class="sbp" id="sbkp2"><div><b>${fmt(from(sbkD),{weekday:'long',day:'numeric',month:'long'}).replace(',','')}</b><span class="m el">${fl(L.length,'picture')} from ${esc(sbkSpill(L))}</span><button class="bt" data-do="sbkdag" data-id="${sbkD}">Close</button></div><div class="sbpg">${(alle?R:R.slice(0,20)).map(r=>sbRute(r,{klokke:true})).join('')}</div>${alle?'':`<button class="bt" data-do="sballe" data-id="k${sbkD}">Show all ${nf(L.length)}</button>`}</div>`};
const SBKDO={sbkvis:k=>{sbkV=k;sbkM=sbkD='';sbBunke='';bsHusk('sbkal',k);draw()},
  sbkbla:d=>{const M=sbkMnd(),m=M[M.indexOf(sbkNaa(M))+ +d];if(!m)return;sbkM=m;sbkD='';draw()},
  sbkdag:k=>{const L=SBV.filter(x=>key(x.t)===k);if(L.length===1)return GDO.sbapne(L[0].id);sbkD=sbkD===k?'':k;draw();$('sbkp2')?.scrollIntoView({block:'nearest'})}};
