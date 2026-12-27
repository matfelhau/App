/* Musikk per økt: sangene Spotify spilte mens et spill var foran. Av til du slår det på. Settes inn foran start.js av build.py. */
// store.sanger=[[sang, artist, sekunder, album], …], hver sang én gang. De to siste mangler på sanger fra før 0.76.0, og fylles på når sangen spilles igjen. På økta: mu=[nummer i listen, sekunder siden 1970, nummer, sekunder, …], eldst først.
// Måleskriptet leser bare når sang.txt er 1, og den er bare 1 når dette er på og et spill er foran. Bildet hentes aldri her, og ingenting sendes ut.
const MOLANG=120,MOMAKS=8000,MOOKT=400,MOVIS=7;let moSendt=null,moSist=null,moAlle='';
const moPaa=()=>!!store.musokt&&catOf('Spotify')!==HIDE,moPar=x=>{const P=[];for(let i=0;i+1<(x.mu||[]).length;i+=2)P.push([x.mu[i],x.mu[i+1]]);return P};
function moSkriv(alt){const t=moPaa()&&!pauset&&playing()?'1':'';if(t===moSendt&&!alt)return;moSendt=t;return desk.fs.writeFile(DIR+'/sang.txt',t).catch(()=>{moSendt=null})}
// Den samme sangen er ett stykke til den begynner på nytt. Når den begynte, er nå minus hvor langt den er kommet, men aldri før økta eller sangen før.
function moSett(m,nå=Date.now()){
  const t=String(m.t||'').replace(/\s+/g,' ').trim().slice(0,MOLANG),a=String(m.a||'').replace(/\s+/g,' ').trim().slice(0,MOLANG),p=Math.max(0,+m.p||0);if(!moPaa()||!t||!playing())return;
  const x=store.sess.findLast(y=>y.n===cur.n);if(!x||nå-x.e>6e4||nå<x.s)return;const S=store.sanger||=[];let i=S.findIndex(s=>s[0]===t&&s[1]===a);if(i<0){if(S.length>=MOMAKS)return;i=S.push([t,a])-1}
  const l=Math.round(+m.l)||0,al=String(m.al||'').replace(/\s+/g,' ').trim().slice(0,MOLANG),s=S[i];if(l>0&&l<36e3&&!s[2]||al&&!s[3]){S[i]=[t,a,s[2]||(l>0&&l<36e3?l:0),s[3]||al];dirty=true}
  const L=x.mu||[],før=moSist?.x===x?moSist:null,samme=L.length&&L.at(-2)===i&&!(før&&p<før.p-5);moSist={x,p};if(samme||L.length>=MOOKT*2)return;
  x.mu=[...L,i,Math.floor(Math.max(x.s,(L.at(-1)||0)*1e3,nå-p*1e3)/1e3)];dirty=true;
}
function moTom(s){delete s.sanger;for(const x of s.sess||[])if(x?.mu!==undefined)delete x.mu}
// Sanger ingen økt bruker lenger, går ut, og numrene regnes om i samme slengen.
function renskMusokt(s){
  if(s.musokt!==undefined&&s.musokt!==true)delete s.musokt;if(s.moslutt!==undefined&&s.moslutt!==true)delete s.moslutt;const G=Array.isArray(s.sanger)&&s.sanger.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string')?s.sanger:null;if(!G){if(s.sanger!==undefined||(s.sess||[]).some(x=>x?.mu!==undefined))moTom(s);return}
  const N=new Map,ny=[];for(const x of s.sess||[]){if(x?.mu===undefined)continue;const M=[];if(Array.isArray(x.mu))for(let i=0;i+1<x.mu.length;i+=2){const[a,b]=[x.mu[i],x.mu[i+1]];if(!G[a]||!Number.isFinite(b))continue;if(!N.has(a))N.set(a,ny.push(G[a])-1);M.push(N.get(a),b)}if(M.length)x.mu=M;else delete x.mu}
  if(ny.length)s.sanger=ny;else delete s.sanger;
}
/* ---------- På siden for økta ---------- */
const moGanger=()=>{const G=new Map;for(const x of store.sess)for(const[i]of moPar(x))G.set(i,(G.get(i)||0)+1);return G};
const moApnet=x=>has(x.ap||{},'Spotify')&&x.ap.Spotify>=1;
function moOktFelt(x){
  const P=moPar(x).filter(([i])=>store.sanger?.[i]).reverse();
  if(!P.length)return moPaa()?pagar(x)&&moApnet(x)?`<section>${hdr('Music this session','The songs show up here while you play')}</section>`:'':own&&!store.moslutt&&moApnet(x)&&catOf('Spotify')!==HIDE?`<section class="mom">${hdr('Music this session','Spotify was open while you played. MAYA can remember the songs from now on, on this PC only',`<div class="ctl"><button class="bt" data-do="monei">No thanks</button><button class="bt bk" data-do="mopaa">Turn on</button></div>`)}</section>`:'';
  const G=moGanger(),alle=moAlle===JSON.stringify([x.s,x.n]),V=alle?P:P.slice(0,MOVIS),r=P.length-V.length;
  return`<section>${hdr('Music this session',`${fl(P.length,'song')} since ${klok(P.at(-1)[1]*1e3)}`,own?`<button class="bt" data-do="musapne">${ico('Spotify')}Open Spotify</button>`:'')}<div class="moh" aria-hidden="true"><span>Started</span><span>Song</span><span>Heard while you play</span></div><ol class="mol">${V.map(([i,s])=>{const[t,a]=store.sanger[i];return`<li><time>${klok(s*1e3)}</time><div><b class="el" title="${esc(t)}">${esc(t)}</b><span class="m el">${esc(a)}</span></div><span>${fl(G.get(i),'time')}</span></li>`}).join('')}</ol>${r>0||alle&&P.length>MOVIS?`<button class="bt" data-do="moalle" data-id="${mid(x)}">${alle?'Show less':`Show ${r} more`}</button>`:''}</section>`;
}
/* ---------- Av og på ---------- */
function moBryter(paa){
  if(venterPåFil())return draw();if(paa)store.musokt=true;else delete store.musokt;delete store.moslutt;moSist=null;save();moSkriv();draw();
  if(!paa&&store.sanger?.length)skjema('Keep the songs you have?',`<p class="m">MAYA has ${fl(store.sanger.length,'song')} from your sessions. No new ones are added now.</p>`,'Delete the songs',()=>{$('dlg').close();MODO.moslett()}),$('dlg').querySelector('.end .bt').textContent='Keep them';
  else say(paa?'MAYA remembers the songs from now on.':'No more songs are remembered.');
}
const MODO={mopaa:()=>moBryter(true),monei:()=>{store.moslutt=true;save();draw()},moalle:id=>{moAlle=moAlle===id?'':id;draw()},moslett:()=>{
  const S=store.sanger,M=store.sess.filter(x=>x.mu).map(x=>[x,x.mu]);moTom(store);moSist=null;undone=()=>{store.sanger=S;for(const[x,m]of M)x.mu=m};save();draw();say('The songs are deleted.',true)}};
