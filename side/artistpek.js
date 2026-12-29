/* Boksen når du peker på en sang eller en artist: bildet, tre tall, en stolpe for hver dag og sangen du har hørt mest. Samme form som for et spill, og et trykk åpner artisten. Settes inn foran start.js av build.py. */
// Alt som lenker til en artist på en side, har boksen. Navnet på en sang har den ikke. Der du alt er på siden til artisten, kommer den ikke.
const apNavn=e=>{if(e.dataset.artist)return e.dataset.artist;const h=(e.getAttribute('href')||'').split('/');if(h[0]!=='#musikk'||!h[1]||h[2]==='album')return'';try{return decodeURIComponent(h[1]).trim()}catch{return''}};
const apHer=a=>page==='musikk'&&sjNokkel(msArtist())===sjNokkel(a);
function artistInfo(a){
  const k=sjNokkel(a||''),A=k?msAlle().filter(x=>x.ar===k):[],T=msSum(A);if(!T.m||apHer(a))return'';
  const n=A.at(-1).a,D=PEKB.map(b=>add(A.filter(x=>x.k===key(dayAt(b))).map(x=>x.m))/60),uke=add(D),s=T.S[0];queueMicrotask(settArtister);
  return`<div class="pekb" data-artpek="${esc(n)}"><span class="pekb-b arpkb" style="--t:${artFarge(k)}">${artBolge(k)}</span><div class="pekb-n">${artBolge(k,'app')}<b><span class="el">${esc(n)}</span>${ic('chevron-right')}</b><span>${near(-until(A.at(-1).k))}</span></div><dl>${[['Last 7 days',pekTid(uke)],['Plays',nf(T.n)],['All time',msTid(T.m)]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>${pekStolper(D,pekDager(0),6)}${s?`<p class="el">Most played: ${esc(s.t)}</p>`:''}</div>`;
}
TITT.push(['#view :is([data-artist],a[href^="#musikk/"]:not([href*="/song/"])):not(.muvei *,.meny *,.abg *,[data-artistpan] *)',250,e=>artistInfo(apNavn(e)),e=>'art'+sjNokkel(apNavn(e))+'|'+(e.dataset.artist?'':e.getAttribute('href')),true]);
document.addEventListener('click',e=>{const k=!e.button&&!e.defaultPrevented&&e.target.closest?.('[data-artpek]');if(k){tittBort();location.hash=artAdr(k.dataset.artpek)}});
