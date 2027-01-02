/* Gacha: hvor mange trekk hver ny karakter tok, som søyler (ga-trekkbok A, valgt av Mathias 2.1.2027). Settes inn foran gachatrukket.js av build.py. */
// Sidene i spillets egen liste over trekk, slik leseren gir dem: {type:'trekkside', k: bannertypen slik den står i spillet, d:{side, per, rader, slutt}}.
// rader er [navn, stjerner, slag, dag, klokkeslett] med det nyeste først, og null for en rad som ikke ble lest. per er hvor mange rader en full side har, og slutt sier at det er den siste siden.
// Våpen, vanlig og begrenset er hver sin k, og telles hver for seg.
const gtbRad=r=>Array.isArray(r)&&typeof r[0]==='string'&&r[0]&&Number.isInteger(r[1])&&r[1]>=2&&r[1]<=6&&pzErDag(r[3])&&/^\d\d:\d\d(:\d\d)?$/.test(r[4]),gtbGyldig=e=>Number.isInteger(e.d.side)&&e.d.side>0&&Number.isInteger(e.d.per)&&e.d.per>0&&Array.isArray(e.d.rader)&&e.d.rader.length>0&&e.d.rader.length<=e.d.per;
// Ut: [{spill, navn, slag, dag, kl, antall eller null, e}] for hver femstjerne. Antallet står bare når hvert eneste trekk tilbake til den forrige er lest, i det samme opptaket.
function gtbTell(L){
  const G=new Map,M=new Map;for(const e of L)if(e.type==='trekkside'&&gtbGyldig(e)){const k=JSON.stringify([e.id,e.spill,e.k]);(G.get(k)||G.set(k,[]).get(k)).push(e)}
  for(const E of G.values()){
    // Er den samme siden sett med ulikt innhold, kom det nye trekk imens, eller noe ble lest feil. Da kan ikke sidene legges etter hverandre.
    const S=new Map;let ulik=false;for(const e of E.sort((a,b)=>a.kl-b.kl)){const f=S.get(e.d.side);if(f&&JSON.stringify(f.d.rader)!==JSON.stringify(e.d.rader)){if([f,e].every(x=>x.d.rader.every(gtbRad)))ulik=true;else if(e.d.rader.filter(gtbRad).length<f.d.rader.filter(gtbRad).length)continue}S.set(e.d.side,e)}
    let n=0,nå=null,forrige='',sist=0;const inn=(x,antall)=>{const k=JSON.stringify([x.spill,gkLik(x.navn),x.dag,x.kl]),f=M.get(k);if(!f)M.set(k,{...x,antall});else if(f.uenig||antall===null)return;else if(f.antall===null)f.antall=antall;else if(f.antall!==antall){f.antall=null;f.uenig=1}},ferdig=a=>{if(nå)inn(nå,ulik?null:a);nå=null};
    for(const[side,e]of[...S].sort((a,b)=>a[0]-b[0])){
      if(side!==sist+1)ferdig(null);sist=side;
      for(const r of e.d.rader){
        if(!gtbRad(r)){ferdig(null);forrige='';continue}const t=r[3]+r[4];if(forrige&&t>forrige)ulik=true;forrige=t;
        if(r[1]>=5){ferdig(n);nå={spill:e.spill,navn:r[0],slag:r[2],dag:r[3],kl:r[4],e};n=1}else n++;
      }
      if(e.d.rader.length<e.d.per&&!e.d.slutt){ferdig(null);forrige=''}
      // Listen går bare et halvt år tilbake. Den siste siden er derfor ikke det første trekket noensinne, så den eldste femstjernen får aldri et tall.
    }
    ferdig(null);
  }
  return[...M.values()];
}
let gtbL=[],gtbA=[];
// Kalles når tallene fra opptakene leses, før geTa. Ut: karakterene i listen som vanlige trekk, så New characters og «Yours» vet om dem.
function gtbTa(L){
  const l=(Array.isArray(L)?L:[]).filter(e=>erObj(e)&&e.type==='trekkside'&&erObj(e.d)&&typeof e.k==='string'&&typeof e.spill==='string'&&Number.isFinite(e.kl));
  if(JSON.stringify(l)!==JSON.stringify(gtbL)){gtbL=l;gtbA=gtbTell(l);if(page==='gacha')setTimeout(soft)}
  return gtbA.filter(x=>x.slag==='karakter').map(x=>({id:x.e.id,t:x.e.t,kl:x.e.kl,spill:x.spill,type:'kast',k:x.navn,d:{slag:'karakter',dag:x.dag,kl:x.kl}}));
}
// Antallet er for akkurat det trekket som står der.
const gtbAntall=({e})=>gtbA.find(x=>x.spill===e.spill&&gkLik(x.navn)===gkLik(e.k)&&x.dag===e.d.dag&&x.kl===e.d.kl)?.antall??null;
// Søylene, for de samme karakterene som New characters. Er ikke ett eneste antall lest, står karakterene som før.
function gtbDel(L){
  const V=L.map(x=>({...x,antall:x.antall??null}));if(!V.some(x=>x.antall))return'';const topp=Math.max(...V.map(x=>x.antall||0));
  return`<section class="gtbx" aria-label="Pulls for each new character">${hdr('Pulls for each new character','')}<ul>${V.map(({g,e,antall})=>{
    const x=gtrPerson(g,e.k),v=gtrVideo(e),dag=gtrDag(e.d.dag),tall=antall===null?'Not read':fl(antall,'pull'),inn=`<span class="gtbs">${antall===null?'<em>Not read</em>':`<strong>${nf(antall)}</strong><i style="--h:${(antall/topp).toFixed(3)}"></i>`}</span>${gkBilde(x,48)}<b>${esc(x.navn)}</b><span class="m">${dag}</span>`;
    return`<li>${v?`<button data-do="oqfra" data-id="${v}" aria-label="${esc(x.navn)}, ${tall}, ${dag}. Watch in the recording">${inn}</button>`:`<div>${inn}</div>`}</li>`}).join('')}</ul></section>`;
}
