/* Småting på Overview og i Settings: stopp på kartet i dagen din, dagene rundt plassen i måneden, og at alt er lagret. Settes inn foran start.js av build.py. */
/* ---------- Stopp på kartet ---------- */
// Stoppene i Across Norway musa nådde den dagen: [tid, navn]. Timen er kjent og minuttet regnes ut, som om musa gikk jevnt gjennom timen.
function dmStopp(k){
  const d=key(dayAt(k)),M=store.days[d]?.mt;if(!M||!nMus(d))return[];let før=0;for(const x of Object.keys(store.days))if(x<d)før+=nMus(x);
  // Timene er de samme meterne som dagen. Er en time borte, er resten likevel i forhold.
  const sum=add(Object.values(M).map(v=>v>0?v:0)),dag=nMus(d);if(!(sum>0))return[];const R=[];let m=før;
  for(let h=0;h<24;h++){const x=(M[h]>0?M[h]:0)/sum*dag;if(!x)continue;const r=reise(m),t0=r.tur*TUR;for(const[n,km]of r.P){const p=t0+km*10;if(km>0&&p>m+1e-6&&p<=m+x+1e-6)R.push([+dayAt(k)+(h+(p-m)/x)*36e5,n])}m+=x}
  return R.filter(([t])=>t<=Date.now());
}
/* ---------- Dagens plass i måneden ---------- */
// Teksten på plassen er en knapp, og viser dagene i måneden etter tid. Trykk på en dag for å se den.
const dmPlass=(f,k,p)=>`<button class="dmp" data-do="dmplass" data-id="${f}|${k}" aria-haspopup="dialog">${plassTekst(p)}</button>`;
function dmVindu(id){
  const[f,q]=id.split('|'),k=+q,P=dagPlass(f,k);if(!P)return;const hva={'':'On the PC','c:Spill':'Games','c:AI':'AI'}[f]||'On the PC',mx=P.L[0][1],r=m=>1+P.L.filter(x=>Math.round(x[1])>Math.round(m)).length;
  box(plassTekst(P.p),`<p class="m">${hva}, ${fmt(dayAt(k),{month:'long',year:'numeric'})}${k?'':'. Today counts with what it has so far'}</p><div class="dml">${P.L.map(([b,m])=>`<button data-do="dmdag" data-id="${key(dayAt(b))}" ${b===k?'aria-current="true"':''}><em>${r(m)}</em><span>${b?fmt(dayAt(b),{weekday:'long',day:'numeric'}):'Today'}</span>${bar(m/mx*100)}<b>${dur(m)}</b></button>`).join('')}</div>`);
  $('dlg').querySelector('[aria-current]')?.scrollIntoView({block:'center'});
}
/* ---------- At alt er lagret ---------- */
let lagreFeil=false;
function dmLagret(){
  if(!own||!loaded)return'';const L=(i,t,u,feil,k='')=>`<div class="${feil?'feil':''}"><i>${ic(i)}</i><span><b>${t}</b><span class="m">${u}</span></span>${k}</div>`,d=store.diskkopi,k=kopiert&&near(-until(kopiert)).toLowerCase();
  return`<section class="dmg">${lagreFeil?L('triangle-alert','Not saved yet','The file is locked or the disk is full. MAYA keeps trying',true):L('check','Your time is saved',lastSave?`Last at ${klok(lastSave)}, on this PC`:'On this PC')}${diskFeil&&d?L('triangle-alert',`Couldn’t copy to ${esc(erDisk(d)?d:stedNavn(d))}`,esc(diskFeil),true):kopiFeil?L('triangle-alert','No copy yet today',`${esc(kopiFeil[0].toUpperCase()+kopiFeil.slice(1).replace(/\.$/,''))}. MAYA tries again within the hour`,true):L('copy',k?`Last copy ${k}`:'A copy is made every day',d?store.diskkopiT?`On this PC and ${erDisk(d)?'on':'in'} ${esc(erDisk(d)?d:stedNavn(d))}`:`On this PC. The first ${erDisk(d)?'on':'in'} ${esc(erDisk(d)?d:stedNavn(d))} is on its way`:'On this PC')}${newV?L('download',`MAYA ${esc(newV)} is ready`,`You have ${esc(own.version)}`,false,'<button class="bt" data-do="update">Update</button>'):L('sparkles',`MAYA ${esc(own.version)}`,'New versions come by themselves')}</section>`;
}
const DMDO={dmplass:dmVindu,dmdag:k=>{$('dlg').close();dagV=until(k)===0?'':k;dagNull();draw()}};
