/* Game Market: retningen til en kurs. Settes inn etter konkurs.js av build.py. */
// En kurs går i perioder, opp eller ned, og hver av dem varer fra noen få dager til flere uker. Underveis kommer det dager som går mot retningen.
// Hvor mye du bruker noe, gjør en oppgang mer sannsynlig, men avgjør den aldri. Bare dager som er over, teller, så ingen vet noe som ikke har skjedd.
// store.nykurs.t er dagen regelen kom. Den gjelder fra midnatt etter. Fra da av lever kursene også de dagene PC-en er av.
const RT={LIKT:.52,BRUK:.24,  // sjansen for opp når du spiller som vanlig, og hvor mye mer eller mindre bruk flytter den
  DAGER:[3,11,45],            // minst, snitt på toppen av det, og mest
  FART:[.003,.009],           // hvor mye den drar i døgnet. En vanlig dag svinger rundt det dobbelte eller mer
  MOT:.17,MOTDAGER:4,MOTFART:[.004,.012], // sjansen hver dag for at det snur en stund, hvor lenge, og hvor mye
  FALLURO:3.2,               // det som er på vei mot konkurs, svinger mye mer
  BUNN:.1};
const rtPaa=k=>typeof store.nykurs?.t==='string'&&k>store.nykurs.t&&levende(k);
const rtMellom=([a,b],u)=>a+(b-a)*u;
// r er perioden: v det den drar i døgnet, n dagene igjen, m dagene igjen som går mot den, og mv det de drar.
function rtNeste(g,k,r,s){
  const F=bkFro(g,'')+'retning|'+k+'|',u=i=>bkKast(F+i);
  if(!(r?.n>1)){
    const b=s.alder<7?.5:Math.max(-1,Math.min(1,s.w14/Math.max(1,Math.min(13,s.alder))*7/Math.max(BK.MINUKE,s.E)-1)),opp=u('o')<RT.LIKT+RT.BRUK*b;
    r={v:(opp?1:-1)*rtMellom(RT.FART,u('f')),n:Math.min(RT.DAGER[2],Math.round(RT.DAGER[0]-RT.DAGER[1]*Math.log(Math.max(1e-6,u('n'))))),m:0,mv:0};
    if(!s.r)r.n=Math.max(1,Math.ceil(r.n*u('i')));
  }else r={...r,n:r.n-1,m:Math.max(0,r.m-1)};
  if(!r.m&&r.n>2&&u('m')<RT.MOT){r.m=1+Math.floor(u('l')*RT.MOTDAGER);r.mv=-Math.sign(r.v)*rtMellom(RT.MOTFART,u('w'))}
  return r;
}
const rtDrag=r=>r?r.m?r.mv:r.v:0;
function rtStart(nå=Date.now()){if(demo||!loaded||!store.nykurs?.kd||store.nykurs.t)return;store.nykurs={...store.nykurs,t:key(nå)};dirty=true}
function stStart(nå=Date.now()){if(demo||!loaded||!store.nykurs?.t||store.nykurs.p)return;store.nykurs={...store.nykurs,p:key(nå)};dirty=true}
const stRensk=o=>typeof o.p==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.p)?{p:o.p}:{};
const rtRensk=o=>typeof o.t==='string'&&/^\d{4}-\d\d-\d\d$/.test(o.t)?{t:o.t}:{};
