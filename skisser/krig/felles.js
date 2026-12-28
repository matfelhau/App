// Tilfeldige tall med frø, og oppdiktede uker.
exports.ran=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// En dag: minutter per spill, minutter musikk utenom spill, minutter koding og AI, meter mus
exports.dag=(r,o)=>{const G=Array(o.spill).fill(0),d={G,mus:0,mu:0,ko:0};if(r()<o.fri)return d;
  let m=o.min*(.4+1.2*r());while(m>5){const del=Math.min(m,40+r()*110);let x=r(),i=0;while(i<o.spill-1&&(x-=o.v[i])>0)i++;G[i]+=del;m-=del}
  d.mu=60*r()*2;d.ko=o.ko*(.3+1.4*r());d.mus=o.mus*(.5+r());return d};
exports.vekt=(n,s)=>{const v=Array.from({length:n},(_,i)=>1/(i+1)**s),t=v.reduce((a,b)=>a+b);return v.map(x=>x/t)};
exports.pct=(L,p)=>[...L].sort((a,b)=>a-b)[Math.min(L.length-1,Math.floor(L.length*p))];
