/* «Right now» øverst i bjella: det MAYA holder på med i bakgrunnen (he-naa, A). Settes inn foran varsler.js av build.py.
   Bare det programmet alt sier: køen (BJ), skyen (OQS), kopiene (DK) og bildene (BHHAR). Ikke et varsel, og aldri med i tallet på bjella.
   Ingenting leses, og klokka går bare mens bjella er åpen, vinduet er framme og ingen spill er foran. */
// bnowJ regner på meldingene fra køen: {T: hvor mange den startet med, rest, n: det som er i gang, t: når det sist ble meldt, j: tempoet i jobben, g: tempoet i hele køen}.
const bnowJ={T:0,rest:0,F:0,n:null,t:0,j:null,g:null},BNOWPUST=8e3,BNOWTAUS=18e4,BNOWFERDIG=2500;let bnowT=0,bnowB=null;
function bnowJobb(o){
  const J=bnowJ,nå=Date.now(),rest=Math.max(0,(o.venter||0)-(o.feilet||0)),n=o.na||null;
  // Køen er felles. Går en opplasting nå, sier tallet noe annet enn hvor mange opptak som er igjen.
  if(!rest||n?.type==='sky')J.T=J.F=0;else if(!J.T){J.T=rest;J.F=0;J.g=null}else if(rest>J.rest)J.T+=rest-J.rest;else J.F+=J.rest-rest;
  J.rest=rest;if(o.hvorfor||o.pause||nå-J.t>BNOWTAUS)J.j=J.g=null;
  if(n){const k=[n.type,n.n,n.s].join('|'),p=n.pst||0;if(J.j?.k!==k||p<J.j.p)J.j={k,p0:p,t0:nå,p};J.j.p=p;if(n.type==='sky')J.g=null;else J.g||={F0:J.F,p0:p,t0:nå}}
  if(n){J.n=n;J.t=nå}if(vApen){bnowTegn();bansEtter();bnowTikk()}
}
// Millisekunder igjen, eller null når det ikke kan regnes ut ennå. Én jobb trenger fem prosent og ti sekunder, og en hel kø trenger tre ferdige.
function bnowIgjen(nå){
  const{j,g,rest,F}=bnowJ;if(!j)return null;
  if(rest<=1||j.k.startsWith('sky|')){const p=j.p-j.p0,t=nå-j.t0;return p>=5&&t>=1e4?(100-j.p)*t/p:null}
  const n=g?F-g.F0:0;return n>=3?(rest-j.p/100)*(nå-g.t0)/(n+(j.p-g.p0)/100):null;
}
const bnowTid=ms=>{if(ms===null||!Number.isFinite(ms))return'';const m=Math.round(ms/6e4);return m<1?'Under 1 min':m<5?`${m} min`:`About ${dur(m<10?m:Math.round(m/5)*5)}`};
// Bildene til Library hentes noen om gangen. Å gå gjennom biblioteket tar tid, så det gjøres høyst hvert tiende sekund.
function bnowBilder(nå){
  if(!BHHAR)return null;if(bnowB&&Math.abs(nå-bnowB.t)<1e4)return bnowB.r;let alle=0,har=0,venter=0;
  const I=new Set;for(const x of[...synlige(),...slippVises().map(slippSpill)]){const id=String((bildeSteam(x)||{}).id||x.sa||'');if(!/^\d{1,10}$/.test(id)||I.has(id))continue;I.add(id);alle++;if(BHHAR.has(id))har++;else if(!(alderNaa(BHFEIL.get(id))<18e5))venter++}
  const r=venter&&(playing()||bhGang||!iVente(bhVent,6e5))?[har+1,alle]:null;bnowB={t:nå,r};return r;
}
const bnowKlipp=n=>{const x=(OQL||[]).find(x=>x.n===n.n&&x.s===n.s);return{T:!n.n?'Checking what’s in the cloud':!x?'Uploading to the cloud':x.type!=='klipp'?'Uploading your recording':x.hold?'Uploading your starred clip':'Uploading your clip',s:!n.n?'':x?.navn&&!skjultSpill(n.n)&&!nevnerSkjult(x.navn)?x.navn:vis(n.n)}};
// Radene nå, i fast rekkefølge: {k, i: ikon, f: farge, T, s, p: prosent eller null, t: tid igjen}.
function bnowRader(nå=Date.now()){
  if(!own||demo||!loaded)return[];const b=BJ,ut=[],J=bnowJ,spill=!!playing(),VENT='Waiting until the game is closed',rad=(k,i,f,T,s,p=null,t='')=>ut.push({k,i,f,T,s,p,t}),les=(...x)=>rad('les','video','li','Reading your clips',...x),sky=(T,...x)=>rad('sky','arrow-up','bl',T,...x);
  const rest=b&&!b.pause?Math.max(0,(b.venter||0)-(b.feilet||0)):0,vent=b?.hvorfor==='spill'||spill?VENT:b?.hvorfor==='opptak'?'Waiting until the recording is saved':'';
  if(rest&&vent){const n=OQS?.har&&!OQS.full&&!OQS.feil?OQS.venter||0:0;if(rest>n)les(vent);if(n)sky('Uploading to the cloud',vent)}
  // Mellom to jobber er køen tom et øyeblikk. Da står den forrige til den neste er i gang.
  else if(rest||b?.na){const n=b.na||nå-J.t<BNOWPUST&&J.n;if(n){const p=n.pst||0,t=bnowTid(bnowIgjen(nå));
    if(n.type==='sky'){const o=bnowKlipp(n);sky(o.T,o.s,n.n?p:null,n.n?t:'')}
    else if(n.type==='prove')les('Checking the numbers you corrected',p);
    else if(J.T>1)les(`${vis(n.n)}, ${nf(J.T-J.rest+1)} of ${nf(J.T)}`,(J.T-J.rest+p/100)/J.T*100,t);else les(`${vis(n.n)}, ${p}%`,p,t)}}
  const B=bnowBilder(nå);if(B)rad('bilder','hard-drive','gr','Saving pictures',spill?VENT:`Library, ${nf(B[0])} of ${nf(B[1])}`,spill?null:(B[0]-1)/B[1]*100);
  // En kopi som er ferdig med en gang, blinker ikke forbi.
  const P=kopiSted(),G=P.filter(d=>DK.get(d)?.gaar&&nå-DK.get(d).provd>1500),V=spill&&nå-from(key(nå))>6e5&&P.some(d=>key(stedTid(d))!==key(nå)&&!DK.get(d)?.feil);
  if(G.length)rad('kopi','copy','gr','Backing up your numbers',storF(ogListe(G.map(stedNavn))));else if(V)rad('kopi','copy','gr','Backing up your numbers',VENT);
  return ut;
}
// Hvorfor en rad ikke er i gang lenger. Noe som gikk galt, står i varslene, ikke her.
const bnowSlutt=k=>{const b=BJ,ikke='Stopped for now';if(k==='les')return!b||!b.venter?'Done':b.pause?'Paused':b.na?.type==='sky'?'Waiting for the upload':ikke;if(k==='sky')return b?.pause?'Paused':!OQS?.venter&&!OQS?.feil?'Done':ikke;if(k==='kopi')return kopiSted().some(d=>DK.get(d)?.feil)?ikke:'Done';return bnowB&&BHHAR&&!bnowB.r&&!BHFEIL.size?'Done':ikke};
function bnowFyll(e,r){
  const s=(q,t)=>{const x=e.querySelector(q);if(x.textContent!==t)x.textContent=t;return x};s('b',r.T);s('.m',r.s).hidden=!r.s;s('.bnowt',r.t);
  const B=e.querySelector('.bnowb'),p=r.p===null?0:Math.max(0,Math.min(100,r.p));B.hidden=r.p===null;B.firstChild.style.width=p.toFixed(1)+'%';B.setAttribute('aria-valuenow',Math.floor(p));B.setAttribute('aria-label',r.T);
}
// Fyller radene på plass. Peker du på listen, kommer ingen rad til og ingen blir borte før du er ute av den.
function bnowTegn(nå=Date.now()){
  const E=$('bnow');if(!E||!vApen)return;const fast=!!E.dataset.vist&&vOver(),R=bnowRader(nå),M=new Map(R.map(r=>[r.k,r]));E.dataset.vist='1';
  for(const e of[...E.querySelectorAll('[data-bnow]')]){const r=M.get(e.dataset.bnow);
    if(r){delete e.dataset.slutt;bnowFyll(e,r);continue}
    if(!e.dataset.slutt){e.dataset.slutt=nå;const t=bnowSlutt(e.dataset.bnow);e.querySelector('.m').hidden=false;e.querySelector('.m').textContent=t;e.querySelector('.bnowt').textContent='';if(t==='Done')e.querySelector('.bnowb').firstChild.style.width='100%'}
    else if(!fast&&nå-e.dataset.slutt>BNOWFERDIG)e.remove()}
  if(!fast){let sist=E.querySelector('h6');for(const k of['les','sky','bilder','kopi']){let e=E.querySelector(`[data-bnow=${k}]`);const r=M.get(k);if(!e&&r){e=document.createElement('div');e.className='var bnowr';e.dataset.bnow=k;e.innerHTML=`<i class="vik ${r.f}">${ic(r.i)}</i><span class="vtx"><span class="bnowh"><b></b><span class="bnowt"></span></span><span class="m"></span><span class="bnowb" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></span></span>`;bnowFyll(e,r);sist.after(e)}if(e)sist=e}}
  const noe=!!E.querySelector('[data-bnow]');E.hidden=!noe;const tom=$('vp').querySelector('.vtom');if(tom)tom.hidden=noe;
}
function bnowTikk(){if(bnowT||!vApen||!own||demo||playing()||roBorte())return;bnowT=setTimeout(()=>{bnowT=0;if(!vApen||playing()||roBorte())return;if(bansVent)return tegnVarsler();bnowTegn();bansEtter();bnowTikk()},1e3)}
const bnowStopp=()=>{clearTimeout(bnowT);bnowT=0;bnowB=null};
// Er vinduet framme igjen mens bjella er åpen, tas det opp der det slapp.
roNaar(()=>{if(vApen)tegnVarsler()});
