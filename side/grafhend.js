/* Time and stats: nye versjoner og event under hovedgrafen (Mathias 2.1.2027, ti-hendelser A). Settes inn foran start.js av build.py. */
// Datoene er de samme som på Events (store.evdato). Bannere er ikke med. Plassen regnes med gtX, som alt annet i grafen, så de følger kurven også når hvert punkt er flere dager.
const GHRADER=3,GHKORT={v:'New version',e:'Event'},ghMaal=new Map;
const ghPaa=()=>page==='spill'&&grafLest().hend;
// Hvor bred en tekst er med skriften i boksen. Skriften kan komme etter første tegning, så den er med i nøkkelen.
function ghBredde(t){const k=t+document.fonts.check('500 13px Geist');if(!ghMaal.has(k)){const c=document.createElement('canvas').getContext('2d');c.font='500 13px Geist,sans-serif';ghMaal.set(k,Math.ceil(c.measureText(t).width)+1)}return ghMaal.get(k)}
// Versjonene MAYA ikke har datoen på selv. Har den hentet en med samme nummer, eller en som kom i de samme dagene, gjelder den.
function ghFaste(n,V){
  const s=!demo&&gachaInfo(n)?.[0];if(!s||!has(GHVERS,s))return[];
  return GHVERS[s].map(([d,v,navn])=>({i:'',y:'v',n:/^\d/.test(v)?'Version '+v:v,navn,a:+from(d)+36e6,b:null,fast:true})).filter(x=>!V.some(y=>y.n===x.n||Math.abs(y.a-x.a)<5*864e5));
}
// Alt som var i gang mens du spilte spillet i denne perioden, det viktigste først: versjoner før event, og det som er nytt i perioden før det som begynte før den.
function ghFinn(B,f){
  const[a,b]=gtSpenn(B),fra=+dayAt(a),til=+dayAt(b-1),nå=Date.now(),kjent=new Set(gqOrden()),sett=new Set,L=[];
  rank(group(a,b,f,'a')).forEach(([n,m],j)=>{
    const k=evlKilde(n)||has(GHVERS,gachaInfo(n)?.[0]||'')&&gachaInfo(n)[0];if(m<1||!k||sett.has(k)||skjultSpill(n)||catOf(n)===HIDE||!kjent.has(n))return;sett.add(k);
    const R=demo?EVLPROVE(n):evlL().filter(x=>x.k===k).map(x=>({...x,a:evlMs(x.a,n),b:evlMs(x.b,n)})),H=R.filter(x=>x.y==='v'),V=[...H,...ghFaste(n,H)].sort((p,q)=>p.a-q.a);
    // En versjon varer til den neste begynner, også når nyheten om den ikke sa når den var over.
    V.forEach((v,i)=>{const e=V[i+1]?.a;if(e&&!(v.b<e&&v.b))v.b=e});
    for(const x of[...V,...R.filter(x=>x.y==='e')])if(x.a<til&&x.a<=nå&&(!x.b||x.b>fra))L.push({...x,g:n,j,før:x.a<fra});
  });
  return{fra,til,nå,L:L.sort((p,q)=>(p.y==='v'?0:1)-(q.y==='v'?0:1)||p.før-q.før||(p.y==='v'&&q.y==='v'?q.a-p.a:0)||p.j-q.j||p.a-q.a)};
}
// Hver boks får en linje med plass. Det samme spillet holder seg helst på linjen sin.
function ghLinjer(B,D,f){
  const{fra,til,nå,L}=ghFinn(B,f),w=$('main').clientWidth||900,min=Math.min(20,2800/(grafStor?innerWidth-160:w>940?w-460:w-110)),R=[],plass=t=>gtX(B,D,-until(key(t)));
  for(const x of L){
    const v=Math.min(100-min,x.a<=fra?0:plass(x.a)),h0=Math.max(v+min,!x.b||x.b>=til||x.b>nå?100:plass(x.b)),ny=x.y==='v'&&x.b&&R.flat().find(q=>q.x.y==='v'&&q.x.g===x.g&&q.x.a>=x.b&&q.v<h0),h=ny?ny.v:h0,ledig=r=>r.every(q=>q.v>=h-.01||q.h<=v+.01);
    // Er den nye versjonen for kort til å synes i sin egen bredde, gir den forrige plass.
    if(h-v<min-.01)continue;let r=R.find(r=>r[0].x.g===x.g&&ledig(r));if(!r&&R.length<GHRADER)R.push(r=[]);r||=R.find(ledig);r?.push({x,v,h});
  }
  return R;
}
const ghNaar=x=>`${evlD(x.a)}${x.b?' to '+evlSlutt(x):x.y==='v'?'':' and on'}`;
// Hele navnet når det er plass, ellers det korte, ellers bare ikonet. Boksen måler seg selv, så det stemmer også når vinduet endres.
function ghNavn(x){
  const kort=GHKORT[x.y],W=ghBredde(x.n)+42,K=ghBredde(kort)+42;return`<b style="max-width:calc((100cqw - ${W}px)*999)">${esc(x.n)}</b>${K<W?`<b style="max-width:min((100cqw - ${K}px)*999,(${W}px - 100cqw)*999)">${kort}</b>`:''}`;
}
function ghStripe(B,D,f){
  if(!ghPaa()||!B.length||B.at(-1).no||gtFire(B,D))return'';const R=ghLinjer(B,D,f);if(!R.length)return'';
  // De faste versjonene finnes ikke på Events, så de kan pekes på, men ikke åpnes.
  return`<div class="ghl" role="group" aria-label="New versions and events">${R.map(r=>`<div>${r.sort((p,q)=>p.v-q.v).map(({x,v,h})=>{const t=x.navn?`${x.n}, ${x.navn}`:x.n,e=x.fast?'div':'button';return`<${e} class="ghb" ${x.fast?'role="img" tabindex="0"':`data-do="ghapne" data-id="${esc(x.i)}"`} style="left:${v.toFixed(2)}%;width:calc(${(h-v).toFixed(2)}% - ${h<99.99?2:0}px);--q:${spillfarge(x.g)}" aria-label="${esc(`${vis(x.g)}, ${t}, ${ghNaar(x)}`)}" data-tip="${esc(`${t}\n\u0001${x.g}\t${ghNaar(x)}`)}"><span>${ico(x.g)}${ghNavn(x)}</span></${e}>`}).join('')}</div>`).join('')}</div>`;
}
const GHDO={ghend:()=>{grafLagre({hend:!grafLest().hend});draw()},ghapne:i=>{tip.hidden=true;evlVist=i;evlVis('event'+i)}};
