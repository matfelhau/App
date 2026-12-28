/* Siden for et fullført spill: veien til rulleteksten, og timene før og etter. Settes inn foran start.js av build.py. */
let fsMnd='';
// Runden til et fullført-kort: fra dagen etter forrige gang du fullførte spillet, til dagen du fullførte det, og timene fram til neste gang.
function fsRunde(f){
  const x=medNavn(f.n),N=navnene(x),S=(store.fullfort||[]).filter(q=>N.includes(likt(q.n))).sort((a,b)=>a.d<b.d?-1:1),i=S.findIndex(q=>q.id===f.id),fra=i>0?pluss(S[i-1].d,1):'',til=S[i+1]?.d||'',m=x.m||x.n,D=[];let foerD=0,etter=0;
  for(const k of Object.keys(store.days).sort()){const v=store.days[k].a[m]||0;if(v<1||k<fra)continue;if(k<=f.d)D.push([k,v]);else if(!til||k<=til)etter+=v}
  if(!fra)foerD=foer(m);const okt=gameSess().filter(s=>s.n===m&&key(s.s)>=(fra||'0')&&key(s.s)<=f.d);return{x,m,D,foerD,etter,okt,sum:add(D.map(d=>d[1]))+foerD,nr:S.length>1?i+1:0};
}
const fsNaar=d=>fmt(from(d),{day:'numeric',month:'long',...(d.startsWith(iAar())?{}:{year:'numeric'})}),fsT=m=>m<600?dur(m):heleTimer(m);
// Bildet du har valgt, når det fortsatt finnes. Ellers bildet spillet har i Games.
const fsBilde=(f,x)=>f.p&&SB?.some(b=>b[0]===f.p)?`<span class="bi sbk" data-sb="${esc(f.p)}"><i>${ic('image')}</i></span>`:spillPynt(x);
const fsStrek=(a,b,n)=>b<1?'':`<div class="fst" style="--q:${spillfarge(n)}"><i style="flex:${Math.max(a,b*.04)}"></i><i style="flex:${Math.max(b,a*.04)}"></i><span style="flex:${Math.max(a,(a+b)*.3)}"><b>${fsT(a)}</b><span class="m">to the credits</span></span><span style="flex:${Math.max(b,(a+b)*.3)}"><b>${fsT(b)}</b><span class="m">after</span></span></div>`;
function fullfortSide(){
  let id='';try{id=decodeURIComponent(location.hash.split('/')[1]||'')}catch{}const f=synligFerdig().find(q=>q.id===id);if(!f)return['Finished games','','<a class="bt" href="#samlekort">All cards</a>',`<section>${tomSide('flag','This card is gone','The game is not marked as finished any more.')}</section>`];
  hentSkjerm(3e5);const{x,m,D,foerD,etter,okt,sum,nr}=fsRunde(f);VIST.set(x.id,x);const lengst=D.reduce((a,b)=>b[1]>(a?.[1]||0)?b:a,null);
  const tall=[[sum>=1?fsT(sum):'–','to the credits'+(foerD?', some before MAYA':'')],[nf(okt.length),okt.length===1?'session':'sessions'],[D.length?kvDag(D[0][0]):'–',foerD?'first session in MAYA':'first session'],[lengst?dur(lengst[1]):'–',lengst?`longest day, ${kvDag(lengst[0])}`:'longest day']];
  return[esc(f.n),maa(`Finished ${fsNaar(f.d)}${f.k?`, ${f.k} of 10`:''}${nr?`, round ${nr}`:''}`),`<button class="bt" data-do="endreferdig" data-id="${esc(f.id)}">${ic('pencil')}Edit</button><a class="bt" href="${sideAdr(m)}">Open game page</a>`,
    `<section class="fsh">${fsBilde(f,x)}</section><section class="fsn">${tall.map(([a,b])=>`<div><b>${a}</b><span class="m">${b}</span></div>`).join('')}</section>${D.length?fsDager(D,f,m):`<section>${empty('MAYA did not measure this game before you finished it.')}</section>`}${etter>=1?`<section>${hdr('Before and after the credits',nr&&nr<9?'Up to the next time you finished it':'')}${fsStrek(sum,etter,m)}</section>`:''}`];
}
// Alle dagene som søyler. Er det mer enn et halvt år, blir det én søyle for hver uke. Månedene under kan åpnes.
function fsDager(D,f,n){
  const M=[];for(let k=D[0][0].slice(0,7);k<=f.d.slice(0,7);k=mNeste(k))M.push(k);const V=new Map(D),sumM=k=>add(D.filter(d=>d[0].startsWith(k)).map(d=>d[1]));if(!M.includes(fsMnd))fsMnd='';
  if(fsMnd){
    const L=[],mest=Math.max(...D.filter(d=>d[0].startsWith(fsMnd)).map(d=>d[1]),1),{nar}=kvLop(n),R=RANG.find(r=>nar[r[0]]&&!nar[r[0]][2]&&nar[r[0]][0].startsWith(fsMnd)),s=gameSess().filter(q=>q.n===n&&key(q.s).startsWith(fsMnd)&&key(q.s)<=f.d).length;for(let k=fsMnd+'-01';k.startsWith(fsMnd);k=pluss(k,1))L.push(k);
    return`<section>${hdr(mNavn(fsMnd,!fsMnd.startsWith(iAar())),`${sumM(fsMnd)>=1?`${dur(sumM(fsMnd))} in ${fl(s,'session')}.`:'Not played.'}${R?` ${R[0]} frame on ${jDag(nar[R[0]][0])}.`:''}`,'<button class="bt" data-do="fsmnd" data-id="">Back to all of it</button>')}<div class="fsd" style="--q:${spillfarge(n)}">${L.map(k=>{const v=V.get(k)||0;return v?`<button data-do="ukokt" data-id="${k}" data-tip="${jDag(k)}\n${dur(v)}" aria-label="${jDag(k)}, ${dur(v)}"><span>${v>=60?Math.floor(v/60)+':'+p2(Math.floor(v%60)):Math.floor(v)}</span><i style="--h:${(v/mest*100).toFixed(1)}%"></i><span class="m">${+k.slice(8)}</span></button>`:`<div><span></span><i></i><span class="m">${+k.slice(8)}</span></div>`}).join('')}</div></section>`;
  }
  const dager=until(f.d)-until(D[0][0])+1,uke=dager>184,B=[];for(let k=uke?mandag(+from(D[0][0])):D[0][0];k<=f.d;k=pluss(k,uke?7:1)){let v=0;for(let i=0;i<(uke?7:1);i++)v+=V.get(pluss(k,i))||0;B.push([k,v])}const mest=Math.max(...B.map(b=>b[1])),vekt=k=>{const a=[k+'-01',D[0][0]].sort()[1],b=[pluss(mNeste(k)+'-01',-1),f.d].sort()[0];return until(b)-until(a)+1};
  return`<section>${hdr(uke?'Every week you played':'Every day you played','Press a month to see it day by day')}<div class="fsa${B.length>90?' fstt':''}" style="--q:${spillfarge(n)}" role="img" aria-label="${fl(D.length,'day')} with ${esc(f.n)}">${B.map(([k,v])=>`<i style="--h:${v?Math.max(3,v/mest*100).toFixed(1):0}%" data-tip="${uke?'Week of '+jDag(k):jDag(k)}\n${v?dur(v):'Not played'}"></i>`).join('')}</div><div class="fsm">${M.map(k=>`<button data-do="fsmnd" data-id="${k}" aria-label="${mNavn(k,true)}" class="${vekt(k)/dager<.04?'fsm1':vekt(k)/dager<.1?'fsm2':''}" style="flex-grow:${vekt(k)}"><b>${mKort3(k)}</b><span class="m">${sumM(k)>=1?fsT(sumM(k)).replace(/ \d+ min$/,''):'–'}</span></button>`).join('')}</div></section>`;
}
// Bildene å velge mellom: fra dagen du ble ferdig, eller de nærmeste når det ikke finnes noen.
function fsBilder(f,d=f.d){const x=medNavn(f.n),L=SB?sbListe().L.filter(b=>b.n===x.n&&!b.sky):[],t=+from(d),dag=L.filter(b=>key(b.t)===d);return(dag.length?dag:[...L].sort((a,b)=>Math.abs(a.t-t-432e5)-Math.abs(b.t-t-432e5))).slice(0,6)}
function ferdigMeny(id){
  const f=(store.fullfort||[]).find(q=>q.id===id);if(!f)return null;return[['arrow-right','Open the way to the credits',()=>{location.hash='ferdig/'+encodeURIComponent(id)}],['pencil','Edit',()=>ferdigSkjema('',id)],...(fsBilder(f).length?[['image','Choose picture',()=>{ferdigSkjema('',id);$('dlg').querySelector('.fsb button')?.focus()}]]:[]),null,['undo-2','Not finished after all',()=>ferdigBort(id)]];
}
function ferdigBort(id){const F=store.fullfort.find(f=>f.id===id),i=store.fullfort.indexOf(F);if(!F)return;store.fullfort=store.fullfort.filter(f=>f!==F);undone=()=>store.fullfort.splice(i,0,F);save();if(page==='ferdig')location.hash='samlekort';else draw();say(`${F.n} is not marked as finished any more.`,true)}
addEventListener('hashchange',()=>{fsMnd=''});
const FSDO={ferdigside:id=>{location.hash='ferdig/'+encodeURIComponent(id)},fsmnd:k=>{fsMnd=k;draw()}};
