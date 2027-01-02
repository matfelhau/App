/* Det kodene gir: bildet av hver ting, og summen av kodene du har brukt (Mathias valgte ga-gavebilde og ga-kodesum A 2.1.2027). Settes inn foran koder.js av build.py. */
// Bare Star Rail har ekte bilder av tingene. Kjenner MAYA ikke en av dem i en kode, står hele koden som tekst, så bilde og tekst aldri blandes i en rad.
const KGVS=/star ?rail/i,kgvBokst=t=>String(t).toLowerCase().replace(/[^a-z]/g,'').replace(/s$/,''),kgvNk=n=>'sr|ting|'+kgvBokst(n);
// «60 Stellar Jade, 3 Traveler’s Guide» blir [{a:60,n:'Stellar Jade'}, …]. Tallet kan også stå bakerst («Credits x50,000»). Uten tall er det én.
const kgvDel=t=>String(t||'').split(/,\s+|\s+(?:and|&)\s+(?=\d)/).map(x=>{x=x.trim();const m=/^(\d[\d,.]*)\s*(k)?\s*[x×]?\s+(.+)$/i.exec(x)||(m=>m&&[0,m[2],m[3],m[1]])(/^(.+?)\s*[x×]\s*(\d[\d,.]*)(k)?$/i.exec(x));
  return m?{a:Math.round(+m[1].replace(/[,.](?=\d{3}(?:\D|$))/g,'').replace(/[,.]+$/,'')*(m[2]?1000:1)),n:m[3].trim()}:{a:1,n:x,uten:1}}).filter(x=>x.n&&Number.isFinite(x.a)&&x.a>0);
const kgvIk=(n,D)=>KGVS.test(n)&&D.length>0&&D.every(x=>!x.uten&&tkI[kgvNk(x.n)]),kgvBilde=x=>`<img src="${tkI[kgvNk(x.n)]}" alt="" decoding="sync">`;
function kgvGave(n,t){
  const D=kgvDel(t),[a,...r]=t.split(/,\s+/);
  if(!kgvIk(n,D))return`<span class="kdrg"><b>${esc(a)}</b>${r.length?`<span class="m">${esc(r.join(', '))}</span>`:''}</span>`;
  // Er det mer enn to ting, får navnene ikke plass i raden. Da står de når du peker på bildet eller går til det med tastaturet.
  const tett=D.length>2;return`<span class="kdrg kgvr${tett?' kgvt':''}">${D.map(x=>`<span class="kgve"${tett?` tabindex="0" role="img" aria-label="${nf(x.a)} ${esc(x.n)}" data-eget data-tip="${esc(x.n)}"`:''}>${kgvBilde(x)}<span><b>${nf(x.a)}</b>${tett?'':`<span class="m">${esc(x.n)}</span>`}</span></span>`).join('')}</span>`;
}
// Summen av kodene du har krysset av, per spill. En kode som ikke virket, teller ikke, og den samme koden teller én gang.
function kgvRegn(n){
  const K=new Map,T=new Map;for(const[,r]of Object.entries(kdrB()).sort((a,b)=>(b[1]?.[0]||0)-(a[1]?.[0]||0)))if(Array.isArray(r)&&Number.isFinite(r[0])&&r[6]!==1&&KDRKODE.test(r[1])&&typeof r[2]==='string'&&typeof r[3]==='string'&&gkfSamme(r[3],n))if(!K.has(r[1].toLowerCase()))K.set(r[1].toLowerCase(),r[2]);
  for(const t of K.values())for(const x of kgvDel(t)){const k=kgvBokst(x.n)||x.n,f=T.get(k);if(f){f.a+=x.a;f.g++;if(x.n.length>f.n.length)f.n=x.n}else T.set(k,{a:x.a,n:x.n,g:1})}
  // Det flest koder gir, står først.
  return{ant:K.size,T:[...T.values()].sort((a,b)=>b.g-a.g||a.a-b.a)};
}
function kgvSum(S,navn){
  const L=S.map(n=>[n,kgvRegn(n)]).filter(([,r])=>r.T.length);if(!L.length)return'';const sum=L.reduce((s,[,r])=>s+r.ant,0);
  return`<section class="kdrspill kgvs"><header data-kdrg="s"><h2>From your codes</h2><span class="m">${fl(sum,'code')} used</span></header>${L.map(([n,r])=>{const ik=KGVS.test(n)&&r.T.some(x=>tkI[kgvNk(x.n)]);return`${navn?`<h3 data-kdrg="s${esc(n)}">${ico(n)}<span>${esc(vis(n))}</span></h3>`:''}<ul>${r.T.map(x=>`<li>${ik?tkI[kgvNk(x.n)]?kgvBilde(x):ico(n):''}<b>${nf(x.a)}</b><span class="m">${esc(x.n)}</span></li>`).join('')}</ul>`}).join('')}</section>`;
}
// Bildene gjøres klare når kodene er lest, så de står der når du åpner siden. De hentes én gang og blir liggende på PC-en.
let kgvNr=0;
async function kgvHent(igjen=0){
  if(!own||demo||!loaded)return;const nr=++kgvNr,K=new Set;for(const n of gqOrden())if(KGVS.test(n))for(const t of[...gnFunn('kode').filter(x=>gkfSamme(x.spill,n)).map(x=>x.n),...Object.values(kdrB()).filter(r=>Array.isArray(r)&&typeof r[3]==='string'&&gkfSamme(r[3],n)).map(r=>r[2])])for(const x of kgvDel(t))if(kgvBokst(x.n).length>1)K.add(kgvNk(x.n));
  const M=[...K].filter(k=>!tkI[k]);if(!M.length)return;for(const k of M)tkTrengs.add(k);
  if(tkGang){if(igjen<20)setTimeout(()=>nr===kgvNr&&kgvHent(igjen+1),1500);return}await tkHent();if(page==='koder'&&M.some(k=>tkI[k]))soft();
}
