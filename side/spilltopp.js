/* Toppen på siden for et spill: bildet med én knapp, de tre prikkene og én linje, og de siste sju dagene som små søyler ved Played. Settes inn foran start.js av build.py. */
// «7 min today», «2 days ago», «Last played 14 October» eller «Not played yet». Trykk åpner dagen.
function sgLinje(x){
  const i=x.m?mins(0,'a:'+x.m):0;if(i>=1)return`${dur(i)} today`;if(!sgDato&&kjorer(x))return'Playing now';if(!x.sist)return x.min>=1?'Played before MAYA':'Not played yet';
  const k=key(x.sist),d=-until(k);return d<=0?'Today':d===1?'Yesterday':d<14?`${d} days ago`:`Last played ${fmt(from(k),{day:'numeric',month:'long',...(k.startsWith(iAar())?{}:{year:'numeric'})})}`;
}
// Øktene den dagen. Var det pause midt i, står hver for seg.
function sgLinjeTip(x){
  const k=x.sist?key(x.sist):'',L=k?maalteOkter().filter(s=>s.m>=1&&key(s.s)===k&&s.n===sideFor(x)).sort((a,b)=>a.s-b.s):[];if(!L.length)return'';
  const naar=s=>`${klok(s.s)} to ${pagar(s)?'now':klokE(s)}`;return` role="button" tabindex="0" data-do="sgdag" data-id="${k}" data-tip="${esc([fmt(from(k),{weekday:'short',day:'numeric',month:'short'}),...L.slice(-8).map(s=>`${naar(s)}\t${dur(s.m)}`)].join('\n'))}"`;
}
// Spilles det nå, står Play ikke her.
function sgTopp(x){
  const b=spillBilde(x),knapp=!sgDato&&!kjorer(x)&&(x.v||x.s!=='ikke')?spillKnapp(x,true):'';
  return`<section class="hs"><div class="he hxf${b?'':' ik'}${b&&!egetBilde(x)&&hoyoId(x)?' hxh':''}${butikkBilde(x)&&!egetBilde(x)?' hxtopp':''}" data-spill="${esc(x.id)}" style="--t:${spillTone(x)}">${b?`<span class="bi" data-pic="${esc(x.id)}"></span>`:ikonBak(x)+storIko(x)}<i class="hxl"></i><div class="hxr">${knapp}${sgDato?'':sttKnapp(x,'gl2 stor')+`<button class="bt gl2 ikon stor hxm" data-do="sgmer" id="sgmer" aria-haspopup="menu" aria-label="More" title="More">${ic('ellipsis')}</button>`}<p class="el"${sgLinjeTip(x)}>${sgLinje(x)}</p></div></div></section>`;
}
// Alt annet du kan gjøre med spillet.
function sgMerMeny(){
  const x=medNavn(sideNavn),p=sgPass(x),L=sgInfo(sgHvem()).lenker||[],etter=f=>()=>setTimeout(f);
  sgMeny('sgmer',[...(sgIkkeFerdig(x)?[['check','Finish',()=>DO.ferdig(x.n)]]:[]),...(sgErSpill(x)?[['list',iKo(x)<0?'Add to queue':iLater(x)?'In Later':'In your queue',etter(()=>DO.sgko())]]:[]),
    ...(p?[['ticket','Battle pass level',()=>DO.pniva(p.id),{h:nf(p.L.at(-1)[1])}]]:[]),...(own?[['image',egetBilde(x)?'Change picture':'Choose picture',etter(sgVelgBilde)]]:[]),...(own||sgErSpill(x)?[null]:[]),
    ...L.map(l=>[/^http/i.test(l.u)?'globe':'folder',l.n,()=>launch(l)]),['plus','Add a link',()=>sgLenke()]]);
}
// Uka i tall. Åpen tid nevnes bare når spillet sto åpent bak noe annet.
function sgUke(n,uke){
  const x=bareAapent(n,6,0),kort=m=>dur(m).replace(/(h \d+) min$/,'$1');return x>=AAPENTMIN?`7 days: ${kort(uke)}, open ${kort(uke+x)}`:`${dur(uke)} the last 7 days`;
}
// De siste sju dagene, i dag i blått. Lyst øverst er tiden spillet bare var åpent. Peking viser dagen og tiden, trykk åpner den.
function sgSoyler(n){
  if(sgTid||sgDato)return'';const D=Array.from({length:7},(_,i)=>[6-i,mins(6-i,'a:'+n),mestBare(bareAapent(n,6-i))]),m=Math.max(...D.map(d=>d[1]+d[2]));if(m<1)return'';
  return`<span class="hxu" role="group" aria-label="The last 7 days">${D.map(([i,v,x])=>{const dag=i?fmt(dayAt(i),{weekday:'long'}):'Today';const t=v>=1?dur(v)+aapentTekst(v,x):x?`Only open, ${dur(x)}`:'';return t?`<button class="${i?'':'hxd'}" data-do="sgdag" data-id="${key(dayAt(i))}" data-tip="${dag}\t${t}" aria-label="${dag}, ${t}">${x?`<i class="hxb" style="height:${Math.max(3,Math.round(x/m*34))}px"></i>`:''}${v>=1?`<i style="height:${Math.max(5,Math.round(v/m*34))}px"></i>`:''}</button>`:`<span class="hxn" data-tip="${dag}\tNot played"><i></i></span>`}).join('')}</span>`;
}
const HXDO={sgmer:sgMerMeny};
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.hxr p[data-do]')){e.preventDefault();SGDO.sgdag(e.target.dataset.id)}});
