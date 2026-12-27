/* Snarveiene som store ikoner, ett kort for hver gruppe. Settes inn foran app.js av build.py. */
function grupper(){
  const q=night(),G=[...new Set(store.links.map(l=>l.g))].sort((a,b)=>(b===q)-(a===q)||!a-!b||a.localeCompare(b,'en'));
  const stor=g=>g===q||store.links.filter(l=>l.g===g).length>2,smaa=G.filter(g=>!stor(g)),alene=smaa.length%2?smaa.at(-1):null; // et lite kort uten nabo får hele bredden
  return`<div class="gg">${G.map(g=>{const L=store.links.filter(l=>l.g===g),w=stor(g)||g===alene,k=w?Math.max(4,Math.min(6,L.length+1)):Math.min(3,L.length+1);
    return`<div class="gc ${w?'w':''}" style="--g:var(--${g===q?'gr':/^ai$/i.test(g)?'li':g?'bl':'ga'})">${hdr(esc(vis(g)||'No group'),L.length>1?ramse((n=>n.length>4?[...n.slice(0,3),`${n.length-3} more`]:n)(L.map(l=>esc(l.n)))):'',g&&L.length>1?`<button class="bt ${g===q?'bk':''}" data-do="group" data-id="${esc(g)}">${ic('play')}Open all ${L.length}</button>`:'')}
    <div class="gi" style="--k:${k}">${L.map(l=>`<div class="wrap"><button data-do="open" data-id="${l.id}"><span class="ap">${ico(l.n)}${erApen(l)?'<u role="img" aria-label="Open now"></u>':''}</span><b class="el">${esc(l.n)}</b></button><button class="rm" data-do="dellink" data-id="${l.id}" aria-label="Remove ${esc(l.n)}">✕</button></div>`).join('')}<button class="pn" data-do="newlink" data-id="${esc(g)}"><u>+</u>Add</button></div>${own&&g?medRad(g):''}</div>`}).join('')}</div>`;
}
