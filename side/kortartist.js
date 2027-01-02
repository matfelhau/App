/* Cards: artistene du har hørt mest på, med de samme rammene som spillene. Valgt av Mathias 2.1.2027. Settes inn foran start.js av build.py. */
// Kortene regnes av det du har hørt, og teller aldri i spillserien, i Frames eller i andre tall. Navnet på et slikt kort begynner med KAMERKE, så en artist som heter det samme som et spill eller et program, aldri får bildet eller tallene til det.
const KAMERKE='♪:',kaEr=n=>typeof n==='string'&&n.startsWith(KAMERKE),kaNk=n=>n.slice(KAMERKE.length),kortNavn=x=>x.art||vis(x.n);
let kaHusk=[null,null];
// {år eller '': [kortene]}, regnet én gang for det som er hørt. Ett minutt en dag teller i dager på rad, som for spill.
function kaAlle(){
  const P=msAlle();if(kaHusk[0]===P)return kaHusk[1];const Å={'':new Map};
  for(const x of P){if(!x.a||!(x.m>0))continue;for(const y of['',x.k.slice(0,4)]){const M=Å[y]||=new Map;let r=M.get(x.ar);if(!r)M.set(x.ar,r={n:KAMERKE+x.ar,m:0,run:0,best:0,at:null,long:0,D:new Map});r.art=x.a;r.m+=x.m/60;r.D.set(x.k,(r.D.get(x.k)||0)+x.m/60)}}
  const ut=Object.fromEntries(Object.entries(Å).map(([y,M])=>[y,[...M.values()].filter(r=>rang(r.m)!==TOM).map(({D,...r})=>{for(const[k,m]of D)if(m>=1){const d=until(k);r.run=r.at===d-1?r.run+1:1;r.at=d;r.best=Math.max(r.best,r.run)}return r}).sort((a,b)=>b.m-a.m)]));
  kaHusk=[P,ut];return ut;
}
const artSamling=(y='')=>(kaAlle()[y]||[]).map(x=>({...x})),kaFinnes=n=>kaEr(n)&&kaAlle()[''].some(x=>x.n===n);
/* Bildet: ditt eget, så det fra Wikimedia Commons, og ellers forbokstavene. */
const kaSiden=()=>{if(page==='artkort'||page==='samlekort')soft()};
function kaFoto(n){
  const k=kaNk(n),eg=mbBilde('a|'+k);if(eg!==undefined)return eg;if(!own||demo)return undefined;const id=artId(k);if(!id)return undefined;
  if(!ARTB.has(id))artFra(id).then(kaSiden);if(artLeser.has(id))return null;return ARTB.get(id)?.i;
}
const kaMotiv=n=>{const i=kaFoto(n);return i?.naturalWidth?{i,logo:false,u:null}:null},kaVenter=n=>kaFoto(n)===null;
const kaForbokstaver=n=>{const O=n.replace(/^the\s+/i,'').split(/[\s\-&+,/]+/).map(o=>o.match(/[\p{L}\p{N}]/u)?.[0]).filter(Boolean);return(O.length>1?O[0]+O[1]:[...n.replace(/[^\p{L}\p{N}]/gu,'')].slice(0,2).join('')||'♪').toUpperCase()};
const KABOK=new Map;
// Tegnes i samme skrift som resten, og på nytt når skriften er lastet.
function kaBokstaver(n){
  const t=kaForbokstaver(kaAlle()[''].find(x=>x.n===n)?.art||kaNk(n)),k=t+skrift;let b=KABOK.get(k);
  if(!b){const c=document.createElement('canvas');c.width=c.height=480;const g=c.getContext('2d');g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let s=270;g.font=`600 ${s}px Geist,"Segoe UI",sans-serif`;const w=g.measureText(t).width;if(w>440)s*=440/w;g.font=`600 ${s}px Geist,"Segoe UI",sans-serif`;const m=g.measureText(t);g.fillText(t,240,240+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);b=new Image;b.onload=()=>{b.klar=true;kaSiden()};b.src=c.toDataURL();KABOK.set(k,b)}
  return b.klar?[b,0]:[null,0,1];
}
// Siden Artists: alle artistene med kort, i det året som er valgt øverst.
function kortartside(){
  const A=kaAlle(),Y=Object.keys(A).filter(y=>y&&y<=iAar()&&A[y].length).sort().reverse(),y=valgtSerie(Y),K=artSamling(y==='alle'?'':y),låst=y!=='alle'&&y<iAar();
  return['Cards','',serieValg(Y)+kortVelger('artkort'),`<section class="kpg">${hdr(y==='alle'?'Your artists':'Artists '+y,låst?'Locked':'')}${K.length?`<div class="kg">${K.map(x=>kortprogRute(x,artAdr(x.art),'art:'+kv0(y),låst)).join('')}</div>`:tomSide('mic-vocal','No artist cards yet',låst?`No artist was played for 10 hours in ${y}.`:'Listen to an artist for 10 hours to get their card.')}</section>`+kortprogFjor(y,Y,K,artSamling,'artists',x=>artAdr(x.art),'art:')];
}
