/* Musikk per økt: sangene Spotify spilte mens et spill var foran. Følger bryteren for musikken i lytt.js. Settes inn foran start.js av build.py. */
// store.sanger=[[sang, artist, sekunder, album, appen], …], hver sang én gang per app. Appen mangler på sanger fra før 0.96, og sekunder og album på sanger fra før 0.76.0, og fylles på når sangen spilles igjen. På økta: mu=[nummer i listen, sekunder siden 1970, nummer, sekunder, …], eldst først.
// Måleskriptet leser bare når sang.txt er 1, og den er 1 mens et spill er foran (hvert 30. sekund) og 2 ellers (hvert 15.). Alt du hører på, ligger i lytt.js. Bildet hentes aldri her, og ingenting sendes ut.
const MOMAKS=3e4,MOOKT=400,MOVIS=7;let moSendt=null,moAlle='';
const moPaa=()=>lyPaa(),moRaa=(x,visning=false)=>{const P=[];for(let i=0;i+1<(x.mu||[]).length;i+=2)P.push([visning&&store.sanger?lyKan(store.sanger,x.mu[i]):x.mu[i],x.mu[i+1]]);return P};
// Bare visningen slår sammen like sanger. Ved redigering må appen følge med.
const moPar=x=>moRaa(x,true);
function moSkriv(alt){const t=pauset||!lyPaa()?'':playing()?'1':'2';if(!t)lySist=null;if(t===moSendt&&!alt)return;moSendt=t;return desk.fs.writeFile(DIR+'/sang.txt',t).catch(()=>{moSendt=null})}
// lySett har alt avgjort om dette er en ny avspilling (lyNy), så økta og Music teller likt. Når den begynte, er nå minus hvor langt den er kommet, men aldri før økta eller sangen før.
function moSett(m,nå=Date.now()){
  const t=lyRen(m.t),a=lyRen(m.a);if(!lyMed(m)||m.dm===1||!t||lyReklame(m)||!playing())return;
  const x=store.sess.findLast(y=>y.s<=nå&&y.n===cur.n);if(!x||nå-x.e>6e4)return;const S=store.sanger||=[];const ap=lyAppen(m);let i=S.findIndex(s=>s[0]===t&&s[1]===a&&s[4]===ap);if(i<0){if(S.length>=MOMAKS)return;i=S.push([t,a,0,'',ap])-1}
  // Lengden og plassen er de lySett har sjekket, for Windows kan gi tallene til sangen før.
  const h=lySist&&store.lytt?.[lySist.i],kj=h?.[0]===t&&h[1]===a,p=kj?lySist.p:Math.max(0,+m.p||0),l=kj?h[2]:Math.round(+m.l)||0,al=lyRen(m.al),s=S[i];if(l>0&&l<36e3&&!s[2]||al&&!s[3]){S[i]=[t,a,s[2]||(l>0&&l<36e3?l:0),s[3]||al,ap];dirty=true}
  const L=x.mu||[],kjent=L.some((v,j)=>j%2===0&&v===i);if(kjent&&!lyNy||L.length>=MOOKT*2)return;
  x.mu=[...L,i,Math.floor(Math.max(x.s,(L.at(-1)||0)*1e3,nå-p*1e3)/1e3)];dirty=true;
}
function moTom(s){delete s.sanger;endrUtenMus(s);for(const x of s.sess||[])if(x?.mu!==undefined)delete x.mu}
// Sanger ingen økt bruker lenger, går ut, og numrene regnes om i samme slengen.
function renskMusokt(s){
  if(s.moslutt!==undefined&&s.moslutt!==true)delete s.moslutt;const G=Array.isArray(s.sanger)?s.sanger.map(x=>helSang(x)?x:null):null;if(!G){if(s.sanger!==undefined||(s.sess||[]).some(x=>x?.mu!==undefined))moTom(s);return}
  const N=new Map,ny=[];for(const x of s.sess||[]){if(x?.mu===undefined)continue;const M=[];if(Array.isArray(x.mu))for(let i=0;i+1<x.mu.length;i+=2){const[a,b]=[x.mu[i],x.mu[i+1]];if(!G[a]||!Number.isFinite(b))continue;if(!N.has(a))N.set(a,ny.push(G[a])-1);M.push(N.get(a),b)}if(M.length)x.mu=M;else delete x.mu}
  if(ny.length)s.sanger=ny;else delete s.sanger;
}
/* ---------- På siden for økta ---------- */
const moGanger=()=>{const G=new Map,nå=Date.now();for(const x of store.sess)if(x.s<=nå)for(const[i,t]of moPar(x))if(t<=nå/1e3)G.set(i,(G.get(i)||0)+1);return G};
const moApnet=x=>has(x.ap||{},'Spotify')&&x.ap.Spotify>=1;
function moOktFelt(x){
  const nå=Date.now()/1e3,P=moPar(x).filter(([i,t])=>t<=nå&&store.sanger?.[i]).reverse();
  if(!P.length)return moPaa()?pagar(x)&&moApnet(x)?`<section>${hdr('Music this session','')}</section>`:'':own&&!store.moslutt&&moApnet(x)&&catOf('Spotify')!==HIDE?`<section class="mom">${hdr('Music this session','Spotify was open while you played. MAYA can remember the songs from now on, on this PC only',`<div class="ctl"><button class="bt" data-do="monei">No thanks</button><button class="bt bk" data-do="lypaa">Turn on</button></div>`)}</section>`:'';
  const G=moGanger(),alle=moAlle===JSON.stringify([x.s,x.n]),V=alle?P:P.slice(0,MOVIS),r=P.length-V.length;
  return`<section>${hdr('Music this session',`${fl(P.length,'song')} since ${klok(P.at(-1)[1]*1e3)}`,own?`<button class="bt" data-do="musapne">${ico('Spotify')}Open Spotify</button>`:'')}<div class="moh" aria-hidden="true"><span>Started</span><span>Song</span><span>Heard while you play</span></div><ol class="mol">${V.map(([i,s])=>{const[t,a]=store.sanger[i];return`<li><time>${klok(s*1e3)}</time><div><b class="el" title="${esc(t)}">${esc(t)}</b><span class="m el">${esc(a)}</span></div><span>${fl(G.get(i),'time')}</span></li>`}).join('')}</ol>${r>0||alle&&P.length>MOVIS?`<button class="bt" data-do="moalle" data-id="${mid(x)}">${alle?'Show less':`Show ${r} more`}</button>`:''}</section>`;
}
const MODO={monei:()=>{store.moslutt=true;save();draw()},moalle:id=>{moAlle=moAlle===id?'':id;draw()}};
