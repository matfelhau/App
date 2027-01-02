/* Rette når en økt sluttet, og slette en økt. Settes inn foran start.js av build.py. */
// Tid kan bare tas bort, aldri legges til. Minuttene ligger i økta og i dagen (a: programmet, h: timene, t: programmet time for time), og trekkes likt alle steder.
// Det som er låst, blir stående: ferdige uker i League og Fantasy, og låste kort.
let rettV='',slettet=null;
// Deler T etter vektene W, men aldri mer enn C i hver. Det det ikke er plass til, går dit det er plass.
function fordel(T,W,C){
  const R=W.map(()=>0);for(let v=W,n=0;T>1e-6&&n<2*W.length+2;n++){const A=v.map((w,i)=>C[i]-R[i]>1e-6?w:0),s=add(A);if(!(s>0)){if(v!==W)break;v=C;continue}const D=A.map((w,i)=>Math.min(C[i]-R[i],T*w/s));D.forEach((d,i)=>R[i]+=d);T-=add(D)}
  return R;
}
// b er pausene i økta, og de teller ikke med når minuttene fordeles på timene og dagene.
// Trekker m minutter av n mellom to tidspunkter, og gir tilbake det som skal til for å angre: [dag, minutter, timer i t, timer i h].
// Tida tas bort med vilje, så kopiene skal følge etter: med nytt tilbake holdes ikke en kopi med mer tid igjen.
function trekk(n,fra,til,m,b){bibGlemTid();
  if(m>0)store.tilbake=Date.now();
  const S=new Map;for(let t=fra;t<til;){const d=new Date(t),neste=Math.min(til,new Date(d).setMinutes(60,0,0)),k=key(t),V=S.get(k)||Array(24).fill(0);V[d.getHours()]+=aktiv({b},t,neste);S.set(k,V);t=neste}
  const K=[...S.keys()],inne=k=>has(store.days[k]?.a||{},n)?Math.max(0,store.days[k].a[n]):0,D=fordel(m,K.map(k=>add(S.get(k))),K.map(inne));
  return K.map((k,j)=>{
    const r=D[j],d=store.days[k];if(!(r>0))return null;
    const T=has(d.t||{},n)?d.t[n]:null,ut=T?fordel(r,S.get(k),Array.from({length:24},(_,i)=>Math.max(0,T[i]||0))):null,H=fordel(r,ut&&add(ut)>0?ut:S.get(k),d.h.map(x=>Math.max(0,x)));
    d.a[n]-=r;H.forEach((x,i)=>d.h[i]-=x);ut?.forEach((x,i)=>{if(x)T[i]-=x});if(d.a[n]<.02){delete d.a[n];if(T)delete d.t[n]}
    return[k,r,ut,H];
  }).filter(Boolean);
}
// Legger tilbake det som ble trukket. Det som er målt etterpå, blir med.
function leggTilbake(n,R){bibGlemTid();for(const[k,r,ut,H]of R){const d=day(+from(k));d.a[n]=(has(d.a,n)?d.a[n]:0)+r;H.forEach((x,i)=>d.h[i]+=x);if(ut){const T=(d.t||={})[n]||={};ut.forEach((x,i)=>{if(x)T[i]=(T[i]||0)+x})}}}
// Klokkeslettet slik folk skriver det: 21:30, 21.30, 2130, 21, 9:30 pm.
function lesKlokke(t){const m=/^\s*(\d{1,2})(?:[:. ]?(\d{2}))?\s*(?:([ap])\.?m\.?)?\s*$/i.exec(t);if(!m)return null;let h=+m[1];const q=+(m[2]||0);if(m[3]){if(h<1||h>12)return null;h=h%12+(/p/i.test(m[3])?12:0)}return h<24&&q<60?[h,q]:null}
// Tidspunktet inne i økta med dette klokkeslettet, eller null. Går økta over midnatt, prøves begge dagene. Natten klokka stilles tilbake, kommer en time to ganger, og da gjelder den siste.
function inniOkta(x,[h,q]){for(let d=from(key(x.e));key(+d)>=key(x.s);d=new Date(d.getFullYear(),d.getMonth(),d.getDate()-1)){const t0=+new Date(d.getFullYear(),d.getMonth(),d.getDate(),h,q);for(const t of[t0+36e5,t0]){if(t!==t0&&klok(t)!==klok(t0))continue;if(klok(t)===klok(x.e)&&Math.abs(t-x.e)<6e4)return x.e;if(t<x.e&&t>x.s)return t}}return null}
// Tiden mellom to tidspunkter i økta, uten pausene. x.b er pausene, [fra, til], når de er kjent.
const aktiv=(x,a,b)=>Math.max(0,b-a)-add((Array.isArray(x.b)?x.b:[]).map(([p,q])=>Math.max(0,Math.min(b,q)-Math.max(a,p))));
// Den delen av økta som ligger mellom to tidspunkter, i minutter. Er økta satt sammen, regnes hver del for seg, så summen er den samme som før.
const delAv=(x,a,b)=>x.s>=a&&x.e<=b?x.m:x.j?add(osmDeler(x).map(([s,e,m])=>delAv({s,e,m,b:x.b},a,b))):x.m*aktiv(x,Math.max(a,x.s),Math.min(b,x.e))/Math.max(1,aktiv(x,x.s,x.e));
const pagar=x=>playing()?.n===x.n&&Date.now()-x.e<GAP&&store.sess.findLast(y=>y.s<=Date.now()&&y.n===x.n)===x;
function rettSlutt(x,t){
  const k=lesKlokke(t);if(!k)return'Write the time like 21:30.';const e=inniOkta(x,k);if(e===x.e)return'';
  return e?rettTil(x,e):`Choose a time between ${klok(x.s)} and ${klok(x.e)}. You can take time away, but not add any.`;
}
// Setter slutten til et tidspunkt inne i økta. Svaret er '' når det gikk, ellers hvorfor ikke.
function rettTil(x,e){
  const før=x.e,b=x.b,m=delAv(x,e,før),D=osmDeler(x);if(x.m-m<1)return'Less than a minute would be left. Delete the session instead.';
  const gml={e:før,m:x.m,...(Array.isArray(b)?{b}:{}),...(x.mu?{mu:x.mu}:{}),...(x.j?{j:x.j}:{})},M=endrMu(x),R=trekk(x.n,e,før,m,b);x.e=e;x.m-=m;if(Array.isArray(b))x.b=b.filter(p=>p[0]<e).map(([p,q])=>[p,Math.min(q,e)]);osmKutt(x);
  const mu=x.mu;if(mu){x.mu=moRaa(x).filter(p=>p[1]*1e3<e).flat();if(!x.mu.length)delete x.mu}
  undone=()=>{if(mu)x.mu=[...mu,...moRaa(x).filter(p=>p[1]*1e3>=før).flat()].slice(0,MOOKT*2);if(Array.isArray(b))x.b=[...b,...x.b.filter(p=>p[1]>før).map(([p,q])=>[Math.max(p,før),q])];x.e=Math.max(x.e,før);x.m+=m;osmSettDeler(x,[...D,...osmDeler(x).filter(p=>p[0]>=før)]);leggTilbake(x.n,R)};save();say(`${visX(x)} ended at ${klok(e)}. ${dur(m)} taken away.`,true);endrSiste=endrLegg('kort',{g:x.n,o:[['k',x.n,x.s,x.e,x.m,gml,R,M]]});return'';
}
function slettOkt(x){
  const pågår=pagar(x),R=trekk(x.n,x.s,Math.max(x.e,x.s+1),x.m,x.b);store.sess.splice(store.sess.indexOf(x),1);slettet={x,R,k:key(x.s),e:endrOkt(x,R)};if(pågår)cur.s=Date.now();undone=null;say('');save();
}
function angreSlett(){
  if(!slettet)return;const{x,R,e}=slettet;slettet=null;settInnOkt(x,R);endrBort(e);save();
}
// Økten inn igjen med minuttene sine. Brukes også av «Changed lately» (endret.js).
function settInnOkt(x,R){
  leggTilbake(x.n,R);
  // Spillet kan ha fortsatt i en ny økt etterpå. Da var det den samme.
  const y=store.sess.find(y=>y.n===x.n&&y.s>=x.e-1e3&&y.s-x.e<GAP&&!y.d);if(y){store.sess.splice(store.sess.indexOf(y),1);osmInn(x,y,0,false)}
  store.sess.push(x);store.sess.sort((a,b)=>a.s-b.s);
}
// panel er sant i sidepanelet. Der panelet viser økta, er feltet i panelet og ikke på raden, så det aldri er to.
const tidFelt=(x,panel=false)=>pagar(x)?`<span>${klok(x.s)}</span>`:rettV&&esc(rettV)===mid(x)&&opnApen(rettV)===panel?`<span class="rtf"><label>${klok(x.s)} to <input class="in" id="rett" value="${klok(x.e)}" maxlength="9" autocomplete="off" aria-label="When ${esc(visX(x))} ended"></label><button class="bt bk" data-do="rettok">Save</button></span>`:`<button class="rtk" data-do="rett" data-id="${mid(x)}" data-tip="Change when it ended">${klok(x.s)}${panel?' to ':'–'}${klokE(x)}</button>`;
const slettKnapp=x=>`<button class="slb" data-do="slett" data-id="${mid(x)}" aria-label="Delete ${esc(visX(x))}, ${dur(x.m)}" title="Delete">${ic('trash-2')}</button>`;
const slettRad=k=>slettet?.k===k?`<div class="ok sld" role="status"><span class="el">${esc(visX(slettet.x))}, ${dur(slettet.x.m)}, deleted</span><button class="bt" data-do="slettangre">${ic('undo-2')}Undo</button></div>`:'';
const rettAv=()=>{const id=rettV;rettV='';draw();[...document.querySelectorAll('.bpn [data-do=rett]'),...document.querySelectorAll('[data-do=rett]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true})};
const RETTDO={
  rett:id=>{rettV=id;draw();$('rett')?.select()},
  rettok:()=>{const i=$('rett'),x=i&&merkOkt(rettV);if(!x)return;const f=rettSlutt(x,i.value);if(f){say(f);i.focus();i.select()}else rettAv()},
  slett:id=>{const x=merkOkt(id);if(!x)return;slettOkt(x);if(rettV===id)rettV='';draw();const k=document.querySelector('[data-do=slettangre]'),S=slettet;if(k)return k.focus({preventScroll:true});
    // Der dagen ikke står, som i All og Longest, står Undo i beskjeden nederst.
    undone=()=>{if(store.sess.includes(S.x))return;slettet=S;angreSlett()};say(`${visX(x)}, ${dur(x.m)}, deleted`,true)},
  slettangre:()=>{angreSlett();draw()}};
document.addEventListener('keydown',e=>{if(e.target.id!=='rett')return;if(e.key==='Enter'){e.preventDefault();if(!venterPåFil())RETTDO.rettok()}else if(e.key==='Escape'){e.preventDefault();rettAv()}});
