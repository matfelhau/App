/* Music, Songs: finn sangen når du bare husker en linje (mu-linje). Valgt av Mathias 2.1.2027. Settes inn etter musang.js av build.py. */
// Hovedprogrammet (linjesok.js i program/src) har de ulike ordene i hver sang, og gir bare navnene på sangene som har alle. Linjen hentes for høyst tre av dem. Resten står uten linje, og den hentes når du trykker Play.
// LJS={q: søket, st: 'ser' til svaret er her, n: ordene, har og av: sangene MAYA har lest av dem du har hørt to ganger, ute: andre sanger har ordene også, R: [{t, a, l: {s, d}, {} når ordene ikke står sammen, eller null når den ikke er hentet}]}. Linjen ligger bare i minnet.
const LJSVENT=350,LJSTID=2500,LJSVIS=20;let LJS=null,ljsNr=0,ljsUr=null,ljsLaster='',ljsSendt='',ljsNeste=0,ljsHopp=0;
const ljsNk=x=>x.t+'\n'+x.a,ljsKan=q=>!!own&&!demo&&lyPaa()&&(/\S\s+\S/.test(q)||q.length>4||/[\u3040-\u30ff\u4e00-\u9fff].*[\u3040-\u30ff\u4e00-\u9fff]/.test(q)),ljsTegn=()=>{if(page==='musikk'&&muFane==='musang'&&!muDyp())soft()};
// Sangene du har hørt minst to ganger, de mest spilte først. Sendes når listen er en annen enn sist.
function ljsSend(){
  if(!own||demo||!loaded||iVente(ljsNeste,36e5))return;ljsNeste=Date.now()+6e5;const D=new Map((store.lytt||[]).map(x=>[x[0]+'\n'+x[1],x[2]||0])),L=lyPaa()?msSum(msAlle()).S.filter(s=>s.c>1&&s.t&&s.a).slice(0,2e4).map(s=>[s.t,s.a,D.get(s.t+'\n'+s.a)||0]):[],k=String(msTall(L.map(x=>x[0]+'\n'+x[1]).sort().join('\n')));
  if(k===ljsSendt)return;desk.fs.writeFile('linjesanger:',JSON.stringify(L),'utf8').then(()=>{ljsSendt=k}).catch(()=>{});
}
const ljsLes=(x,q)=>desk.fs.readFile('linjefinn:'+JSON.stringify({t:x.t,a:x.a,q}),'utf8').then(v=>JSON.parse(v)||{});
// med: sangene som kan vises nå, etter perioden og sjangeren. uten: de som allerede står der fordi navnet passer.
function ljsSok(q,med,uten){
  const k=q.trim();if(LJS?.q===k&&LJS.med===med.k)return;const nr=++ljsNr;clearTimeout(ljsUr);if(!ljsKan(k)){LJS=null;return}
  const før=LJS?.R||[];LJS={q:k,med:med.k,st:'ser',n:0,har:0,av:0,R:før};ljsUr=setTimeout(async()=>{
    let o;try{o=JSON.parse(await desk.fs.readFile('linjesok:'+k,'utf8'))}catch{o=null}if(nr!==ljsNr)return;
    let R=(o?.T||[]).map(([t,a])=>({t,a,l:null})).filter(x=>med.M.has(ljsNk(x))&&!uten.has(ljsNk(x)));if(o?.n===1&&R.length>LJSVIS)R=[];
    LJS.R=LJS.R.filter(x=>R.some(y=>ljsNk(y)===ljsNk(x)));ljsTegn();
    await Promise.race([Promise.all(R.slice(0,3).map(async x=>{try{x.l=await ljsLes(x,k)}catch{}if(nr===ljsNr&&LJS.st==='klar')ljsTegn()})),new Promise(r=>setTimeout(r,LJSTID))]);if(nr!==ljsNr)return;
    R=R.filter(x=>!x.l||x.l.d);LJS={...LJS,st:'klar',ute:o?.n>1&&o.T.some(([t,a])=>!med.M.has(t+'\n'+a)),n:o?.n||0,har:o?.har||0,av:o?.av||0,R:[...R.filter(x=>x.l),...R.filter(x=>!x.l)].slice(0,LJSVIS)};ljsTegn()},LJSVENT);
}
const ljsLinje=l=>l?.d?l.d.map(([t,h])=>h?`<mark>${esc(t)}</mark>`:esc(t)).join(''):'',ljsTom=()=>LJS?.st==='klar'&&LJS.har<LJS.av?`MAYA has read the lyrics of ${nf(LJS.har)} of ${fl(LJS.av,'song')} so far.`:'';
const ljsRad=(x,s,naa)=>{const v=ljsLaster===ljsNk(x),l=ljsLinje(x.l);return`<li class="bred ljsr${naa?' lsnaa':''}${spSang===spId(s)?' valgt':''}" data-sipd="${esc(spId(s))}">${lstKan()?`<button class="abp" data-do="ljsspill" data-id="${esc(ljsNk(x))}" aria-label="Play ${esc(s.t)}${x.l?.s!=null?' from the line':''}" title="Play"${v?' aria-busy="true"':''}>${v?aySpinn:ic('play')}</button>`:''}${spBilde(s)}<div>${sangL(s)}<small>${artLenke(s.a)}</small></div><span class="ljsl el"${l?` title="${esc(x.l.d.map(d=>d[0]).join(''))}"`:''}>${l}</span><span class="m ljst">${x.l?.s!=null?musKlokke(x.l.s):''}</span></li>`};
// Spiller sangen fra linjen. Er det den som spiller alt, hoppes det bare. Ellers ventes det til Spotify har startet den, og et nytt trykk på noe annet stopper ventingen.
async function ljsSpill(k){
  const x=LJS?.R.find(x=>ljsNk(x)===k),q=LJS?.q;if(!x||ljsLaster)return;if(lstForan())return say(LSTORD.spill());
  if(!x.l){ljsLaster=k;soft();try{x.l=await Promise.race([ljsLes(x,q),new Promise((_,n)=>setTimeout(n,4e3))])}catch{}ljsLaster='';soft()}
  const s=x.l?.s,nr=++ljsHopp;if(s!=null&&MUS&&sangNaa(x.a,x.t)){musSpol(s);if(MUS.s==='pause')musTrykk('toggle');return}
  await lstSpill([lstRad(x)],0);if(s==null||s<2)return;const gang=lstNr0,til=Date.now()+25e3;
  for(;nr===ljsHopp&&Date.now()<til;){await new Promise(r=>setTimeout(r,200));if(lstNr0!==gang||!lstGaar()&&LSTS.s!=='spiller')return;if(LSTS.s==='spiller'&&MUS?.s==='spiller'&&sangNaa(x.a,x.t)){musSpol(s);return}}
}
const LJSDO={ljsspill:ljsSpill};
