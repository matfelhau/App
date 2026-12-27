/* Søket: spillene dine, det du kan åpne, og sidene. Settes inn foran app.js av build.py. */
// Hvert treff er [ikon, navn, tekst til høyre, det som skjer]. «Open all» ligger sist, så Enter aldri åpner en hel gruppe ved et uhell.
// «cs» og «cs2» finner Counter-Strike 2: første bokstav i hvert ord, og hele tall.
const forbokst=n=>(n.toLowerCase().match(/[\p{L}\p{N}’']+/gu)||[]).map(o=>/^\d/.test(o)?o:o[0]).join('');
// Hvor mange feil som skal til fra q til begynnelsen av o: feil, manglende, ekstra eller ombyttet bokstav.
function skrivefeil(q,o){
  let p2=[],p=Array.from({length:o.length+1},(_,j)=>j);
  for(let i=1;i<=q.length;i++){const r=[i];for(let j=1;j<=o.length;j++){r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(q[i-1]===o[j-1]?0:1));if(i>1&&j>1&&q[i-1]===o[j-2]&&q[i-2]===o[j-1])r[j]=Math.min(r[j],p2[j-2]+1)}p2=p;p=r}
  return Math.min(...p);
}
// Én feil i korte ord og to i lange. Første bokstav må stemme, ellers blir det for mange gale treff.
const nesten=(q,n)=>{const f=q.length<4?0:q.length<8?1:2,O=n.toLowerCase().split(/[^\p{L}\p{N}’']+/u).filter(Boolean);return f>0&&O.some((_,i)=>{const o=O.slice(i).join(' ');return o[0]===q[0]&&skrivefeil(q,o)<=f})};
// Før du skriver noe, står de siste spillene dine klare.
const siste=()=>{const uke=group(6,0,'c:Spill','a'),N=[...new Set(gameSess().map(x=>x.n).reverse())].slice(0,4);return N.length?[['Played lately',N.map(n=>[ico(n),n,uke.get(n)>=1?dur(uke.get(n))+' this past week':'',tilSide(n)])]]:[]};
let sok=false; // siden til et spill ble åpnet fra søket
const tilSide=n=>()=>{sok=true;location.hash=sideAdr(n);if(sideNavn===n)sok=false};
const treff=q=>{const kort=q.replace(/\s+/g,''),G=finnTreff(n=>n.toLowerCase().includes(q)||kort.length>1&&forbokst(n).startsWith(kort));return G.length?G:finnTreff(n=>nesten(q,n))};
function finnTreff(m){
  const gå=h=>()=>{if(location.hash==='#'+h)draw();else location.hash=h},sy=i=>`<span class="sy">${ic(i)}</span>`,L=store.links.filter(l=>m(l.n)),B=synlige().filter(x=>x.s==='ok'&&m(x.n)&&!L.some(l=>likt(l.n)===likt(x.n))),navn=new Set([...L,...B].map(l=>l.n.toLowerCase()));
  return[['Games',samling().filter(x=>x.m>=1&&m(x.n)).slice(0,4).map(x=>[ico(x.n),x.n,dur(x.m),tilSide(x.n)])],
    ['Open',[...L.map(l=>[ico(l.n),l.n,vis(l.g||''),()=>launch(l)]),...start.filter(a=>m(a.n)&&!navn.has(a.n.toLowerCase())).map(a=>[ico(a.n),a.n,'',()=>launch({n:a.n,u:'app:'+a.id})]),...B.map(x=>[spillIko(x),x.n,x.v.b==='HoYoPlay'?'Open HoYoPlay':'Play',()=>startSpill(x)])].slice(0,5)],
    ['Pages',[...PAGES,['uka','Your week','calendar'],['jakten','Your hunt','layers']].filter(p=>m(p[1])).slice(0,4).map(p=>[sy(p[2]),p[1],'',gå(p[0])])],
    ['Open a whole group',[...new Set(store.links.map(l=>l.g).filter(g=>g&&m(vis(g))))].slice(0,2).map(g=>[sy('play'),vis(g),fl(store.links.filter(l=>l.g===g).length,'shortcut'),()=>openAll(g)])]].filter(g=>g[1].length);
}
