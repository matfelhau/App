/* Music, Songs: finn sangen når du bare husker en linje (mu-linje). Valgt av Mathias 2.1.2027. Settes inn etter musang.js av build.py. */
// Hovedprogrammet (linjesok.js i program/src) har de ulike ordene i hver sang, og gir bare navnene på sangene som har alle. Linjen hentes for høyst tre av dem. Resten står uten linje, og den hentes når du trykker Play.
// LSQ={q: søket, st: 'ser' til svaret er her, n: ordene, har og av: sangene MAYA har lest av dem du har hørt to ganger, ute: andre sanger har ordene også, R: [{t, a, l: {s, d}, {} når ordene ikke står sammen, eller null når den ikke er hentet}]}. Linjen ligger bare i minnet.
const LSQVENT=350,LSQTID=2500,LSQVIS=20;let LSQ=null,lsqNr=0,lsqUr=null,lsqLaster='',lsqSendt='',lsqNeste=0,lsqHopp=0;
const lsqNk=x=>x.t+'\n'+x.a,lsqKan=q=>!!own&&!demo&&lyPaa()&&(/\S\s+\S/.test(q)||q.length>4||/[\u3040-\u30ff\u4e00-\u9fff].*[\u3040-\u30ff\u4e00-\u9fff]/.test(q)),lsqTegn=()=>{if(page==='musikk'&&muFane==='musang'&&!muDyp())soft()};
// Sangene du har hørt minst to ganger, de mest spilte først. Sendes når listen er en annen enn sist.
function lsqSend(){
  if(!own||demo||!loaded||iVente(lsqNeste,36e5))return;lsqNeste=Date.now()+6e5;const D=new Map((store.lytt||[]).map(x=>[x[0]+'\n'+x[1],x[2]||0])),L=lyPaa()?msSum(msAlle()).S.filter(s=>s.c>1&&s.t&&s.a).slice(0,2e4).map(s=>[s.t,s.a,D.get(s.t+'\n'+s.a)||0]):[],k=String(msTall(L.map(x=>x[0]+'\n'+x[1]).sort().join('\n')));
  if(k===lsqSendt)return;desk.fs.writeFile('linjesanger:',JSON.stringify(L),'utf8').then(()=>{lsqSendt=k}).catch(()=>{});
}
const lsqLes=(x,q)=>desk.fs.readFile('linjefinn:'+JSON.stringify({t:x.t,a:x.a,q}),'utf8').then(v=>JSON.parse(v)||{});
// med: sangene som kan vises nå, etter perioden og sjangeren. uten: de som allerede står der fordi navnet passer.
function lsqSok(q,med,uten){
  const k=q.trim();if(LSQ?.q===k&&LSQ.med===med.k)return;const nr=++lsqNr;clearTimeout(lsqUr);if(!lsqKan(k)){LSQ=null;return}
  const før=LSQ?.R||[];LSQ={q:k,med:med.k,st:'ser',n:0,har:0,av:0,R:før};lsqUr=setTimeout(async()=>{
    let o;try{o=JSON.parse(await desk.fs.readFile('linjesok:'+k,'utf8'))}catch{o=null}if(nr!==lsqNr)return;
    let R=(o?.T||[]).map(([t,a])=>({t,a,l:null})).filter(x=>med.M.has(lsqNk(x))&&!uten.has(lsqNk(x)));if(o?.n===1&&R.length>LSQVIS)R=[];
    LSQ.R=LSQ.R.filter(x=>R.some(y=>lsqNk(y)===lsqNk(x)));lsqTegn();
    await Promise.race([Promise.all(R.slice(0,3).map(async x=>{try{x.l=await lsqLes(x,k)}catch{}if(nr===lsqNr&&LSQ.st==='klar')lsqTegn()})),new Promise(r=>setTimeout(r,LSQTID))]);if(nr!==lsqNr)return;
    R=R.filter(x=>!x.l||x.l.d);LSQ={...LSQ,st:'klar',ute:o?.n>1&&o.T.some(([t,a])=>!med.M.has(t+'\n'+a)),n:o?.n||0,har:o?.har||0,av:o?.av||0,R:[...R.filter(x=>x.l),...R.filter(x=>!x.l)].slice(0,LSQVIS)};lsqTegn()},LSQVENT);
}
const lsqLinje=l=>l?.d?l.d.map(([t,h])=>h?`<mark>${esc(t)}</mark>`:esc(t)).join(''):'',lsqTom=()=>LSQ?.st==='klar'&&LSQ.har<LSQ.av?`MAYA has read the lyrics of ${nf(LSQ.har)} of ${fl(LSQ.av,'song')} so far.`:'';
const lsqRad=(x,s,naa)=>{const v=lsqLaster===lsqNk(x),l=lsqLinje(x.l);return`<li class="bred lsqr${naa?' lsnaa':''}${spSang===spId(s)?' valgt':''}" data-sipd="${esc(spId(s))}">${lstKan()?`<button class="abp" data-do="lsqspill" data-id="${esc(lsqNk(x))}" aria-label="Play ${esc(s.t)}${x.l?.s!=null?' from the line':''}" title="Play"${v?' aria-busy="true"':''}>${v?aySpinn:ic('play')}</button>`:''}${spBilde(s)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div><span class="lsql el"${l?` title="${esc(x.l.d.map(d=>d[0]).join(''))}"`:''}>${l}</span><span class="m lsqt">${x.l?.s!=null?musKlokke(x.l.s):''}</span></li>`};
// Spiller sangen fra linjen. Er det den som spiller alt, hoppes det bare. Ellers ventes det til Spotify har startet den, og et nytt trykk på noe annet stopper ventingen.
async function lsqSpill(k){
  const x=LSQ?.R.find(x=>lsqNk(x)===k),q=LSQ?.q;if(!x||lsqLaster)return;if(lstForan())return say(LSTORD.spill());
  if(!x.l){lsqLaster=k;soft();try{x.l=await Promise.race([lsqLes(x,q),new Promise((_,n)=>setTimeout(n,4e3))])}catch{}lsqLaster='';soft()}
  const s=x.l?.s,nr=++lsqHopp;if(s!=null&&MUS&&sangNaa(x.a,x.t)){musSpol(s);if(MUS.s==='pause')musTrykk('toggle');return}
  await lstSpill([lstRad(x)],0);if(s==null||s<2)return;const gang=lstNr0,til=Date.now()+25e3;
  for(;nr===lsqHopp&&Date.now()<til;){await new Promise(r=>setTimeout(r,200));if(lstNr0!==gang||!lstGaar()&&LSTS.s!=='spiller')return;if(LSTS.s==='spiller'&&MUS?.s==='spiller'&&sangNaa(x.a,x.t)){musSpol(s);return}}
}
const LSQDO={lsqspill:lsqSpill};
