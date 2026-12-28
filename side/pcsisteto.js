/* PC time, Overview: de siste to timene som en stripe under fanene. Pauser er tomme. Settes inn foran start.js av build.py. */
// Samme blokker som i kalenderen, men fra fem minutter, for her er det bedre plass.
// Timer eller prosent på hele Overview. Valget står i Settings under Pages og huskes på PC-en.
let pcPst=false;try{pcPst=localStorage.getItem('altmulig-pcenhet')==='1'}catch{}
const pcAndel=(m,tot)=>{const p=tot>0?m/tot*100:0;return p&&p<.1?'<0.1%':(p&&p<9.95?p.toFixed(1):Math.round(p))+'%'},pcEnhet=(m,tot)=>pcPst?pcAndel(m,tot):dur(m);
const pcEnhetValg=(row,ss)=>row('Time for each type and program','On PC time, Overview',ss('pcenhet',pcPst?'1':'',[['','Hours'],['1','Per cent']],'Show time as'));
const PCHPDO={pcenhet:k=>{pcPst=!!k;try{localStorage.setItem('altmulig-pcenhet',k)}catch{}draw()}};
const P2T=72e5,P2MINST=300;
function pcSisteTo(){
  const til=Date.now(),fra=til-P2T,B=[];for(const k of new Set([key(fra),key(til)])){const d=store.days[k];if(!d?.f)continue;B.push(...pkFine(k,d.f,Object.keys(d.f).filter(n=>catOf(n)!==HIDE),P2MINST))}
  const V=B.filter(b=>b.e>fra&&b.s<til);if(!V.length)return'';
  // Det som begynte før de to timene, kuttes der, også innholdet. Tallet i blokken er tiden i programmet, ikke lengden på blokken.
  const D=V.map(b=>{const L=b.L.map(x=>({n:x.n,vekt:x.vekt,s:Math.max(fra,x.s),e:Math.min(til,x.e)})).filter(x=>x.e>x.s),M=new Map;for(const x of L)M.set(x.n,(M.get(x.n)||0)+(x.e-x.s)*x.vekt/6e4);const s=Math.max(fra,b.s),e=Math.min(til,b.e),sum=add([...M.values()]);
    if(sum>(e-s)/6e4)for(const[n,m]of M)M.set(n,m*(e-s)/6e4/sum);
    return{s,e,hs:b.s,he:b.e,M,n:catOf(b.n)==='Spill'||!M.size?b.n:pkMest(M)}}).filter(b=>b.M.size&&b.e-b.s>=6e4),x=t=>(t-fra)/P2T*100;if(!D.length)return'';
  const naa=child&&!pauset&&cur&&catOf(cur.n)!==HIDE?`<span><i></i>${esc(vis(cur.n))} now</span>`:'',A=[];for(let t=Math.ceil(fra/18e5)*18e5;t<til;t+=18e5)if(x(t)>2&&x(t)<98)A.push(t);
  return`<section class="p2t"><div><b>Last two hours</b>${naa}</div><div class="p2b">${D.map(b=>{const sp=catOf(b.n)==='Spill',s=sp?'':pkStripe(b),w=x(b.e)-x(b.s),fl=b.M.size>1;return`<a href="${progAdr(b.n)}" class="${sp?'spl':''} ${s?'fl':''}" style="left:${x(b.s).toFixed(2)}%;width:calc(${w.toFixed(2)}% - 2px);--q:${pkFarge(b.n)};${s.replace('linear-gradient(','linear-gradient(90deg,')}" data-tip="${esc(`${fl?'':vis(b.n)+'\n'}${pkT(b.hs)} to ${pkT(b.he)}${fl?'\n'+pdRader(b.M):''}`)}">${w<2?'':`<span>${ico(b.n)}<b>${esc(vis(b.n))}</b><em>${dur(b.M.get(b.n)??(b.e-b.s)/6e4)}</em></span>`}</a>`}).join('')}<u></u></div><div class="p2a" aria-hidden="true">${A.map(t=>`<span style="left:${x(t).toFixed(2)}%">${pkT(t)}</span>`).join('')}</div></section>`;
}
