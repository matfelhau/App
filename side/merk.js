/* Hva gjorde du i økta: én merkelapp per økt. Settes inn foran start.js av build.py. */
// Merkelappen ligger på økten som x.k. store.merker={spill:[navn]} er lagret først når Mathias har laget eller endret noe.
const MERKER={Minecraft:['Building','Mining','With friends'],'Counter-Strike 2':['Ranked','Casual','With friends'],'Genshin Impact':['Exploring','Bosses','Events'],'Rocket League':['Ranked','Casual','With friends'],Valheim:['Building','Exploring','Bosses']},MSTD=['Story','Exploring','With friends'],MLANG=20;
let mspill='';
const merkerFor=n=>has(store.merker||{},n)&&Array.isArray(store.merker[n])?store.merker[n]:has(MERKER,n)?MERKER[n]:MSTD;
const merkOkt=id=>{const[s,n]=JSON.parse(id);return store.sess.findLast(x=>x.s===s&&x.n===n)},mid=(x,...r)=>esc(JSON.stringify([(x.hele||x).s,x.n,...r]));
const merkKnapper=x=>`<div class="mrk vk" role="group" aria-label="Tag">${[...new Set([...merkerFor(x.n).slice(0,3),...(x.k?[x.k]:[])])].map(t=>`<button data-do="merk" data-id="${mid(x,t)}" aria-pressed="${x.k===t}">${esc(t)}</button>`).join('')}<button data-do="nymerk" data-id="${mid(x)}">+ New</button></div>`;
// store.ikkespor er spillene MAYA ikke spør om. Merkelapper kan fortsatt settes i Sessions.
const spor=n=>!(Array.isArray(store.ikkespor)&&store.ikkespor.includes(n));
let mmeny=false;
const merkRad=x=>spor(x.n)?`<div class="mrr"><span>What did you do?</span>${merkKnapper(x)}<span class="kalw mmw"><button class="bt mmk" data-do="mmeny" aria-expanded="${mmeny}" aria-label="More">${ic('ellipsis')}</button>${mmeny?`<div class="kal meny mml"><button data-do="slipp" data-id="${esc(x.n)}">Don’t ask for ${esc(vis(x.n))}</button></div>`:''}</span></div>`:'';
function settSpor(n,ja){const L=(Array.isArray(store.ikkespor)?store.ikkespor:[]).filter(y=>y!==n);store.ikkespor=ja?L:[...L,n];mmeny=false;save()}
document.addEventListener('click',e=>{if(mmeny&&!e.target.closest?.('.mmw')){mmeny=false;draw();oktBoksNy()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&mmeny){mmeny=false;draw();document.querySelector('.mmk')?.focus()}});
const merkKnapp=x=>`<button class="mkn ${x.k?'har':''}" data-do="merkvelg" data-id="${mid(x)}" aria-label="${esc(x.k?`Change tag, ${x.k}`:`Add tag to ${vis(x.n)}`)}">${x.k?esc(x.k):'Add tag'}</button>`;
function settMerk(x,t){if(!x)return;smkRettet(x);if(t)x.k=t;else delete x.k;mspill=x.n;save();$('dlg').close();draw();oktBoksNy()}
// Samme navn med andre store bokstaver er den samme merkelappen.
function lagMerk(x,t){t=t.trim().replace(/\s+/g,' ').slice(0,MLANG).trim();if(!x||!t)return;const L=merkerFor(x.n),f=L.find(y=>y.toLowerCase()===t.toLowerCase());if(!f)(store.merker||={})[x.n]=[t,...L].slice(0,12);settMerk(x,f||t)}
const merkTid=(n,fra)=>{const T=new Map;let u=0;for(const x of gameSess())if(x.n===n&&x.s>=fra)x.k?T.set(x.k,(T.get(x.k)||0)+x.m):u+=x.m;return[rank(T),u]};
function merkdel(){
  const fra=+dayAt(83),S=gameSess().filter(x=>x.k&&x.s>=fra);if(!S.length)return'';
  const G=[...new Set([...S].reverse().map(x=>x.n))],n=G.includes(mspill)?mspill:G[0],[T,u]=merkTid(n,fra),tot=add(T.map(x=>x[1]))+u,A=G.filter(g=>g!==n);
  const venstre=hdr('Where the time went',`${esc(n)}, ${dur(tot)} in the last 12 weeks`,`<button class="bt" data-do="merkendre" data-id="${esc(n)}">Change tags</button>`)+[...T,...(u>=1?[['Not tagged',u]]:[])].map(([t,m],i)=>`<div class="${i<T.length?'':'ut'}">${line(t,dur(m),m/tot*100)}</div>`).join('');
  return A.length?`<div class="r mrd"><section>${venstre}</section><section>${hdr('Tags in your other games','')}${A.slice(0,5).map(g=>{const[X]=merkTid(g,fra);return`<button class="hl" data-do="merkspill" data-id="${esc(g)}">${ico(g)}<div><b class="el">${esc(vis(g))}</b><span class="m el">Mostly ${esc(X[0][0])}, ${dur(X[0][1])}</span></div>${ic('chevron-down')}</button>`}).join('')}</section></div>`:`<section class="mrd">${venstre}</section>`;
}
function endreMerker(n,nye){ // nye er [[gammelt navn, nytt navn]]. Tomt navn tar merkelappen bort.
  const M=new Map(nye.map(([a,b])=>[a,b.trim().replace(/\s+/g,' ').slice(0,MLANG).trim()])),L=[];for(const b of M.values())if(b&&!L.some(x=>x.toLowerCase()===b.toLowerCase()))L.push(b);
  const til=b=>L.find(x=>x.toLowerCase()===b.toLowerCase());const nytt=k=>M.get(k)?til(M.get(k)):'';
  for(const x of store.sess)if(x.n===n){if(x.j)x.j=x.j.map(([s,e,m,k,h])=>[s,e,m,M.has(k)?nytt(k):k,h]);if(x.k!==undefined&&M.has(x.k)){const b=nytt(x.k);if(b!==x.k)smkRettet(x);if(b)x.k=b;else delete x.k}}
  if(L.length)(store.merker||={})[n]=L;else if(store.merker)delete store.merker[n]; // er alle tatt bort, kommer forslagene tilbake
  save();$('dlg').close();draw();
}
const MERKDO={
  merk:id=>{const x=merkOkt(id),t=JSON.parse(id)[2];settMerk(x,x?.k===t?'':t)},
  merkvelg:id=>{const x=merkOkt(id);if(x)box(`What did you do in ${esc(visX(x))}?`,`<p class="m s">${nearT(x.s)}, ${klok(x.s)}. ${dur(x.m)}.</p>${merkKnapper(x)}${spor(x.n)?'':`<p class="m msv">MAYA doesn’t ask about ${esc(visX(x))} after you play. <button class="bt" data-do="sporigjen" data-id="${esc(x.n)}">Ask again</button></p>`}`)},
  nymerk:id=>{oktBoksHusk();const x=merkOkt(id);if(x)skjema('New tag',`<label>Name<input class="in" maxlength="${MLANG}" placeholder="For example Building" required></label>`,'Add',()=>lagMerk(x,$('dlg').querySelector('input').value))},
  mmeny:()=>{mmeny=!mmeny;draw();oktBoksNy()},slipp:n=>{settSpor(n,false);undone=()=>settSpor(n,true);draw();oktBoksNy();say(`MAYA won’t ask about ${n}. You can turn it on again from a tag in Sessions.`,true)},sporigjen:n=>{settSpor(n,true);$('dlg').close();draw();say(`MAYA asks about ${n} again.`)},
  merkspill:n=>{mspill=n;draw()},
  merkendre:n=>{const L=[...new Set([...merkerFor(n),...store.sess.filter(x=>x.n===n&&x.k).map(x=>x.k)])];skjema(`Tags in ${esc(n)}`,`<p class="m">New names also change your old sessions. Clear a name to remove the tag.</p>${L.map(t=>`<input class="in" maxlength="${MLANG}" value="${esc(t)}" data-t="${esc(t)}" aria-label="Tag">`).join('')}`,'Save',()=>endreMerker(n,[...$('dlg').querySelectorAll('input')].map(e=>[e.dataset.t,e.value])))}};
