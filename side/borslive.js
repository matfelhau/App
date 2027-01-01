/* Game Market: det siste minuttet og de siste fem, live. Linjen glir jevnt mot venstre, og enden er tallet i toppen. Settes inn etter bors.js av build.py. */
const BLSEK={x:60,f:300},BLNAVN={x:['60 s','45 s','30 s','15 s','Now'],f:['5 min','4 min','3 min','2 min','1 min','Now']};
let blG='',blP=new Map,blAkse=null,blKlar=0,blNaa={e:null,nk:''}; // blP: sekund til pris, for spillet som vises. blNaa: grafen som står på siden
const blPaa=()=>!!BLSEK[bsV]&&!bsFri&&!bsMed;
// Den ekte prisen endrer seg bare når du spiller. Det lille draget rundt den er for øyet, og er likt hver gang du ser på det samme sekundet.
const blKast=(g,n)=>{let h=2166136261^n;for(let i=0;i<g.length;i++)h=Math.imul(h^g.charCodeAt(i),16777619);h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/2147483648-1};
const blBolge=(g,s,T)=>{const i=Math.floor(s/T),f=s/T-i,u=f*f*(3-2*f);return blKast(g+T,i)*(1-u)+blKast(g+T,i+1)*u};
const blDrag=(g,s,p)=>{const v=(blBolge(g,s,47)*.5+blBolge(g,s,13)*.32+blBolge(g,s,4)*.18)*Math.max(.008,p*2e-4);return p-10<.02?Math.abs(v):v};
const blStille=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||!!playing()&&!document.hasFocus();
// av er tiden som er målt, men ikke hører til en økt ennå. Den legges på hele linjen, så enden alltid er prisen nå.
// Fyller inn sekundene som mangler, også dem fra før du åpnet siden.
function blFyll(K,g,nå){
  if(blG!==g){blG=g;blP=new Map;blAkse=null}const S=mkOkter(g),B=new Map,T=[],ny=førsteDag(K,g),av=naa(K,g)-prisBane(K,g,key(nå*1e3),S,true)(nå*1e3);for(const s of blP.keys())if(s<nå-301||s>nå)blP.delete(s);
  for(let s=nå-301;s<=nå;s++){if(!blP.has(s)){const k=key(s*1e3);if(!B.has(k))B.set(k,!ny||until(k)===0?prisBane(K,g,k,S,true):()=>nyKurs(k)?BK.NY*mxF(g):10);const p=B.get(k)(s*1e3)+av;blP.set(s,nyKurs(k)?p:Math.max(10,p+blDrag(g,s,p)))}T.push(blP.get(s))}
  return T;
}
function blTegn(K,g,nå){
  const n=BLSEK[bsV],T=blFyll(K,g,nå).slice(-n-2),lo=Math.min(...T),hi=Math.max(...T),v=Math.max(hi-lo,.004);
  // Aksen står stille til linjen går utenfor, eller blir veldig flat.
  if(!blAkse||blAkse.n!==n||lo<blAkse.A||hi>blAkse.Y||v<(blAkse.Y-blAkse.A)*.22){const st=[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5,10,20,50].find(s=>v/s<=3.2)||100,A=Math.floor((lo-v*.15)/st)*st;blAkse={n,st,A,Y:Math.max(A+st*2,Math.ceil((hi+v*.15)/st)*st)}}
  const{st,A,Y}=blAkse,y=p=>100-(p-A)/(Y-A)*100,x=i=>(i-1)/n*100,d=st<.01?3:st<.1?2:st<1?1:0;
  return{n,T,y,lys:blForm==='lys'?blLys(T,nå,n,y):'',linje:T.map((p,i)=>`${i?'L':'M'}${nf2(x(i))} ${nf2(y(p))}`).join(''),slutt:T.at(-1),opp:T.at(-1)>=T[1],akse:Array.from({length:Math.round((Y-A)/st)+1},(_,i)=>`<div class="gl${bsBak(y(A+i*st),y(T.at(-1)))}" style="bottom:${nf2(i*st/(Y-A)*100)}%"><em>${nf(A+i*st,d)}</em></div>`).join(''),id:[n,A,Y].join()};
}
// Lysene trenger plass til det som ikke er ferdig ennå.
const blBredde=o=>o.n+(o.lys?BLLYS[bsV]:0);
const blBunn=o=>`${o.linje}V100H${nf2(-100/o.n)}Z`,blFlate=o=>o.lys||`<path class="blf" d="${blBunn(o)}"/><path class="c" d="${o.linje}"/>`;
const blTekst=o=>{const d=o.T.at(-1)-o.T[1],L=o.T.slice(1);return`<span class="${d>=0?'opp':'ned'}">${d>=0?'+':'−'}${tre(Math.abs(d))}</span><span>Low ${tre(Math.min(...L))}</span><span>High ${tre(Math.max(...L))}</span>`};
// Siden tegnes på nytt hvert femte sekund, midt mens linjen glir. Da står den samme grafen videre (blStaa). En ny ville begynt der glidningen skulle ende, og hoppet fram et helt sekund.
function blGraf(K,g){
  const nk=[g,bsV,blForm,utbHandler().length].join('|');if(blNaa.nk===nk&&blNaa.e?.isConnected&&Math.abs(Date.now()/1e3-blKlar)<4)return'<div class="bsg bll" id="bll" data-staa></div>';blNaa={e:null,nk};
  const nå=Math.floor(Date.now()/1e3),o=blTegn(K,g,nå),N=BLNAVN[bsV],H=utbHandler().filter(h=>h[1]===g&&h[0]/1e3>nå-o.n);blKlar=nå;
  return`<div class="bsg bll ${o.lys?'blc':''} ${o.opp?'':'n'}" id="bll" data-akse="${o.id}" role="img" aria-label="Price the last ${bsV==='x'?'minute':'5 minutes'}, ${tre(o.slutt)} now"><div id="bla">${o.akse}</div><div class="blk"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" id="bls">${blFlate(o)}</svg></div><div class="bsl" id="ble" style="top:${nf2(o.y(o.slutt))}%"><i></i><b>${tre(o.slutt)}</b></div>${H.map(([t,,a,q])=>`<i class="hpk ${a<0?'s':'b'}" data-p="${q}" style="left:${nf2((o.n-(nå-t/1e3))/blBredde(o)*100)}%;top:${nf2(o.y(q))}%" title="${a<0?'You sold':'You bought'} at ${klok(t)}"></i>`).join('')}${N.map((t,i)=>`<s style="left:${nf2(i/(N.length-1)*100)}%">${t}</s>`).join('')}</div>`;
}
// Rett etter tegningen, før noe vises.
function blStaa(){const E=$('bll');if(!E||E===blNaa.e)return;if(E.dataset.staa===undefined||!blNaa.e)blNaa.e=E;else E.replaceWith(blNaa.e)}
// Hvert sekund, fra prisTikk. Ingenting tegnes når siden er skjult, eller mens et spill er foran.
function blTikk(K,g,v0){
  const E=$('bll');if(!E||!blPaa())return;const nå=Math.floor(Date.now()/1e3);if(nå===blKlar)return;const gikk=nå-blKlar,ett1=gikk===1;blKlar=nå;blFyll(K,g,nå-1);blP.set(nå,v0);
  const o=blTegn(K,g,nå),lik=E.dataset.akse===o.id,s=$('bls');E.dataset.akse=o.id;if(!lik)$('bla').innerHTML=o.akse;else for(const l of $('bla').children)l.classList.toggle('bak',!!bsBak(100-parseFloat(l.style.bottom),o.y(o.slutt)));if(o.lys)s.innerHTML=o.lys;else{const[f,c]=s.children;f.setAttribute('d',blBunn(o));c.setAttribute('d',o.linje)}E.classList.toggle('n',!o.opp);
  // Enden glir med den samme slags bevegelse som linjen, så også den går videre når grafen flyttes inn i en ny tegning.
  const e=$('ble'),fra=e.style.top,top=nf2(o.y(o.slutt))+'%';e.style.transition='none';e.style.top=top;e.lastChild.textContent=tre(o.slutt);if(lik&&ett1)e.animate([{top:fra},{top}],{duration:1000});
  if(lik&&ett1)s.animate([{transform:`translateX(${100/blBredde(o)}%)`},{transform:'none'}],{duration:1000});
  for(const h of E.querySelectorAll('.hpk')){const x=parseFloat(h.style.left)-gikk*100/blBredde(o);x<0?h.remove():h.style.left=x+'%'}
}
