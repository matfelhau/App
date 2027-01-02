/* Sessions: spillet ble stående åpent. MAYA foreslår når du sluttet, i panelet til økta (ti-aapent A, valgt av Mathias 2.1.2027). Settes inn foran start.js av build.py. */
// Måleskriptet sier hvor mange sekunder det er siden tastene og musa (i), og siden håndkontrollen (h). h er -1 når det er en kontroller Windows ikke kan svare for, og da vet vi ingenting om den tiden.
// x.ro=[fra, til] er tiden det var stille mens spillet var foran, skrevet først etter tjue minutter. x.ronei sier at økta skal stå som den er. Økta endres aldri før du trykker.
const AABMIN=20*6e4,AABSLUTT=2*6e4; // Du kommer tilbake og lukker spillet: høyst to minutter etter at det var stille, regnes som slutten.
function aabMaal(m,nå=Date.now()){
  if(!cur||nettSp(cur.n)||catOf(cur.n)!=='Spill')return;const x=store.sess.findLast(x=>x.n===cur.n&&x.s<=nå);if(!x||Math.abs(nå-x.e)>1e3)return;
  const vet=Number.isFinite(m.h)&&m.h>=0&&Number.isFinite(m.i)&&m.i>=0,fra=vet?Math.round(Math.max(osmSiste(x),nå-Math.min(m.i,m.h)*1e3)):nå;
  if(nå-fra>=AABMIN){x.ro=[Array.isArray(x.ro)&&Math.abs(x.ro[0]-fra)<5e3?x.ro[0]:fra,nå];dirty=true}
  else if(x.ro&&(!vet||!(nå-x.ro[1]<=AABSLUTT))){delete x.ro;dirty=true}
}
// Hele minuttet der det ble stille, eller 0. Er økta rettet, delt eller satt sammen etterpå, passer ikke tiden lenger, og da er det ikke noe forslag.
function aabNaar(x){
  const r=x.ro;if(x.ronei||!Array.isArray(r)||!r.every(Number.isFinite)||r[0]<x.s||r[1]>x.e||r[1]-r[0]<AABMIN||x.e-r[1]>AABSLUTT||pagar(x))return 0;
  const t=Math.floor(r[0]/6e4)*6e4;if(t<=x.s)return 0;const[a,b]=eoDeler(x,t);return a>=1&&b>=1?t:0;
}
// aabV er der du har dratt linjen, så den står når siden tegnes på nytt.
let aabV={id:'',v:0};
const aabGulv=x=>Math.floor(x.s/6e4)*6e4,aabTid=(x,v)=>aabGulv(x)+v*6e4,aabDel=(x,t)=>Math.max(0,Math.min(1,(t-x.s)/Math.max(1,x.e-x.s)));
const aabStil=(x,t)=>{const p=aabDel(x,t);return`--p:${p.toFixed(4)}`},aabKant=(x,t)=>{const p=aabDel(x,t);return p<.2?'v':p>.8?'h':''};
function aabDelen(x){
  const t0=rettV===oktId(x)?0:aabNaar(x);if(!t0)return'';const id=oktId(x),siste=Math.ceil((x.e-aabGulv(x))/6e4)-1,v0=(t0-aabGulv(x))/6e4;if(aabV.id!==id)aabV={id,v:v0};
  const v=Math.max(1,Math.min(siste,aabV.v)),t=aabTid(x,v);
  return`<div class="bpg opnd aab" data-k="${aabKant(x,t)}" style="${aabStil(x,t)}"><h3>Quiet from ${klok(t0)}</h3><p class="m">The game stayed open for ${dur((Math.floor(x.e/6e4)*6e4-t0)/6e4)}</p><div class="aabl"><i></i><u></u><input type="range" id="aabr" min="1" max="${siste}" step="1" value="${v}" aria-label="When you stopped" aria-valuetext="${klok(t)}"></div><div class="aabt m" aria-hidden="true"><span>${klok(x.s)}</span><b>${klok(t)}</b><span>${klok(x.e)}</span></div><div class="aabk"><button class="bt bk" data-do="aabslutt" data-id="${mid(x)}">End it at ${klok(t)}</button><button class="bt" data-do="aabnei" data-id="${mid(x)}">Keep</button></div></div>`;
}
document.addEventListener('input',e=>{
  if(e.target.id!=='aabr')return;const x=merkOkt(aabV.id),b=e.target.closest('.aab');if(!x||!b)return;aabV.v=+e.target.value;const t=aabTid(x,aabV.v);
  b.style.cssText=aabStil(x,t);b.dataset.k=aabKant(x,t);b.querySelector('.aabt b').textContent=klok(t);b.querySelector('[data-do=aabslutt]').textContent=`End it at ${klok(t)}`;e.target.setAttribute('aria-valuetext',klok(t));
});
const aabFokus=()=>document.querySelector('.bpn .aab [data-do=aabslutt],.bpn [data-do=rett]')?.focus({preventScroll:true});
const AABDO={
  aabslutt:id=>{const x=merkOkt(id);if(!x||venterPåFil()||!aabNaar(x))return;const f=rettTil(x,aabTid(x,aabV.v));if(f)return say(f);draw();aabFokus()},
  aabnei:id=>{const x=merkOkt(id);if(!x||venterPåFil())return;x.ronei=1;undone=()=>{delete x.ronei;save();draw()};save();draw();say(`${visX(x)} still ended at ${klok(x.e)}`,true);aabFokus()}};
