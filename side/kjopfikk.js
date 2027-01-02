/* Spending: hva et kjøp ble til (ti-kjopfikk A, valgt av Mathias 2.1.2027). Trekkene MAYA har lest i opptakene, fra dagen du kjøpte til neste påfyll, høyst 14 dager. Settes inn foran start.js av build.py. */
// MAYA vet ikke hvilke krystaller som ble brukt, så det står bare hva som kom etter. Et kjøp har en dag og ikke et klokkeslett, så dagen du kjøpte er med, og dagen for neste påfyll hører til det.
const KJFMAKS=14,KJFVIS=5;let kjfAlle=false;
// De første karakterene får alle gratis. Spillet sier når du fikk dem, men ikke at de ikke ble trukket.
const KJFGRATIS=new Set(['Traveler','Lumine','Aether','Amber','Kaeya','Lisa','Barbara','Noelle','Xiangling','Trailblazer','March 7th','Dan Heng','Asta','Herta','Natasha','Qingque'].map(n=>n.toLowerCase().replace(/[^a-z0-9]/g,'')));
const kjfDato=d=>fmt(from(d),{day:'numeric',month:'long',...medAar(from(d))}),kjfDager=(a,b)=>until(b)-until(a)+1,kjfOpptak=id=>!!OQL?.some(o=>o.id===id);
const kjfSlutt=x=>[pluss(x.d,KJFMAKS),...pzP().kj.filter(y=>y.t==='topp'&&y.d>x.d&&gsSamme(y.n,x.n)).map(y=>y.d)].sort()[0];
// Hvem du fikk i disse dagene, den første først: [{navn, t: det som står under, dag, e: lesingen}]. Tre ting sier det: listen over trekk, dagen spillet sier du fikk karakteren, og en Constellation eller Eidolon som gikk opp mellom to lesinger.
function kjfHvem(x,slutt){
  const inne=d=>d>=x.d&&d<slutt,L=geL.filter(e=>gsSamme(e.spill,x.n)),M=new Map,ut=[],trukket=new Set;
  // Den samme raden i listen kan være lest i flere opptak. Da gjelder et opptak som fortsatt finnes.
  for(const e of L)if(e.type==='kast'&&inne(e.d.dag)){const k=geHvem(e)+'|'+e.d.dag+'|'+(e.d.kl||''),f=M.get(k);if(!f||!kjfOpptak(f.id)&&kjfOpptak(e.id))M.set(k,e)}
  for(const e of M.values()){
    const h=geHvem(e),naar=e.d.dag+(e.d.kl||''),foer=L.some(y=>geHvem(y)===h&&(y.type==='kast'?y.d.dag+(y.d.kl||'')<naar:y.type==='fikk'&&pzErDag(y.d.dag)?y.d.dag<e.d.dag:y.type!=='samling'&&key(y.kl)<e.d.dag));trukket.add(h);ut.push({navn:e.k,t:foer?'Another copy':'New character',dag:e.d.dag,naar,e});
  }
  for(const e of L)if(e.type==='fikk'&&pzErDag(e.d.dag)&&inne(e.d.dag)&&!KJFGRATIS.has(geHvem(e))){const h=geHvem(e),f=ut.find(y=>geHvem(y.e)===h);if(!f)ut.push({navn:e.k,t:'New character',dag:e.d.dag,naar:e.d.dag,e});else if(f.e.type==='fikk'&&!kjfOpptak(f.e.id)&&kjfOpptak(e.id))f.e=e}
  // Begge lesingene må være fra disse dagene. Er den forrige eldre, kan kopien være fra før kjøpet.
  const C=new Map;for(const e of L)if(e.type==='constellation'&&Number.isInteger(e.d.v)&&inne(key(e.kl))&&!trukket.has(geHvem(e))){const h=geHvem(e);(C.get(h)||C.set(h,[]).get(h)).push(e)}
  for(const S of C.values()){S.sort((a,b)=>a.kl-b.kl);for(let i=1;i<S.length;i++)if(S[i].d.v>S[i-1].d.v)ut.push({navn:S[i].k,t:`${SVSPILL.test(S[i].spill)?'Eidolon':'Constellation'} ${S[i].d.v}`,dag:key(S[i].kl),naar:key(S[i].kl)+klok(S[i].kl),e:S[i]})}
  return ut.sort((a,b)=>a.naar<b.naar?-1:a.naar>b.naar?1:0);
}
// Antall trekk er det samme som står på opptakene i Clips. Er tallet ukjent i ett av dem, eller er noe trukket en dag uten tall, står det ikke noe antall.
function kjfAntall(x,slutt,R){
  const S=(OQL||[]).filter(o=>o.type==='okt'&&gsSamme(o.n,x.n)&&key(o.s)>=x.d&&key(o.s)<slutt&&Number.isInteger(clLest[o.id]?.p));if(!S.length||S.some(o=>!clLest[o.id].p))return'';
  const D=new Set(S.map(o=>key(o.s)));if(R.some(r=>r.e.type==='kast'&&!D.has(r.dag)))return'';return`${fl(add(S.map(o=>clLest[o.id].p)),'pull')} in ${fl(kjfDager(x.d,[...D,...R.map(r=>r.dag)].sort().at(-1)),'day')}`;
}
// Dagene et månedskort eller et pass varte, [fra, til]. Kort kjøpt på forhånd legges etter hverandre, som i pzKort. Passet slutter den dagen spillet eller du har sagt. Er den ukjent, står det ingenting.
function kjfVarte(x){
  if(x.t==='kort'){let s='';for(const y of pzP().kj.filter(y=>y.t==='kort'&&y.n===x.n&&y.p===x.p).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)){const a=s&&s>=y.d?pluss(s,1):y.d;s=pluss(a,29);if(y.id===x.id)return[a,s]}}
  if(x.t==='pass'){const i=x.id.split('|'),E=[...(i[1]==='pass'?[i[2]]:[]),...passer().filter(p=>gsSamme(p.n,x.n)).map(p=>p.slutt)].filter(d=>pzErDag(d)&&d>=x.d&&x.d>pluss(d,-42)).sort();if(E.length)return[x.d,E[0]]}
  return null;
}
function kjfInnhold(x){
  if(nSkjult()(x.n)||skjultSpill(x.n))return'';const hode=(a,b)=>`<div class="kjfh"><h3>${a}</h3>${b?`<span class="m">${b}</span>`:''}</div>`,V=kjfVarte(x);if(V)return hode(`${kjfDato(V[0])} to ${kjfDato(V[1])}`,fl(kjfDager(...V),'day'));
  if(x.t!=='topp'||!own||demo)return'';const slutt=kjfSlutt(x),R=kjfHvem(x,slutt),n=kjfAntall(x,slutt,R);if(!R.length&&!n)return'';const vis=kjfAlle||R.length<=KJFVIS?R:R.slice(0,KJFVIS);
  return hode('Pulls after this',n)+(R.length?`<ul class="kjfl">${vis.map(r=>{const id=evlKar(x.n,r.navn),s=Number.isFinite(r.e.t)&&kjfOpptak(r.e.id);return`<li>${evlFj({navn:r.navn,id:id&&svB[id]?id:''},SVLAG)}<div><b>${esc(r.navn)}</b><span class="m">${r.t}, ${kjfDato(r.dag)}</span></div>${s?`<button type="button" class="bt" data-do="kjfse" data-id="${esc(r.e.id)}|${Math.round(r.e.t*10)/10}" aria-label="Watch ${esc(r.navn)} in the recording">${ic('play')}Watch</button>`:''}</li>`}).join('')}</ul>`:'')+(vis.length<R.length?`<button type="button" class="bt kjfa" data-do="kjfalle">Show all ${R.length}</button>`:'');
}
function kjfTegn(id){
  const x=pzP().kj.find(x=>x.id===id);if(!x)return;const d=$('dlg'),gml=d.open&&$('kjf')?.dataset.id===id?document.activeElement?.dataset:null,g=gml&&[gml.do,gml.id];
  const h=`<div class="kjf" id="kjf" data-id="${esc(id)}"><header>${ico(x.n)}<div><h2>${esc(x.p)}</h2><span class="m">${esc(vis(x.n))}, ${kjfDato(x.d)}</span></div><strong>${pzKr(x.b)}</strong></header>${kjfInnhold(x)}<div class="end"><button type="button" class="bt" data-do="kjfrett" data-id="${esc(id)}" autofocus>${ic('pencil')}Change</button><button type="button" class="bt" data-do="close">Close</button></div>${kryss}</div>`;
  if(gml&&d.kjfH===h)return;d.innerHTML=d.kjfH=h;if(!d.open)d.showModal();else if(g?.[0])[...d.querySelectorAll('[data-do]')].find(b=>b.dataset.do===g[0]&&b.dataset.id===g[1])?.focus({preventScroll:true});
}
// Det som er lest før, vises med en gang. Det nye hentes imens, og boksen tegnes bare på nytt når noe er endret.
function kjfVis(id){
  const x=pzP().kj.find(x=>x.id===id);if(!x)return;kjfAlle=false;kjfTegn(id);if(!own||demo||x.t!=='topp')return;
  const igjen=()=>{if($('dlg').open&&$('kjf')?.dataset.id===id)kjfTegn(id)};if(!svTekst||alderNaa(svSist)>6e4)svLes().then(igjen,igjen);if(!OQL)oqLes().then(igjen,igjen);
}
// pzendre er trykket på et kjøp, både i listene og i grafen for spillet.
Object.assign(PZDO,{/* Et dobbelttrykk på Delete skal ikke åpne kjøpet som glir opp under. */pzendre:id=>{if(Date.now()-pzSlettT>=600)kjfVis(id)},kjfrett:pzEndre,kjfalle:()=>{kjfAlle=true;const id=$('kjf').dataset.id;kjfTegn(id);$('dlg').querySelectorAll('.kjfl li')[KJFVIS]?.querySelector('button')?.focus({preventScroll:true})},kjfse:k=>{$('dlg').close();DO.oqfra(k)}});
