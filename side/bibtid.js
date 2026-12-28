/* Library: Any time, This week, This month og året. De du har brukt får egen del øverst, og resten står under. Settes inn foran start.js av build.py. */
let btid='';try{const t=localStorage.getItem('altmulig-bibtid');if(['uke','maaned','aar'].includes(t))btid=t}catch{}
const btFra=()=>btid==='uke'?mandag(Date.now()):btid==='maaned'?key(Date.now()).slice(0,7):iAar(),btNavn=k=>k==='uke'?'This week':k==='maaned'?'This month':k==='aar'?iAar():'Any time';
const btOrd=()=>btid==='aar'?`in ${iAar()}`:btNavn(btid).toLowerCase();
// Filteret «Last played» spør om det motsatte, så de to gjelder aldri samtidig.
const btSett=k=>{btid=k;osHusk('bibtid',k);if(k&&bfV.ikke)bfV={...bfV,ikke:''};draw();bfTegn()};
// Spillene du har brukt i perioden, med det mest brukte først, og så de andre slik de var sortert.
function btDel(S){
  const fra=btFra(),til=key(Date.now()),M=new Map;for(const k in store.days)if(k>=fra&&k<=til)for(const n in store.days[k].a)M.set(n,(M.get(n)||0)+store.days[k].a[n]);
  const t=x=>x.m&&M.get(x.m)||0,paa=x=>t(x)>=1||!!kjorer(x),B=S.filter(paa).sort((a,b)=>t(b)-t(a));return{B,R:S.filter(x=>!paa(x)),sum:add(B.map(t))};
}
const btKnapp=av=>`<button class="bt bfso btkn" data-do="btmeny" aria-haspopup="menu" ${av?'disabled':''}>${btNavn(btid)}${ic('chevron-down')}</button>`;
const BTDO={btvelg:btSett,btmeny:()=>{const r=document.querySelector('[data-do=btmeny]').getBoundingClientRect();meny(['','uke','maaned','aar'].map(k=>['',btNavn(k),()=>btSett(k),{valgt:btid===k}]),r.right-210,r.bottom+6)}};
